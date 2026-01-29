// Grid module: simple graticule with toggle
window.Grid = (function(){
  let layer = null;
  function ensure(map){
    if(layer) return layer;
    layer = new (L.LayerGroup.extend({
      options:{ interval:0.01, color:'#666', weight:0.5, opacity:.8, showLabel:true },
      onAdd(m){ this._map = m; this._draw(); m.on('moveend', this._draw, this); },
      onRemove(m){ m.off('moveend', this._draw, this); this.clearLayers(); },
      _draw(){
        const m=this._map; this.clearLayers();
        const b=m.getBounds(), i=this.options.interval;
        const s=Math.floor(b.getSouth()/i)*i, n=Math.ceil(b.getNorth()/i)*i,
              w=Math.floor(b.getWest()/i)*i,  e=Math.ceil(b.getEast()/i)*i;
        for(let lat=s; lat<=n; lat+=i){
          L.polyline([[lat,w],[lat,e]], this.options).addTo(this);
          if(this.options.showLabel){
            L.marker([lat,w],{icon:L.divIcon({className:'graticule-label',html:lat.toFixed(4),iconAnchor:[-2,10]})}).addTo(this);
          }
        }
        for(let lng=w; lng<=e; lng+=i){
          L.polyline([[s,lng],[n,lng]], this.options).addTo(this);
          if(this.options.showLabel){
            L.marker([n,lng],{icon:L.divIcon({className:'graticule-label',html:lng.toFixed(4),iconAnchor:[5,-2]})}).addTo(this);
          }
        }
      }
    }))();
    return layer;
  }
  function toggle(map){
    const lyr = ensure(map);
    if(map.hasLayer(lyr)) map.removeLayer(lyr); else lyr.addTo(map);
    updateButton();
  }
  function isOn(map){
    const lyr = ensure(map);
    return map.hasLayer(lyr);
  }
  function updateButton(){
    const btn = document.getElementById('btn-grid');
    if(!btn) return;
    if(isOn(window.MAP)){
      btn.classList.remove('outline');
      btn.textContent = 'GRILLA: ON';
    }else{
      btn.classList.add('outline');
      btn.textContent = 'GRILLA';
    }
  }
  return { toggle, updateButton };
})();
