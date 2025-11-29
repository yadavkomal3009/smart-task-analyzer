// util helpers
const Utils = {
  uid() {
    return 't-' + Date.now().toString(36) + Math.random().toString(36).slice(2,6);
  },

  toast(msg, time=1600) {
    // quick on-screen toast (non-blocking)
    const d=document.createElement('div');
    d.className='toasty';
    d.textContent=msg;
    Object.assign(d.style,{position:'fixed',right:'18px',bottom:'18px',padding:'10px 14px',background:'#083c5f',color:'#fff',borderRadius:'8px',zIndex:9999,boxShadow:'0 6px 16px rgba(0,0,0,0.2)'});
    document.body.appendChild(d);
    setTimeout(()=>d.remove(),time);
  },

  safeJSON(s, fallback=[]){
    try{ const p = JSON.parse(s); return p; } catch(e){ return fallback; }
  },

  formatDate(d) {
    if(!d) return '—';
    try{ const dt = new Date(d); if(isNaN(dt)) return d; return dt.toISOString().slice(0,10); } catch(e){ return d; }
  }
};

