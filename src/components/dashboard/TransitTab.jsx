import React from 'react';
import { RefreshCw, ArrowRight, Lightbulb, Navigation } from 'lucide-react';
import { formatINR } from '../../utils/tripHelpers.js';

export default function TransitTab({ plan, onRegenerate }) {
  const transit = plan.transit || {};
  const legs = Array.isArray(transit.legs) ? transit.legs : [];
  const hacks = Array.isArray(transit.budget_hacks) ? transit.budget_hacks.slice(0, 3) : [];
  const local = transit.local_commute || {};

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3 className="panel-title">Budget Travel Way</h3>
          <p className="panel-sub">
            {transit.main_mode_used} • Est. Total{' '}
            <strong>{formatINR(transit.total_transit_cost_inr)}</strong>
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onRegenerate('transit')}
        >
          <RefreshCw size={14} /> Regenerate Route
        </button>
      </div>

      <div className="legs-list">
        {legs.map((leg, i) => (
          <div key={`${leg.step_number || i}-${leg.from}`} className="clean-box leg-item">
            <div className="leg-num">{leg.step_number || i + 1}</div>
            <div style={{ flex: 1 }}>
              <div className="leg-top">
                <div className="leg-route">
                  <span>{leg.from}</span>
                  <ArrowRight size={14} />
                  <span>{leg.to}</span>
                </div>
                <div className="leg-meta">
                  <span className="amenity-tag">
                    {leg.mode} • {leg.duration}
                  </span>
                  <strong style={{ color: 'var(--accent)' }}>
                    {formatINR(leg.estimated_cost_inr)}
                  </strong>
                </div>
              </div>
              <div className="leg-tip clamp-2">{leg.booking_tip}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="cards-grid-2" style={{ marginTop: 18 }}>
        <div className="clean-box mini-info-box">
          <h4 className="mini-box-title">
            <Lightbulb size={15} color="var(--accent)" /> Top Transit Hacks
          </h4>
          <ul className="clean-list">
            {hacks.map((h, idx) => (
              <li key={idx}>{h}</li>
            ))}
          </ul>
        </div>

        <div className="clean-box mini-info-box">
          <h4 className="mini-box-title">
            <Navigation size={15} color="var(--teal)" /> Local: {local.recommended_mode}
          </h4>
          <div className="local-rate">~{formatINR(local.daily_estimated_inr)} / day</div>
          <ul className="clean-list">
            {(local.tips || []).slice(0, 3).map((t, idx) => (
              <li key={idx}>{t}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
