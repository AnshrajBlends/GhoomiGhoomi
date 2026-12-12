import React from 'react';
import { Plane, Train, Bus, Car, Sparkles, Info } from 'lucide-react';
import {
  MAIN_TRANSIT_OPTIONS,
  LOCAL_COMMUTE_OPTIONS,
} from '../../data/travelOptions.js';
import { isInternationalTrip } from '../../utils/tripHelpers.js';

const TRANSIT_ICONS = {
  ai_suggest: Sparkles,
  flight: Plane,
  train: Train,
  bus: Bus,
  own_vehicle: Car,
};

export default function Step5Transit({ trip, updateTrip }) {
  const isIntl = isInternationalTrip(trip);
  const visibleMainOptions = MAIN_TRANSIT_OPTIONS.filter(
    (opt) => !isIntl || !opt.domesticOnly
  );

  return (
    <div>
      <div className="step-eyebrow">Step 5 of 7 • Transport</div>
      <h2 className="step-title">How do you want to travel & get around?</h2>
      <p className="step-desc">
        Splitting main transit and local commute helps GhoomiGhoomi compute realistic door-to-door
        costs.
      </p>

      {isIntl && (
        <div className="info-banner teal" style={{ marginTop: 0, marginBottom: 18 }}>
          <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            <strong>International destination detected:</strong> Train, bus, and road-trip
            options are automatically hidden. Passport, visa & currency tips will be added
            to your final guide.
          </span>
        </div>
      )}

      <div className="field-group">
        <label className="field-label">
          <span>Main Transit (From {trip.originCity || 'Origin'} to Destination)</span>
        </label>
        <div className="cards-grid-3">
          {visibleMainOptions.map((opt) => {
            const Icon = TRANSIT_ICONS[opt.id] || Plane;
            const selected = trip.mainTransit === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                className={`select-card ${selected ? 'selected' : ''}`}
                onClick={() => updateTrip({ mainTransit: opt.id })}
              >
                <div className="select-card-icon">
                  <Icon size={18} />
                </div>
                <div className="select-card-title">{opt.label}</div>
                <div className="select-card-sub">{opt.sub}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="field-group">
        <label className="field-label">
          <span>Local Travel (At Destination)</span>
        </label>
        <div className="cards-grid-2">
          {LOCAL_COMMUTE_OPTIONS.map((opt) => {
            const selected = trip.localCommute === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                className={`select-card ${selected ? 'selected' : ''}`}
                onClick={() => updateTrip({ localCommute: opt.id })}
              >
                <div className="select-card-title">{opt.label}</div>
                <div className="select-card-sub">{opt.sub}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
