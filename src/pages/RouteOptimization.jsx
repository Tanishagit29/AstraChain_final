import React, { useState, useEffect } from 'react';
import PageHeader from '../components/PageHeader';
import KPICard from '../components/KPICard';
import StatusBadge from '../components/StatusBadge';
import LiveRouteMap, { FLEET_VEHICLES } from '../components/LiveRouteMap';
import { api } from '../api/client';
import { solveTwoOpt } from '../utils/routeCalculator';
import { fleetRoutes as fallbackRoutes } from '../data/mockData';
import {
  Route,
  Navigation,
  Fuel,
  Thermometer,
  Truck,
  Plus,
  X,
  Sparkles,
  ArrowRight,
  MapPin,
  Clock,
  TrendingDown,
  Leaf,
  Radio,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const FALLBACK_LOCATIONS = [
  'Mumbai Central Port', 'Pune Logistics Hub', 'Pune North Hub', 'Nashik Warehouse',
  'Thane Cold Storage', 'Solapur Distribution', 'Surat Port Depot', 'Nagpur Park',
  'Mumbai Andheri Store', 'Mumbai Bandra Outlet', 'Navi Mumbai Vashi Hub',
  'Pune Kothrud Store', 'Pune Viman Nagar Outlet', 'Thane Ghodbunder Store',
  'Kolhapur Distribution', 'Aurangabad Depot', 'Satara Warehouse',
];

const ROAD_TRAFFIC_CARDS = [
  {
    road: 'Mumbai–Pune Expressway',
    badge: 'Slow Zone',
    speed: '42 km/h',
    summary: 'Minor queue near Vashi Toll (+8 min). Bypass route active.',
    severity: 'warning',
  },
  {
    road: 'Nashik–Pune Highway',
    badge: 'Road Clear',
    speed: '68 km/h',
    summary: 'Traffic moving smoothly with no delays reported.',
    severity: 'success',
  },
  {
    road: 'Thane Ghodbunder Road',
    badge: 'Heavy Traffic',
    speed: '16 km/h',
    summary: 'Road work causing +14 min delay. Alternate route selected.',
    severity: 'danger',
  },
];

function SimpleRoutePlanner({ activeTruck, setActiveTruck }) {
  const [locations, setLocations] = useState(FALLBACK_LOCATIONS);
  const [truckId, setTruckId] = useState(activeTruck?.truckId || 'MH-04-JK-4821');
  const [origin, setOrigin] = useState(activeTruck?.origin || 'Mumbai Central Port');
  const [selectedStops, setSelectedStops] = useState(activeTruck?.stops || ['Pune Logistics Hub', 'Nashik Warehouse']);
  const [stopToAdd, setStopToAdd] = useState('');
  const [returnToOrigin, setReturnToOrigin] = useState(true);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showLegTable, setShowLegTable] = useState(false);

  const runOptimization = async (
    overrideStops = null,
    overrideOrigin = null,
    overrideTruckId = null,
    overrideReturn = returnToOrigin
  ) => {
    const stopsToUse = overrideStops || selectedStops;
    const originToUse = overrideOrigin || origin;
    const truckToUse = overrideTruckId || truckId;

    if (stopsToUse.length < 2) {
      setError('Please add at least 2 delivery stops to find the best route.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const res = await api.optimizeMultiStopRoute({
        truckId: truckToUse,
        origin: originToUse,
        stops: stopsToUse,
        returnToOrigin: overrideReturn,
      });

      if (res && res.optimized_sequence) {
        setResult(res);
      } else {
        const clientRes = solveTwoOpt(originToUse, stopsToUse, overrideReturn);
        clientRes.truck_id = truckToUse;
        setResult(clientRes);
      }
    } catch {
      const clientRes = solveTwoOpt(originToUse, stopsToUse, overrideReturn);
      clientRes.truck_id = truckToUse;
      setResult(clientRes);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runOptimization(selectedStops, origin, truckId, returnToOrigin);
  }, []);

  useEffect(() => {
    if (activeTruck) {
      setTruckId(activeTruck.truckId);
      const newOrigin = activeTruck.origin || origin;
      const newStops = activeTruck.stops && activeTruck.stops.length > 0 ? activeTruck.stops : selectedStops;
      setOrigin(newOrigin);
      setSelectedStops(newStops);
      runOptimization(newStops, newOrigin, activeTruck.truckId, returnToOrigin);
    }
  }, [activeTruck]);

  useEffect(() => {
    let isMounted = true;
    api.getKnownLocations().then((res) => {
      if (isMounted && Array.isArray(res) && res.length > 0) {
        setLocations(res);
      }
    });
    return () => { isMounted = false; };
  }, []);

  const availableToAdd = locations.filter((loc) => loc !== origin && !selectedStops.includes(loc));

  const addStop = () => {
    const next = stopToAdd || availableToAdd[0];
    if (next && !selectedStops.includes(next)) {
      const updated = [...selectedStops, next];
      setSelectedStops(updated);
      setStopToAdd('');
      runOptimization(updated, origin, truckId, returnToOrigin);
    }
  };

  const removeStop = (loc) => {
    const updated = selectedStops.filter((s) => s !== loc);
    setSelectedStops(updated);
    if (updated.length >= 2) {
      runOptimization(updated, origin, truckId, returnToOrigin);
    }
  };

  const handleTruckChange = (selectedId) => {
    const found = FLEET_VEHICLES.find((v) => v.truckId === selectedId);
    if (found) {
      setActiveTruck(found);
      setTruckId(found.truckId);
      setOrigin(found.origin);
      setSelectedStops(found.stops);
      runOptimization(found.stops, found.origin, found.truckId, returnToOrigin);
    } else {
      setTruckId(selectedId);
    }
  };

  const hours = result ? Math.floor((result.total_duration_minutes || 0) / 60) : 0;
  const mins = result ? (result.total_duration_minutes || 0) % 60 : 0;
  const fuelLiters = result?.fuel_saved_liters || (result ? (result.distance_saved_km / 5.2).toFixed(1) : 0);
  const co2Kg = result?.co2_abated_kg || (result ? (result.distance_saved_km * 0.52).toFixed(1) : 0);

  return (
    <div className="glass-panel rounded-xl overflow-hidden flex flex-col">
      <div className="p-lg border-b border-outline-variant bg-surface-container-low/50 flex justify-between items-center flex-wrap gap-sm">
        <div>
          <h3 className="font-title-md text-title-md font-bold text-on-surface flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Plan &amp; Track Your Delivery Route
          </h3>
          <p className="text-body-sm text-on-surface-variant mt-0.5">
            Pick a truck and your delivery stops — the AI automatically arranges the fastest, lowest-fuel order.
          </p>
        </div>
        <span className="text-[11px] font-medium text-emerald-400 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Live Traffic Included
        </span>
      </div>

      <div className="p-lg grid grid-cols-1 lg:grid-cols-3 gap-lg">
        {/* Step 1: Simple Form */}
        <div className="lg:col-span-1 space-y-md">
          <div>
            <label className="text-label-sm font-bold text-on-surface block mb-xs">1. Choose Truck</label>
            <select
              value={truckId}
              onChange={(e) => handleTruckChange(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-md py-sm text-body-md text-on-surface focus:ring-1 focus:ring-primary focus:border-primary"
            >
              {FLEET_VEHICLES.map((v) => (
                <option key={v.truckId} value={v.truckId}>
                  {v.truckId} — {v.driver}
                </option>
              ))}
            </select>
            {activeTruck && (
              <p className="text-[11px] text-on-surface-variant mt-1.5">
                Carrying <strong className="text-on-surface">{activeTruck.cargo}</strong> · Temp {activeTruck.temp}
              </p>
            )}
          </div>

          <div>
            <label className="text-label-sm font-bold text-on-surface block mb-xs">2. Starting Warehouse</label>
            <select
              value={origin}
              onChange={(e) => {
                const nextOrigin = e.target.value;
                setOrigin(nextOrigin);
                if (selectedStops.length >= 2) {
                  runOptimization(selectedStops, nextOrigin, truckId, returnToOrigin);
                }
              }}
              className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-md py-sm text-body-md text-on-surface focus:ring-1 focus:ring-primary focus:border-primary"
            >
              {locations.map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-label-sm font-bold text-on-surface block mb-xs">
              3. Stops to Visit ({selectedStops.length})
            </label>
            <div className="flex gap-xs mb-sm">
              <select
                value={stopToAdd}
                onChange={(e) => setStopToAdd(e.target.value)}
                className="flex-1 bg-surface-container-low border border-outline-variant rounded-lg px-sm py-xs text-body-sm text-on-surface focus:ring-1 focus:ring-primary focus:border-primary"
              >
                <option value="">Pick another stop…</option>
                {availableToAdd.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
              <button
                onClick={addStop}
                disabled={availableToAdd.length === 0}
                className="bg-primary text-on-primary font-bold rounded-lg px-sm py-xs hover:opacity-90 active:scale-95 transition-all disabled:opacity-40 cursor-pointer flex items-center gap-1 text-[12px]"
                title="Add stop"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>

            <div className="space-y-xs max-h-48 overflow-y-auto pr-1 scrollbar-thin">
              {selectedStops.map((loc, idx) => (
                <div key={loc} className="flex items-center justify-between bg-surface-container-low border border-outline-variant rounded-lg px-sm py-xs">
                  <span className="text-body-sm text-on-surface flex items-center gap-xs">
                    <span className="w-5 h-5 rounded-full bg-primary/15 text-primary text-[11px] font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="truncate max-w-[185px]">{loc}</span>
                  </span>
                  <button
                    onClick={() => removeStop(loc)}
                    className="text-on-surface-variant hover:text-error transition-colors cursor-pointer"
                    title="Remove stop"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {selectedStops.length === 0 && (
                <p className="text-label-sm text-on-surface-variant/60 italic">No stops added yet.</p>
              )}
            </div>
          </div>

          <label className="flex items-center gap-xs text-body-sm text-on-surface-variant cursor-pointer select-none">
            <input
              type="checkbox"
              checked={returnToOrigin}
              onChange={(e) => {
                const checked = e.target.checked;
                setReturnToOrigin(checked);
                runOptimization(selectedStops, origin, truckId, checked);
              }}
              className="accent-primary"
            />
            <span>Return back to starting warehouse</span>
          </label>

          {error && <p className="text-error text-label-sm">{error}</p>}

          <button
            onClick={() => runOptimization()}
            disabled={loading}
            className="w-full bg-primary text-on-primary font-bold rounded-lg px-md py-md text-label-md hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-xs disabled:opacity-60 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? 'Finding Best Route…' : 'Find Best Route'}
          </button>
        </div>

        {/* Step 2: Live Map & Simple Savings Summary */}
        <div className="lg:col-span-2 space-y-md">
          <LiveRouteMap
            origin={origin}
            stops={selectedStops}
            optimizedSequence={result?.optimized_sequence}
            naiveSequence={result?.naive_sequence}
            truckId={truckId}
            distanceSavedKm={result?.distance_saved_km || 0}
            savingsPct={result?.savings_pct || 0}
            returnToOrigin={returnToOrigin}
            onSelectTruck={handleTruckChange}
          />

          {result && (
            <div className="space-y-md animate-fade-in">
              {/* 3 Clear Result Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-sm">
                <div className="glass-card rounded-xl p-sm border border-outline-variant/50">
                  <p className="text-[11px] font-medium text-on-surface-variant">Total Trip &amp; Time</p>
                  <p className="font-bold text-on-surface text-title-md mt-0.5">
                    {result.total_distance_km} km · ~{hours}h {mins}m
                  </p>
                  <p className="text-[11px] text-on-surface-variant mt-0.5">
                    Instead of {result.naive_distance_km} km unoptimized
                  </p>
                </div>

                <div className="glass-card rounded-xl p-sm border border-emerald-500/25">
                  <p className="text-[11px] font-medium text-on-surface-variant">Distance &amp; Fuel Saved</p>
                  <p className="font-bold text-emerald-400 text-title-md mt-0.5 flex items-center gap-1">
                    <TrendingDown className="w-4 h-4" />
                    {result.distance_saved_km} km shorter (-{result.savings_pct}%)
                  </p>
                  <p className="text-[11px] text-primary font-semibold mt-0.5">
                    {fuelLiters} L fuel saved · ₹{result.fuel_saved_inr.toLocaleString()}
                  </p>
                </div>

                <div className="glass-card rounded-xl p-sm border border-outline-variant/50">
                  <p className="text-[11px] font-medium text-on-surface-variant">Cleaner Air Impact</p>
                  <p className="font-bold text-emerald-400 text-title-md mt-0.5 flex items-center gap-1">
                    <Leaf className="w-4 h-4" /> {co2Kg} kg CO₂ saved
                  </p>
                  <p className="text-[11px] text-on-surface-variant mt-0.5">
                    Less fuel burned on this trip
                  </p>
                </div>
              </div>

              {/* Simple Stop Order Strip */}
              <div className="glass-card rounded-xl p-md border border-outline-variant/50">
                <div className="flex items-center justify-between mb-sm flex-wrap gap-2">
                  <p className="text-label-sm font-bold text-on-surface">Best Order to Visit Stops</p>
                  <button
                    onClick={() => setShowLegTable(!showLegTable)}
                    className="text-[11px] font-semibold text-primary hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {showLegTable ? (
                      <>
                        <span>Hide Stop-by-Stop Breakdown</span>
                        <ChevronUp className="w-3.5 h-3.5" />
                      </>
                    ) : (
                      <>
                        <span>View Stop-by-Stop Breakdown ({result.legs?.length || 0} legs)</span>
                        <ChevronDown className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-xs">
                  {result.optimized_sequence.map((loc, idx) => (
                    <React.Fragment key={`${loc}-${idx}`}>
                      <div className="flex items-center gap-xs bg-surface-container-high/60 border border-outline-variant rounded-full px-sm py-xs">
                        <span className="w-5 h-5 rounded-full bg-primary text-on-primary text-[10px] font-bold flex items-center justify-center">
                          {idx === 0 ? 'S' : idx === result.optimized_sequence.length - 1 && returnToOrigin ? '✓' : idx}
                        </span>
                        <MapPin className="w-3.5 h-3.5 text-primary" />
                        <span className="text-label-sm text-on-surface font-medium">{loc}</span>
                      </div>
                      {idx < result.optimized_sequence.length - 1 && (
                        <ArrowRight className="w-4 h-4 text-on-surface-variant/50 shrink-0" />
                      )}
                    </React.Fragment>
                  ))}
                </div>

                {showLegTable && result.legs && (
                  <div className="mt-md pt-md border-t border-outline-variant/40 overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[12px]">
                      <thead>
                        <tr className="text-on-surface-variant border-b border-outline-variant/40">
                          <th className="py-1.5 pr-3">From → To</th>
                          <th className="py-1.5 pr-3">Distance</th>
                          <th className="py-1.5 pr-3">Est. Time</th>
                          <th className="py-1.5">Road Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant/25">
                        {result.legs.map((leg, idx) => (
                          <tr key={idx}>
                            <td className="py-2 pr-3 text-on-surface">
                              {leg.from_location} → <strong>{leg.to_location}</strong>
                            </td>
                            <td className="py-2 pr-3 font-mono text-on-surface">{leg.distance_km} km</td>
                            <td className="py-2 pr-3 font-mono text-on-surface flex items-center gap-1">
                              <Clock className="w-3 h-3 text-primary" /> {leg.duration_minutes} min
                            </td>
                            <td className="py-2">
                              <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                Clear Road
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RouteOptimization() {
  const [routes, setRoutes] = useState(fallbackRoutes);
  const [activeTruck, setActiveTruck] = useState(FLEET_VEHICLES[0]);
  const [rerouteStatus, setRerouteStatus] = useState(null);

  useEffect(() => {
    let isMounted = true;
    api.getRoutes().then((res) => {
      if (isMounted && Array.isArray(res) && res.length > 0) {
        setRoutes(
          res.map((r) => ({
            id: r.route_code || r.id,
            truckId: r.truckId || r.truck_id,
            driver: r.driver,
            origin: r.origin,
            destination: r.destination,
            status: r.status,
            eta: r.eta,
            temp: r.temp,
            fuelSaved: r.fuelSaved || r.fuel_saved || '₹0',
            risk: r.risk,
          }))
        );
      }
    });
    return () => { isMounted = false; };
  }, []);

  const handleSelectRouteRow = (route) => {
    const matched = FLEET_VEHICLES.find((v) => v.truckId === route.truckId);
    if (matched) {
      setActiveTruck(matched);
    } else {
      setActiveTruck({
        truckId: route.truckId,
        driver: route.driver,
        vehicleType: 'Delivery Truck',
        cargo: 'Cold Storage Goods',
        origin: route.origin,
        stops: [route.destination, 'Thane Cold Storage'],
        temp: route.temp,
        fuelLevel: 75,
        speed: 64,
        fuelSavedLiters: 16.5,
        fuelSavedInr: 1650,
        co2AbatedKg: 44.2,
      });
    }
    window.scrollTo({ top: 260, behavior: 'smooth' });
  };

  const handleAutoRerouteAll = () => {
    setRerouteStatus('optimizing');
    setTimeout(() => {
      setRerouteStatus('done');
      setTimeout(() => setRerouteStatus(null), 4000);
    }, 1000);
  };

  return (
    <div className="space-y-lg">
      <PageHeader
        title="Route Optimization"
        subtitle="Plan shorter delivery paths, track trucks live on the map, avoid traffic delays, and save fuel."
      />

      {/* 4 Easy-to-Understand Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-md">
        <KPICard title="Active Trucks" value="42" status="healthy" subtitle="All trucks tracked live" icon={Navigation} />
        <KPICard title="On-Time Routes" value="92.4%" delta="+3.6%" status="positive" subtitle="Best path automatically chosen" icon={Route} />
        <KPICard title="Fuel Saved" value="₹1.48M" delta="+18.2%" status="positive" subtitle="14,280 L diesel saved this month" icon={Fuel} />
        <KPICard title="Cleaner Air (CO₂)" value="38.2 T" delta="+14%" status="positive" subtitle="Emissions reduced by shorter trips" icon={Leaf} />
      </div>

      {/* Main Route Planner & Live Map */}
      <SimpleRoutePlanner activeTruck={activeTruck} setActiveTruck={setActiveTruck} />

      {/* Simple Highway Traffic Summary */}
      <div className="glass-panel rounded-xl overflow-hidden flex flex-col border border-outline-variant/60">
        <div className="p-md border-b border-outline-variant bg-surface-container-low/60 flex justify-between items-center flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-amber-400 animate-pulse" />
            <h3 className="font-title-sm text-title-sm font-bold text-on-surface">
              Live Road &amp; Traffic Updates
            </h3>
          </div>
          <button
            onClick={handleAutoRerouteAll}
            disabled={rerouteStatus === 'optimizing'}
            className="bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 font-bold px-3 py-1 rounded-lg text-[11px] flex items-center gap-1 cursor-pointer transition-all disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {rerouteStatus === 'optimizing'
                ? 'Updating Routes…'
                : rerouteStatus === 'done'
                ? 'Trucks Rerouted ✓'
                : 'Reroute Around Delays'}
            </span>
          </button>
        </div>

        <div className="p-md grid grid-cols-1 md:grid-cols-3 gap-md">
          {ROAD_TRAFFIC_CARDS.map((item, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-xl border flex flex-col justify-between ${
                item.severity === 'danger'
                  ? 'bg-rose-500/10 border-rose-500/30'
                  : item.severity === 'warning'
                  ? 'bg-amber-500/10 border-amber-500/30'
                  : 'bg-emerald-500/10 border-emerald-500/30'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="font-bold text-[13px] text-on-surface">{item.road}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    item.severity === 'danger'
                      ? 'bg-rose-500/20 text-rose-400'
                      : item.severity === 'warning'
                      ? 'bg-amber-500/20 text-amber-400'
                      : 'bg-emerald-500/20 text-emerald-400'
                  }`}
                >
                  {item.badge} ({item.speed})
                </span>
              </div>
              <p className="text-[12px] text-on-surface-variant">{item.summary}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Active Delivery Trucks Table */}
      <div className="glass-panel rounded-xl overflow-hidden flex flex-col">
        <div className="p-lg border-b border-outline-variant bg-surface-container-low/50 flex justify-between items-center flex-wrap gap-2">
          <div>
            <h3 className="font-title-md text-title-md font-bold text-on-surface">Active Delivery Trucks</h3>
            <p className="text-body-sm text-on-surface-variant">Click any truck to view its route on the live map above.</p>
          </div>
          <span className="text-label-sm text-primary font-medium flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Live Updates
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-high/30">
              <tr>
                <th className="px-lg py-md text-label-sm text-on-surface-variant uppercase">Truck &amp; Driver</th>
                <th className="px-lg py-md text-label-sm text-on-surface-variant uppercase">Route</th>
                <th className="px-lg py-md text-label-sm text-on-surface-variant uppercase">ETA</th>
                <th className="px-lg py-md text-label-sm text-on-surface-variant uppercase">Cargo Temp</th>
                <th className="px-lg py-md text-label-sm text-on-surface-variant uppercase">Fuel Saved</th>
                <th className="px-lg py-md text-label-sm text-on-surface-variant uppercase">Status</th>
                <th className="px-lg py-md text-label-sm text-on-surface-variant uppercase text-right">Map</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {routes.map((route) => {
                const isSelected = activeTruck?.truckId === route.truckId;
                return (
                  <tr
                    key={route.id}
                    onClick={() => handleSelectRouteRow(route)}
                    className={`hover:bg-surface-variant/20 transition-colors cursor-pointer ${
                      isSelected ? 'bg-primary/10 border-l-4 border-primary' : ''
                    }`}
                  >
                    <td className="px-lg py-md">
                      <div className="font-bold text-on-surface flex items-center gap-1.5">
                        <Truck className={`w-3.5 h-3.5 ${isSelected ? 'text-primary' : 'text-on-surface-variant'}`} />
                        <span>{route.truckId}</span>
                      </div>
                      <div className="text-[11px] text-on-surface-variant">{route.driver}</div>
                    </td>
                    <td className="px-lg py-md text-body-md text-on-surface-variant">
                      {route.origin} → <span className="text-on-surface font-semibold">{route.destination}</span>
                    </td>
                    <td className="px-lg py-md text-body-md font-bold text-primary">{route.eta}</td>
                    <td className="px-lg py-md">
                      <span className="flex items-center gap-1 text-label-md text-emerald-400 font-medium">
                        <Thermometer className="w-4 h-4 text-emerald-400" />
                        {route.temp}
                      </span>
                    </td>
                    <td className="px-lg py-md text-primary font-bold">{route.fuelSaved}</td>
                    <td className="px-lg py-md">
                      <StatusBadge status={route.status} />
                    </td>
                    <td className="px-lg py-md text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectRouteRow(route);
                        }}
                        className={`text-[11px] px-3 py-1 rounded-lg border font-bold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-primary text-on-primary border-primary'
                            : 'bg-surface-container-high text-on-surface-variant border-outline-variant hover:text-on-surface'
                        }`}
                      >
                        {isSelected ? 'Tracking' : 'Show on Map'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
