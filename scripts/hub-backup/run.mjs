import {configuration,backup} from './backup.mjs';
import {storageTransport} from './storage.mjs';
// Disabled unless an explicit emulator or prepared Cloud Run job is configured.
// No arbitrary endpoint, local credentials or deployment command is accepted.
try{
 const config=configuration(process.env),storage=storageTransport(config);
 await storage.verifyEnvironment();
 const started=performance.now(),result=await backup(config,storage);
 console.log(JSON.stringify({...result,requests:storage.counts,durationMs:Math.round(performance.now()-started)}));
}catch(error){
 const code=/^[A-Z][A-Z0-9_]+$/.test(error.message)?error.message:'BACKUP_FAILED';
 console.error(JSON.stringify({status:'failed',code}));process.exitCode=1;
}
