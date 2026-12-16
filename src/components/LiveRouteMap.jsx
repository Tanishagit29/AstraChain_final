import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  MapPin, Navigation, Truck, Play, Pause, RotateCw, ExternalLink,
  Maximize2, Minimize2, ShieldCheck,
  Fuel, Clock, AlertTriangle, Gauge, ZoomIn, ZoomOut,
  BellRing, Smartphone, Moon, Sun
} from 'lucide-react';
import { api } from '../api/client';

export const LOCATION_COORDINATES = {
  'Mumbai Central Port': { lat: 18.9690, lng: 72.8444, type: 'Central Depot', city: 'Mumbai' },
  'Mumbai Central': { lat: 18.9690, lng: 72.8444, type: 'City Depot', city: 'Mumbai' },
  'Mumbai Andheri Store': { lat: 19.1197, lng: 72.8468, type: 'Retail Store', city: 'Mumbai' },
  'Mumbai Bandra Outlet': { lat: 19.0596, lng: 72.8295, type: 'Retail Store', city: 'Mumbai' },
  'Navi Mumbai Vashi Hub': { lat: 19.0771, lng: 73.0027, type: 'Logistics Hub', city: 'Navi Mumbai' },
  'Thane Cold Storage': { lat: 19.2183, lng: 72.9781, type: 'Cold Storage', city: 'Thane' },
  'Thane East': { lat: 19.2183, lng: 72.9781, type: 'Depot', city: 'Thane' },
  'Thane Ghodbunder Store': { lat: 19.2571, lng: 72.9789, type: 'Retail Store', city: 'Thane' },
  'Pune Logistics Hub': { lat: 18.5204, lng: 73.8567, type: 'Regional Hub', city: 'Pune' },
  'Pune North Hub': { lat: 18.6204, lng: 73.8167, type: 'Distribution Center', city: 'Pune' },
  'Pune Kothrud Store': { lat: 18.5074, lng: 73.8077, type: 'Retail Store', city: 'Pune' },
  'Pune Viman Nagar Outlet': { lat: 18.5679, lng: 73.9143, type: 'Retail Store', city: 'Pune' },
  'Nashik Warehouse': { lat: 19.9975, lng: 73.7898, type: 'Warehouse', city: 'Nashik' },
  'Nashik City Center': { lat: 19.9975, lng: 73.7898, type: 'Retail Center', city: 'Nashik' },
  'Satara Warehouse': { lat: 17.6805, lng: 73.9917, type: 'Fulfillment Center', city: 'Satara' },
  'Kolhapur Distribution': { lat: 16.7050, lng: 74.2433, type: 'Distribution Center', city: 'Kolhapur' },
  'Solapur Distribution': { lat: 17.6599, lng: 75.9064, type: 'Distribution Hub', city: 'Solapur' },
  'Aurangabad Depot': { lat: 19.8762, lng: 75.3433, type: 'Regional Depot', city: 'Aurangabad' },
  'Surat Port Depot': { lat: 21.1702, lng: 72.8311, type: 'Coastal Depot', city: 'Surat' },
  'Nagpur Park': { lat: 21.1458, lng: 79.0882, type: 'Logistics Park', city: 'Nagpur' },
};

