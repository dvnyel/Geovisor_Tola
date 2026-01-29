
// Data-driven loader that uses window.EMBED_DATA (bundled FeatureCollections) only.
(function(){
  function waitFor(pred, cb, tries=200){
    if (pred()) return cb();
    if (tries<=0) return;
    setTimeout(()=>waitFor(pred, cb, tries-1), 25);
  }
  const data = window.EMBED_DATA || {};
  if(!window.Registry){
    console.error("Registry not found. Cannot load layers.");
    return;
  }
  const names = Object.keys(data);

  function titleFromKey(k){ return (k||'').replace(/_/g,' ').toUpperCase(); }

  function detectGeomType(fc){
    const f = (fc.features||[]).find(x=>x && x.geometry);
    const t = (f && f.geometry && f.geometry.type || '').toLowerCase();
    if(t.includes('point')) return 'point';
    if(t.includes('line')) return 'line';
    return 'polygon';
  }

  function styleFor(g){
    if(g === 'point') return null;
    if(g === 'line') return { color:'#3388ff', weight:2 };
    return { color:'#111', weight:1, fillColor:'#3388ff', fillOpacity:0.35 };
  }

  function buildLayer(fc, geomType){
    const opts = {
      onEachFeature: (feature, layer)=>{
        const rows = Object.entries(feature.properties||{}).map(([k,v])=>`<tr><th>${k}</th><td>${v??''}</td></tr>`).join('');
        layer.bindPopup(`<div class="popup"><table class="popup-table">${rows}</table></div>`, { maxWidth: 360 });
      }
    };
    const st = styleFor(geomType);
    if(st) opts.style = ()=> st;
    if(geomType === 'point'){
      opts.pointToLayer = (f, latlng)=> L.circleMarker(latlng, { radius:6, color:'#3388ff', fillColor:'#3388ff', fillOpacity:0.35 });
    }
    return L.geoJSON(fc, opts);
  }

  // Register providers so Symbology/Filters can re-render on demand
  const providers = {};
  names.forEach(k=> providers[titleFromKey(k)] = ()=> data[k]);

  // If the original Registry is the module from registry.js, we can't mutate its private providers.
  // So we replace the global API with a wrapper that proxies to our data.
  const _layers = {}; const _sym = {}; const _filters = {}; const _order = [];
  window.Registry = {
    names: ()=> Object.keys(providers),
    has: (n)=> providers.hasOwnProperty(n),
    geojson: (n)=> {
      const fc = providers[n] ? providers[n]() : null;
      const fn = _filters[n] || null;
      if(!fc) return null;
      if(!fn) return fc;
      return { type:'FeatureCollection', features: (fc.features||[]).filter(fn) };
    },
    setLayer: (n, l)=> { _layers[n] = l; if(!_order.includes(n)) _order.push(n); },
    getLayer: (n)=> _layers[n],
    setSymbology: (n, d)=> { _sym[n] = d; },
    getSymbology: (n)=> _sym[n],
    setFilter: (n, fn)=> { _filters[n] = fn; },
    getFilter: (n)=> _filters[n] || null,
    getOrder: ()=> _order.slice(),
    setOrder: (arr)=> { _order.length = 0; arr.forEach(x=>_order.push(x)); }
  };

  function addAll(){
  let limiteLayer = null;
  names.forEach(k=>{
    const name = titleFromKey(k);
    const fc = data[k];
    const g = detectGeomType(fc);
    const layer = buildLayer(fc, g);
    window.Registry.setLayer(name, layer);
    // NO agregar por defecto, excepto LÍMITE MUNICIPAL
    if(/LIMITE\s+MUNICIPAL/i.test(name)) {
      layer.addTo(window.MAP);
      limiteLayer = layer;
    }
  });
  // Ajustar vista a LÍMITE MUNICIPAL si existe y tiene geometría
  try {
    if(limiteLayer){
      const b = limiteLayer.getBounds();
      if(b && b.isValid()) window.MAP.fitBounds(b, { padding:[30,30] });
    }
  } catch(e){ /* ignore */ }
  UI.buildLayersList?.();
  UI.fillLayerSelects?.();
  UI.fillAttributesSelect?.();
  UI.reorderLayersOnMap?.();
}


  if(document.readyState === 'complete' || document.readyState === 'interactive'){
    waitFor(()=> window.MAP && window.UI && window.EMBED_DATA, addAll);
  } else {
    document.addEventListener('DOMContentLoaded', ()=> waitFor(()=> window.MAP && window.UI && window.EMBED_DATA, addAll));
  }
})();
