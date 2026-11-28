import {spawnSync} from 'node:child_process';
import {readdirSync,existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,delimiter} from 'node:path';

const target=process.argv[2];
if(!['hub','cms'].includes(target))throw Error('Indica hub o cms. Solo se permiten proyectos demo locales.');
const root=resolve(import.meta.dirname,'../..');
const guarded=['panel/store.mjs','panel/financial-contract.mjs','panel/financial-ledger.mjs','panel/recovery.mjs','panel/firestore.rules','panel/storage.rules','firestore.rules','storage.rules','marketing/firestore.cjs','tests/firebase/rules.test.mjs'];
const hashes=()=>guarded.map(file=>createHash('sha256').update(readFileSync(resolve(root,file))).digest('hex')).join(':');
const before=hashes();
const javaRoot=resolve(root,'.tools/java');
const executable=process.platform==='win32'?'java.exe':'java';
const candidates=existsSync(javaRoot)?readdirSync(javaRoot).map(name=>resolve(javaRoot,name,'bin')):[];
if(process.env.JAVA_HOME)candidates.push(resolve(process.env.JAVA_HOME,'bin'));
const java=candidates.find(path=>existsSync(resolve(path,executable)));
if(!java&&spawnSync(executable,['-version'],{stdio:'ignore'}).status!==0)throw Error('Falta Java para ejecutar los emuladores locales.');
const cli=resolve(import.meta.dirname,'node_modules/firebase-tools/lib/bin/firebase.js');
const env={...process.env,LDA_RULES_TARGET:target,CI:'1',FIREBASE_CLI_DISABLE_UPDATE_CHECK:'true',
 XDG_CONFIG_HOME:resolve(root,'.tools/config'),
 FIREBASE_EMULATORS_PATH:resolve(root,'.tools/emulators'),
 PATH:[java,resolve(process.execPath,'..'),process.env.PATH].filter(Boolean).join(delimiter)};
// No se pasan tokens ni credenciales; demo- no dispone de recursos de producción.
delete env.GOOGLE_APPLICATION_CREDENTIALS;delete env.FIREBASE_TOKEN;
const result=spawnSync(process.execPath,[cli,'emulators:exec','--config',`firebase.${target}.json`,
 '--project',`demo-lda-${target}`,'--only','firestore,storage','node --experimental-vm-modules --test tests/firebase/rules.test.mjs'],
 {cwd:root,env,stdio:'inherit'});
if(result.error)throw result.error;
if(hashes()!==before)throw Error('El código o las reglas cambiaron durante la suite; repite con el candidato estable.');
process.exitCode=result.status??1;
