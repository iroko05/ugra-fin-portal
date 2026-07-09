import React from 'react';
import { MapContainer, GeoJSON } from 'react-leaflet';
import { FeatureCollection, Polygon, Feature } from 'geojson';
import geoDataRaw from '../assets/khanty-mansiysk.json';
// @ts-ignore
import 'leaflet/dist/leaflet.css';
interface MapChartProps {
  onDistrictSelect: (districtName: string) => void;
}

const geoData = geoDataRaw as unknown as FeatureCollection<Polygon, { district: string }>;

function MapChart({ onDistrictSelect }: MapChartProps) {
  const centerUgra: [number, number] = [62.2, 73.5];
  
  const defaultStyle = {
    fillColor: "#4F46E5",
    weight: 2,
    opacity: 1,
    color: '#ffffff',
    fillOpacity: 0.6
  };

  const onEachDistrict = (feature: Feature<Polygon, { district: string }>, layer: any) => {
    layer.on({
      mouseover: (e: any) => {
        e.target.setStyle({ fillColor: "#10B981", fillOpacity: 0.8 });
      },
      mouseout: (e: any) => {
        e.target.setStyle(defaultStyle);
      },
      click: () => {
        // ЛОГ ДЛЯ ОТЛАДКИ
        console.log("MapChart: Кликнули по району:", feature.properties.district);
        onDistrictSelect(feature.properties.district);
      }
    });
  };

  return (
    <div style={{ height: "500px", width: "100%", borderRadius: "12px", overflow: "hidden" }}>
      <MapContainer 
        center={centerUgra} 
        zoom={5} 
        style={{ height: "100%", width: "100%" }}
        zoomControl={false}
        dragging={false}
        scrollWheelZoom={false}
        doubleClickZoom={false}
        boxZoom={false}
        keyboard={false}
        touchZoom={false}
        attributionControl={false}
      >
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