// small Chart.js wrapper to draw a bar of scores
const Timeline = {
  chart: null,
  renderChart(list){
    const canvas = document.getElementById('resultsChart');
    if(!canvas) return;
    const labels = list.map(i=>i.title);
    const scores = list.map(i=>Number(i.score || 0));
    if(this.chart) this.chart.destroy();
    this.chart = new Chart(canvas.getContext('2d'), {
      type:'bar',
      data:{ labels, datasets:[{ label:'Priority score', data:scores, backgroundColor:'rgba(10,106,173,0.85)' }]},
      options:{ responsive:true, plugins:{ legend:{ display:false } }, scales:{ y:{ beginAtZero:true, max:100 } } }
    });
  }
};
