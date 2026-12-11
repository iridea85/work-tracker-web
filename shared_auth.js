// OAuth state and refresh credentials never use plaintext localStorage.
(function(){
 const preview=location.pathname.startsWith('/work-tracker-collaudo/');
 const personal=!!globalThis.wtPersonalProfile;
 const vaultName=personal?'WorkTrackerPersonalAuth':preview?'WorkTrackerSharedCollaudoAuth':'WorkTrackerPrivateAuth';
 const lockName=personal?'worktracker-personal-refresh':preview?'worktracker-shared-collaudo-refresh':'worktracker-oauth-refresh';
 const native=()=>globalThis.WTNative&&typeof WTNative.readSecret==='function';
 const request=r=>new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
 async function db(){const r=indexedDB.open(vaultName,1);r.onupgradeneeded=()=>r.result.createObjectStore('vault');return request(r)}
 async function read(key){const d=await db();try{return await request(d.transaction('vault').objectStore('vault').get(key))}finally{d.close()}}
 async function write(key,value){const d=await db();try{await new Promise((resolve,reject)=>{const t=d.transaction('vault','readwrite');t.objectStore('vault').put(value,key);t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error)})}finally{d.close()}}
 async function key(){let k=await read('key');if(k)return k;const generated=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);const d=await db();try{return await new Promise((resolve,reject)=>{let selected;const t=d.transaction('vault','readwrite'),s=t.objectStore('vault'),r=s.get('key');r.onsuccess=()=>{selected=r.result||generated;if(!r.result)s.put(selected,'key')};t.oncomplete=()=>resolve(selected);t.onabort=()=>reject(t.error);t.onerror=()=>reject(t.error)})}finally{d.close()}}
 globalThis.wtAuthLock=async function(fn){if(navigator.locks)return navigator.locks.request(lockName,fn);if(native())return fn();throw Error('AUTH_LOCK_UNAVAILABLE')};
 globalThis.wtVaultRead=async function(){if(native())return WTNative.readSecret();const row=await read('sealed');if(!row)return '';const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:row.iv},await key(),row.data);return new TextDecoder().decode(plain)};
 globalThis.wtVaultSave=async function(value){if(native()){if(!WTNative.storeSecret(value))throw Error('VAULT_WRITE_FAILED');return;}const iv=crypto.getRandomValues(new Uint8Array(12));const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(),new TextEncoder().encode(value));await write('sealed',{iv,data})};
 globalThis.wtAuthorize=function(url){if(native())WTNative.openAuthorization(url);else location.assign(url)};
})();
