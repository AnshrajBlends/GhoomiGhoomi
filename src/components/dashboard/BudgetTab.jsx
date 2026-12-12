import React from 'react';
import { RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react';
import { formatINR } from '../../utils/tripHelpers.js';

const CATEGORY_COLORS = {
  travel: '#4f46e5',
  stay: '#0d9488',
  food: '#d97706',
  activities: '#ec4899',
  buffer: '#64748b',
};

export default function BudgetTab({ plan, onRegenerate }) {
  const split = plan.budget_split || {};
  const meta = plan.trip_meta || {};
  const categories = Array.isArray(split.categories) ? split.categories : [];
  const totalEst = split.total_estimated_inr || meta.estimated_total_inr || 0;
  const targetBudget = split.target_budget_inr || meta.total_budget_inr || 0;
  const fits = totalEst <= targetBudget * 1.05;

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3 className="panel-title">Budget Breakdown</h3>
          <p className="panel-sub">
            Target {formatINR(targetBudget)} • Estimated{' '}
            <strong>{formatINR(totalEst)}</strong> ({formatINR(split.per_person_inr)} /
            person)
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onRegenerate('budget_split')}
        >
          <RefreshCw size={14} /> Adjust Budget
        </button>
      </div>

      <div
        className={`info-banner ${fits ? 'teal' : 'warning'}`}
        style={{ marginTop: 0, marginBottom: 18 }}
      >
        {fits ? (
          <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        ) : (
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        )}
        <div>
          <strong>{fits ? 'Fits Your Budget' : 'Slightly Above Target'}</strong> —{' '}
          <span>{meta.budget_verdict || meta.budget_tip}</span>
        </div>
      </div>

      <div className="stacked-bar" title="Estimated budget split">
        {categories.map((cat) => (
          <div
            key={cat.key || cat.label}
            style={{
              width: `${Math.max(4, cat.percentage || 0)}%`,
              background: CATEGORY_COLORS[cat.key] || '#64748b',
              transition: 'width 0.3s ease',
            }}
            title={`${cat.label}: ${formatINR(cat.amount_inr)} (${cat.percentage}%)`}
          />
        ))}
      </div>

      <div className="budget-cat-grid">
        {categories.map((cat) => {
          const color = CATEGORY_COLORS[cat.key] || '#64748b';
          return (
            <div key={cat.key || cat.label} className="clean-box budget-cat-card">
              <div className="budget-cat-top">
                <span className="budget-cat-label">
                  <span className="color-dot" style={{ background: color }} />
                  {cat.label}
                </span>
                <span className="budget-cat-pct">{cat.percentage}%</span>
              </div>
              <div className="budget-cat-amt">{formatINR(cat.amount_inr)}</div>
              <div className="budget-cat-note clamp-2">{cat.notes}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
