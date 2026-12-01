/* Shared transport and session handling for all PortHub games. */
(() => {
  const sessionKey='ph.auth.session.v1';
  const base='https://backend.porthub.fyi/v1';
  async function request(path,options={}){
    const token=localStorage.getItem(sessionKey);
    const response=await fetch(base+path,{...options,headers:{'content-type':'application/json',...(!options.anonymous&&token?{authorization:'Bearer '+token}:{}),...options.headers},signal:options.signal||AbortSignal.timeout(10000)});
    const data=await response.json().catch(()=>({}));
    if(!response.ok){
      if(response.status===401&&!options.anonymous&&token===localStorage.getItem(sessionKey)){localStorage.removeItem(sessionKey);window.dispatchEvent(new Event('ph-session-expired'));}
      const error=new Error(data.error||String(response.status));error.status=response.status;error.data=data;throw error;
    }
    return data;
  }
  window.PHGameCloud={base,request};
})();
