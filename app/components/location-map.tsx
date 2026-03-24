import { useEffect, useState } from "react";

type ReactLeafletModule = typeof import("react-leaflet");

type LocationMapProps = {
  latitude: number;
  longitude: number;
  zoom: number;
  location: string;
};

export function LocationMap({
  latitude,
  longitude,
  zoom,
  location,
}: LocationMapProps) {
  const [leaflet, setLeaflet] = useState<ReactLeafletModule | null>(null);

  useEffect(() => {
    let isMounted = true;

    void import("react-leaflet").then((module) => {
      if (isMounted) {
        setLeaflet(module);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  if (!leaflet) {
    return <div className="h-full w-full animate-pulse bg-[#eef1f3]" />;
  }

  const { CircleMarker, MapContainer, Popup, TileLayer } = leaflet;

  return (
    <MapContainer
      center={[latitude, longitude]}
      zoom={zoom}
      scrollWheelZoom={false}
      className="z-0 h-full w-full"
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />
      <CircleMarker
        center={[latitude, longitude]}
        radius={10}
        pathOptions={{
          color: "#005f98",
          weight: 3,
          fillColor: "#2aa7ff",
          fillOpacity: 0.6,
        }}
      >
        <Popup>
          {location} ({latitude.toFixed(4)}, {longitude.toFixed(4)})
        </Popup>
      </CircleMarker>
    </MapContainer>
  );
}
