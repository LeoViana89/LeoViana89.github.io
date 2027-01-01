/* Minha Jornada: guarda o "programa" para abrir sem internet.
   Os DADOS ficam no aparelho (localStorage) e na sua conta Supabase. Este arquivo NUNCA guarda respostas da nuvem. */
const V='jornada-v9-1';
const CORE=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  const fonts=u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';
  if(u.origin!==location.origin&&!fonts)return;          /* Supabase e qualquer outro site: passam direto, sem cache */
  if(r.mode==='navigate'){                                /* página: tenta a rede (pega atualizações) e cai para o cache sem internet */
    e.respondWith(new Promise(ok=>{
      const t=setTimeout(()=>caches.match('./index.html').then(h=>h&&ok(h)),4000);
      fetch(r).then(res=>{clearTimeout(t);if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put('./index.html',cp));}ok(res);})
        .catch(()=>{clearTimeout(t);caches.match('./index.html').then(h=>ok(h||Response.error()));});
    }));return;}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>{
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));}return res;}).catch(()=>hit);
    return hit||net;}));
});
