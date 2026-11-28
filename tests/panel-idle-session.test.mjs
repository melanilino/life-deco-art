import test from 'node:test';
import assert from 'node:assert/strict';
import {createIdleSession} from '../panel/idle-session.mjs';

function fixture(){
 let time=0,warning=0,expired=0,resumed=0,callback;
 const idle=createIdleSession({now:()=>time,warn:()=>warning++,expire:()=>expired++,resume:()=>resumed++,schedule:fn=>{callback=fn;return 1;},cancel:()=>{callback=null;}});
 return {idle,set time(value){time=value*60000;},tick(){callback?.();},get counts(){return {warning,expired,resumed};}};
}
test('avisa al minuto 29 y cierra una sola vez al 30',()=>{
 const f=fixture();f.idle.start();f.time=29;f.tick();assert.deepEqual(f.counts,{warning:1,expired:0,resumed:0});
 f.time=30;f.tick();f.idle.check();assert.equal(f.counts.expired,1);
});
test('actividad antes del vencimiento retira el aviso y reinicia el plazo',()=>{
 const f=fixture();f.idle.start();f.time=29;f.tick();f.idle.activity();assert.equal(f.counts.resumed,1);
 f.time=30;f.idle.check();assert.equal(f.counts.expired,0);
 f.time=59;f.idle.check();assert.equal(f.counts.expired,1);
});
test('una pestaña suspendida vence antes de aceptar actividad al volver',()=>{
 const f=fixture();f.idle.start();f.time=35;f.idle.activity();assert.equal(f.counts.expired,1);
 f.idle.activity();assert.equal(f.counts.expired,1);
});
test('cerrar sesión detiene el reloj y una sesión nueva tiene su propio plazo',()=>{
 const f=fixture();f.idle.start();f.idle.stop();f.time=35;f.idle.check();assert.equal(f.counts.expired,0);
 f.idle.start();f.time=60;f.idle.check();assert.equal(f.counts.expired,0);
 f.time=65;f.idle.check();assert.equal(f.counts.expired,1);
});
