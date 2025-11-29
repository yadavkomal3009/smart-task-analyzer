const Analyze = {
  async run(){
    if(!tasks.length){ alert('Add some tasks first!'); return; }

    const strategy = document.getElementById('strategy').value || 'smart_balance';
    try{
      const res = await fetch('/api/tasks/analyze/', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ tasks, strategy })
      });
      if(!res.ok){
        UI.showBackendStatus(false, 'HTTP ' + res.status);
        const txt = await res.text();
        console.error('Analyze error', res.status, txt);
        alert('Analyze failed: ' + res.status);
        return;
      }
      const data = await res.json();
      // backend returns { result: [...] }
      const list = data.result || [];
      UI.renderResults(list);
      UI.showBackendStatus(true);
    }catch(err){
      console.error(err);
      UI.showBackendStatus(false, err.message);
      alert('Cannot reach backend. Is Django running?');
    }
  }
};
