const leaflet = {
  init() {
    // Check if map container exists
    const mapContainer = document.getElementById('map');
    if (!mapContainer) {
      return;
    }

    // Initialize the map
    // shortcut: mapa centrado no bairro Bethaville (Barueri/SP), sem marcador; colocar as coordenadas exatas da sede e um marcador quando confirmadas
    const leafletMap = L.map('map', { scrollWheelZoom: false }).setView([-23.5056, -46.8661], 15);

    // Add tile layer with better styling
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap',
      minZoom: 3,
    }).addTo(leafletMap);

    // Handle window resize for responsive design
    window.addEventListener('resize', () => {
      leafletMap.invalidateSize();
    });

    // Add zoom control
    leafletMap.zoomControl.setPosition('bottomright');
  },
};

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  leaflet.init();
});
