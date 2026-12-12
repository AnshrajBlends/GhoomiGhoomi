import React, { useState } from 'react';
import {
  RefreshCw,
  Utensils,
  CloudSun,
  CheckSquare,
  Square,
  Globe2,
  ShieldCheck,
} from 'lucide-react';
import { formatINR } from '../../utils/tripHelpers.js';

export default function EssentialsTab({ plan, onRegenerate }) {
  const ess = plan.essentials || {};
  const foods = Array.isArray(ess.local_foods_to_try)
    ? ess.local_foods_to_try.slice(0, 4)
    : [];
  const packingGroups = Array.isArray(ess.packing_list) ? ess.packing_list : [];
  const safety = Array.isArray(ess.safety_and_etiquette)
    ? ess.safety_and_etiquette.slice(0, 4)
    : [];
  const intl = ess.international_essentials;

  const [checkedItems, setCheckedItems] = useState({});
  const togglePacked = (key) =>
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3 className="panel-title">Essentials, Food & Packing</h3>
          <p className="panel-sub">
            Local dishes, weather checklist
            {intl ? ', and international travel docs' : ''}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onRegenerate('essentials')}
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {intl && (
        <div
          style={{
            border: '1.5px solid rgba(13, 148, 136, 0.3)',
            background: 'var(--teal-soft)',
            borderRadius: 16,
            padding: 16,
            marginBottom: 18,
          }}
        >
          <h4
            style={{
              margin: '0 0 10px',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              color: '#0b534d',
              fontSize: '0.98rem',
            }}
          >
            <Globe2 size={17} /> Passport, Visa, SIM & Currency ({intl.local_currency_code})
          </h4>
          <div className="cards-grid-2">
            <div style={{ fontSize: '0.84rem', lineHeight: 1.5 }}>
              <div>
                <strong>Visa:</strong> {intl.visa_requirement} ({intl.visa_cost_and_process})
              </div>
              <div style={{ marginTop: 6 }}>
                <strong>Passport:</strong> {intl.passport_validity_note}
              </div>
            </div>
            <div style={{ fontSize: '0.84rem', lineHeight: 1.5 }}>
              <div>
                <strong>SIM:</strong> {intl.sim_and_connectivity}
              </div>
              <div style={{ marginTop: 6 }}>
                <strong>Currency:</strong> {intl.currency_and_payments}
              </div>
            </div>
          </div>
        </div>
      )}

      {ess.weather_summary && (
        <div className="info-banner teal" style={{ marginTop: 0, marginBottom: 18 }}>
          <CloudSun size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Weather:</strong> {ess.weather_summary}
          </div>
        </div>
      )}

      <div style={{ marginBottom: 20 }}>
        <h4 className="mini-box-title" style={{ marginBottom: 10 }}>
          <Utensils size={15} color="var(--accent)" /> Local Food to Try
        </h4>
        <div className="cards-grid-2">
          {foods.map((f, idx) => (
            <div key={`${f.name}-${idx}`} className="clean-box mini-info-box">
              <div className="food-top">
                <strong>{f.name}</strong>
                <span className="food-price">~{formatINR(f.avg_price_inr)}</span>
              </div>
              <div className="food-desc clamp-2">{f.description}</div>
              <span className="food-tag">
                {f.veg_friendly ? 'Veg-Friendly' : 'Non-Veg Pick'}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <h4 className="mini-box-title" style={{ marginBottom: 10 }}>
          Packing Checklist
        </h4>
        <div className="cards-grid-3">
          {packingGroups.map((grp) => (
            <div key={grp.category} className="clean-box mini-info-box">
              <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 10 }}>
                {grp.category}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {(grp.items || []).map((item) => {
                  const key = `${grp.category}:${item}`;
                  const checked = !!checkedItems[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => togglePacked(key)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        textAlign: 'left',
                        cursor: 'pointer',
                        color: checked ? 'var(--ink-subtle)' : 'var(--ink)',
                        textDecoration: checked ? 'line-through' : 'none',
                        fontSize: '0.83rem',
                      }}
                    >
                      {checked ? (
                        <CheckSquare size={15} color="var(--teal)" />
                      ) : (
                        <Square size={15} color="var(--ink-subtle)" />
                      )}
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {safety.length > 0 && (
        <div className="clean-box mini-info-box">
          <h4 className="mini-box-title">
            <ShieldCheck size={15} color="var(--teal)" /> Safety & Local Tips
          </h4>
          <ul className="clean-list">
            {safety.map((s, idx) => (
              <li key={idx}>{s}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
