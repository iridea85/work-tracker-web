// Promise bridge: no refresh credential or plaintext vault crosses this boundary.
(function(){
 const pending=new Map();let sequence=0;
 const session=Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join('');
 globalThis.wtNativeRequest=function(value){
  if(!globalThis.WTNative||typeof WTNative.nativeRequest!=='function')return Promise.reject(Error('NATIVE_UNAVAILABLE'));
  if(pending.size>=20)return Promise.reject(Error('NATIVE_BUSY'));
  const id='native_'+session+'_'+(++sequence);return new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>{pending.delete(id);reject(Error('NATIVE_TIMEOUT'));},270000);
   pending.set(id,{resolve,reject,timeout});WTNative.nativeRequest(id,value);
  });
 };
 globalThis.wtNativeResult=function(id,value){const task=pending.get(id);if(!task)return;pending.delete(id);clearTimeout(task.timeout);task.resolve(value);};
})();
