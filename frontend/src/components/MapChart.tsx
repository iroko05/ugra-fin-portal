import React from 'react';
import { MapContainer, GeoJSON } from 'react-leaflet';
import { FeatureCollection, Polygon, Feature } from 'geojson';
import geoDataRaw from '../assets/khanty-mansiysk.json';

import 'leaflet/dist/leaflet.css';

const geoData = geoDataRaw as unknown as FeatureCollection<Polygon, { district: string }>;

function MapChart() {
  // Новые параметры: зум 5 позволяет вместить Березовский район полностью
  const centerUgra: [number, number] = [62.2, 73.5];
  const defaultZoom = 5;

  const defaultStyle = {
    fillColor: "#4F46E5",
    weight: 2,
    opacity: 1,
    color: '#ffffff',
    dashArray: '1',
    fillOpacity: 0.55
  };

  const onEachDistrict = (feature: Feature<Polygon, { district: string }>, layer: any) => {
    const districtName = feature.properties.district;

    layer.bindPopup(`
      <div style="font-family: sans-serif; font-size: 14px; padding: 2px;">
        <strong>${districtName}</strong>
      </div>
    `);

    layer.on({
      mouseover: (e: any) => {
        const target = e.target;
        target.setStyle({
          fillColor: "#10B981",
          fillOpacity: 0.8,
          weight: 2
        });
      },
      mouseout: (e: any) => {
        const target = e.target;
        target.setStyle(defaultStyle);
      },
      click: () => {
        console.log(`Выбран регион: ${districtName}`);
      }
    });
  };

  return (
    <div style={{ 
      height: "600px", 
      width: "100%", 
      borderRadius: "12px", 
      overflow: "hidden", 
      backgroundColor: "#ffffff",
      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" 
    }}>
      <MapContainer 
        center={centerUgra} 
        zoom={defaultZoom} 
        style={{ height: "100%", width: "100%", background: "transparent" }}
        
        // Ограничения для фиксации
        zoomControl={false}          
        dragging={false}             
        scrollWheelZoom={false}      
        doubleClickZoom={false}      
        boxZoom={false}              
        keyboard={false}             
        touchZoom={false}            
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