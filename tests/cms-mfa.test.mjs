import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {createCmsMfa,cmsMfaError} from '../cms-mfa.mjs';
function fixture(){
  const calls=[], user={uid:'owner-fixture',email:'owner@example.invalid',emailVerified:true};
  const auth={currentUser:user};let factors=[],rejectCode=false;
  const factor={get enrolledFactors(){return factors;},async getSession(){calls.push('session');return 'session';},async enroll(assertion){calls.push(['enroll',assertion]);}};
  const resolver={hints:[{factorId:'totp',uid:'factor-fixture'}],async resolveSignIn(assertion){calls.push(['resolve',assertion]);if(rejectCode)throw {code:'auth/invalid-verification-code'};return {user};}};
  const sdk={getMultiFactorResolver(a,e){assert.equal(a,auth);return resolver;},EmailAuthProvider:{credential(email,password){return {email,password};}},async reauthenticateWithCredential(u,c){calls.push('reauth');assert.equal(u,user);assert.equal(c.password,'fixture-password');},multiFactor(u){assert.equal(u,user);return factor;},TotpMultiFactorGenerator:{FACTOR_ID:'totp',assertionForSignIn(uid,code){return {uid,code};},assertionForEnrollment(secret,code){return {secret,code};},async generateSecret(session){assert.equal(session,'session');calls.push('generate');return {secretKey:'FIXTURE-NOT-A-REAL-SECRET'};}}};
  return {auth,sdk,calls,resolver,user,setFactors(value){factors=value;},setReject(value){rejectCode=value;}};
}
test('desafío TOTP usa el UID del factor y limpia el resolutor después de entrar',async()=>{
  const f=fixture(),c=await createCmsMfa(f.auth,f.sdk);c.start({code:'auth/multi-factor-auth-required'});
  assert.equal((await c.verify('123456')).user,f.user);assert.deepEqual(f.calls[0],['resolve',{uid:'factor-fixture',code:'123456'}]);await assert.rejects(c.verify('123456'),{code:'cms/no-challenge'});
});
test('código inválido no llama a Firebase y código rechazado permite reintentar',async()=>{
  const f=fixture(),c=await createCmsMfa(f.auth,f.sdk);c.start({code:'auth/multi-factor-auth-required'});
  for(const code of ['12345','1234567','12e456',''])await assert.rejects(c.verify(code),{code:'cms/invalid-code'});
  assert.equal(f.calls.length,0);f.setReject(true);await assert.rejects(c.verify('123456'),{code:'auth/invalid-verification-code'});f.setReject(false);await c.verify('654321');
});
test('factor desconocido y cancelación no evitan el segundo factor',async()=>{
  const f=fixture(),c=await createCmsMfa(f.auth,f.sdk);f.resolver.hints=[{factorId:'phone',uid:'other'}];
  assert.throws(()=>c.start({code:'auth/multi-factor-auth-required'}),{code:'cms/unsupported-factor'});
  f.resolver.hints=[{factorId:'totp',uid:'factor'}];c.start({code:'auth/multi-factor-auth-required'});c.cancel();await assert.rejects(c.verify('123456'),{code:'cms/no-challenge'});assert.equal(f.calls.length,0);
});
test('inscripción exige correo verificado, contraseña reciente y confirma código',async()=>{
  const f=fixture(),c=await createCmsMfa(f.auth,f.sdk);f.user.emailVerified=false;await assert.rejects(c.prepareEnrollment('fixture-password'),{code:'auth/unverified-email'});assert.equal(f.calls.length,0);
  f.user.emailVerified=true;assert.equal(await c.prepareEnrollment('fixture-password'),'FIXTURE-NOT-A-REAL-SECRET');assert.deepEqual(f.calls,['reauth','session','generate']);
  await c.finishEnrollment('123456');assert.equal(f.calls[3][0],'enroll');await assert.rejects(c.finishEnrollment('123456'),{code:'cms/no-enrollment'});
});
test('no inscribe otro usuario ni duplica un factor existente',async()=>{
  const f=fixture(),c=await createCmsMfa(f.auth,f.sdk);f.setFactors([{factorId:'totp'}]);await assert.rejects(c.prepareEnrollment('fixture-password'),{code:'cms/already-enrolled'});
  f.setFactors([]);await c.prepareEnrollment('fixture-password');f.auth.currentUser={uid:'different'};await assert.rejects(c.finishEnrollment('123456'),{code:'cms/no-enrollment'});
});
test('cancelar inscripción borra la capacidad de confirmar y no llama enroll',async()=>{
  const f=fixture(),c=await createCmsMfa(f.auth,f.sdk);await c.prepareEnrollment('fixture-password');c.cancel();await assert.rejects(c.finishEnrollment('123456'),{code:'cms/no-enrollment'});assert.ok(!f.calls.some(c=>c[0]==='enroll'));
});
test('impide resolver simultáneamente el mismo desafío',async()=>{
  const f=fixture();let finish;f.resolver.resolveSignIn=()=>new Promise(r=>{finish=r;});const c=await createCmsMfa(f.auth,f.sdk);c.start({code:'auth/multi-factor-auth-required'});const pending=c.verify('123456');await assert.rejects(c.verify('123456'),{code:'cms/busy'});finish({user:f.user});await pending;
});
test('errores de MFA no exponen mensajes internos ni secretos',()=>{
  assert.match(cmsMfaError({code:'auth/operation-not-allowed'}),/no está habilitado/);assert.match(cmsMfaError({code:'auth/session-expired'}),/iniciar sesión/);assert.ok(!cmsMfaError({message:'private-fixture'}).includes('private-fixture'));
});
test('entrada CMS y página de inscripción conservan plantillas y no persisten secretos',async()=>{
  const [cms,ui,logic]=await Promise.all(['CMS.dc.html','cms-seguridad.html','cms-seguridad.mjs'].map(p=>readFile(new URL('../'+p,import.meta.url),'utf8')));
  assert.match(cms,/onSubmit="{{ onLoginSubmit }}"/);assert.match(cms,/auth\/multi-factor-auth-required/);assert.match(cms,/await this\._mfaController\.verify/);assert.match(cms,/showRecoverAccess: !s\.loginNotice && !s\.needsMfa/);
  assert.match(ui,/autocomplete="one-time-code"/);assert.match(ui,/name="referrer" content="no-referrer"/);assert.doesNotMatch(logic,/localStorage|sessionStorage|console\.|fetch\(/);
});
test('CMS deja pasar contraseña normal y verifica el desafío sin repetir la contraseña',async()=>{
  const html=await readFile(new URL('../CMS.dc.html',import.meta.url),'utf8');
  const logic=html.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1];
  let starts=0,verifies=0,logins=0,requireFactor=true;
  const controller={start(error){assert.equal(error.code,'auth/multi-factor-auth-required');starts++;},async verify(code){assert.equal(code,'123456');verifies++;}};
  const context={DCLogic:class{setState(next){this.state={...this.state,...next};}},mfaFixture:{async createCmsMfa(){return controller;},cmsMfaError}};
  vm.runInNewContext(logic.replaceAll("await import('./cms-mfa.mjs')",'mfaFixture')+'\nthis.Component=Component;',context);
  const c=new context.Component();c.state.cms={auth:{},async signInWithEmailAndPassword(){logins++;if(requireFactor)throw {code:'auth/multi-factor-auth-required'};}};c.state.email='fixture@example.invalid';c.state.password='fixture-password';
  await c.handleLogin();assert.equal(starts,1);assert.equal(c.state.needsMfa,true);assert.equal(c.state.password,'');assert.equal(c.state.loggingIn,false);
  c.state.mfaCode='123456';await c.handleLogin();assert.equal(verifies,1);assert.equal(logins,1);assert.equal(c.state.needsMfa,false);assert.equal(c.state.mfaCode,'');
  requireFactor=false;c.state.password='fixture-password';await c.handleLogin();assert.equal(logins,2);assert.equal(c.state.password,'');assert.equal(c.state.loggingIn,false);
});
test('cabeceras de la inscripción impiden caché y enmarcado',async()=>{
  const config=JSON.parse(await readFile(new URL('../vercel.json',import.meta.url),'utf8'));
  const rule=config.headers.find(r=>r.source==='/cms-seguridad(.html)?');
  assert.equal(rule.headers.find(h=>h.key==='Cache-Control').value,'no-store');
  assert.equal(rule.headers.find(h=>h.key==='X-Frame-Options').value,'DENY');
  assert.match(rule.headers.find(h=>h.key==='Content-Security-Policy').value,/frame-ancestors 'none'/);
});
