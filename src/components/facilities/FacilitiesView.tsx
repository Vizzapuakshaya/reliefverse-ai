import React, { useState } from 'react';
import { Shelter, Hospital } from '../../types/disaster';
import {
  Home,
  Building2,
  Activity,
  HeartPulse,
  Sparkles,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Users,
  Compass,
} from 'lucide-react';

interface FacilitiesViewProps {
  shelters: Shelter[];
  hospitals: Hospital[];
}

export const FacilitiesView: React.FC<FacilitiesViewProps> = ({
  shelters,
  hospitals,
}) => {
  const [activeTab, setActiveTab] = useState<'shelters' | 'hospitals'>('shelters');
  const [selectedIncidentZone, setSelectedIncidentZone] = useState('Old Town Flood Basin');

  const getShelterStatusBadge = (status: string) => {
    switch (status) {
      case 'NORMAL':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'NEAR_CAPACITY':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'FULL':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
      default:
        return 'bg-slate-700 text-slate-300';
    }
  };

  const getHospitalStatusBadge = (status: string) => {
    switch (status) {
      case 'NORMAL':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'ELEVATED':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
      case 'SURGE':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'CRITICAL_SURGE':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse';
      default:
        return 'bg-slate-700 text-slate-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span>Shelters & Emergency Medical Facilities</span>
            <span className="text-xs font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded">
              Civilian Ingress & Triage Management
            </span>
          </h2>
          <p className="text-xs text-slate-400">
            Real-time occupancy metrics, food/water buffer sustainability, and ICU emergency surge routing.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-lg text-xs">
          <button
            onClick={() => setActiveTab('shelters')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold transition-colors ${
              activeTab === 'shelters'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Evacuee Shelters ({shelters.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('hospitals')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold transition-colors ${
              activeTab === 'hospitals'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Trauma Hospitals ({hospitals.length})</span>
          </button>
        </div>
      </div>

      {/* AI Recommendation Banner */}
      <div className="bg-gradient-to-r from-blue-950/60 to-indigo-950/60 border border-blue-800/80 rounded-xl p-4 text-xs shadow-lg">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <div className="space-y-1">
            <div className="font-bold text-blue-200 flex items-center gap-2">
              <span>Medical Support & Shelter Management Agent Routing Intelligence</span>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.2 rounded border border-emerald-500/20">
                Active Optimization
              </span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              <strong>Evacuation Routing:</strong> Direct Old Town Flood evacuees to{' '}
              <span className="text-emerald-300 font-semibold">Central Polytechnic High School</span> (820 capacity available, 5 days food).
              <br />
              <strong>Trauma Routing:</strong> Critical casualties from the Eastern Expressway Landslide should route to{' '}
              <span className="text-cyan-300 font-semibold">Osmania General Emergency Hospital</span> (14 ICU beds, Level 1 Trauma Center, 8.4 km).
            </p>
          </div>
        </div>
      </div>

      {/* Shelters Tab */}
      {activeTab === 'shelters' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {shelters.map((shelter) => {
            const percent = Math.round((shelter.occupied / shelter.capacity) * 100);
            return (
              <div
                key={shelter.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg flex flex-col justify-between text-xs space-y-3"
              >
                <div>
                  <div className="flex items-start justify-between pb-2 border-b border-slate-800">
                    <div>
                      <h4 className="font-bold text-slate-100 text-sm">{shelter.name}</h4>
                      <div className="text-slate-400 text-[11px] flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-500" />
                        <span>{shelter.location}</span>
                      </div>
                    </div>
                    <span
                      className={`font-mono text-[9px] font-bold px-2 py-0.5 rounded-full border ${getShelterStatusBadge(
                        shelter.status
                      )}`}
                    >
                      {shelter.status}
                    </span>
                  </div>

                  {/* Occupancy Bar */}
                  <div className="pt-3 space-y-1">
                    <div className="flex justify-between text-slate-300 font-mono text-[11px]">
                      <span>Occupancy: {percent}%</span>
                      <span>
                        <strong className="text-white">{shelter.occupied}</strong> / {shelter.capacity} evacuees
                      </span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                      <div
                        className={`h-full rounded-full transition-all ${
                          percent > 85 ? 'bg-rose-500' : percent > 60 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, percent)}%` }}
                      />
                    </div>
                    <div className="text-[10px] text-slate-400 text-right">
                      {shelter.available} beds remaining
                    </div>
                  </div>

                  {/* Sustenance Metrics */}
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2 text-center">
                      <span className="text-[10px] text-slate-400">Food Stock</span>
                      <div className="font-bold text-amber-400 text-xs mt-0.5">
                        {shelter.foodDaysLeft} Days Buffer
                      </div>
                    </div>
                    <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2 text-center">
                      <span className="text-[10px] text-slate-400">Potable Water</span>
                      <div className="font-bold text-cyan-400 text-xs mt-0.5">
                        {shelter.waterDaysLeft} Days Buffer
                      </div>
                    </div>
                  </div>

                  {/* Medical Support Available */}
                  <div className="pt-2 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Medical Support On-site:</span>
                    <span
                      className={`font-semibold ${
                        shelter.medicalSupportAvailable ? 'text-emerald-400' : 'text-slate-500'
                      }`}
                    >
                      {shelter.medicalSupportAvailable ? '✔ Active Clinic' : '✖ None (Needs EMS)'}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400 flex justify-between items-center">
                  <span>Contact: {shelter.contactPhone}</span>
                  <span className="font-mono text-slate-500">{shelter.id}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Hospitals Tab */}
      {activeTab === 'hospitals' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {hospitals.map((hospital) => {
            return (
              <div
                key={hospital.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg flex flex-col justify-between text-xs space-y-3"
              >
                <div>
                  <div className="flex items-start justify-between pb-2 border-b border-slate-800">
                    <div>
                      <h4 className="font-bold text-slate-100 text-sm">{hospital.name}</h4>
                      <div className="text-cyan-400 text-[11px] font-semibold mt-0.5">
                        {hospital.traumaLevel}
                      </div>
                    </div>
                    <span
                      className={`font-mono text-[9px] font-bold px-2 py-0.5 rounded-full border ${getHospitalStatusBadge(
                        hospital.emergencyStatus
                      )}`}
                    >
                      {hospital.emergencyStatus}
                    </span>
                  </div>

                  <div className="text-slate-400 text-[11px] flex items-center gap-1 pt-2">
                    <MapPin className="w-3 h-3 text-slate-500" />
                    <span>{hospital.location}</span>
                  </div>

                  {/* Beds and Doctors metrics */}
                  <div className="grid grid-cols-3 gap-2 pt-2 text-center">
                    <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2">
                      <span className="text-[10px] text-slate-400">Total Beds</span>
                      <div className="font-bold text-slate-200 text-xs mt-0.5">
                        {hospital.bedsAvailable}/{hospital.bedsTotal}
                      </div>
                    </div>
                    <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2">
                      <span className="text-[10px] text-slate-400">ICU Beds</span>
                      <div className="font-bold text-rose-400 text-xs mt-0.5">
                        {hospital.icuAvailable}/{hospital.icuTotal}
                      </div>
                    </div>
                    <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2">
                      <span className="text-[10px] text-slate-400">Doctors On Duty</span>
                      <div className="font-bold text-emerald-400 text-xs mt-0.5">
                        {hospital.doctorsAvailable}
                      </div>
                    </div>
                  </div>

                  {/* Distance from epicenter */}
                  <div className="pt-2 text-slate-300 flex justify-between text-[11px]">
                    <span className="text-slate-400">Distance from Sector Epicenter:</span>
                    <span className="font-mono text-amber-300 font-bold">
                      {hospital.distanceKm} km
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400 flex justify-between items-center">
                  <span>Emergency Direct: {hospital.emergencyContact}</span>
                  <span className="font-mono text-slate-500">{hospital.id}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
