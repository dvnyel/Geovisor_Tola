// UI module: panels, toolbar, selects, order controls
window.UI = (function(){
  function init(){
    // Toolbar buttons -> open panels next to button
    document.querySelectorAll('#toolbar .btn[data-panel]').forEach(btn=>{
      btn.addEventListener('click', (e)=> openAt(btn, btn.dataset.panel));
    });
    // Export: bind CSV button to export the active (visible/topmost) layer
    const btnExport = document.getElementById('btn-export-csv');
    if(btnExport){
      btnExport.addEventListener('click', ()=> Export.toCSVActive());
    }
    // When opening the Export panel, preselect the active layer in the dropdown
    const btnOpenExportPanel = document.querySelector('#toolbar .btn[data-panel="panel-export"]');
    if(btnOpenExportPanel){
      btnOpenExportPanel.addEventListener('click', ()=> {
        try{
          const act = Export.activeLayerName?.();
          if(act){
            const sel = document.getElementById('exp-layer');
            if(sel){ sel.value = act; }
          }
        } catch(e){ /* noop */ }
      });
    }

    // Close buttons
    document.querySelectorAll('.panel .panel-close').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const panel = btn.closest('.panel');
        if(panel) hide(panel.id);
      });
    });
    // Basemap toggle
    document.getElementById('btn-basemap').addEventListener('click', ()=> Basemaps.toggle(window.MAP));
    // Print
    document.getElementById('btn-print').addEventListener('click', ()=> window.print());
  }

  function show(id){
    hideAll();
    const el = document.getElementById(id);
    if(el){ el.setAttribute('aria-hidden','false'); }
  }
  function hide(id){
    const el = document.getElementById(id);
    if(el){ el.setAttribute('aria-hidden','true'); }
  }
  function hideAll(){
    document.querySelectorAll('.panel').forEach(p=> p.setAttribute('aria-hidden','true'));
  }
  function toggle(id){
    const el = document.getElementById(id);
    if(!el) return;
    const isHidden = el.getAttribute('aria-hidden') !== 'false';
    if(isHidden) show(id); else hide(id);
  }
  function openAt(button, id){
    const el = document.getElementById(id);
    if(!el) return;
    const willOpen = el.getAttribute('aria-hidden') !== 'false';
    const isCenteredAttrs = (id === 'panel-attrs');
    hideAll();
    if(willOpen){
      if(isCenteredAttrs){ hideAll(); el.setAttribute('aria-hidden','false'); return; }
      if(button) button.classList.add('active');
      const r = button.getBoundingClientRect();
      el.style.top  = (r.top + window.scrollY) + 'px';
      el.style.left = (r.right + 12 + window.scrollX) + 'px';
      el.setAttribute('aria-hidden','false');
    }
  }

  // Layers list + order controls
  function buildLayersList(){
    const box = document.getElementById('layers-list');
    const names = Registry.names();
    const order = Registry.getOrder();
    const namesOrdered = order.length ? order : names;
    if(!namesOrdered.length){
      box.innerHTML = '<em>Sin capas registradas aún</em>';
      return;
    }
    box.innerHTML = '';
    namesOrdered.forEach((name, idx)=>{
      const row = document.createElement('div'); row.className='row'; row.style.alignItems='center';
      const chk = document.createElement('input'); chk.type='checkbox'; const lyrInit = Registry.getLayer(name); chk.checked = (lyrInit ? MAP.hasLayer(lyrInit) : false);
      chk.addEventListener('change', ()=>{
        const lyr = Registry.getLayer(name);
        if(!lyr) return;
        if(chk.checked) window.MAP.addLayer(lyr); else window.MAP.removeLayer(lyr);
      });
      const lbl = document.createElement('label'); lbl.textContent = name; lbl.style.margin='0 6px'; lbl.style.flex='1';
      const up = document.createElement('button'); up.textContent='🔼'; up.title='Subir'; up.className='btn outline'; up.style.padding='4px 8px';
      const dn = document.createElement('button'); dn.textContent='🔽'; dn.title='Bajar'; dn.className='btn outline'; dn.style.padding='4px 8px';
      up.addEventListener('click', ()=>{
        const arr = Registry.getOrder();
        const i = arr.indexOf(name);
        if(i>0){ const tmp = arr[i-1]; arr[i-1] = arr[i]; arr[i] = tmp; Registry.setOrder(arr); buildLayersList(); reorderLayersOnMap(); }
      });
      dn.addEventListener('click', ()=>{
        const arr = Registry.getOrder();
        const i = arr.indexOf(name);
        if(i>-1 && i < arr.length-1){ const tmp = arr[i+1]; arr[i+1] = arr[i]; arr[i] = tmp; Registry.setOrder(arr); buildLayersList(); reorderLayersOnMap(); }
      });
      row.appendChild(chk); row.appendChild(lbl); row.appendChild(up); row.appendChild(dn); box.appendChild(row);
    });
  }

  function fillLayerSelects(){
    const ids = ['sym-layer','flt-layer','exp-layer','cht-layer'];
    ids.forEach(id=>{
      const sel = document.getElementById(id);
      if(!sel) return;
      sel.innerHTML = '';
      Registry.names().forEach(name=>{
        const opt = document.createElement('option'); opt.value = name; opt.textContent = name; sel.appendChild(opt);
      });
    });
  }
  function fillAttributesSelect(selectId, layerName){
    const sel = document.getElementById(selectId);
    if(!sel) return;
    sel.innerHTML = '';
    const fc = Registry.geojson(layerName);
    const feat = fc?.features?.[0];
    if(!feat){ return; }
    Object.keys(feat.properties).forEach(attr=>{
      const opt = document.createElement('option'); opt.value = attr; opt.textContent = attr; sel.appendChild(opt);
    });
  }

  function reorderLayersOnMap(){
    const order = Registry.getOrder();
    order.forEach(name=>{
      const lyr = Registry.getLayer(name);
      if(!lyr) return;
      const on = window.MAP.hasLayer(lyr);
      if(on){ window.MAP.removeLayer(lyr); lyr.addTo(window.MAP); }
    });
  }

  return { init, show, hide, toggle, openAt, buildLayersList, fillLayerSelects, fillAttributesSelect, reorderLayersOnMap };
})();
