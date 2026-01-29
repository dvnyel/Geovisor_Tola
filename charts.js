// Charts module: generate bar chart by counting unique values for an attribute
window.Charts = (function(){
  let chart = null;

  function countsByAttribute(fc, attr, filterFn){
    const map = new Map();
    const feats = (fc?.features)||[];
    for(const f of feats){
      if(filterFn && !filterFn(f)) continue;
      const v = f?.properties?.[attr];
      const key = (v===undefined || v===null || v==='') ? '(vacío)' : String(v);
      map.set(key, (map.get(key)||0)+1);
    }
    // Sort labels alphabetically (numeric aware)
    const entries = Array.from(map.entries()).sort((a,b)=> a[0].localeCompare(b[0],'es',{numeric:true}));
    const labels = entries.map(e=>e[0]);
    const data   = entries.map(e=>e[1]);
    return { labels, data };
  }

  function renderBar(labels, data){
    const ctx = document.getElementById('chart-canvas').getContext('2d');
    if(chart){ chart.destroy(); }
    chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Recuentos',
          data,
          backgroundColor: 'rgba(51, 136, 255, 0.6)',
          borderColor: 'rgba(51, 136, 255, 1)',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { ticks: { color: getTickColor() }, grid: { color: getGridColor() } },
          y: { beginAtZero: true, ticks: { color: getTickColor() }, grid: { color: getGridColor() } }
        },
        plugins: {
          legend: { labels: { color: getTickColor() } },
          tooltip: {}
        }
      }
    });
  }

  function getTickColor(){
    return document.body.classList.contains('dark') ? '#e5e7eb' : '#0f172a';
  }
  function getGridColor(){
    return document.body.classList.contains('dark') ? 'rgba(148,163,184,.25)' : 'rgba(0,0,0,.1)';
  }

  function generate(){
    const layerName = document.getElementById('cht-layer').value;
    const attr = document.getElementById('cht-attr').value;
    if(!layerName || !attr){ alert('Selecciona capa y atributo.'); return; }
    const fc = Registry.geojson(layerName);
    if(!fc){ alert('La capa no tiene datos aún.'); return; }
    const filterFn = Registry.getFilter(layerName);
    const { labels, data } = countsByAttribute(fc, attr, filterFn);
    if(!labels.length){ alert('No hay valores para graficar.'); return; }
    renderBar(labels, data);
  }

  function clear(){
    if(chart){ chart.destroy(); chart = null; }
    const ctx = document.getElementById('chart-canvas').getContext('2d');
    ctx.clearRect(0,0,ctx.canvas.width, ctx.canvas.height);
  }

  // if theme changes live, you could re-render
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', ()=>{});

  return { generate, clear };
})();
