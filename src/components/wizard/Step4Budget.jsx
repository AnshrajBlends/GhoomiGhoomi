import React from 'react';
import { Wallet } from 'lucide-react';
import { BUDGET_TIERS } from '../../data/travelOptions.js';
import { computeTripStats, formatINR } from '../../utils/tripHelpers.js';

export default function Step4Budget({ trip, updateTrip }) {
  const stats = computeTripStats(trip);
  const maxSlider = stats.isInternational ? 500000 : 200000;
  const stepSlider = stats.isInternational ? 5000 : 1000;

  const applyTier = (tier) => {
    const rate = stats.isInternational
      ? tier.perPersonPerDayIntl
      : tier.perPersonPerDayIndia;
    const computedPerPerson = Math.round((rate * stats.days) / 500) * 500;
    const nextAmount =
      trip.budgetScope === 'per_person'
        ? computedPerPerson
        : computedPerPerson * stats.totalPeople;
    updateTrip({
      budgetTier: tier.id,
      budgetAmount: nextAmount,
    });
  };

  const toggleScope = (newScope) => {
    if (newScope === trip.budgetScope) return;
    const current = Number(trip.budgetAmount) || 25000;
    const converted =
      newScope === 'per_person'
        ? Math.round(current / stats.totalPeople)
        : current * stats.totalPeople;
    updateTrip({ budgetScope: newScope, budgetAmount: converted });
  };

  return (
    <div>
      <div className="step-eyebrow">Step 4 of 7 • Budget</div>
      <h2 className="step-title">What is your comfortable budget?</h2>
      <p className="step-desc">
        Give an approximate target or tap a tier below. GhoomiGhoomi will break down transit,
        stays, food, and activities transparently.
      </p>

      <div className="field-group">
        <div className="segmented">
          <button
            type="button"
            className={`segmented-btn ${trip.budgetScope === 'total' ? 'active' : ''}`}
            onClick={() => toggleScope('total')}
          >
            Total Trip Budget
          </button>
          <button
            type="button"
            className={`segmented-btn ${
              trip.budgetScope === 'per_person' ? 'active' : ''
            }`}
            onClick={() => toggleScope('per_person')}
          >
            Per Person
          </button>
        </div>
      </div>

      <div className="field-group">
        <div className="budget-display">
          <div>
            <span style={{ fontSize: '1.5rem', fontWeight: 700, marginRight: 4 }}>₹</span>
            <input
              type="number"
              min={2000}
              step={500}
              className="budget-amount-input"
              value={trip.budgetAmount}
              onChange={(e) =>
                updateTrip({
                  budgetAmount: Math.max(0, Number(e.target.value) || 0),
                  budgetTier: 'Custom',
                })
              }
            />
          </div>
          <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
            {trip.budgetScope === 'total' ? (
              <>
                ≈ <strong>{formatINR(stats.perPersonBudget)}</strong> / person for{' '}
                {stats.totalPeople} {stats.totalPeople === 1 ? 'traveler' : 'travelers'}
              </>
            ) : (
              <>
                Total trip = <strong>{formatINR(stats.totalBudget)}</strong> for{' '}
                {stats.totalPeople} {stats.totalPeople === 1 ? 'traveler' : 'travelers'}
              </>
            )}
          </div>
        </div>

        <input
          type="range"
          className="range-slider"
          min={3000}
          max={maxSlider}
          step={stepSlider}
          value={Math.min(maxSlider, Math.max(3000, Number(trip.budgetAmount) || 25000))}
          onChange={(e) =>
            updateTrip({
              budgetAmount: Number(e.target.value),
              budgetTier: 'Custom',
            })
          }
        />
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.78rem',
            color: 'var(--ink-subtle)',
            marginTop: 4,
          }}
        >
          <span>₹3,000</span>
          <span>{formatINR(maxSlider)}+</span>
        </div>
      </div>

      <div className="field-group">
        <label className="field-label">
          <span>Not sure? Tap a quick tier</span>
        </label>
        <div className="cards-grid-3">
          {BUDGET_TIERS.map((tier) => {
            const isSel = trip.budgetTier === tier.id;
            const rate = stats.isInternational
              ? tier.perPersonPerDayIntl
              : tier.perPersonPerDayIndia;
            const previewTotal =
              Math.round((rate * stats.days * stats.totalPeople) / 500) * 500;
            return (
              <button
                key={tier.id}
                type="button"
                className={`select-card ${isSel ? 'selected' : ''}`}
                onClick={() => applyTier(tier)}
              >
                <div className="select-card-icon">
                  <Wallet size={17} />
                </div>
                <div className="select-card-title">{tier.label}</div>
                <div className="select-card-sub">
                  Est. {formatINR(previewTotal)} total
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
