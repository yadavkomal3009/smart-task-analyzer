// attach events and initialize UI
document.addEventListener('DOMContentLoaded', () => {
  // initial theme
  document.body.setAttribute('data-theme','light');

  // bind buttons
  document.getElementById('addTaskBtn').addEventListener('click', Tasks.addFromForm);
  document.getElementById('addBulkBtn').addEventListener('click', Tasks.addBulk);
  document.getElementById('exportBtn').addEventListener('click', Tasks.export);
  document.getElementById('importBtn').addEventListener('click', Tasks.promptImport);
  document.getElementById('clearAllBtn').addEventListener('click', Tasks.clearAll);
  document.getElementById('clearBtn').addEventListener('click', ()=>{ document.getElementById('t_title').value=''; document.getElementById('t_due').value=''; });

  document.getElementById('analyzeBtn').addEventListener('click', Analyze.run);
  document.getElementById('suggestBtn').addEventListener('click', Suggest.today);
  document.getElementById('testBackendBtn').addEventListener('click', async ()=>{
    // safe ping via POST
    try{
      const r = await fetch('/api/tasks/suggest/', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ tasks: [] }) });
      if(r.ok){ UI.showBackendStatus(true); } else { UI.showBackendStatus(false, 'HTTP ' + r.status); }
    }catch(e){ UI.showBackendStatus(false, e.message); }
  });

  // dark toggle
  document.getElementById('darkToggle').addEventListener('click', ()=>{
    const current = document.body.getAttribute('data-theme');
    document.body.setAttribute('data-theme', current === 'dark' ? 'light' : 'dark');
  });

  // initial render
  UI.renderTasks();
});
