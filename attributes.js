
// Attributes table module
(function(){
  const PAGE_SIZE = 100;
  let state = { layer: null, features: [], page: 0, headers: [] };
  function el(id){ return document.getElementById(id); }
  function listLayers(){
    if(!window.Registry || !Registry.names) return [];
    const names = Registry.names();
    const order = (Registry.getOrder && Registry.getOrder()) || [];
    return (order.length ? order : names);
  }
  function loadLayerGeoJSON(name){
    if(!window.Registry) return null;
    if(Registry.geojson) return Registry.geojson(name);
    const layer = Registry.getLayer && Registry.getLayer(name);
    try{ if(layer && layer.toGeoJSON) return layer.toGeoJSON(); }catch(e){}
    return null;
  }
  function fillLayerSelect(){
    const sel = el('attrs-layer'); if(!sel) return;
    sel.innerHTML = '';
    const layers = listLayers();
    if(!layers.length){
      const opt = document.createElement('option');
      opt.value = ''; opt.textContent = '— Sin capas registradas —';
      sel.appendChild(opt); return;
    }
    layers.forEach(name=>{ const opt = document.createElement('option'); opt.value = name; opt.textContent = name; sel.appendChild(opt); });
    sel.value = layers[0];
  }
  function computeHeaders(features){
    const keys = new Set();
    features.forEach(f=>{ const props = (f && f.properties) || {}; Object.keys(props).forEach(k=> keys.add(k)); });
    return Array.from(keys);
  }
  function filterFeatures(features, query){
    if(!query) return features; const q = query.toLowerCase();
    return features.filter(f=> Object.values(f.properties||{}).some(v => String(v).toLowerCase().includes(q)));
  }
  function renderTable(){
    const wrap = el('attrs-table'), meta = el('attrs-meta'); if(!wrap) return;
    wrap.innerHTML = '';
    const query = (el('attrs-search')?.value || '').trim();
    const filtered = filterFeatures(state.features, query);
    const total = filtered.length; const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    state.page = Math.min(state.page, pages - 1);
    const start = state.page * PAGE_SIZE; const slice = filtered.slice(start, start + PAGE_SIZE);
    const table = document.createElement('div'); table.className = 'attrs-grid'; table.style.setProperty('--attrs-cols', String(state.headers.length));
    const head = document.createElement('div'); head.className = 'attrs-row attrs-head';
    const idxH = document.createElement('div'); idxH.className = 'attrs-cell attrs-idx'; idxH.textContent = '#'; head.appendChild(idxH);
    state.headers.forEach(h=>{ const cell = document.createElement('div'); cell.className='attrs-cell'; cell.textContent=h; head.appendChild(cell); });
    table.appendChild(head);
    slice.forEach((feat, i)=>{
      const row = document.createElement('div'); row.className='attrs-row';
      const idx = document.createElement('div'); idx.className='attrs-cell attrs-idx'; idx.textContent=String(start+i+1); row.appendChild(idx);
      state.headers.forEach(h=>{ const cell = document.createElement('div'); cell.className='attrs-cell'; const val=(feat.properties||{})[h]; const text=(val===undefined||val===null)?'':String(val); cell.textContent=text; cell.title=text; row.appendChild(cell); });
      table.appendChild(row);
    });
    wrap.appendChild(table);
    if(meta){ meta.textContent = total ? `Mostrando ${start+1}-${start+slice.length} de ${total} registros (página ${state.page+1}/${pages})` : 'Sin registros para mostrar'; }
    const prev = el('attrs-prev'), next = el('attrs-next');
    if(prev){ prev.disabled = (state.page <= 0); }
    if(next){ next.disabled = (state.page >= pages - 1); }
  }
  function loadSelectedLayer(){
    const name = el('attrs-layer')?.value; if(!name) return;
    state.layer = name; const fc = loadLayerGeoJSON(name); const feats = (fc && fc.features) || [];
    state.features = feats; state.headers = computeHeaders(feats); state.page = 0; renderTable();
  }
  function attachEvents(){
    const sel = el('attrs-layer'); if(sel) sel.addEventListener('change', loadSelectedLayer);
    const search = el('attrs-search'); if(search) search.addEventListener('input', ()=>{ state.page=0; renderTable(); });
    const prev = el('attrs-prev'), next = el('attrs-next');
    if(prev) prev.addEventListener('click', ()=>{ state.page = Math.max(0, state.page-1); renderTable(); });
    if(next) next.addEventListener('click', ()=>{ const total = filterFeatures(state.features, (el('attrs-search')?.value||'').trim()).length; const pages = Math.max(1, Math.ceil(total / PAGE_SIZE)); state.page = Math.min(pages-1, state.page+1); renderTable(); });
  }
  function init(){ if(!document.getElementById('panel-attrs')) return; fillLayerSelect(); attachEvents(); loadSelectedLayer(); }
  document.addEventListener('DOMContentLoaded', ()=> setTimeout(init, 250));
})();
