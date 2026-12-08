import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Incident, RescueTeam, Shelter, Hospital } from '../../types/disaster';
import {
  Layers,
  MapPin,
  Shield,
  Home,
  Cross,
  Plus,
  Maximize2,
  AlertTriangle,
  Users,
  Search,
  Navigation,
  Activity,
  HeartPulse,
  Radio,
  ExternalLink,
  ChevronRight,
  Compass,
  Phone,
  Flame,
  Waves,
  Eye,
  CheckCircle,
} from 'lucide-react';

interface DisasterMapProps {
  incidents: Incident[];
  rescueTeams: RescueTeam[];
  shelters: Shelter[];
  hospitals: Hospital[];
  onSelectIncident?: (incident: Incident) => void;
  onOpenAddIncidentWithCoords?: (lat: number, lng: number) => void;
}

// Indian Strategic Region Presets
const INDIA_REGIONS = [
  { name: 'All India', lat: 22.5, lng: 82.0, zoom: 5, icon: '🇮🇳' },
  { name: 'North (Delhi/Uttarakhand)', lat: 29.8, lng: 78.2, zoom: 7, icon: '🏔' },
  { name: 'South (Kerala/TN/Telangana)', lat: 14.5, lng: 77.8, zoom: 6, icon: '🌴' },
  { name: 'East Coast & Odisha', lat: 21.8, lng: 86.5, zoom: 7, icon: '🌊' },
  { name: 'North-East (Assam/Majuli)', lat: 26.5, lng: 93.5, zoom: 7, icon: '🌄' },
  { name: 'West (Gujarat/Mumbai)', lat: 20.8, lng: 72.8, zoom: 7, icon: '🏭' },
];

const MAP_TILES = [
  {
    name: 'OpenStreetMap (Standard)',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
    maxZoom: 19,
    subdomains: 'abc',
  },
  {
    name: 'Tactical Street (Esri)',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
    maxZoom: 19,
    subdomains: 'abc',
  },
  {
    name: 'Satellite Recon (Esri)',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri, Maxar, Earthstar Geographics',
    maxZoom: 18,
    subdomains: 'abc',
  },
  {
    name: 'Disaster HOT (Humanitarian)',
    url: 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors, Humanitarian OpenStreetMap Team',
    maxZoom: 19,
    subdomains: 'abc',
  },
  {
    name: 'Topographic (Terrain & Elevation)',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri, USGS',
    maxZoom: 19,
    subdomains: 'abc',
  },
];

