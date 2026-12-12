import React, { useState } from 'react';
import { RefreshCw, MapPin, Clock, Ticket } from 'lucide-react';
import { formatINR } from '../../utils/tripHelpers.js';

export default function ItineraryTab({ plan, onRegenerate }) {
  const days = Array.isArray(plan.itinerary) ? plan.itinerary : [];
  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const currentDay = days[activeDayIndex] || days[0];

  const renderSlot = (label, emoji, slot) => {
    if (!slot) return null;
    return (
      <div className="clean-box slot-card">
        <div className="slot-top">
          <span className="slot-label">
            {emoji} {label}
          </span>
          <span className="slot-time">
            <Clock size={12} /> {slot.time}
          </span>
        </div>

        <div className="slot-activity">{slot.activity}</div>

        <div className="stay-area" style={{ marginBottom: 8 }}>
          <MapPin size={13} color="var(--teal)" />
          <span>{slot.location}</span>
        </div>

        <div className="slot-tip clamp-2">{slot.tip}</div>

        <div className="amenity-tag" style={{ marginTop: 10, display: 'inline-flex', gap: 5 }}>
          <Ticket size={12} />
          {Number(slot.entry_fee_inr) > 0 ? formatINR(slot.entry_fee_inr) : 'Free'}
        </div>
      </div>
    );
  };

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3 className="panel-title">Day-by-Day Itinerary</h3>
          <p className="panel-sub">Clustered by nearby areas to save commute time</p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onRegenerate('itinerary')}
        >
          <RefreshCw size={14} /> Tweak Days
        </button>
      </div>

      <div className="day-pills">
        {days.map((d, idx) => (
          <button
            key={d.day || idx}
            type="button"
            className={`chip ${idx === activeDayIndex ? 'selected' : ''}`}
            onClick={() => setActiveDayIndex(idx)}
          >
            Day {d.day || idx + 1}
          </button>
        ))}
      </div>

      {currentDay && (
        <div>
          <div className="day-header-strip">
            <div>
              <div className="day-cluster-tag">
                DAY {currentDay.day} • {currentDay.area_cluster}
              </div>
              <div className="day-title-text">{currentDay.title}</div>
            </div>
            <div className="day-cost-pill">
              Est. {formatINR(currentDay.estimated_day_cost_inr)}
            </div>
          </div>

          <div className="slots-grid">
            {renderSlot('Morning', '🌅', currentDay.morning)}
            {renderSlot('Afternoon', '☀️', currentDay.afternoon)}
            {renderSlot('Evening', '🌆', currentDay.evening)}
          </div>
        </div>
      )}
    </div>
  );
}
