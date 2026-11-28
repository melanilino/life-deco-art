import {spawnSync} from 'node:child_process';
import {readdirSync,existsSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve,delimiter} from 'node:path';
import {createHash} from 'node:crypto';

const root=resolve(import.meta.dirname,'../..'),project='demo-lda-a01-proof';
const files=['panel/domain.mjs','panel/store.mjs','panel/firestore.rules','panel/storage.rules','panel/recovery.mjs','panel/admin-model.mjs','panel/statistics.mjs','panel/sales-metrics.mjs','panel/schema.mjs'];
const hashes=()=>Object.fromEntries(files.map(file=>[file,createHash('sha256').update(readFileSync(resolve(root,file))).digest('hex')]));
const before=hashes();
const javaRoot=resolve(root,'.tools/java'),exe=process.platform==='win32'?'java.exe':'java';
const candidates=existsSync(javaRoot)?readdirSync(javaRoot).map(name=>resolve(javaRoot,name,'bin')):[];
if(process.env.JAVA_HOME)candidates.push(resolve(process.env.JAVA_HOME,'bin'));
const java=candidates.find(path=>existsSync(resolve(path,exe)));
if(!java&&spawnSync(exe,['-version'],{stdio:'ignore'}).status!==0)throw Error('Falta Java para la prueba aislada.');
const env={...process.env,LDA_A01_PROOF:'local-only',CI:'1',FIREBASE_CLI_DISABLE_UPDATE_CHECK:'true',
 XDG_CONFIG_HOME:resolve(root,'.tools/config'),FIREBASE_EMULATORS_PATH:resolve(root,'.tools/emulators'),
 PATH:[java,resolve(process.execPath,'..'),process.env.PATH].filter(Boolean).join(delimiter)};
delete env.GOOGLE_APPLICATION_CREDENTIALS;delete env.FIREBASE_TOKEN;
const cli=resolve(import.meta.dirname,'node_modules/firebase-tools/lib/bin/firebase.js');
const result=spawnSync(process.execPath,[cli,'emulators:exec','--config','firebase.a01-proof.json','--project',project,'--only','firestore',
 'node --test tests/firebase/a01-proof.test.mjs'],{cwd:root,env,stdio:'inherit'});
const after=hashes();writeFileSync(resolve(root,'.tools/a01-proof-source-guard.json'),JSON.stringify({before,after,unchanged:JSON.stringify(before)===JSON.stringify(after)},null,2));
if(JSON.stringify(before)!==JSON.stringify(after))throw Error('La prueba aislada detectó cambios en los archivos protegidos del Hub.');
if(result.error)throw result.error;
process.exitCode=result.status??1;
