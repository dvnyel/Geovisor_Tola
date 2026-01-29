// Export module: export visible features to CSV (by capa activa)
window.Export = (function(){
  function activeLayerName(){
    try{
      const order = Registry.getOrder();
      for(let i = order.length - 1; i >= 0; i--){
        const name = order[i];
        const lyr = Registry.getLayer(name);
        if(lyr && window.MAP && window.MAP.hasLayer(lyr)){
          return name;
        }
      }
    }catch(e){ /* ignore */ }
    return null;
  }

  function collectFeatures(layer){
    const feats = [];
    layer.eachLayer(l => { if(l && l.feature && l.feature.properties){ feats.push(l.feature.properties); } });
    return feats;
  }

  function toCSVByName(layerName){
    const layer = Registry.getLayer(layerName);
    if(!layer){ alert('No hay capa visible para exportar.'); return; }
    const feats = collectFeatures(layer);
    if(!feats.length){ alert('No hay datos para exportar.'); return; }
    const headers = Object.keys(feats[0]);
    const rows = [headers.join(',')];
    feats.forEach(f => {
      rows.push(headers.map(h => `"${(f[h]??'').toString().replace(/"/g,'""')}"`).join(','));
    });
    const blob = new Blob([rows.join('\n')], {type:'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download = `${layerName}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  // Backward-compatible: if called without name, read current select
  function toCSV(){
    const sel = document.getElementById('exp-layer');
    const name = sel?.value || activeLayerName();
    if(!name){ alert('Seleccione una capa o active una capa visible para exportar.'); return; }
    toCSVByName(name);
  }

  function toCSVActive(){
    const name = activeLayerName();
    if(!name){ alert('No hay una capa activa visible para exportar.'); return; }
    // Also reflect the active in the UI select if present
    const sel = document.getElementById('exp-layer');
    if(sel){ sel.value = name; }
    toCSVByName(name);
  }

  return { toCSV, toCSVActive, activeLayerName };
})();
