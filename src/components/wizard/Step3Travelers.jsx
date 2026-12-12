import React from 'react';
import { User, Heart, Users, PartyPopper } from 'lucide-react';
import { GROUP_TYPES } from '../../data/travelOptions.js';

const ICONS = {
  Solo: User,
  Couple: Heart,
  Family: Users,
  Friends: PartyPopper,
};

export default function Step3Travelers({ trip, updateTrip }) {
  const handleSelectGroup = (g) => {
    updateTrip({
      groupType: g.id,
      adults: g.defaultAdults,
      children: g.defaultChildren,
    });
  };

  return (
    <div>
      <div className="step-eyebrow">Step 3 of 7 • Crew</div>
      <h2 className="step-title">Who is travelling with you?</h2>
      <p className="step-desc">
        Group dynamics shape room count, per-person budgets, and realistic daily pacing.
      </p>

      <div className="field-group">
        <div className="cards-grid-4">
          {GROUP_TYPES.map((g) => {
            const Icon = ICONS[g.id] || User;
            const selected = trip.groupType === g.id;
            return (
              <button
                key={g.id}
                type="button"
                className={`select-card ${selected ? 'selected' : ''}`}
                onClick={() => handleSelectGroup(g)}
              >
                <div className="select-card-icon">
                  <Icon size={18} />
                </div>
                <div className="select-card-title">{g.title}</div>
                <div className="select-card-sub">{g.sub}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="cards-grid-2">
        <div className="stepper-box">
          <div>
            <strong>Adults</strong>
            <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
              Age 12+ years
            </div>
          </div>
          <div className="stepper-controls">
            <button
              type="button"
              className="stepper-btn"
              disabled={trip.adults <= 1}
              onClick={() => updateTrip({ adults: Math.max(1, trip.adults - 1) })}
            >
              −
            </button>
            <span className="stepper-val">{trip.adults}</span>
            <button
              type="button"
              className="stepper-btn"
              onClick={() => updateTrip({ adults: trip.adults + 1 })}
            >
              +
            </button>
          </div>
        </div>

        <div className="stepper-box">
          <div>
            <strong>Children</strong>
            <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
              Under 12 years
            </div>
          </div>
          <div className="stepper-controls">
            <button
              type="button"
              className="stepper-btn"
              disabled={trip.children <= 0}
              onClick={() => updateTrip({ children: Math.max(0, trip.children - 1) })}
            >
              −
            </button>
            <span className="stepper-val">{trip.children}</span>
            <button
              type="button"
              className="stepper-btn"
              onClick={() => updateTrip({ children: trip.children + 1 })}
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
