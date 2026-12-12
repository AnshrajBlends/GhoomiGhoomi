import React from 'react';
import { RefreshCw, MapPin, ExternalLink, Star } from 'lucide-react';
import { formatINR, buildBookingSearchUrl } from '../../utils/tripHelpers.js';

function shortRating(hint) {
  const match = String(hint || '').match(/(\d+(?:\.\d+)?)/);
  return match ? `${match[1]} ★` : '4.5 ★';
}

function shortType(type) {
  return String(type || 'Stay').split('/')[0].trim();
}

export default function StaysTab({ plan, trip, onRegenerate }) {
  const stays = Array.isArray(plan.stays) ? plan.stays : [];
  const destName = plan.trip_meta?.destination || trip.specificPlace;

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3 className="panel-title">Best Rooms & Stays</h3>
          <p className="panel-sub">
            {stays.length} curated picks for {plan.trip_meta?.nights || 4} nights
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onRegenerate('stays')}
        >
          <RefreshCw size={14} /> Swap Stays
        </button>
      </div>

      <div className="stays-grid">
        {stays.map((stay, idx) => (
          <div key={`${stay.name}-${idx}`} className="clean-box stay-card">
            <div>
              <div className="stay-top-row">
                <span className="pill-badge teal">{shortType(stay.type)}</span>
                <span className="rating-pill">
                  <Star size={12} fill="#f59e0b" color="#f59e0b" />
                  {shortRating(stay.rating_hint)}
                </span>
              </div>

              <h4 className="stay-name">{stay.name}</h4>

              <div className="stay-area">
                <MapPin size={13} color="var(--accent)" />
                <span>{stay.neighborhood}</span>
              </div>

              <p className="stay-desc clamp-2">{stay.why_recommended}</p>

              {Array.isArray(stay.amenities) && stay.amenities.length > 0 && (
                <div className="amenities-row">
                  {stay.amenities.slice(0, 3).map((am) => (
                    <span key={am} className="amenity-tag">
                      {am}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="stay-footer">
              <div>
                <div className="stay-price">
                  {formatINR(stay.nightly_rate_inr)}
                  <span> / night</span>
                </div>
                <div className="stay-total">Total ~{formatINR(stay.total_stay_inr)}</div>
              </div>

              <a
                href={buildBookingSearchUrl(stay, destName, trip)}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary btn-sm"
                style={{ textDecoration: 'none' }}
              >
                Check Rates <ExternalLink size={13} />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
