// Política del cliente aprobada: aviso al minuto 29 y cierre al 30.
// El reloj absoluto también detecta vencimientos tras suspender la pestaña.
export function createIdleSession({warn,expire,resume=()=>{},now=Date.now,schedule=setTimeout,cancel=clearTimeout}){
 const timeout=30*60000,warning=29*60000;
 let active=false,warned=false,last=0,timer;
 function stop(){active=false;cancel(timer);if(warned)resume();warned=false;}
 function check(){
  if(!active)return false;
  const elapsed=now()-last;
  if(elapsed>=timeout){stop();expire();return false;}
  if(elapsed>=warning&&!warned){warned=true;warn();}
  cancel(timer);timer=schedule(check,Math.max(1,(warned?timeout:warning)-elapsed));
  return true;
 }
 function activity(){
  if(!check())return;
  last=now();if(warned){warned=false;resume();}check();
 }
 function start(){stop();active=true;last=now();check();}
 return {start,stop,check,activity};
}