export const TRAFFIC_INCIDENTS = [
  {
    id: 'TOL-01',
    name: 'Vashi Toll Plaza',
    lat: 19.0620,
    lng: 72.9850,
    status: 'HEAVY',
    delay: '+8 min',
    speed: '18 km/h',
    description: 'Busy truck lanes at toll plaza. Bypass route suggested.',
  },
  {
    id: 'GHT-01',
    name: 'Khandala Ghat (NH-48)',
    lat: 18.7550,
    lng: 73.3750,
    status: 'MODERATE',
    delay: 'Slow zone',
    speed: '35 km/h',
    description: 'Steep hill speed limit in effect for heavy trucks.',
  },
  {
    id: 'TOL-02',
    name: 'Khalapur Toll',
    lat: 18.8250,
    lng: 73.2850,
    status: 'MODERATE',
    delay: '+4 min',
    speed: '38 km/h',
    description: 'Minor queue at expressway toll entry.',
  },
  {
    id: 'TOL-03',
    name: 'Talegaon Exit',
    lat: 18.7300,
    lng: 73.6800,
    status: 'CLEAR',
    delay: 'Clear',
    speed: '72 km/h',
    description: 'All lanes open and moving smoothly.',
  },
  {
    id: 'CON-01',
    name: 'Ghodbunder Flyover',
    lat: 19.2450,
    lng: 72.9700,
    status: 'HEAVY',
    delay: '+14 min',
    speed: '14 km/h',
    description: 'Road work reducing traffic to 2 lanes.',
  },
];

export const FLEET_VEHICLES = [
  {
    truckId: 'MH-04-JK-4821',
    driver: 'Rajesh Kumar',
    vehicleType: 'Cold-Chain Truck',
    cargo: 'Fresh Milk & Dairy',
    origin: 'Mumbai Central Port',
    stops: ['Pune Logistics Hub', 'Nashik Warehouse'],
    temp: '+3.2°C',
    fuelLevel: 78,
    speed: 68,
    fuelSavedLiters: 18.4,
    fuelSavedInr: 1850,
    co2AbatedKg: 49.3,
  },
  {
    truckId: 'MH-12-PQ-9102',
    driver: 'Suresh Patil',
    vehicleType: 'Deep-Freezer Truck',
    cargo: 'Frozen Produce & Ice Cream',
    origin: 'Nashik Warehouse',
    stops: ['Thane Cold Storage', 'Mumbai Andheri Store'],
    temp: '-18.2°C',
    fuelLevel: 62,
    speed: 54,
    fuelSavedLiters: 14.2,
    fuelSavedInr: 1420,
    co2AbatedKg: 38.1,
  },
  {
    truckId: 'MH-46-AB-3301',
    driver: 'Amit Shinde',
    vehicleType: 'Heavy Cargo Truck',
    cargo: 'Grains & Rice Staples',
    origin: 'Pune North Hub',
    stops: ['Solapur Distribution', 'Satara Warehouse'],
    temp: '+25.8°C',
    fuelLevel: 85,
    speed: 62,
    fuelSavedLiters: 24.0,
    fuelSavedInr: 2400,
    co2AbatedKg: 64.3,
  },
  {
    truckId: 'MH-02-CD-5541',
    driver: 'Vikram Singh',
    vehicleType: 'Fast Produce Van',
    cargo: 'Fresh Mangoes & Fruit',
    origin: 'Surat Port Depot',
    stops: ['Mumbai Central Port', 'Navi Mumbai Vashi Hub'],
    temp: '+7.4°C',
    fuelLevel: 71,
    speed: 70,
    fuelSavedLiters: 31.0,
    fuelSavedInr: 3100,
    co2AbatedKg: 83.1,
  },
];

