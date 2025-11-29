const Suggest = {
  async today(){
    if(!tasks.length){ alert('Add tasks so I have something to suggest!'); return; }

    try{
      const res = await fetch('/api/tasks/suggest/', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ tasks, top_n: 3 })
      });
      if(!res.ok){
        UI.showBackendStatus(false, 'HTTP ' + res.status);
        alert('Suggest failed: ' + res.status);
        return;
      }
      const data = await res.json();
      const top = data.top || [];
      // adapt top to UI format
      const adapted = top.map(t=>({
        title: t.title || t.name || '(no title)',
        score: t.score || (t.score===0?0: (t.priority||0)),
        explanation: (t.choice_reasons ? t.choice_reasons.join('; ') : (t.explanation || ''))
      }));
      UI.renderResults(adapted);
      UI.showBackendStatus(true);
    }catch(err){
      console.error(err);
      UI.showBackendStatus(false, err.message);
      alert('Cannot contact backend for suggestions.');
    }
  }
};
