// Symbology module: unique values styling + legend
window.Symbology = (function(){
  function uniqueValues(fc, attr){
    const s = new Set();
    (fc.features||[]).forEach(f=>{
      const v = f?.properties?.[attr];
      if(v!==undefined && v!==null && v!=='') s.add(String(v));
    });
    return Array.from(s).sort((a,b)=> a.localeCompare(b,'es',{numeric:true}));
  }
  function defaultColor(i){
    const base = ['#3388ff','#e63946','#2a9d8f','#f4a261','#e9c46a','#8d99ae','#06d6a0','#ef476f','#118ab2','#073b4c'];
    return base[i % base.length];
  }
  function buildPickers(layerName, attr){
    const fc = Registry.geojson(layerName);
    const values = uniqueValues(fc, attr);
    const wrap = document.getElementById('sym-values');
    wrap.innerHTML = '';
    const prev = Registry.getSymbology(layerName)?.colors || {};
    values.forEach((val,i)=>{
      const row = document.createElement('div'); row.className='row';
      const lbl = document.createElement('span'); lbl.textContent = val; lbl.style.flex='1';
      const inp = document.createElement('input'); inp.type='color'; inp.value = prev[val] || defaultColor(i);
      inp.addEventListener('input', ()=> apply(layerName, attr, readColors()) );
      row.appendChild(lbl); row.appendChild(inp); wrap.appendChild(row);
    });
    apply(layerName, attr, readColors());
  }
  function readColors(){
    const rows = Array.from(document.querySelectorAll('#sym-values .row'));
    const obj = {};
    rows.forEach(r=>{
      const key = r.firstChild.textContent;
      const color = r.querySelector('input[type=color]').value;
      obj[key] = color;
    });
    return obj;
  }
  function apply(layerName, attr, colorMap){
    const fc = Registry.geojson(layerName);
    if(!fc){ alert('La capa no tiene datos aún.'); return; }
    const activeFilter = Registry.getFilter(layerName);
    const data = activeFilter ? { type:'FeatureCollection', features: fc.features.filter(activeFilter) } : fc;
    const layer = L.geoJSON(data, {
      style: f => ({ color: colorMap[String(f?.properties?.[attr])] || '#3388ff', weight: 2, fillOpacity: 0.6 }),
      onEachFeature: (feature, l)=>{
        const rows = Object.entries(feature.properties||{}).map(([k,v])=>`<div><b>${k}:</b> ${v??''}</div>`).join('');
        l.bindPopup(rows);
      }
    });
    const old = Registry.getLayer(layerName);
    const wasOn = old ? MAP.hasLayer(old) : true;
    if(old) MAP.removeLayer(old);
    Registry.setLayer(layerName, layer);
    if(wasOn) layer.addTo(MAP);
    Registry.setSymbology(layerName, { attr, colors: {...colorMap} });
    Legend.update(layerName);
    UI.buildLayersList();
  }
  function applySingle(layerName, color){
    const fc = Registry.geojson(layerName);
    if(!fc){ alert('La capa no tiene datos aún.'); return; }
    const activeFilter = Registry.getFilter(layerName);
    const data = activeFilter ? { type:'FeatureCollection', features: fc.features.filter(activeFilter) } : fc;
    const layer = L.geoJSON(data, {
      style: () => ({ color: color || '#3388ff', weight: 2, fillOpacity: 0.6 }),
      onEachFeature: (feature, l)=>{
        const rows = Object.entries(feature.properties||{}).map(([k,v])=>`<div><b>${k}:</b> ${v??''}</div>`).join('');
        l.bindPopup(rows);
      }
    });
    const old = Registry.getLayer(layerName);
    const wasOn = old ? MAP.hasLayer(old) : true;
    if(old) MAP.removeLayer(old);
    Registry.setLayer(layerName, layer);
    if(wasOn) layer.addTo(MAP);
    Registry.setSymbology(layerName, { attr: null, colors: { 'color único': color } });
    Legend.update(layerName);
    UI.buildLayersList();
  }
  function prepare(layerName, attr){
    buildPickers(layerName, attr);
  }
  return { prepare, apply, applySingle };
})();

// Legend helper
window.Legend = (function(){
  function update(layerName){
    const box = document.getElementById('legend-items');
    const sym = Registry.getSymbology(layerName);
    if(!sym){ box.innerHTML = '<em>Sin simbología aplicada</em>'; return; }
    const entries = Object.entries(sym.colors);
    box.innerHTML = entries.length? '' : '<em>Sin simbología aplicada</em>';
    entries.forEach(([val,col])=>{
      const row = document.createElement('div');
      row.innerHTML = `<span style="display:inline-block;width:14px;height:14px;border-radius:4px;margin-right:6px;background:${col}"></span>${layerName} – <b>${sym.attr ?? '—'}</b> ${sym.attr ? '=' : ''} ${val}`;
      box.appendChild(row);
    });
  }
  return { update };
})();
