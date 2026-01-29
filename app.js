// App bootstrap
(function(){
  // Create map
  const map = L.map('map', { zoomControl:true }).setView([1.5,-78.5], 12);
  try{ window.map = map; }catch(e){}
  window.MAP = map;

  // Basemap
  Basemaps.addTo(map);

  // Place toolbar just below the zoom controls
  function adjustToolbar(){
    const zoom = document.querySelector('.leaflet-control-zoom');
    const tb   = document.getElementById('toolbar');
    if(zoom && tb){
      const rect = zoom.getBoundingClientRect();
      tb.style.top  = (rect.bottom + 10) + 'px';
      tb.style.left = (rect.left) + 'px';
    }
  }
  map.whenReady(adjustToolbar);
  window.addEventListener('resize', adjustToolbar);

  // MiniMap (bottom-right)
  const mini = new L.Control.MiniMap(
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{minZoom:0,maxZoom:13,attribution:''}),
    { toggleDisplay:true, minimized:false, position:'bottomright' }
  ).addTo(map);

  // Live coords
  map.on('mousemove', e => {
    document.getElementById('coord').textContent = `Lat: ${e.latlng.lat.toFixed(5)} Lon: ${e.latlng.lng.toFixed(5)}`;
  });

  // Legend drag & collapse
  (function(){ 
    const legend = document.getElementById('legend');
    const header = document.getElementById('legend-header');
    const toggle = document.getElementById('legend-toggle');
    if(!legend || !header || !toggle) return;

    // Collapse/expand
    toggle.addEventListener('click', ()=>{
      legend.classList.toggle('collapsed');
      toggle.textContent = legend.classList.contains('collapsed') ? '+' : '−';
      toggle.title = legend.classList.contains('collapsed') ? 'Expandir' : 'Colapsar';
    });

    // Dragging
    let dragging = false, offsetX = 0, offsetY = 0;
    function onMouseDown(e){
      dragging = true;
      const rect = legend.getBoundingClientRect();
      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;
      // ensure absolute top/left positioning
      if(getComputedStyle(legend).bottom !== 'auto'){
        legend.style.top = rect.top + 'px';
        legend.style.left = rect.left + 'px';
        legend.style.bottom = 'auto';
      }
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
      e.preventDefault();
    }
    function onMouseMove(e){
      if(!dragging) return;
      const x = e.clientX - offsetX + window.scrollX;
      const y = e.clientY - offsetY + window.scrollY;
      legend.style.left = x + 'px';
      legend.style.top  = y + 'px';
    }
    function onMouseUp(){ dragging = false; document.removeEventListener('mousemove', onMouseMove); document.removeEventListener('mouseup', onMouseUp); }
    header.addEventListener('mousedown', onMouseDown);

  // Improved Theme toggle
  const btnMode = document.getElementById('btn-mode');
  function setModeLabel(){
    if(!btnMode) return;
    const isDark = document.body.classList.contains('dark');
    btnMode.textContent = isDark ? 'MODO: OSCURO' : 'MODO: CLARO';
  }
  function applyStoredTheme(){
    const t = localStorage.getItem('theme') || 'light';
    document.body.classList.toggle('dark', t === 'dark');
    setModeLabel();
  }
  function toggleTheme(){
    const isDark = document.body.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    setModeLabel();
  }
  // Bind once DOM is ready (script is at end, but be robust)
  if(btnMode){
    applyStoredTheme();
    btnMode.addEventListener('click', toggleTheme);
  } else {
    applyStoredTheme();
  }

})();

  // Initialize UI
  UI.init();
  UI.buildLayersList();
  UI.fillLayerSelects();

  // Symbology listeners
  const symLayerSel = document.getElementById('sym-layer');
  const symAttrSel  = document.getElementById('sym-attr');
  const symApplySingle = document.getElementById('sym-apply-single');
  const symSingleColor = document.getElementById('sym-single-color');
  const symModeSingle = document.getElementById('sym-mode-single');
  const symModeAttr   = document.getElementById('sym-mode-attr');
  const wrapSingle    = document.getElementById('sym-mode-single-wrap');
  const wrapAttr      = document.getElementById('sym-mode-attr-wrap');

  function updateSymModeUI(){
    const single = symModeSingle && symModeSingle.checked;
    if(wrapSingle) wrapSingle.classList.toggle('hidden', !single);
    if(wrapAttr)   wrapAttr.classList.toggle('hidden', single);
  }
  if(symModeSingle) symModeSingle.addEventListener('change', updateSymModeUI);
  if(symModeAttr)   symModeAttr.addEventListener('change', updateSymModeUI);
  updateSymModeUI();

  if(symLayerSel){
    symLayerSel.addEventListener('change', ()=> UI.fillAttributesSelect('sym-attr', symLayerSel.value));
  }
  if(symAttrSel){
    symAttrSel.addEventListener('change', ()=> {
      const lname = symLayerSel.value;
      const attr  = symAttrSel.value;
      if(lname && attr) Symbology.prepare(lname, attr);
    });
  }
  if(symApplySingle){
    symApplySingle.addEventListener('click', ()=> {
      const lname = symLayerSel.value;
      if(!lname){ alert('Selecciona una capa.'); return; }
      Symbology.applySingle(lname, symSingleColor ? symSingleColor.value : '#3388ff');
    });
  }

  
  // Charts
  const chtLayerSel = document.getElementById('cht-layer');
  const chtAttrSel  = document.getElementById('cht-attr');
  const btnChartGen = document.getElementById('btn-chart-generate');
  const btnChartClr = document.getElementById('btn-chart-clear');

  if(chtLayerSel){ chtLayerSel.addEventListener('change', ()=> UI.fillAttributesSelect('cht-attr', chtLayerSel.value)); }
  if(btnChartGen){ btnChartGen.addEventListener('click', ()=> Charts.generate()); }
  if(btnChartClr){ btnChartClr.addEventListener('click', ()=> Charts.clear()); }

  // Filters
  const fltLayerSel = document.getElementById('flt-layer');
  const fltAttrSel  = document.getElementById('flt-attr');
  const btnApply    = document.getElementById('btn-apply-filter');
  const btnClear    = document.getElementById('btn-clear-filter');
  if(fltLayerSel){ fltLayerSel.addEventListener('change', ()=> UI.fillAttributesSelect('flt-attr', fltLayerSel.value)); }
  if(btnApply){ btnApply.addEventListener('click', ()=> Filters.apply()); }
  if(btnClear){ btnClear.addEventListener('click', ()=> Filters.clear()); }

  // Grid toggle
  const btnGrid = document.getElementById('btn-grid');
  if(btnGrid){
    btnGrid.addEventListener('click', ()=> { Grid.toggle(map); });
    Grid.updateButton();
  }

  // Improved Theme toggle
  const btnMode = document.getElementById('btn-mode');
  function setModeLabel(){
    if(!btnMode) return;
    const isDark = document.body.classList.contains('dark');
    btnMode.textContent = isDark ? 'MODO: OSCURO' : 'MODO: CLARO';
  }
  function applyStoredTheme(){
    const t = localStorage.getItem('theme') || 'light';
    document.body.classList.toggle('dark', t === 'dark');
    setModeLabel();
  }
  function toggleTheme(){
    const isDark = document.body.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    setModeLabel();
  }
  // Bind once DOM is ready (script is at end, but be robust)
  if(btnMode){
    applyStoredTheme();
    btnMode.addEventListener('click', toggleTheme);
  } else {
    applyStoredTheme();
  }

})();
