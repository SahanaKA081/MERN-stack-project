import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import axios from 'axios';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet's default icon path issue in React
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Component to recenter the map dynamically
function ChangeView({ center, zoom }) {
  const map = useMap();
  map.setView(center, zoom);
  return null;
}

export default function App() {
  const [query, setQuery] = useState('');
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Default center (India)
  const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]);
  const [mapZoom, setMapZoom] = useState(5);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError('');

    try {
      // Assuming backend is running on 5000
      const response = await axios.get(`http://localhost:5000/api/search?query=${encodeURIComponent(query)}`);
      
      const results = response.data.data;
      setLocations(results);

      if (results.length > 0) {
        // Find the average center point of results or just use the first result
        setMapCenter([results[0].coordinates.lat, results[0].coordinates.lng]);
        setMapZoom(12);
      } else {
        setError('No heritage sites found for this location.');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch data. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      {/* Search Bar */}
      <form className="search-container" onSubmit={handleSearch}>
        <input 
          type="text" 
          className="search-input"
          placeholder="Search for a city in India (e.g., Bengaluru)..." 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" className="search-button" disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {/* Loading State */}
      {loading && (
        <div className="loading-overlay">
          <div className="spinner"></div>
          Finding heritage sites...
        </div>
      )}

      {/* Error Toast */}
      {error && (
        <div className="error-toast">
          {error}
        </div>
      )}

      {/* Map */}
      <MapContainer 
        center={mapCenter} 
        zoom={mapZoom} 
        className="map-container"
        zoomControl={false}
      >
        <ChangeView center={mapCenter} zoom={mapZoom} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {locations.map((loc) => (
          <Marker 
            key={loc.locationId} 
            position={[loc.coordinates.lat, loc.coordinates.lng]}
          >
            <Popup>
              <div className="popup-card">
                {loc.imageUrl && (
                  <img src={loc.imageUrl} alt={loc.name} className="popup-image" />
                )}
                <div className="popup-content">
                  <h3 className="popup-title">{loc.name}</h3>
                  <p className="popup-summary">{loc.summary || 'No description available.'}</p>
                  <div className="popup-source">Source: {loc.source}</div>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
