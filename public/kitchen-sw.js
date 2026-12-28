self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("push",e=>{
 let data={};try{data=e.data?e.data.json():{};}catch{}
 e.waitUntil(self.registration.showNotification(data.title||"Ember Kitchen",{body:data.body||"New customer order",icon:"/kitchen/icon?size=192",tag:data.id||undefined,data:{url:"/kitchen"}}));
});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(async clients=>{for(const c of clients){if(new URL(c.url).pathname.startsWith("/kitchen"))return c.focus();}return self.clients.openWindow("/kitchen");}));});