export const DisasterMap: React.FC<DisasterMapProps> = ({
  incidents,
  rescueTeams,
  shelters,
  hospitals,
  onSelectIncident,
  onOpenAddIncidentWithCoords,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const routesLayerGroupRef = useRef<L.LayerGroup | null>(null);

  // Layer Filter States
  const [showIncidents, setShowIncidents] = useState(true);
  const [showTeams, setShowTeams] = useState(true);
  const [showShelters, setShowShelters] = useState(true);
  const [showHospitals, setShowHospitals] = useState(true);
  const [showDispatchVectors, setShowDispatchVectors] = useState(true);
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH'>('ALL');
  const [selectedTileIndex, setSelectedTileIndex] = useState(0);

  // Search & Navigation States
  const [searchQuery, setSearchQuery] = useState('');
  const [activeRegion, setActiveRegion] = useState('All India');

  // Selected Entity Modal/Card
  const [selectedEntity, setSelectedEntity] = useState<{
    type: 'incident' | 'team' | 'shelter' | 'hospital';
    data: any;
  } | null>(null);

  // Initialize Map with India as center
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      // Centered on geographic heart of India: [22.5, 82.0] at zoom 5
      const map = L.map(mapContainerRef.current, {
        center: [22.5, 82.0],
        zoom: 5,
        minZoom: 4,
        maxZoom: 18,
        zoomControl: false,
      });

      // Tile Layer
      const tileConfig = MAP_TILES[selectedTileIndex];
      const tiles = L.tileLayer(tileConfig.url, {
        attribution: tileConfig.attribution,
        maxZoom: tileConfig.maxZoom || 19,
        subdomains: tileConfig.subdomains || 'abc',
      }).addTo(map);
      tileLayerRef.current = tiles;

      // Add Zoom control at bottom right
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // Layer groups
      const routesGroup = L.layerGroup().addTo(map);
      routesLayerGroupRef.current = routesGroup;

      const layerGroup = L.layerGroup().addTo(map);
      layerGroupRef.current = layerGroup;

      // Click on map to report incident
      map.on('click', (e: L.LeafletMouseEvent) => {
        const { lat, lng } = e.latlng;
        // Check if click was in or near India coordinates
        const isIndiaRegion = lat >= 6 && lat <= 38 && lng >= 66 && lng <= 98;

        const popup = L.popup({ className: 'custom-india-pin-popup' })
          .setLatLng([lat, lng])
          .setContent(`
            <div style="font-family: system-ui, -apple-system, sans-serif; padding: 6px; min-width: 220px;">
              <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
                <span style="font-size: 14px;">📍</span>
                <strong style="font-size: 12px; color: #f8fafc;">Selected Geospatial Grid</strong>
              </div>
              <div style="font-size: 11px; color: #94a3b8; font-family: monospace; margin-bottom: 6px;">
                Lat: ${lat.toFixed(4)}° N | Lng: ${lng.toFixed(4)}° E
              </div>
              <div style="font-size: 11px; color: #38bdf8; margin-bottom: 8px;">
                ${isIndiaRegion ? '🇮🇳 Territory of India Sector' : 'International Waters / Border Sector'}
              </div>
              <button id="add-incident-btn-${Date.now()}" style="
                background: linear-gradient(135deg, #e11d48, #be123c);
                color: white;
                border: 1px solid #f43f5e;
                border-radius: 6px;
                padding: 6px 10px;
                font-size: 11px;
                font-weight: 700;
                cursor: pointer;
                width: 100%;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 4px;
                box-shadow: 0 4px 10px rgba(225,29,72,0.3);
              ">
                + Report Emergency Here
              </button>
            </div>
          `)
          .openOn(map);

        setTimeout(() => {
          const btn = document.querySelector('button[id^="add-incident-btn-"]');
          if (btn && onOpenAddIncidentWithCoords) {
            btn.addEventListener('click', () => {
              map.closePopup();
              onOpenAddIncidentWithCoords(lat, lng);
            });
          }
        }, 80);
      });

      mapInstanceRef.current = map;
    }

    // ResizeObserver ensures Leaflet recalculates dimensions immediately
    const container = mapContainerRef.current;
    const resizeObserver = new ResizeObserver(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    });

    if (container) {
      resizeObserver.observe(container);
    }

    // Invalidate size on initial mount
    const timer1 = setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
    }, 150);
    const timer2 = setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
    }, 600);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      resizeObserver.disconnect();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Tile Layer if changed
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const tileConfig = MAP_TILES[selectedTileIndex];
    const newTiles = L.tileLayer(tileConfig.url, {
      attribution: tileConfig.attribution,
      maxZoom: tileConfig.maxZoom || 19,
      subdomains: tileConfig.subdomains || 'abc',
    }).addTo(map);
    tileLayerRef.current = newTiles;
  }, [selectedTileIndex]);

  // Update Markers and Vector Corridors
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    const routesGroup = routesLayerGroupRef.current;
    if (!map || !layerGroup || !routesGroup) return;

    layerGroup.clearLayers();
    routesGroup.clearLayers();

    // Filter incidents
    const filteredIncidents = incidents.filter((inc) => {
      if (severityFilter === 'CRITICAL') return inc.priority === 'CRITICAL';
      if (severityFilter === 'HIGH') return inc.priority === 'CRITICAL' || inc.priority === 'HIGH';
      return true;
    });

    // 1. DISASTER INCIDENTS PINS
    if (showIncidents) {
      filteredIncidents.forEach((inc) => {
        const isCritical = inc.priority === 'CRITICAL';
        const color = isCritical ? '#ef4444' : inc.priority === 'HIGH' ? '#f97316' : '#eab308';
        const borderColor = isCritical ? '#f87171' : inc.priority === 'HIGH' ? '#fb923c' : '#fde047';

        const iconHtml = `
          <div style="position: relative; display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; cursor: pointer;">
            ${
              isCritical
                ? `<div class="animate-radar-pulse" style="position: absolute; width: 42px; height: 42px; border-radius: 50%; background: ${color}; opacity: 0.5;"></div>`
                : ''
            }
            <div style="position: relative; width: 32px; height: 32px; border-radius: 50%; background: #090d16; border: 2.5px solid ${borderColor}; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.6); color: ${color}; font-weight: 800; font-size: 13px;">
              ${inc.type === 'Flood' ? '🌊' : inc.type === 'Cyclone' ? '🌀' : inc.type === 'Landslide' ? '⛰' : inc.type === 'Fire' || inc.type === 'Industrial Accident' ? '🔥' : '⚠'}
            </div>
            <div style="position: absolute; bottom: -16px; white-space: nowrap; font-size: 9px; font-weight: 800; font-family: monospace; background: #0f172a; color: #f8fafc; padding: 1px 5px; border-radius: 4px; border: 1px solid ${borderColor}; box-shadow: 0 2px 5px rgba(0,0,0,0.4);">
              ${inc.id}
            </div>
          </div>
        `;

        const divIcon = L.divIcon({
          className: 'custom-incident-marker',
          html: iconHtml,
          iconSize: [44, 44],
          iconAnchor: [22, 22],
        });

        const marker = L.marker([inc.latitude, inc.longitude], { icon: divIcon });

        marker.on('click', () => {
          setSelectedEntity({ type: 'incident', data: inc });
          if (onSelectIncident) onSelectIncident(inc);
        });

        marker.bindTooltip(
          `
          <div style="font-family: system-ui, sans-serif; font-size: 11px; padding: 2px;">
            <div style="font-weight: 800; color: ${color}; display: flex; align-items: center; gap: 4px;">
              <span>🚨 ${inc.id}: ${inc.type} (${inc.priority})</span>
            </div>
            <div style="color: #f1f5f9; font-weight: 600; margin-top: 2px;">${inc.location}</div>
            <div style="color: #94a3b8; margin-top: 3px; font-size: 10px;">
              Trapped/Affected: <strong style="color: #f8fafc;">${inc.affectedPeople.toLocaleString()}</strong> | Casualties: <strong style="color: #ef4444;">${inc.injuredPeople}</strong>
            </div>
            <div style="color: #38bdf8; font-size: 10px; margin-top: 2px;">
              Click to view tactical dossier
            </div>
          </div>
        `,
          { direction: 'top', offset: [0, -20] }
        );

        marker.addTo(layerGroup);

        // Draw Tactical Dispatch Vector lines between incident and assigned rescue team
        if (showDispatchVectors && inc.assignedTeamIds && inc.assignedTeamIds.length > 0) {
          inc.assignedTeamIds.forEach((teamId) => {
            const team = rescueTeams.find((t) => t.id === teamId);
            if (team) {
              const polyline = L.polyline(
                [
                  [team.latitude, team.longitude],
                  [inc.latitude, inc.longitude],
                ],
                {
                  color: '#38bdf8',
                  weight: 2.5,
                  dashArray: '6, 6',
                  opacity: 0.8,
                }
              );
              polyline.bindTooltip(
                `<div style="font-size: 10px; font-weight: 600;">Tactical Response Corridor: ${team.name} ➔ ${inc.id}</div>`
              );
              polyline.addTo(routesGroup);
            }
          });
        }
      });
    }

    // 2. RESCUE TEAMS (NDRF / SDRF / ARMY)
    if (showTeams) {
      rescueTeams.forEach((team) => {
        const isAvailable = team.availability === 'AVAILABLE';
        const isOnSite = team.availability === 'ON_SITE';
        const color = isAvailable ? '#3b82f6' : isOnSite ? '#06b6d4' : '#a855f7';

        const iconHtml = `
          <div style="position: relative; display: flex; align-items: center; justify-content: center; width: 38px; height: 38px; cursor: pointer;">
            <div style="width: 28px; height: 28px; border-radius: 8px; background: #090d16; border: 2px solid ${color}; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 8px rgba(0,0,0,0.5); color: ${color}; font-size: 13px;">
              🛡
            </div>
            <div style="position: absolute; bottom: -14px; white-space: nowrap; font-size: 8px; font-weight: 700; font-family: monospace; background: #0f172a; color: #94a3b8; padding: 1px 4px; border-radius: 3px; border: 1px solid #334155;">
              ${team.id}
            </div>
          </div>
        `;

        const divIcon = L.divIcon({
          className: 'custom-team-marker',
          html: iconHtml,
          iconSize: [38, 38],
          iconAnchor: [19, 19],
        });

        const marker = L.marker([team.latitude, team.longitude], { icon: divIcon });
        marker.on('click', () => {
          setSelectedEntity({ type: 'team', data: team });
        });

        marker.bindTooltip(
          `
          <div style="font-family: system-ui, sans-serif; font-size: 11px; padding: 2px;">
            <div style="color: ${color}; font-weight: bold;">🛡 ${team.name}</div>
            <div style="color: #94a3b8;">Status: <strong style="color: ${isOnSite ? '#34d399' : '#60a5fa'};">${team.availability}</strong></div>
            <div style="color: #cbd5e1; font-size: 10px;">HQ/Base: ${team.currentLocation}</div>
            <div style="color: #f59e0b; font-size: 10px;">Members: ${team.membersCount} Specialists</div>
          </div>
        `,
          { direction: 'top', offset: [0, -16] }
        );

        marker.addTo(layerGroup);
      });
    }

    // 3. EVACUATION SHELTERS
    if (showShelters) {
      shelters.forEach((shelter) => {
        const isNearFull = shelter.status === 'NEAR_CAPACITY' || shelter.status === 'FULL';
        const color = isNearFull ? '#f59e0b' : '#10b981';

        const iconHtml = `
          <div style="position: relative; display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; cursor: pointer;">
            <div style="width: 26px; height: 26px; border-radius: 6px; background: #090d16; border: 2px solid ${color}; display: flex; align-items: center; justify-content: center; color: ${color}; font-size: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.4);">
              ⛺
            </div>
            <div style="position: absolute; bottom: -13px; white-space: nowrap; font-size: 8px; font-weight: 700; background: #0f172a; color: ${color}; padding: 1px 3px; border-radius: 3px; border: 1px solid #334155;">
              ${Math.round((shelter.occupied / shelter.capacity) * 100)}%
            </div>
          </div>
        `;

        const divIcon = L.divIcon({
          className: 'custom-shelter-marker',
          html: iconHtml,
          iconSize: [34, 34],
          iconAnchor: [17, 17],
        });

        const marker = L.marker([shelter.latitude, shelter.longitude], { icon: divIcon });
        marker.on('click', () => {
          setSelectedEntity({ type: 'shelter', data: shelter });
        });

        marker.bindTooltip(
          `
          <div style="font-family: system-ui, sans-serif; font-size: 11px; padding: 2px;">
            <div style="color: ${color}; font-weight: bold;">⛺ ${shelter.name}</div>
            <div style="color: #cbd5e1;">Occupancy: ${shelter.occupied.toLocaleString()} / ${shelter.capacity.toLocaleString()} (${Math.round((shelter.occupied / shelter.capacity) * 100)}%)</div>
            <div style="color: #94a3b8; font-size: 10px;">Ration Supplies: Food ${shelter.foodDaysLeft}d | Water ${shelter.waterDaysLeft}d</div>
          </div>
        `,
          { direction: 'top', offset: [0, -15] }
        );

        marker.addTo(layerGroup);
      });
    }

    // 4. HOSPITALS & TRAUMA CENTERS
    if (showHospitals) {
      hospitals.forEach((hosp) => {
        const isSurge = hosp.emergencyStatus === 'CRITICAL_SURGE';
        const color = isSurge ? '#ef4444' : hosp.emergencyStatus === 'ELEVATED' ? '#f59e0b' : '#0ea5e9';

        const iconHtml = `
          <div style="position: relative; display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; cursor: pointer;">
            <div style="width: 26px; height: 26px; border-radius: 50%; background: #090d16; border: 2px solid ${color}; display: flex; align-items: center; justify-content: center; color: ${color}; font-size: 13px; font-weight: 900; box-shadow: 0 4px 6px rgba(0,0,0,0.5);">
              ✚
            </div>
            <div style="position: absolute; bottom: -13px; white-space: nowrap; font-size: 8px; font-weight: 700; background: #0f172a; color: #38bdf8; padding: 1px 3px; border-radius: 3px; border: 1px solid #334155;">
              ICU: ${hosp.icuAvailable}
            </div>
          </div>
        `;

        const divIcon = L.divIcon({
          className: 'custom-hospital-marker',
          html: iconHtml,
          iconSize: [34, 34],
          iconAnchor: [17, 17],
        });

        const marker = L.marker([hosp.latitude, hosp.longitude], { icon: divIcon });
        marker.on('click', () => {
          setSelectedEntity({ type: 'hospital', data: hosp });
        });

        marker.bindTooltip(
          `
          <div style="font-family: system-ui, sans-serif; font-size: 11px; padding: 2px;">
            <div style="color: ${color}; font-weight: bold;">🏥 ${hosp.name}</div>
            <div style="color: #cbd5e1;">Available ICU: <strong style="color: #38bdf8;">${hosp.icuAvailable}</strong> / ${hosp.icuTotal}</div>
            <div style="color: #94a3b8; font-size: 10px;">Available Beds: ${hosp.bedsAvailable} / ${hosp.bedsTotal} | Doctors: ${hosp.doctorsAvailable}</div>
          </div>
        `,
          { direction: 'top', offset: [0, -15] }
        );

        marker.addTo(layerGroup);
      });
    }
  }, [
    incidents,
    rescueTeams,
    shelters,
    hospitals,
    showIncidents,
    showTeams,
    showShelters,
    showHospitals,
    showDispatchVectors,
    severityFilter,
  ]);

  // Navigate to preset region in India
  const handleSelectRegion = (region: (typeof INDIA_REGIONS)[0]) => {
    setActiveRegion(region.name);
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.flyTo([region.lat, region.lng], region.zoom, {
      duration: 1.5,
    });
  };

  // Fit all active points across India
  const fitAllBounds = () => {
    if (!mapInstanceRef.current) return;
    const points: [number, number][] = [
      ...incidents.map((i) => [i.latitude, i.longitude] as [number, number]),
      ...rescueTeams.map((t) => [t.latitude, t.longitude] as [number, number]),
      ...shelters.map((s) => [s.latitude, s.longitude] as [number, number]),
      ...hospitals.map((h) => [h.latitude, h.longitude] as [number, number]),
    ];
    if (points.length > 0) {
      mapInstanceRef.current.fitBounds(points, { padding: [40, 40] });
    }
  };

  // Search filter across India
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || !mapInstanceRef.current) return;

    const query = searchQuery.toLowerCase();

    // Check incidents first
    const foundIncident = incidents.find(
      (i) =>
        i.title.toLowerCase().includes(query) ||
        i.location.toLowerCase().includes(query) ||
        i.id.toLowerCase().includes(query)
    );
    if (foundIncident) {
      mapInstanceRef.current.flyTo([foundIncident.latitude, foundIncident.longitude], 12, {
        duration: 1.2,
      });
      setSelectedEntity({ type: 'incident', data: foundIncident });
      return;
    }

    // Check teams
    const foundTeam = rescueTeams.find(
      (t) =>
        t.name.toLowerCase().includes(query) ||
        t.currentLocation.toLowerCase().includes(query) ||
        t.id.toLowerCase().includes(query)
    );
    if (foundTeam) {
      mapInstanceRef.current.flyTo([foundTeam.latitude, foundTeam.longitude], 12, {
        duration: 1.2,
      });
      setSelectedEntity({ type: 'team', data: foundTeam });
      return;
    }

    // Check hospitals
    const foundHosp = hospitals.find(
      (h) =>
        h.name.toLowerCase().includes(query) ||
        h.location.toLowerCase().includes(query) ||
        h.id.toLowerCase().includes(query)
    );
    if (foundHosp) {
      mapInstanceRef.current.flyTo([foundHosp.latitude, foundHosp.longitude], 13, {
        duration: 1.2,
      });
      setSelectedEntity({ type: 'hospital', data: foundHosp });
      return;
    }

    // Check shelters
    const foundShelter = shelters.find(
      (s) =>
        s.name.toLowerCase().includes(query) ||
        s.location.toLowerCase().includes(query) ||
        s.id.toLowerCase().includes(query)
    );
    if (foundShelter) {
      mapInstanceRef.current.flyTo([foundShelter.latitude, foundShelter.longitude], 13, {
        duration: 1.2,
      });
      setSelectedEntity({ type: 'shelter', data: foundShelter });
      return;
    }
  };

  return (
    <div className="relative w-full h-[660px] rounded-xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl flex flex-col font-sans">
      {/* 1. TOP TACTICAL CONTROL BAR */}
      <div className="absolute top-3 left-3 right-3 z-[1000] flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Left: Tactical Layer Toggles */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700/80 shadow-2xl text-xs pointer-events-auto">
          <div className="flex items-center gap-1.5 font-bold text-amber-400 pr-2 border-r border-slate-700">
            <Compass className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">India Tactical Map</span>
          </div>

          {/* Incidents Toggle */}
          <button
            onClick={() => setShowIncidents(!showIncidents)}
            className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold transition-all ${
              showIncidents
                ? 'bg-rose-500/25 text-rose-300 border border-rose-500/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-rose-500 inline-block animate-pulse"></span>
            <span>Incidents ({incidents.length})</span>
          </button>

          {/* Rescue Teams Toggle */}
          <button
            onClick={() => setShowTeams(!showTeams)}
            className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold transition-all ${
              showTeams
                ? 'bg-blue-500/25 text-blue-300 border border-blue-500/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-blue-500 inline-block"></span>
            <span>NDRF/Teams ({rescueTeams.length})</span>
          </button>

          {/* Shelters Toggle */}
          <button
            onClick={() => setShowShelters(!showShelters)}
            className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold transition-all ${
              showShelters
                ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
            <span>Shelters ({shelters.length})</span>
          </button>

          {/* Hospitals Toggle */}
          <button
            onClick={() => setShowHospitals(!showHospitals)}
            className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold transition-all ${
              showHospitals
                ? 'bg-cyan-500/25 text-cyan-300 border border-cyan-500/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-cyan-500 inline-block"></span>
            <span>Hospitals ({hospitals.length})</span>
          </button>

          {/* Vector Corridors Toggle */}
          <button
            onClick={() => setShowDispatchVectors(!showDispatchVectors)}
            title="Toggle Tactical Response Lines between NDRF Squads & Incidents"
            className={`hidden md:flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-all ${
              showDispatchVectors
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Navigation className="w-3 h-3 text-indigo-400" />
            <span>Routes</span>
          </button>

          {/* Severity Filter */}
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as any)}
            className="bg-slate-950 text-slate-300 text-[11px] font-medium border border-slate-700 rounded px-1.5 py-0.5 outline-none"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical Only</option>
            <option value="HIGH">Critical + High</option>
          </select>

          {/* Tile Selector */}
          <div className="flex items-center gap-1 bg-slate-950/90 border border-slate-700/80 rounded px-1.5 py-0.5">
            <Layers className="w-3 h-3 text-slate-400 shrink-0" />
            <select
              value={selectedTileIndex}
              onChange={(e) => setSelectedTileIndex(Number(e.target.value))}
              className="bg-transparent text-slate-200 text-[11px] font-medium outline-none cursor-pointer"
              title="Select Base Map Layer"
            >
              {MAP_TILES.map((t, idx) => (
                <option key={t.name} value={idx} className="bg-slate-900 text-slate-200">
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right: Quick Search & India Fit Bounds */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <form
            onSubmit={handleSearch}
            className="flex items-center bg-slate-900/95 backdrop-blur-md rounded-xl border border-slate-700/80 px-2 py-1 shadow-lg"
          >
            <Search className="w-3.5 h-3.5 text-slate-400 mr-1.5" />
            <input
              type="text"
              placeholder="Search India (e.g. Wayanad, Delhi, AIIMS)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none w-36 sm:w-48"
            />
          </form>

          <button
            onClick={fitAllBounds}
            title="Fit All Units across India"
            className="p-2 rounded-xl bg-slate-900/95 backdrop-blur-md border border-slate-700/80 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-lg"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. REGION QUICK-NAVIGATOR (Left Ribbon) */}
      <div className="absolute top-16 left-3 z-[1000] flex flex-col gap-1 bg-slate-900/90 backdrop-blur-md p-1.5 rounded-xl border border-slate-800 shadow-xl max-w-[190px]">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-0.5 flex items-center gap-1 border-b border-slate-800 mb-0.5">
          <span>Regional Focus</span>
        </div>
        {INDIA_REGIONS.map((r) => (
          <button
            key={r.name}
            onClick={() => handleSelectRegion(r)}
            className={`flex items-center gap-2 px-2 py-1 rounded text-left text-xs font-medium transition-all ${
              activeRegion === r.name
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <span className="text-xs">{r.icon}</span>
            <span className="truncate">{r.name}</span>
          </button>
        ))}
      </div>

      {/* 3. MAP CANVAS CONTAINER */}
      <div ref={mapContainerRef} className="w-full flex-1 z-0 outline-none" />

      {/* 4. BOTTOM STATUS FOOTER & REPORT HINT */}
      <div className="absolute bottom-3 left-3 z-[1000] flex items-center gap-3 bg-slate-900/90 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-slate-800 text-[11px] text-slate-300 shadow-lg pointer-events-none">
        <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>NDMA / ReliefVerse Telemetry Online</span>
        </div>
        <span className="text-slate-600">|</span>
        <span className="text-slate-400 hidden sm:inline">
          💡 Click anywhere on the India map to record coordinates and log an emergency
        </span>
      </div>

      {/* 5. SELECTED ENTITY INTELLIGENCE DOSSIER (Bottom Right Card) */}
      {selectedEntity && (
        <div className="absolute bottom-4 right-4 z-[1000] max-w-sm w-full bg-slate-900/98 backdrop-blur-xl rounded-xl border border-slate-700 shadow-2xl p-4 text-xs animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-start justify-between pb-2 mb-2 border-b border-slate-800">
            <div>
              <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-amber-400 flex items-center gap-1">
                {selectedEntity.type === 'incident' && '🚨 Live Incident Dossier'}
                {selectedEntity.type === 'team' && '🛡 NDRF / SDRF Telemetry'}
                {selectedEntity.type === 'shelter' && '⛺ Evacuation Shelter Status'}
                {selectedEntity.type === 'hospital' && '🏥 Trauma & Hospital Capacity'}
              </span>
              <h4 className="text-sm font-bold text-slate-100 mt-0.5 leading-snug">
                {selectedEntity.data.name || selectedEntity.data.title}
              </h4>
            </div>
            <button
              onClick={() => setSelectedEntity(null)}
              className="text-slate-400 hover:text-white font-mono text-sm px-1.5 py-0.5 rounded hover:bg-slate-800"
            >
              ✕
            </button>
          </div>

          {/* INCIDENT DETAILS */}
          {selectedEntity.type === 'incident' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Zone / District:</span>
                <span className="font-semibold text-slate-200 text-right truncate max-w-[200px]">
                  {selectedEntity.data.location}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-1.5 bg-slate-950/80 rounded-lg p-2 text-center border border-slate-800">
                <div>
                  <div className="text-[10px] text-slate-400">Affected</div>
                  <div className="font-extrabold text-rose-400 text-xs">
                    {selectedEntity.data.affectedPeople?.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Injured</div>
                  <div className="font-extrabold text-amber-400 text-xs">
                    {selectedEntity.data.injuredPeople}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Priority</div>
                  <div className="font-extrabold text-rose-500 text-xs">
                    {selectedEntity.data.priority}
                  </div>
                </div>
              </div>

              <div className="text-slate-300 text-[11px] leading-relaxed">
                <strong className="text-slate-400">Condition: </strong>
                {selectedEntity.data.weather}
              </div>

              {selectedEntity.data.aiRecommendation && (
                <div className="bg-blue-950/40 border border-blue-800/60 p-2.5 rounded-lg text-[11px] text-blue-200">
                  <div className="font-bold flex items-center gap-1.5 mb-1 text-blue-300">
                    <Shield className="w-3.5 h-3.5 text-blue-400" /> AI Tactical Directive:
                  </div>
                  {selectedEntity.data.aiRecommendation}
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => onSelectIncident && onSelectIncident(selectedEntity.data)}
                  className="flex-1 py-2 px-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-lg text-xs transition-all flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  View Full Triage & Dispatch
                </button>
              </div>
            </div>
          )}

          {/* RESCUE TEAM DETAILS */}
          {selectedEntity.type === 'team' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Specialization:</span>
                <span className="font-bold text-cyan-400">{selectedEntity.data.specialization}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Status:</span>
                <span className="font-bold text-emerald-400">{selectedEntity.data.availability}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Commander:</span>
                <span className="text-slate-200 font-medium">{selectedEntity.data.commanderName}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Radio Channel:</span>
                <span className="font-mono text-amber-300">{selectedEntity.data.contactFreq}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Base / Deployment:</span>
                <span className="text-slate-200 truncate max-w-[190px]">{selectedEntity.data.currentLocation}</span>
              </div>
              <div className="text-slate-400 text-[11px] mt-1 bg-slate-950/60 p-2 rounded border border-slate-800">
                <strong className="text-slate-300">Equipped With: </strong>
                {selectedEntity.data.equipment?.join(', ')}
              </div>
            </div>
          )}

          {/* SHELTER DETAILS */}
          {selectedEntity.type === 'shelter' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Location:</span>
                <span className="text-slate-200 font-medium">{selectedEntity.data.location}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Occupancy:</span>
                <span className="font-bold text-slate-100">
                  {selectedEntity.data.occupied.toLocaleString()} / {selectedEntity.data.capacity.toLocaleString()} (
                  {Math.round((selectedEntity.data.occupied / selectedEntity.data.capacity) * 100)}%)
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-2 ${
                    selectedEntity.data.occupied / selectedEntity.data.capacity > 0.85
                      ? 'bg-rose-500'
                      : selectedEntity.data.occupied / selectedEntity.data.capacity > 0.6
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                  }`}
                  style={{
                    width: `${Math.min(
                      100,
                      (selectedEntity.data.occupied / selectedEntity.data.capacity) * 100
                    )}%`,
                  }}
                />
              </div>
              <div className="grid grid-cols-2 gap-2 bg-slate-950/60 p-2 rounded border border-slate-800">
                <div>
                  <div className="text-[10px] text-slate-400">Food Rations Left</div>
                  <div className="font-bold text-amber-400">{selectedEntity.data.foodDaysLeft} Days</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Potable Water Left</div>
                  <div className="font-bold text-blue-400">{selectedEntity.data.waterDaysLeft} Days</div>
                </div>
              </div>
              <div className="flex items-center justify-between text-slate-300 text-[11px] pt-1">
                <span className="text-slate-400">Emergency Phone:</span>
                <span className="font-mono text-emerald-400">{selectedEntity.data.contactPhone}</span>
              </div>
            </div>
          )}

          {/* HOSPITAL DETAILS */}
          {selectedEntity.type === 'hospital' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Classification:</span>
                <span className="text-cyan-300 font-semibold">{selectedEntity.data.traumaLevel}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 bg-slate-950/60 p-2 rounded-lg border border-slate-800 text-center">
                <div>
                  <div className="text-[10px] text-slate-400">ICU Avail</div>
                  <div className="font-extrabold text-cyan-400 text-sm">
                    {selectedEntity.data.icuAvailable}
                  </div>
                  <div className="text-[9px] text-slate-500">of {selectedEntity.data.icuTotal}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Beds Free</div>
                  <div className="font-extrabold text-emerald-400 text-sm">
                    {selectedEntity.data.bedsAvailable}
                  </div>
                  <div className="text-[9px] text-slate-500">of {selectedEntity.data.bedsTotal}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Doctors</div>
                  <div className="font-extrabold text-amber-400 text-sm">
                    {selectedEntity.data.doctorsAvailable}
                  </div>
                  <div className="text-[9px] text-slate-500">on duty</div>
                </div>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Emergency Surge Status:</span>
                <span
                  className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                    selectedEntity.data.emergencyStatus === 'CRITICAL_SURGE'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      : selectedEntity.data.emergencyStatus === 'ELEVATED'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  }`}
                >
                  {selectedEntity.data.emergencyStatus}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-300 text-[11px]">
                <span className="text-slate-400">Ambulances Stationed:</span>
                <span className="font-bold text-slate-200">{selectedEntity.data.ambulancesStationed} Vehicles</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
