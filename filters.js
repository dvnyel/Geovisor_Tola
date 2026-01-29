// Filters module: simple attribute filter
window.Filters = (function(){
  function buildFilterFn(op, val, attr){
    const sval = String(val).toLowerCase();
    switch(op){
      case '=':  return f => String(f?.properties?.[attr]).toLowerCase() === sval;
      case '!=': return f => String(f?.properties?.[attr]).toLowerCase() !== sval;
      case '>':  return f => Number(f?.properties?.[attr]) > Number(val);
      case '<':  return f => Number(f?.properties?.[attr]) < Number(val);
      case 'contains': return f => String(f?.properties?.[attr]).toLowerCase().includes(sval);
      default: return null;
    }
  }
  function apply(){
    const layerName = document.getElementById('flt-layer').value;
    const attr = document.getElementById('flt-attr').value;
    const op   = document.getElementById('flt-op').value;
    const val  = document.getElementById('flt-val').value;
    if(!layerName || !attr){ alert('Selecciona capa y atributo.'); return; }
    const fc = Registry.geojson(layerName);
    if(!fc){ alert('La capa no tiene datos aún.'); return; }
    const fn = buildFilterFn(op, val, attr);
    Registry.setFilter(layerName, fn);
    const sym = Registry.getSymbology(layerName);
    if(sym){ Symbology.apply(layerName, sym.attr, sym.colors); }
    else {
      const data = fn ? {type:'FeatureCollection', features: fc.features.filter(fn)} : fc;
      const layer = L.geoJSON(data);
      const old = Registry.getLayer(layerName);
      const wasOn = old ? MAP.hasLayer(old) : true;
      if(old) MAP.removeLayer(old);
      Registry.setLayer(layerName, layer);
      if(wasOn) layer.addTo(MAP);
      UI.buildLayersList();
    }
  }
  function clear(){
    const layerName = document.getElementById('flt-layer').value;
    if(!layerName){ return; }
    Registry.setFilter(layerName, null);
    const fc = Registry.geojson(layerName);
    if(!fc){ return; }
    const sym = Registry.getSymbology(layerName);
    if(sym){ Symbology.apply(layerName, sym.attr, sym.colors); }
    else {
      const layer = L.geoJSON(fc);
      const old = Registry.getLayer(layerName);
      const wasOn = old ? MAP.hasLayer(old) : true;
      if(old) MAP.removeLayer(old);
      Registry.setLayer(layerName, layer);
      if(wasOn) layer.addTo(MAP);
      UI.buildLayersList();
    }
  }
  return { apply, clear };
})();
