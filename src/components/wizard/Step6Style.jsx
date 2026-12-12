import React from 'react';
import { Check, SkipForward } from 'lucide-react';
import {
  ROOM_TYPES,
  FOOD_PREFS,
  PACE_OPTIONS,
  INTEREST_OPTIONS,
} from '../../data/travelOptions.js';

export default function Step6Style({ trip, updateTrip, onSkip }) {
  const toggleChip = (field, val) => {
    const arr = trip[field] || [];
    updateTrip({
      [field]: arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val],
    });
  };

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div className="step-eyebrow" style={{ marginBottom: 0 }}>
          Step 6 of 7 • Style (Optional)
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onSkip}
        >
          Skip this step <SkipForward size={14} />
        </button>
      </div>

      <h2 className="step-title" style={{ marginTop: 12 }}>
        Tap your stay, food & pace preferences
      </h2>
      <p className="step-desc">
        Takes 5 seconds—or skip right ahead and GhoomiGhoomi will pick a smart balanced mix.
      </p>

      <div className="field-group">
        <label className="field-label">
          <span>Room / Stay Type</span>
        </label>
        <div className="chips-wrap">
          {ROOM_TYPES.map((room) => {
            const sel = (trip.roomTypes || []).includes(room);
            return (
              <button
                key={room}
                type="button"
                className={`chip ${sel ? 'selected' : ''}`}
                onClick={() => toggleChip('roomTypes', room)}
              >
                {room}
                {sel && <Check size={14} />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="field-group">
        <label className="field-label">
          <span>Food Preference</span>
        </label>
        <div className="chips-wrap">
          {FOOD_PREFS.map((food) => {
            const sel = (trip.foodPrefs || []).includes(food);
            return (
              <button
                key={food}
                type="button"
                className={`chip teal ${sel ? 'selected' : ''}`}
                onClick={() => toggleChip('foodPrefs', food)}
              >
                {food}
                {sel && <Check size={14} />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="field-group">
        <label className="field-label">
          <span>Daily Schedule Pace</span>
        </label>
        <div className="cards-grid-2">
          {PACE_OPTIONS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`select-card ${trip.pace === p.id ? 'selected' : ''}`}
              onClick={() => updateTrip({ pace: p.id })}
            >
              <div className="select-card-title">{p.label}</div>
              <div className="select-card-sub">{p.sub}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="field-group">
        <label className="field-label">
          <span>Interests</span>
        </label>
        <div className="chips-wrap">
          {INTEREST_OPTIONS.map((item) => {
            const sel = (trip.interests || []).includes(item);
            return (
              <button
                key={item}
                type="button"
                className={`chip ${sel ? 'selected' : ''}`}
                onClick={() => toggleChip('interests', item)}
              >
                {item}
                {sel && <Check size={14} />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
