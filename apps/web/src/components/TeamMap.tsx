import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { api } from '../api/client';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface MapDevice {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  battery: number | null;
  lastSeenAt: string | null;
}

export default function TeamMap({ token, groupId }: { token: string; groupId: string }) {
  const [points, setPoints] = useState<MapDevice[]>([]);
  const headers = { Authorization: `Bearer ${token}` };

  async function load() {
    const devicesRes = await api.get('/devices', { params: { groupId }, headers });
    const results = await Promise.all(
      devicesRes.data.map(async (d: any) => {
        try {
          const r = await api.get(`/devices/${d.id}/latest`, { headers });
          if (!r.data.location) return null;
          return {
            id: d.id,
            name: d.name,
            latitude: r.data.location.latitude,
            longitude: r.data.location.longitude,
            battery: r.data.telemetry?.battery ?? null,
            lastSeenAt: r.data.lastSeenAt,
          };
        } catch {
          return null;
        }
      }),
    );
    setPoints(results.filter(Boolean) as MapDevice[]);
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 15000);
    return () => clearInterval(interval);
  }, [groupId]);

  const center: [number, number] = points.length > 0 ? [points[0].latitude, points[0].longitude] : [28.6139, 77.209];

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden', width: '100%', height: 480 }}>
      <MapContainer center={center} zoom={12} style={{ width: '100%', height: '100%' }}>
        <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {points.map((p) => (
          <Marker key={p.id} position={[p.latitude, p.longitude]}>
            <Popup>
              <strong>{p.name}</strong>
              <br />
              {p.battery !== null ? `?? ${p.battery}%` : ''}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
