import React from 'react';
import { MapPin, Clock, Ticket } from 'lucide-react';
import { formatINR } from '../../utils/tripHelpers.js';

export default function BestPlacesTab({ plan }) {
  const days = Array.isArray(plan.itinerary) ? plan.itinerary : [];
  const seen = new Set();
  const places = [];

  for (const day of days) {
    const spots = Array.isArray(day.must_visit_spots) ? day.must_visit_spots : [];
    for (const spot of spots) {
      const key = (spot.name || '').trim().toLowerCase();
      if (key && !seen.has(key)) {
        seen.add(key);
        places.push({
          ...spot,
          day: day.day,
          area: day.area_cluster,
        });
      }
    }
  }

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3 className="panel-title">All Best Places to Visit</h3>
          <p className="panel-sub">
            {places.length} top spots in {plan.trip_meta?.destination || 'your destination'}
          </p>
        </div>
      </div>

      <div className="places-grid">
        {places.map((spot, idx) => (
          <div key={`${spot.name}-${idx}`} className="clean-box place-card">
            <div className="stay-top-row">
              <span className="pill-badge indigo">Day {spot.day}</span>
              <span className="amenity-tag">
                <Ticket size={11} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                {Number(spot.entry_fee_inr) > 0 ? formatINR(spot.entry_fee_inr) : 'Free'}
              </span>
            </div>

            <h4 className="place-name">{spot.name}</h4>

            {spot.area && (
              <div className="stay-area">
                <MapPin size={12} color="var(--accent)" />
                <span>{spot.area}</span>
              </div>
            )}

            <div className="place-time">
              <Clock size={12} /> Best: {spot.best_time}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
