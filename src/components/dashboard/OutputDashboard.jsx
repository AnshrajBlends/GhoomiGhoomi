import React, { useState } from 'react';
import {
  Wallet,
  BedDouble,
  TrainFront,
  CalendarDays,
  Backpack,
  Compass,
  Pencil,
  RotateCcw,
  MessageSquarePlus,
  MapPin,
  Users,
  Calendar,
} from 'lucide-react';
import BudgetTab from './BudgetTab.jsx';
import StaysTab from './StaysTab.jsx';
import TransitTab from './TransitTab.jsx';
import ItineraryTab from './ItineraryTab.jsx';
import BestPlacesTab from './BestPlacesTab.jsx';
import EssentialsTab from './EssentialsTab.jsx';
import RegenerateModal from './RegenerateModal.jsx';
import ConciergeDrawer from './ConciergeDrawer.jsx';
import { formatINR } from '../../utils/tripHelpers.js';

const TABS = [
  { id: 'itinerary', label: 'Day Plan', icon: CalendarDays },
  { id: 'budget', label: 'Budget Split', icon: Wallet },
  { id: 'transit', label: 'Travel Route', icon: TrainFront },
  { id: 'stays', label: 'Best Stays', icon: BedDouble },
  { id: 'places', label: 'Best Places', icon: Compass },
  { id: 'essentials', label: 'Essentials', icon: Backpack },
];

export default function OutputDashboard({
  trip,
  plan,
  onEditInputs,
  onResetAll,
  onRegenerateSection,
  regenLoading,
}) {
  const [activeTab, setActiveTab] = useState('itinerary');
  const [regenModalSection, setRegenModalSection] = useState(null);
  const [conciergeOpen, setConciergeOpen] = useState(false);

  const meta = plan.trip_meta || {};

  const handleConfirmRegen = async (sectionKey, instruction) => {
    const ok = await onRegenerateSection(sectionKey, instruction);
    if (ok) {
      setRegenModalSection(null);
    }
  };

  return (
    <div className="dashboard-shell">
      <div className="hero-banner">
        <div>
          <div
            style={{
              fontSize: '0.76rem',
              textTransform: 'uppercase',
              letterSpacing: '0.09em',
              color: 'rgba(255,255,255,0.72)',
              fontWeight: 700,
            }}
          >
            Your Custom GhoomiGhoomi Travel Guide
          </div>
          <h1 className="hero-title">
            {meta.origin_city} → {meta.destination}
            {meta.country ? `, ${meta.country}` : ''}
          </h1>
          <div className="hero-badges">
            <span className="hero-badge">
              <Calendar size={14} /> {meta.dates_label} ({meta.duration_days} Days)
            </span>
            <span className="hero-badge">
              <Users size={14} /> {meta.travelers_summary}
            </span>
            <span className="hero-badge">
              <MapPin size={14} /> Target {formatINR(meta.total_budget_inr)} • Est.{' '}
              {formatINR(meta.estimated_total_inr)}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-sm"
            style={{
              background: 'rgba(255,255,255,0.14)',
              color: '#fff',
              borderColor: 'rgba(255,255,255,0.22)',
            }}
            onClick={onEditInputs}
          >
            <Pencil size={14} /> Edit Inputs
          </button>
          <button
            type="button"
            className="btn btn-sm"
            style={{
              background: 'rgba(255,255,255,0.08)',
              color: '#fff',
              borderColor: 'rgba(255,255,255,0.18)',
            }}
            onClick={onResetAll}
          >
            <RotateCcw size={14} /> New Trip
          </button>
        </div>
      </div>

      <div className="tabs-bar" role="tablist">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`tab-btn ${active ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'places' && <BestPlacesTab plan={plan} />}
      {activeTab === 'budget' && (
        <BudgetTab plan={plan} onRegenerate={setRegenModalSection} />
      )}
      {activeTab === 'stays' && (
        <StaysTab plan={plan} trip={trip} onRegenerate={setRegenModalSection} />
      )}
      {activeTab === 'transit' && (
        <TransitTab plan={plan} onRegenerate={setRegenModalSection} />
      )}
      {activeTab === 'itinerary' && (
        <ItineraryTab plan={plan} onRegenerate={setRegenModalSection} />
      )}
      {activeTab === 'essentials' && (
        <EssentialsTab plan={plan} onRegenerate={setRegenModalSection} />
      )}

      <button
        type="button"
        className="concierge-fab"
        onClick={() => setConciergeOpen(true)}
      >
        <MessageSquarePlus size={18} />
        Ask Other Question
      </button>

      <RegenerateModal
        sectionKey={regenModalSection}
        onClose={() => setRegenModalSection(null)}
        onConfirm={handleConfirmRegen}
        loading={regenLoading}
      />

      <ConciergeDrawer
        open={conciergeOpen}
        onClose={() => setConciergeOpen(false)}
        trip={trip}
        plan={plan}
      />
    </div>
  );
}