export default function LiveRouteMap({
  origin = 'Mumbai Central Port',
  stops = ['Pune Logistics Hub', 'Nashik Warehouse'],
  optimizedSequence = null,
  naiveSequence = null,
  truckId = 'MH-04-JK-4821',
  distanceSavedKm = 0,
  savingsPct = 0,
  returnToOrigin = true,
  onSelectTruck = null,
}) {
  const [mapMode, setMapMode] = useState('roadmap'); // 'roadmap', 'dark', 'embed'
  const [showTraffic, setShowTraffic] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [simSpeed, setSimSpeed] = useState(1);
  const [progress, setProgress] = useState(0.18);
  const [selectedStop, setSelectedStop] = useState(null);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [phonePushStatus, setPhonePushStatus] = useState(null);
  const [arrivalSent, setArrivalSent] = useState(false);
  const mapContainerRef = useRef(null);

  const currentVehicle = useMemo(() => {
    return (
      FLEET_VEHICLES.find((v) => v.truckId === truckId) || {
        truckId,
        driver: 'Rajesh Kumar',
        vehicleType: 'Delivery Truck',
        cargo: 'Store Inventory',
        origin,
        stops,
        temp: '+3.2°C',
        fuelLevel: 76,
        speed: 64,
        fuelSavedLiters: Math.max(12, Math.round((distanceSavedKm || 35) / 5.2)),
        fuelSavedInr: Math.max(1200, Math.round((distanceSavedKm || 35) * 18)),
        co2AbatedKg: Math.max(32, Math.round(((distanceSavedKm || 35) / 5.2) * 2.68)),
      }
    );
  }, [truckId, origin, stops, distanceSavedKm]);

  const activeSequence = useMemo(() => {
    if (optimizedSequence && optimizedSequence.length > 0) {
      return optimizedSequence;
    }
    const safeStops = Array.isArray(stops) ? stops : [];
    const seq = [origin, ...safeStops];
    if (returnToOrigin && seq.length > 1) seq.push(origin);
    return seq;
  }, [optimizedSequence, origin, stops, returnToOrigin]);

  const routePoints = useMemo(() => {
    return activeSequence.map((name) => {
      const coord = LOCATION_COORDINATES[name] || { lat: 19.0760, lng: 72.8777, type: 'Stop', city: 'Maharashtra' };
      return { name, lat: coord.lat, lng: coord.lng, type: coord.type, city: coord.city };
    });
  }, [activeSequence]);

  const naivePoints = useMemo(() => {
    if (!naiveSequence || naiveSequence.length === 0) return [];
    return naiveSequence.map((name) => {
      const coord = LOCATION_COORDINATES[name] || { lat: 19.0760, lng: 72.8777 };
      return { name, lat: coord.lat, lng: coord.lng };
    });
  }, [naiveSequence]);

  const bounds = useMemo(() => {
    if (routePoints.length === 0) return { minLat: 18, maxLat: 20, minLng: 72, maxLng: 75 };
    const lats = routePoints.map((p) => p.lat);
    const lngs = routePoints.map((p) => p.lng);

    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    const latPad = Math.max((maxLat - minLat) * 0.24, 0.4);
    const lngPad = Math.max((maxLng - minLng) * 0.24, 0.4);

    return {
      minLat: minLat - latPad,
      maxLat: maxLat + latPad,
      minLng: minLng - lngPad,
      maxLng: maxLng + lngPad,
    };
  }, [routePoints]);

  const width = 840;
  const height = 460;

  const project = (lat, lng) => {
    const x = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * width;
    const y = ((bounds.maxLat - lat) / (bounds.maxLat - bounds.minLat)) * height;
    return { x, y };
  };

  const svgPathData = useMemo(() => {
    if (routePoints.length < 2) return '';
    return routePoints
      .map((p, idx) => {
        const { x, y } = project(p.lat, p.lng);
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [routePoints, bounds]);

  const naiveSvgPathData = useMemo(() => {
    if (naivePoints.length < 2) return '';
    return naivePoints
      .map((p, idx) => {
        const { x, y } = project(p.lat, p.lng);
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [naivePoints, bounds]);

  // Moving truck simulation
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        const step = 0.0025 * simSpeed;
        const next = prev + step;
        if (prev < 0.985 && next >= 0.985) {
          api.notifyRouteArrival({
            truck_id: currentVehicle?.truckId || 'MH-04-JK-4821',
            origin: currentVehicle?.origin || origin,
            destination: (currentVehicle?.stops && currentVehicle.stops[0]) || stops[0] || 'Pune Logistics Hub',
            fuel_saved: currentVehicle?.fuelSavedLiters || 14.2,
            co2_saved: currentVehicle?.co2AbatedKg || 38.0,
          }).catch(() => {});
        }
        return next > 1 ? 0 : next;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [isPlaying, simSpeed, currentVehicle, origin, stops]);

  const truckPos = useMemo(() => {
    if (routePoints.length < 2) return { x: 420, y: 230, heading: 0, toStop: 'Destination', speed: 64, distCoveredPct: 0, etaNextMinutes: 35 };

    const totalSegments = routePoints.length - 1;
    const segProgress = progress * totalSegments;
    const segIdx = Math.min(Math.floor(segProgress), totalSegments - 1);
    const subT = segProgress - segIdx;

    const p1 = project(routePoints[segIdx].lat, routePoints[segIdx].lng);
    const p2 = project(routePoints[segIdx + 1].lat, routePoints[segIdx + 1].lng);

    const x = p1.x + (p2.x - p1.x) * subT;
    const y = p1.y + (p2.y - p1.y) * subT;

    const angleRad = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    const heading = (angleRad * 180) / Math.PI;

    const isTrafficSlowdown = subT > 0.3 && subT < 0.55;
    const currentSpeed = isTrafficSlowdown ? 38 : Math.round(62 + Math.sin(progress * 20) * 6);
    const etaNextMinutes = Math.max(4, Math.round((1 - subT) * 52));

    return {
      x,
      y,
      heading,
      toStop: routePoints[segIdx + 1].name,
      speed: currentSpeed,
      distCoveredPct: Math.round(progress * 100),
      etaNextMinutes,
    };
  }, [routePoints, progress, bounds]);

  const googleMapsUrl = useMemo(() => {
    if (activeSequence.length < 2) return 'https://www.google.com/maps';
    const originEnc = encodeURIComponent(activeSequence[0] + ', Maharashtra, India');
    const destEnc = encodeURIComponent(activeSequence[activeSequence.length - 1] + ', Maharashtra, India');
    const waypoints = activeSequence.slice(1, activeSequence.length - 1);
    const waypointsEnc = waypoints.map((w) => encodeURIComponent(w + ', Maharashtra, India')).join('|');

    return `https://www.google.com/maps/dir/?api=1&origin=${originEnc}&destination=${destEnc}${
      waypointsEnc ? `&waypoints=${waypointsEnc}` : ''
    }&travelmode=driving`;
  }, [activeSequence]);

  const handleSendToPhone = async () => {
    setPhonePushStatus('sending');
    try {
      await api.testPhoneNotification();
      setPhonePushStatus('sent');
      setTimeout(() => setPhonePushStatus(null), 3500);
    } catch {
      setPhonePushStatus(null);
    }
  };

  const handleMarkDelivered = async () => {
    try {
      await api.notifyRouteArrival({
        truck_id: currentVehicle?.truckId || 'MH-04-JK-4821',
        origin: currentVehicle?.origin || origin,
        destination: (currentVehicle?.stops && currentVehicle.stops[0]) || stops[0] || 'Pune Logistics Hub',
        fuel_saved: currentVehicle?.fuelSavedLiters || 14.2,
        co2_saved: currentVehicle?.co2AbatedKg || 38.0,
      });
      setArrivalSent(true);
      setTimeout(() => setArrivalSent(false), 3500);
    } catch (e) {
      console.warn('Arrival alert failed:', e);
    }
  };

  const toggleFullscreen = () => {
    if (!mapContainerRef.current) return;
    if (!document.fullscreenElement) {
      mapContainerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const isDark = mapMode === 'dark';
  const mapBg = isDark ? 'bg-[#0a0f1d]' : 'bg-[#f1f5f9]';
  const roadStroke = isDark ? '#1e293b' : '#cbd5e1';

  return (
    <div
      ref={mapContainerRef}
      className={`glass-card rounded-2xl overflow-hidden border border-outline-variant/80 shadow-xl flex flex-col relative ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none bg-surface' : ''
      }`}
    >
      {/* Simple Top Bar: Active Truck & Clean Controls */}
      <div className="p-3 bg-surface-container-low/95 border-b border-outline-variant/60 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <Navigation className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-on-surface text-[13px]">
                {truckId} · {currentVehicle.driver}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Tracking
              </span>
            </div>
            <p className="text-[11px] text-on-surface-variant">
              {currentVehicle.cargo} · {activeSequence.length - 1} stops
              {distanceSavedKm > 0 && (
                <span className="text-emerald-400 font-semibold ml-1.5">
                  ({distanceSavedKm} km shorter route)
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Essential Controls Only */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="bg-surface-container-high/70 p-0.5 rounded-xl border border-outline-variant flex items-center text-[11px]">
            <button
              onClick={() => setMapMode('roadmap')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                mapMode !== 'embed' ? 'bg-primary text-on-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Route Map
            </button>
            <button
              onClick={() => setMapMode('embed')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                mapMode === 'embed' ? 'bg-primary text-on-primary font-bold shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Google Maps
            </button>
          </div>

          {mapMode !== 'embed' && (
            <button
              onClick={() => setMapMode(isDark ? 'roadmap' : 'dark')}
              className="p-1.5 rounded-lg bg-surface-container-high text-on-surface-variant hover:text-on-surface border border-outline-variant cursor-pointer"
              title={isDark ? 'Switch to Light Map' : 'Switch to Dark Map'}
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          )}

          <button
            onClick={() => setShowTraffic(!showTraffic)}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${
              showTraffic
                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 font-bold'
                : 'bg-surface-container-high text-on-surface-variant border-outline-variant'
            }`}
            title="Show or hide road traffic conditions"
          >
            <span className={`w-2 h-2 rounded-full ${showTraffic ? 'bg-emerald-400' : 'bg-on-surface-variant/40'}`} />
            Traffic
          </button>

          <button
            onClick={handleSendToPhone}
            disabled={phonePushStatus === 'sending'}
            className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold px-2.5 py-1 rounded-xl text-[11px] flex items-center gap-1 transition-all cursor-pointer disabled:opacity-50"
            title="Send route alert to driver's phone"
          >
            <Smartphone className="w-3 h-3" />
            <span>{phonePushStatus === 'sending' ? 'Sending…' : phonePushStatus === 'sent' ? 'Sent to Phone!' : 'Notify Phone'}</span>
          </button>

          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 font-bold px-2.5 py-1 rounded-xl text-[11px] flex items-center gap-1 transition-all"
            title="Open directions in Google Maps"
          >
            <span>Directions</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Map Area */}
      <div className={`relative w-full ${isFullscreen ? 'h-[calc(100vh-115px)]' : 'h-[430px]'} overflow-hidden select-none`}>
        {mapMode === 'embed' ? (
          <div className="w-full h-full relative">
            <iframe
              title="Google Maps Live Route View"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(
                activeSequence[0] + ', Maharashtra, India'
              )}&t=m&z=10&output=embed`}
            />
          </div>
        ) : (
          <div className={`w-full h-full ${mapBg} relative transition-colors duration-300 flex items-center justify-center overflow-hidden`}>
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-full object-cover"
              style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center' }}
            >
              <defs>
                <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#1a73e8" floodOpacity="0.45" />
                </filter>
                <filter id="pinShadow" x="-30%" y="-30%" width="160%" height="160%">
                  <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#000000" floodOpacity="0.35" />
                </filter>
              </defs>

              {/* Soft Background Map Grid */}
              <g stroke={roadStroke} strokeWidth="1" strokeDasharray="3,6" opacity="0.3">
                <line x1="0" y1="115" x2={width} y2="115" />
                <line x1="0" y1="230" x2={width} y2="230" />
                <line x1="0" y1="345" x2={width} y2="345" />
                <line x1="210" y1="0" x2="210" y2={height} />
                <line x1="420" y1="0" x2="420" y2={height} />
                <line x1="630" y1="0" x2="630" y2={height} />
              </g>

              {/* Coastline */}
              <path
                d="M 45 0 C 75 115, 55 230, 85 460 L 0 460 L 0 0 Z"
                fill={isDark ? '#091e36' : '#cfe6ff'}
                opacity={isDark ? '0.45' : '0.65'}
              />

              {/* Old Unoptimized Route (subtle dashed reference line) */}
              {naiveSvgPathData && (
                <path
                  d={naiveSvgPathData}
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="2"
                  strokeDasharray="6,6"
                  opacity="0.4"
                />
              )}

              {/* Subtle Traffic Highlight */}
              {showTraffic && svgPathData && (
                <g opacity="0.7" strokeLinecap="round">
                  <path d={svgPathData} fill="none" stroke="#10b981" strokeWidth="8" opacity="0.25" />
                  <path d={svgPathData} fill="none" stroke="#f59e0b" strokeWidth="8" strokeDasharray="70, 260" strokeDashoffset="140" opacity="0.65" />
                </g>
              )}

              {/* Best Route Polyline */}
              {svgPathData && (
                <g>
                  <path
                    d={svgPathData}
                    fill="none"
                    stroke={isDark ? '#0284c7' : '#ffffff'}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.85"
                  />
                  <path
                    d={svgPathData}
                    fill="none"
                    stroke="#1a73e8"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter="url(#routeGlow)"
                  />
                </g>
              )}

              {/* Traffic Delay Pins (Clickable for details) */}
              {showTraffic &&
                TRAFFIC_INCIDENTS.filter((inc) => inc.status !== 'CLEAR').map((inc) => {
                  const pt = project(inc.lat, inc.lng);
                  const isRed = inc.status === 'HEAVY';
                  const color = isRed ? '#ef4444' : '#f59e0b';

                  return (
                    <g
                      key={inc.id}
                      className="cursor-pointer transition-transform hover:scale-110"
                      onClick={() => {
                        setSelectedStop(null);
                        setSelectedIncident(inc);
                      }}
                      filter="url(#pinShadow)"
                    >
                      <circle cx={pt.x} cy={pt.y} r="7" fill={color} stroke="#ffffff" strokeWidth="1.5" />
                      <text x={pt.x} y={pt.y + 3} textAnchor="middle" className="fill-white font-bold text-[8px]">
                        !
                      </text>
                    </g>
                  );
                })}

              {/* Delivery Stop Pins */}
              {routePoints.map((p, idx) => {
                const { x, y } = project(p.lat, p.lng);
                const isOrigin = idx === 0;
                const isReturn = idx === routePoints.length - 1 && returnToOrigin && idx > 0;
                const isSelected = selectedStop === p.name;

                return (
                  <g
                    key={`${p.name}-${idx}`}
                    className="cursor-pointer transition-transform hover:scale-110"
                    onClick={() => {
                      setSelectedIncident(null);
                      setSelectedStop(p.name);
                    }}
                    filter="url(#pinShadow)"
                  >
                    {isOrigin && (
                      <circle cx={x} cy={y} r="15" fill="#10b981" opacity="0.2" className="animate-ping" />
                    )}

                    <path
                      d={`M ${x} ${y} 
                          C ${x - 11} ${y - 11}, ${x - 11} ${y - 26}, ${x} ${y - 26} 
                          C ${x + 11} ${y - 26}, ${x + 11} ${y - 11}, ${x} ${y} Z`}
                      fill={isOrigin ? '#10b981' : isReturn ? '#3b82f6' : '#ea4335'}
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                    <circle cx={x} cy={y - 17} r="5.5" fill="#ffffff" />
                    <text x={x} y={y - 14} textAnchor="middle" className="font-bold text-[8.5px] fill-slate-900">
                      {isOrigin ? 'Start' : isReturn ? '✓' : idx}
                    </text>

                    <g transform={`translate(${x}, ${y + 7})`}>
                      <rect
                        x="-48"
                        y="0"
                        width="96"
                        height="17"
                        rx="4"
                        fill={isDark ? '#0f172a' : '#ffffff'}
                        stroke={isSelected ? '#1a73e8' : isDark ? '#334155' : '#cbd5e1'}
                        strokeWidth={isSelected ? '2' : '1'}
                        opacity="0.95"
                      />
                      <text
                        x="0"
                        y="11.5"
                        textAnchor="middle"
                        className={`text-[9px] font-semibold ${isDark ? 'fill-slate-200' : 'fill-slate-800'}`}
                      >
                        {p.name.length > 15 ? p.name.substring(0, 13) + '…' : p.name}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* Moving Truck Icon */}
              <g transform={`translate(${truckPos.x}, ${truckPos.y}) rotate(${truckPos.heading})`}>
                <circle cx="0" cy="0" r="16" fill="#1a73e8" opacity="0.25" className="animate-ping" />
                <circle cx="0" cy="0" r="11" fill="#1a73e8" stroke="#ffffff" strokeWidth="2.5" filter="url(#pinShadow)" />
                <g transform="translate(-6.5, -6.5) scale(0.65)">
                  <path d="M1 3h15v13H1z M16 8h4l3 3v5h-7z" fill="#ffffff" />
                  <circle cx="5.5" cy="18.5" r="2.5" fill="#ffffff" />
                  <circle cx="18.5" cy="18.5" r="2.5" fill="#ffffff" />
                </g>
              </g>
            </svg>

            {/* Simple Zoom Controls */}
            <div className="absolute right-3 bottom-3 flex flex-col gap-1 z-20">
              <button
                onClick={() => setZoomLevel((z) => Math.min(z + 0.25, 2.2))}
                className="w-7 h-7 rounded-lg bg-surface/90 backdrop-blur-md border border-outline-variant shadow flex items-center justify-center text-on-surface hover:bg-surface-container-high cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setZoomLevel((z) => Math.max(z - 0.25, 0.75))}
                className="w-7 h-7 rounded-lg bg-surface/90 backdrop-blur-md border border-outline-variant shadow flex items-center justify-center text-on-surface hover:bg-surface-container-high cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Clean Live Truck Status Card (Top-Left) */}
            <div className="absolute top-3 left-3 bg-surface/95 backdrop-blur-xl border border-outline-variant/80 rounded-xl p-3 shadow-lg w-60 z-20 space-y-2 text-[11px]">
              <div className="flex items-center justify-between border-b border-outline-variant/40 pb-1.5">
                <span className="font-bold text-on-surface flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-primary" />
                  Live Truck Status
                </span>
                <span className="font-mono font-bold text-primary flex items-center gap-1">
                  <Gauge className="w-3 h-3" /> {truckPos.speed} km/h
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span>Heading to:</span>
                  <strong className="text-on-surface truncate max-w-[125px]">{truckPos.toStop}</strong>
                </div>
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span>Arrives in:</span>
                  <span className="text-primary font-bold flex items-center gap-1">
                    <Clock className="w-3 h-3" /> ~{truckPos.etaNextMinutes} min
                  </span>
                </div>
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span>Cargo Temp · Fuel:</span>
                  <span className="font-semibold text-on-surface flex items-center gap-1.5">
                    <span className="text-emerald-400">{currentVehicle.temp}</span> · <span>{currentVehicle.fuelLevel}%</span>
                  </span>
                </div>
              </div>

              <div className="pt-0.5">
                <div className="flex items-center justify-between text-[10px] text-on-surface-variant mb-1">
                  <span>Trip Progress</span>
                  <span className="font-bold text-primary">{truckPos.distCoveredPct}%</span>
                </div>
                <div className="w-full h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-emerald-400 transition-all duration-300"
                    style={{ width: `${truckPos.distCoveredPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Traffic Click Details */}
            {selectedIncident && (
              <div className="absolute top-3 right-3 bg-surface/95 backdrop-blur-xl border border-amber-500/40 rounded-xl p-3 shadow-xl max-w-xs z-30 text-[11px]">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-bold text-amber-400 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> {selectedIncident.name}
                  </span>
                  <button onClick={() => setSelectedIncident(null)} className="text-on-surface-variant hover:text-on-surface cursor-pointer">
                    ✕
                  </button>
                </div>
                <p className="text-on-surface-variant mb-1.5">{selectedIncident.description}</p>
                <div className="flex items-center justify-between font-mono text-[10px] pt-1 border-t border-outline-variant/40">
                  <span>Delay: <strong className="text-rose-400">{selectedIncident.delay}</strong></span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Bypass Ready
                  </span>
                </div>
              </div>
            )}

            {/* Stop Pin Click Details */}
            {selectedStop && !selectedIncident && (
              <div className="absolute top-3 right-3 bg-surface/95 backdrop-blur-xl border border-primary/40 rounded-xl p-3 shadow-xl max-w-xs z-30 text-[11px]">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-bold text-on-surface flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-primary" /> {selectedStop}
                  </span>
                  <button onClick={() => setSelectedStop(null)} className="text-on-surface-variant hover:text-on-surface cursor-pointer">
                    ✕
                  </button>
                </div>
                <p className="text-on-surface-variant mb-2">
                  {LOCATION_COORDINATES[selectedStop]?.type || 'Delivery Stop'} · {LOCATION_COORDINATES[selectedStop]?.city || 'Maharashtra'}
                </p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedStop + ', Maharashtra, India')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline flex items-center gap-1 font-semibold"
                >
                  View on Google Maps <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Simple Footer: Playback + Mark Delivered + Legend */}
      <div className="p-2.5 bg-surface-container-low/95 border-t border-outline-variant/60 flex items-center justify-between flex-wrap gap-2 text-[11px]">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="px-2.5 py-1 bg-primary text-on-primary rounded-lg hover:opacity-90 transition-all cursor-pointer flex items-center gap-1 font-bold"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            onClick={() => setProgress(0)}
            className="p-1.5 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high rounded-lg cursor-pointer"
            title="Restart Trip"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          <div className="bg-surface-container-high p-0.5 rounded-lg border border-outline-variant flex items-center font-mono text-[10px]">
            {[1, 2].map((spd) => (
              <button
                key={spd}
                onClick={() => setSimSpeed(spd)}
                className={`px-2 py-0.5 rounded cursor-pointer ${
                  simSpeed === spd ? 'bg-primary text-on-primary font-bold' : 'text-on-surface-variant'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>

          <input
            type="range"
            min="0"
            max="1"
            step="0.005"
            value={progress}
            onChange={(e) => setProgress(parseFloat(e.target.value))}
            className="w-24 sm:w-28 accent-primary cursor-pointer"
            title="Move truck along route"
          />

          <button
            onClick={handleMarkDelivered}
            className="bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-400 border border-cyan-500/30 font-bold px-2.5 py-1 rounded-lg text-[11px] flex items-center gap-1 transition-all cursor-pointer"
            title="Send 'Items Reached' alert to Notification Bell & Phone"
          >
            <BellRing className="w-3 h-3" />
            <span>{arrivalSent ? 'Alert Sent!' : 'Mark Delivered'}</span>
          </button>
        </div>

        {/* Clean 4-item Legend */}
        <div className="flex items-center gap-3 text-[11px] text-on-surface-variant flex-wrap">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Start
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /> Stop
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3.5 h-1 bg-[#1a73e8] inline-block rounded" /> Best Route
          </span>
          {showTraffic && (
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Traffic Delay
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
