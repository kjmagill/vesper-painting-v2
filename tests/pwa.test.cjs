const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

function app({installed=true, online=true, scroll=0, excluded=false}={}) {
  const events = {}, nodes = [], listeners = {};
  class Element {
    constructor(){this.hidden=false;this.textContent='';this.handlers={};this.parentElement=null;this.children=[];this.classList={add(){},toggle(){}};this.style={setProperty(){}};}
    setAttribute(){} append(...items){nodes.push(...items);this.children.push(...items);} addEventListener(name, fn){this.handlers[name]=fn;}
    closest(){return excluded ? {} : null;}
  }
  const body = new Element(), root = {classList:{toggle(){}}};
  const nav = new Element(), form = new Element();
  const document = {body,documentElement:root,createElement:()=>new Element(),querySelectorAll:()=>[form],querySelector:s=>s==='.masthead nav'?nav:null,addEventListener:(name,fn)=>events[name]=fn};
  let reloads=0, probes=0;
  const window = {scrollY:scroll,isSecureContext:false,addEventListener:(n,f)=>listeners[n]=f,confirm:()=>false};
  let now=1000;
  const context = {document,window,navigator:{onLine:online},matchMedia:()=>({matches:installed}),Element,getComputedStyle:()=>({overflowX:'visible',overflowY:'visible'}),setTimeout,clearTimeout,AbortController,Date:{now:()=>now},location:{reload:()=>reloads++},fetch:async()=>{probes++;return {ok:true}}};
  vm.runInNewContext(fs.readFileSync('pwa.js','utf8'),context);
  function gesture(distance, dx=0, cancel=false, touches=1, settleTop=true) {
    if(settleTop) now+=350;
    const target=new Element();target.parentElement=body;
    events.touchstart?.({target,touches:Array.from({length:touches},()=>({clientX:0,clientY:0}))});
    events.touchmove?.({touches:Array.from({length:touches},()=>({clientX:dx,clientY:distance})),cancelable:true,preventDefault(){}});
    events[cancel?'touchcancel':'touchend']?.({});
  }
  return {events,nodes,form,gesture,window,listeners,get reloads(){return reloads},get probes(){return probes}};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
test('standalone downward pull refreshes once; browser tabs keep native gestures',async()=>{
 const a=app();a.gesture(140);await settle();assert.equal(a.reloads,1);
 const b=app({installed:false});assert.equal(b.events.touchstart,undefined);
});
test('short, horizontal, canceled, multi-touch and below-top gestures do not refresh',async()=>{
 for(const args of [[30,0,false,1],[140,180,false,1],[140,0,true,1],[140,0,false,2]]){const a=app();a.gesture(...args);await settle();assert.equal(a.reloads,0);}
 for(const options of [{scroll:30},{excluded:true},{online:false}]){const a=app(options);a.gesture(140);await settle();assert.equal(a.reloads,0);assert.equal(a.probes,0);}
});
test('declining refresh preserves unsent form entries',async()=>{
 const a=app();a.form.handlers.input();a.gesture(140);await settle();assert.equal(a.reloads,0);assert.equal(a.probes,0);
});

function worker() {
 const handlers={},store=new Map();let offline=false;let requestCount=0;
 const cache={addAll:async urls=>urls.forEach(url=>store.set(url,new Response('saved '+url))),put:async(k,v)=>store.set(k,v),match:async k=>store.get(k),keys:async()=>[...store.keys()].map(k=>({url:'https://example.com'+k})),delete:async k=>store.delete(typeof k==='string'?k:new URL(k.url).pathname)};
 const context={URL,Response,AbortController,setTimeout,clearTimeout,caches:{open:async()=>cache,keys:async()=>['vesper-offline-v1'],delete:async()=>{}},self:{location:{origin:'https://example.com'},addEventListener:(n,f)=>handlers[n]=f,clients:{claim:async()=>{}},skipWaiting(){}},fetch:async()=>{requestCount++;if(offline)throw Error('offline');return {ok:true,type:'basic',clone:()=>new Response('fresh'),text:async()=> 'fresh'};}};
 vm.runInNewContext(fs.readFileSync('sw.js','utf8'),context);
 return {handlers,store,setOffline:()=>offline=true,get requestCount(){return requestCount},async install(){let pending;handlers.install({waitUntil:p=>pending=p});await pending;},async get(path,opts={}){let response;handlers.fetch({request:{url:'https://example.com'+path,method:'GET',mode:'navigate',...opts},respondWith:p=>response=p});return response;}};
}
test('core pages precache; HTML links and clean URLs use the same offline page',async()=>{
 const w=worker();await w.install();w.setOffline();
 assert.equal(await (await w.get('/contact.html')).text(),'saved /contact');
 assert.equal(await (await w.get('/index.html')).text(),'saved /');
 assert.equal(await (await w.get('/unknown')).text(),'saved /offline.html');
 assert.equal(await (await w.get('/pwa.css?v=1',{mode:'cors',destination:'style'})).text(),'saved /pwa.css');
});
test('online requests prefer fresh content and bypass caching for refresh probes and POSTs',async()=>{
 const w=worker();await w.install();assert.equal(await (await w.get('/contact')).text(),'fresh');
 assert.equal(await w.get('/site.webmanifest?refresh=1'),undefined);
 assert.equal(await w.get('/contact',{method:'POST'}),undefined);
 assert.equal(w.requestCount,1);
});

test('returning to the top must settle before a new pull can start', async()=>{
 const a=app();a.window.scrollY=200;a.listeners.scroll();a.window.scrollY=0;a.listeners.scroll();
 a.gesture(140,0,false,1,false);await settle();assert.equal(a.reloads,0);
 a.gesture(140);await settle();assert.equal(a.reloads,1);
});
