// In-memory task store used by frontend
let tasks = [];

const Tasks = {
  addFromForm(){
    const title = document.getElementById('t_title').value.trim();
    if(!title){ alert('Please enter a title — the task genie needs a name 😊'); return; }
    const t = {
      id: Utils.uid(),
      title,
      due_date: document.getElementById('t_due').value || null,
      estimated_hours: Number(document.getElementById('t_est').value) || null,
      importance: Number(document.getElementById('t_imp').value) || 5,
      dependencies: (document.getElementById('t_deps').value || '').split(',').map(s=>s.trim()).filter(Boolean)
    };
    tasks.unshift(t);
    UI.renderTasks();
    Utils.toast('Task added 👍');
    // clear minimal form fields (optional)
    document.getElementById('t_title').value='';
  },

  addBulk(){
    const txt = document.getElementById('bulkInput').value.trim();
    if(!txt){ alert('Paste a JSON array first — or whisper it to the keyboard'); return; }
    const arr = Utils.safeJSON(txt, null);
    if(!Array.isArray(arr)){ alert('Bulk must be an array of tasks'); return; }
    arr.forEach(x=>{
      x.id = x.id || Utils.uid();
      x.dependencies = x.dependencies || [];
      tasks.unshift(x);
    });
    UI.renderTasks();
    Utils.toast('Bulk added 🎉');
    document.getElementById('bulkInput').value = '';
  },

  export(){
    const data = JSON.stringify(tasks, null, 2);
    navigator.clipboard.writeText(data);
    Utils.toast('Tasks copied to clipboard 😉');
  },

  promptImport(){
    const json = prompt('Paste tasks JSON here');
    if(!json) return;
    const arr = Utils.safeJSON(json, null);
    if(!Array.isArray(arr)){ alert('Invalid JSON'); return; }
    arr.forEach(x=>{ x.id = x.id || Utils.uid(); x.dependencies = x.dependencies || []; tasks.unshift(x); });
    UI.renderTasks();
    Utils.toast('Imported ✔');
  },

  clearAll(){
    if(!confirm('Clear all tasks? This is dramatic but reversible if you re-import.')) return;
    tasks = [];
    UI.renderTasks();
  }
};
