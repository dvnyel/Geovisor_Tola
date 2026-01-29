// Registry module: centralizes layers metadata and Leaflet layer refs.
window.Registry = (function(){
  // Data providers (plug your data/*.js here later)
  const providers = {
    // Example:
    // USOS: () => window.usos,
    // VIAS: () => window.vias,
  };

  // Leaflet layer references
  const layers = {};     // { name: L.GeoJSON }
  const symbology = {};  // { name: { attr, colors } }
  const filters = {};    // { name: activeFilterFunction | null }
  const order = [];      // drawing order (array of layer names, first = bottom)

  function names(){ return Object.keys(providers); }
  function has(name){ return providers.hasOwnProperty(name); }
  function geojson(name){ return providers[name] ? providers[name]() : null; }
  function setLayer(name, layer){ layers[name] = layer; if(!order.includes(name)) order.push(name); }
  function getLayer(name){ return layers[name]; }
  function setSymbology(name, data){ symbology[name] = data; }
  function getSymbology(name){ return symbology[name]; }
  function setFilter(name, fn){ filters[name] = fn; }
  function getFilter(name){ return filters[name] || null; }
  function getOrder(){ return order.slice(); }
  function setOrder(arr){ order.length = 0; arr.forEach(n=>order.push(n)); }

  return { names, has, geojson, setLayer, getLayer, setSymbology, getSymbology, setFilter, getFilter, getOrder, setOrder };
})();
