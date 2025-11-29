// simple D3 dependency graph visualizer (small)
const Graph = {
  render(list){
    // build nodes and links from original task 'dependencies'
    const area = document.getElementById('graphArea');
    if(!area) return;
    area.innerHTML = ''; // clear
    const nodes = [];
    const idToNode = {};
    (list || tasks).forEach(t=>{
      const id = t.id || t.title;
      const node = { id, title: t.title || id };
      nodes.push(node);
      idToNode[id] = node;
    });
    const links = [];
    (list || tasks).forEach(t=>{
      const me = t.id || t.title;
      (t.dependencies || []).forEach(dep=>{
        if(idToNode[dep]) links.push({ source: me, target: dep });
      });
    });

    const width = area.clientWidth || 400;
    const height = 220;
    const svg = d3.select(area).append('svg').attr('width', width).attr('height', height);
    const sim = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id(d=>d.id).distance(70))
      .force('charge', d3.forceManyBody().strength(-160))
      .force('center', d3.forceCenter(width/2, height/2));

    const link = svg.append('g').selectAll('line').data(links).enter().append('line').attr('stroke','#999').attr('stroke-opacity',0.6);
    const node = svg.append('g').selectAll('circle').data(nodes).enter().append('circle').attr('r',9).attr('fill','#0a6aad').call(d3.drag()
      .on('start', d=>{ if(!d3.event.active) sim.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y;})
      .on('drag', d=>{ d.fx = d3.event.x; d.fy = d3.event.y;})
      .on('end', d=>{ if(!d3.event.active) sim.alphaTarget(0); d.fx = null; d.fy = null;}));

    const labels = svg.append('g').selectAll('text').data(nodes).enter().append('text').text(d=>d.title).attr('font-size',10).attr('dx',12).attr('dy',4);

    sim.on('tick', ()=> {
      link.attr('x1', d=>d.source.x).attr('y1', d=>d.source.y).attr('x2', d=>d.target.x).attr('y2', d=>d.target.y);
      node.attr('cx', d=>d.x).attr('cy', d=>d.y);
      labels.attr('x', d=>d.x).attr('y', d=>d.y);
    });
  }
};
