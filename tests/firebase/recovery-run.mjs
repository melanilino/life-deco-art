import {spawnSync} from 'node:child_process';
import {readdirSync,existsSync,readFileSync} from 'node:fs';
import {resolve,delimiter,relative,isAbsolute} from 'node:path';
import {randomUUID} from 'node:crypto';

const root=resolve(import.meta.dirname,'../..'),project='demo-lda-recovery';
const javaRoot=resolve(root,'.tools/java'),exe=process.platform==='win32'?'java.exe':'java';
const candidates=existsSync(javaRoot)?readdirSync(javaRoot).map(name=>resolve(javaRoot,name,'bin')):[];
if(process.env.JAVA_HOME)candidates.push(resolve(process.env.JAVA_HOME,'bin'));
const java=candidates.find(path=>existsSync(resolve(path,exe)));
if(!java&&spawnSync(exe,['-version'],{stdio:'ignore'}).status!==0)throw Error('Falta Java para el ensayo local.');
const exportPath=resolve(root,'.tools',`recovery-provider-${randomUUID()}`);
const local=relative(resolve(root,'.tools'),exportPath);
if(!local||local.startsWith('..')||isAbsolute(local)||existsSync(exportPath))throw Error('La carpeta de ensayo debe ser nueva y estar dentro de .tools.');
const env={...process.env,CI:'1',FIREBASE_CLI_DISABLE_UPDATE_CHECK:'true',LDA_RECOVERY_EXPORT:exportPath,
 XDG_CONFIG_HOME:resolve(root,'.tools/config'),FIREBASE_EMULATORS_PATH:resolve(root,'.tools/emulators'),
 PATH:[java,resolve(process.execPath,'..'),process.env.PATH].filter(Boolean).join(delimiter)};
delete env.GOOGLE_APPLICATION_CREDENTIALS;delete env.FIREBASE_TOKEN;
const cli=resolve(import.meta.dirname,'node_modules/firebase-tools/lib/bin/firebase.js');
for(const phase of ['seed','verify']){
 const args=[cli,'emulators:exec','--config','firebase.recovery.json','--project',project,'--only','auth,firestore,storage',
  phase==='seed'?`--export-on-exit=${exportPath}`:`--import=${exportPath}`,
  'node --test tests/firebase/provider-recovery.test.mjs'];
 const result=spawnSync(process.execPath,args,{cwd:root,env:{...env,LDA_RECOVERY_PHASE:phase},stdio:'inherit'});
 if(result.error)throw result.error;
 if(result.status!==0){process.exitCode=result.status??1;break;}
 if(phase==='seed'){
  const metadata=JSON.parse(readFileSync(resolve(exportPath,'firebase-export-metadata.json'),'utf8'));
  if(!['auth','firestore','storage'].every(key=>metadata[key]?.path))throw Error('El exportado no contiene los tres emuladores; no se ensaya una copia parcial.');
 }
}
