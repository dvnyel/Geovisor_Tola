
// Auto-loader to integrate window.EMBEDDED_LAYERS into the app, with full popups.
(function(){
  // Build a replacement Registry compatible with the UI and modules, but data-driven
  const prev = window.Registry;
  const _layers = {};     // name -> L.GeoJSON
  const _symbology = {};  // name -> { attr, colors }
  const _filters = {};    // name -> fn
  const _order = [];      // draw order
  const _providers = {};  // name -> ()=>FeatureCollection

  function names(){ return Object.keys(_providers); }
  function has(name){ return _providers.hasOwnProperty(name); }
  function geojson(name){ try { return _providers[name] ? _providers[name]() : null; } catch(e){ return null; } }
  function setLayer(name, layer){ _layers[name] = layer; if(!_order.includes(name)) _order.push(name); }
  function getLayer(name){ return _layers[name]; }
  function setSymbology(name, data){ _symbology[name] = data; }
  function getSymbology(name){ return _symbology[name]; }
  function setFilter(name, fn){ _filters[name] = fn; }
  function getFilter(name){ return _filters[name] || null; }
  function getOrder(){ return _order.slice(); }
  function setOrder(arr){ _order.length = 0; arr.forEach(n=>_order.push(n)); }

  window.Registry = { names, has, geojson, setLayer, getLayer, setSymbology, getSymbology, setFilter, getFilter, getOrder, setOrder };

  // Popup renderer for ALL fields
  function renderPopupAll(props){
    const rows = Object.entries(props||{}).map(([k,v])=>{
      const val = (v===null||v===undefined) ? '' : String(v);
      return `<tr><th>${k}</th><td>${val}</td></tr>`;
    }).join('');
    return `<div class="popup"><table class="popup-table">${rows}</table></div>`;
  }

  function bindPopupOnEach(entry){
    return function onEachFeature(feature, layer){
      const html = renderPopupAll(feature.properties||{});
      layer.bindPopup(html, { maxWidth: 360, autoPan: true, closeButton: true });
    };
  }

  function pointToLayer(entry){
    return function(f, latlng){
      if(entry.geomType === 'point'){
        const st = entry.style || { color:'#3388ff', weight:1, fillColor:'#3388ff', fillOpacity:0.35 };
        return L.circleMarker(latlng, Object.assign({ radius: 6 }, st));
      }
      return L.marker(latlng);
    };
  }

  function styleFor(entry){
    if(entry.geomType === 'polygon'){
      return (entry.style || { color:'#111', weight:1, fillColor:'#3388ff', fillOpacity:0.35 });
    }
    if(entry.geomType === 'line'){
      return (entry.style || { color:'#3388ff', weight:2 });
    }
    return undefined;
  }

  function buildLayer(entry, fc){
    const opts = { onEachFeature: bindPopupOnEach(entry) };
    const style = styleFor(entry);
    if(style) opts.style = () => style;
    opts.pointToLayer = pointToLayer(entry);
    return L.geoJSON(fc, opts);
  }

  function safeGlobal(name){
  try {
    if(window[name]!==undefined) return window[name];
    const alt1 = (name||'').toLowerCase();
    const alt2 = (name||'').toUpperCase();
    if(window[alt1]!==undefined) return window[alt1];
    if(window[alt2]!==undefined) return window[alt2];
    return undefined;
  } catch(e){ return undefined; }
} catch(e){ return undefined; } }

  function loadAll(){
    const list = (window.EMBEDDED_LAYERS || []);
    list.forEach(entry=>{
      const getFC = ()=> safeGlobal(entry.globalVar);
      const fc = getFC();
      if(!fc || fc.type !== 'FeatureCollection'){ return; }
      const name = entry.title || entry.id;
      _providers[name] = getFC;
      const layer = buildLayer(entry, fc);
      setLayer(name, layer);
      if(entry.visibleOnStart) layer.addTo(window.MAP);
    });

    // Refresh UI after registration
    if(window.UI){
      UI.buildLayersList?.();
      UI.fillLayerSelects?.();
      UI.fillAttributesSelect?.();
      UI.reorderLayersOnMap?.();
    }
  }

  // Run after map exists
  if(document.readyState === 'complete' || document.readyState === 'interactive'){
    setTimeout(loadAll, 0);
  } else {
    document.addEventListener('DOMContentLoaded', loadAll);
  }
})();
