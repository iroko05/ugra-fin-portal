import React, { useEffect } from 'react';
import { MapContainer, GeoJSON, useMap } from 'react-leaflet';
import L from 'leaflet'; // Импортируем Leaflet для расчета границ
import { FeatureCollection, Polygon } from 'geojson';
import geoDataRaw from '../assets/khanty-mansiysk.json';
import 'leaflet/dist/leaflet.css';

// Компонент для автоматического масштабирования
function FitBounds({ data }: { data: any }) {
  const map = useMap();
  
  useEffect(() => {
    if (data) {
      // Создаем слой из GeoJSON, чтобы получить его границы (bounds)
      const geoJsonLayer = L.geoJSON(data);
      map.fitBounds(geoJsonLayer.getBounds(), { padding: [0, 0] }); // padding добавляет немного отступа от краев
    }
  }, [map, data]);

  return null;
}

interface MapChartProps {
  onDistrictSelect: (districtName: string) => void;
}

const geoData = geoDataRaw as unknown as FeatureCollection<Polygon, { district: string }>;

function MapChart({ onDistrictSelect }: MapChartProps) {
  const defaultStyle = {
    fillColor: "#1e40af", 
    weight: 1.5,
    opacity: 1,
    color: '#ffffff',
    fillOpacity: 0.9 
  };

  const onEachDistrict = (feature: any, layer: any) => {
    layer.bindTooltip(feature.properties.district, { sticky: true });
    layer.on({
      mouseover: (e: any) => e.target.setStyle({ fillColor: "#1e3a8a", fillOpacity: 0.95 }),
      mouseout: (e: any) => e.target.setStyle(defaultStyle),
      click: () => onDistrictSelect(feature.properties.district)
    });
  };

  return (
    <div style={{ height: "600px", width: "100%", overflow: "hidden" }}>
      <MapContainer 
        style={{ 
          height: "100%", 
          width: "100%", 
          backgroundColor: "#f9fafb",
          backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
          backgroundSize: "20px 20px"
        }}
        zoomControl={false}
        dragging={false}
        scrollWheelZoom={false}
        doubleClickZoom={false}
        boxZoom={false}
        keyboard={false}
        touchZoom={false}
        attributionControl={false}
      >
        {/* Добавляем этот компонент, чтобы он сам подобрал зум */}
        <FitBounds data={geoData} />
        
        <GeoJSON 
          data={geoData} 
          style={defaultStyle}
          onEachFeature={onEachDistrict}
        />
      </MapContainer>
    </div>
  );
}

export default MapChart;