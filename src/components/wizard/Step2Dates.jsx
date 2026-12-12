import React from 'react';
import { Calendar, Clock } from 'lucide-react';
import { MONTHS_AND_SEASONS } from '../../data/travelOptions.js';
import { computeTripStats } from '../../utils/tripHelpers.js';

export default function Step2Dates({ trip, updateTrip }) {
  const stats = computeTripStats(trip);
  const todayStr = new Date().toISOString().split('T')[0];

  const handleStartDateChange = (val) => {
    const patch = { startDate: val };
    if (trip.endDate && val > trip.endDate) {
      patch.endDate = val;
    }
    updateTrip(patch);
  };

  return (
    <div>
      <div className="step-eyebrow">Step 2 of 7 • Timing</div>
      <h2 className="step-title">When are you planning to travel?</h2>
      <p className="step-desc">
        Exact dates help lock hotel rates, or stay flexible so GhoomiGhoomi can factor in
        seasonal weather and crowd levels.
      </p>

      <div className="field-group">
        <div className="segmented">
          <button
            type="button"
            className={`segmented-btn ${trip.dateMode === 'exact' ? 'active' : ''}`}
            onClick={() => updateTrip({ dateMode: 'exact' })}
          >
            <Calendar size={14} style={{ marginRight: 6, verticalAlign: '-2px' }} />
            Exact Dates
          </button>
          <button
            type="button"
            className={`segmented-btn ${trip.dateMode === 'flexible' ? 'active' : ''}`}
            onClick={() => updateTrip({ dateMode: 'flexible' })}
          >
            <Clock size={14} style={{ marginRight: 6, verticalAlign: '-2px' }} />
            Flexible Month / Days
          </button>
        </div>
      </div>

      {trip.dateMode === 'exact' ? (
        <div className="cards-grid-2">
          <div className="field-group">
            <label className="field-label">Departure Date</label>
            <input
              type="date"
              className="text-input no-icon"
              min={todayStr}
              value={trip.startDate}
              onChange={(e) => handleStartDateChange(e.target.value)}
            />
          </div>
          <div className="field-group">
            <label className="field-label">Return Date</label>
            <input
              type="date"
              className="text-input no-icon"
              min={trip.startDate || todayStr}
              value={trip.endDate}
              onChange={(e) => updateTrip({ endDate: e.target.value })}
            />
          </div>
        </div>
      ) : (
        <>
          <div className="field-group">
            <label className="field-label">
              <span>Preferred Month or Season</span>
            </label>
            <select
              className="text-input no-icon"
              value={trip.flexibleMonth}
              onChange={(e) => updateTrip({ flexibleMonth: e.target.value })}
            >
              {MONTHS_AND_SEASONS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label">
              <span>Trip Duration (Days)</span>
              <span className="field-hint">Quick presets or custom</span>
            </label>
            <div className="chips-wrap" style={{ marginBottom: 12 }}>
              {[3, 4, 5, 7, 10, 14].map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`chip ${Number(trip.flexibleDays) === d ? 'selected' : ''}`}
                  onClick={() => updateTrip({ flexibleDays: d })}
                >
                  {d} Days
                </button>
              ))}
            </div>
            <div className="stepper-box">
              <div>
                <strong>Custom Duration</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  {stats.days} Days / {stats.nights} Nights
                </div>
              </div>
              <div className="stepper-controls">
                <button
                  type="button"
                  className="stepper-btn"
                  disabled={trip.flexibleDays <= 1}
                  onClick={() =>
                    updateTrip({ flexibleDays: Math.max(1, trip.flexibleDays - 1) })
                  }
                >
                  −
                </button>
                <span className="stepper-val">{trip.flexibleDays}</span>
                <button
                  type="button"
                  className="stepper-btn"
                  disabled={trip.flexibleDays >= 30}
                  onClick={() =>
                    updateTrip({ flexibleDays: Math.min(30, trip.flexibleDays + 1) })
                  }
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      <div className="info-banner teal">
        <span>
          Trip length calculated: <strong>{stats.days} Days</strong> ({stats.nights}{' '}
          {stats.nights === 1 ? 'Night' : 'Nights'}).
        </span>
      </div>
    </div>
  );
}
