import {auth} from './cms.js';
import {onAuthStateChanged, multiFactor, TotpMultiFactorGenerator} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {createCmsMfa, cmsMfaError} from './cms-mfa.mjs';

const byId=id=>document.getElementById(id), controller=await createCmsMfa(auth);
let busy=false;
const message=(text,error=false)=>{byId('status').textContent=text;byId('status').dataset.error=String(error);};
const lock=value=>{busy=value;document.querySelectorAll('button').forEach(button=>{button.disabled=value;});};
function clearPrivate(){controller.cancel();byId('password').value='';byId('secret').value='';byId('code').value='';byId('enroll').hidden=true;}
onAuthStateChanged(auth,user=>{
  clearPrivate(); byId('done').hidden=true;
  const enrolled=user && multiFactor(user).enrolledFactors.some(f=>f.factorId===TotpMultiFactorGenerator.FACTOR_ID);
  byId('prepare').hidden=!user || !!enrolled;
  message(!user?'Inicia sesión en el CMS antes de configurar el autenticador.':enrolled?'Tu autenticador del CMS ya está vinculado.':'Sesión verificada. Confirma tu contraseña para continuar.');
});
byId('prepare').addEventListener('submit',async event=>{
  event.preventDefault();if(busy)return;lock(true);
  try{
    const key=await controller.prepareEnrollment(byId('password').value);
    byId('secret').value=key;byId('prepare').hidden=true;byId('enroll').hidden=false;
    message('Agrega la clave a tu autenticador y escribe su código actual.');byId('code').focus();
  }catch(error){clearPrivate();message(cmsMfaError(error),true);}
  finally{byId('password').value='';lock(false);}
});
byId('enroll').addEventListener('submit',async event=>{
  event.preventDefault();if(busy)return;lock(true);
  try{
    await controller.finishEnrollment(byId('code').value);clearPrivate();byId('prepare').hidden=true;byId('done').hidden=false;
    message('Segundo factor activado en el CMS.');
  }catch(error){message(cmsMfaError(error),true);byId('code').value='';}
  finally{lock(false);}
});
byId('cancel').addEventListener('click',()=>{if(busy)return;clearPrivate();byId('prepare').hidden=!auth.currentUser;message('Configuración cancelada. No se ha añadido un factor.');});
window.addEventListener('pagehide',()=>{clearPrivate();});
