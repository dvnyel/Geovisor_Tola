// Basemaps module: handles switching base layers
window.Basemaps = (function(){
  const BASE = {
    osm: L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{ maxZoom:19, attribution:'© OpenStreetMap' }),
    esri: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{ maxZoom:19, attribution:'© Esri' })
  };
  let current = null;
  function addTo(map){
    current = BASE.osm;
    current.addTo(map);
  }
  function toggle(map){
    if(!current){ addTo(map); return; }
    map.removeLayer(current);
    current = (current === BASE.osm) ? BASE.esri : BASE.osm;
    current.addTo(map);
  }
  return { addTo, toggle };
})();
