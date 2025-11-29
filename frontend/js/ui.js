// UI rendering and small interactions
const UI = {
  renderTasks(){
    const box = document.getElementById('taskList');
    if(!tasks.length){
      box.innerHTML = '<div class="muted">No tasks yet — add one and I will judge gently.</div>';
      return;
    }
    box.innerHTML = tasks.map(t=>{
      const lvl = (t.importance>=8)?'high':(t.importance>=5?'medium':'low');
      return `
        <div class="task-item" data-id="${t.id}">
          <div>
            <div style="font-weight:800">${escapeHtml(t.title)}</div>
            <div class="meta">${Utils.formatDate(t.due_date)} · ${t.estimated_hours||'—'}h · id:${t.id}</div>
          </div>
          <div style="display:flex;gap:10px;align-items:center">
            <span class="badge ${lvl}">${lvl.toUpperCase()}</span>
            <button class="btn outline small" onclick="UI.removeTask('${t.id}')">Remove</button>
          </div>
        </div>`;
    }).join('');
    // make sortable
    try{
      Sortable.create(box, {
        animation:150,
        onEnd: evt=>{
          const from = evt.oldIndex, to = evt.newIndex;
          if(from===to) return;
          const moved = tasks.splice(from,1)[0];
          tasks.splice(to,0,moved);
          UI.renderTasks();
        }
      });
    }catch(e){}
  },

  removeTask(id){
    tasks = tasks.filter(t=>t.id!==id);
    UI.renderTasks();
  },

  showBackendStatus(ok, msg=''){
    const el = document.getElementById('backendStatus');
    el.classList.remove('hidden');
    el.style.background = ok ? 'linear-gradient(90deg,#eafff2,#f0fff9)' : '#ffecec';
    el.style.color = ok ? '#0a6a20' : '#7a1d1d';
    el.textContent = ok ? 'Backend Connected ✔ — API is listening and ready.' : `Backend Error ✖ — ${msg||'no response'}`;
    setTimeout(()=> el.classList.add('hidden'), 2800);
  },

  renderResults(list){
    document.getElementById('resultsSection').classList.remove('hidden');
    const out = document.getElementById('results');
    if(!Array.isArray(list) || !list.length){
      out.innerHTML = '<div class="muted">No results — try different tasks or strategy.</div>'; return;
    }
    out.innerHTML = list.map(r=>{
      const badge = (r.score>=70)?'high':(r.score>=40?'medium':'low');
      const explanation = r.explanation || (r.breakdown ? JSON.stringify(r.breakdown) : '');
      return `
        <div class="task-item" style="display:flex;flex-direction:row;justify-content:space-between;align-items:center">
          <div>
            <div style="font-weight:800">${escapeHtml(r.title)}</div>
            <div class="meta">${escapeHtml(explanation)}</div>
          </div>
          <div style="text-align:right">
            <div style="font-weight:900">${Number(r.score).toFixed(2)}</div>
            <div style="margin-top:6px"><span class="badge ${badge}">${badge.toUpperCase()}</span></div>
          </div>
        </div>`;
    }).join('');
    // render small chart
    try{ Timeline.renderChart(list); }catch(e){}
  }
};

// small helper to avoid HTML injection
function escapeHtml(s){
  if(!s) return '';
  return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}
