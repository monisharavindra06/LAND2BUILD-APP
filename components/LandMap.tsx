import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import WebView from "react-native-webview";
import { LandListing, Worker } from "@/constants/data";

type Marker = {
  lat: number;
  lng: number;
  color: string;
  title: string;
  subtitle: string;
  id: string;
};

type Props = {
  listings?: LandListing[];
  workers?: Worker[];
  height?: number;
};

const TYPE_COLORS: Record<string, string> = {
  residential: "#1A6B3C",
  commercial: "#2563EB",
  agricultural: "#D97706",
  industrial: "#7C3AED",
};

const WORKER_COLORS: Record<string, string> = {
  contractor: "#2563EB",
  labor: "#D97706",
  supplier: "#7C3AED",
};

function formatPrice(p: number): string {
  if (p >= 10000000) return `₹${(p / 10000000).toFixed(1)}Cr`;
  if (p >= 100000) return `₹${(p / 100000).toFixed(1)}L`;
  return `₹${p.toLocaleString()}`;
}

export function LandMap({ listings = [], workers = [], height = 400 }: Props) {
  const markers = useMemo<Marker[]>(() => {
    const lm = listings
      .filter((l) => l.lat && l.lng)
      .map((l) => ({
        lat: l.lat!,
        lng: l.lng!,
        color: TYPE_COLORS[l.type] ?? "#1A6B3C",
        title: l.title,
        subtitle: formatPrice(l.price) + " · " + l.location,
        id: l.id,
      }));
    const wm = workers
      .filter((w) => w.lat && w.lng)
      .map((w) => ({
        lat: w.lat!,
        lng: w.lng!,
        color: WORKER_COLORS[w.category] ?? "#2563EB",
        title: w.name,
        subtitle: w.specialty + " · " + w.distance + "km",
        id: w.id,
      }));
    return [...lm, ...wm];
  }, [listings, workers]);

  const centerLat = markers.length
    ? markers.reduce((s, m) => s + m.lat, 0) / markers.length
    : 12.9716;
  const centerLng = markers.length
    ? markers.reduce((s, m) => s + m.lng, 0) / markers.length
    : 77.5946;

  const markersJson = JSON.stringify(
    markers.map((m) => ({
      lat: m.lat,
      lng: m.lng,
      color: m.color,
      title: m.title,
      subtitle: m.subtitle,
    }))
  );

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body, #map { width: 100%; height: 100%; font-family: -apple-system, sans-serif; }
  .custom-popup .leaflet-popup-content-wrapper {
    border-radius: 10px;
    box-shadow: 0 4px 16px rgba(0,0,0,0.15);
    padding: 0;
    overflow: hidden;
  }
  .custom-popup .leaflet-popup-content {
    margin: 0;
    line-height: 1.4;
  }
  .popup-inner {
    padding: 10px 14px;
    min-width: 160px;
    max-width: 200px;
  }
  .popup-title {
    font-size: 13px;
    font-weight: 700;
    color: #1a1a1a;
    margin-bottom: 3px;
    word-wrap: break-word;
  }
  .popup-sub {
    font-size: 11px;
    color: #6b7280;
  }
  .leaflet-attribution-flag { display: none !important; }
</style>
</head>
<body>
<div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
var markers = ${markersJson};
var map = L.map('map', {
  zoomControl: true,
  attributionControl: true
}).setView([${centerLat}, ${centerLng}], markers.length > 1 ? 10 : 12);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap contributors',
  maxZoom: 19
}).addTo(map);

function createMarkerIcon(color) {
  return L.divIcon({
    className: '',
    html: '<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:' + color + ';border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);transform:rotate(-45deg);margin-top:-14px;margin-left:-14px;"></div>',
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -32]
  });
}

var bounds = [];
markers.forEach(function(m) {
  var icon = createMarkerIcon(m.color);
  var popup = '<div class="popup-inner"><div class="popup-title">' + m.title + '</div><div class="popup-sub">' + m.subtitle + '</div></div>';
  L.marker([m.lat, m.lng], { icon: icon })
    .bindPopup(popup, { className: 'custom-popup', closeButton: false })
    .addTo(map);
  bounds.push([m.lat, m.lng]);
});

if (bounds.length > 1) {
  map.fitBounds(bounds, { padding: [40, 40] });
} else if (bounds.length === 1) {
  map.setView(bounds[0], 13);
}
</script>
</body>
</html>`;

  return (
    <View style={[styles.container, { height }]}>
      <WebView
        source={{ html }}
        style={styles.webview}
        scrollEnabled={false}
        javaScriptEnabled
        domStorageEnabled
        mixedContentMode="always"
        originWhitelist={["*"]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    borderRadius: 14,
    overflow: "hidden",
  },
  webview: {
    flex: 1,
    backgroundColor: "transparent",
  },
});
