import React from 'react';
import {
  Pencil,
  AlertTriangle,
  Sparkles,
  MapPin,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import {
  computeTripStats,
  checkBudgetFeasibility,
  formatINR,
} from '../../utils/tripHelpers.js';

export default function Step7Review({
  trip,
  updateTrip,
  onJumpToStep,
  onGenerate,
  onSuggestDestinations,
  recommendations,
  onPickRecommendation,
  loading,
  error,
}) {
  const stats = computeTripStats(trip);
  const budgetWarning = checkBudgetFeasibility(trip);
  const needsDiscovery =
    trip.destinationMode !== 'specific' && !trip.chosenDestination;

  const destinationSummary =
    trip.chosenDestination?.name ||
    (trip.destinationMode === 'specific'
      ? trip.specificPlace || 'Not specified'
      : trip.destinationMode === 'india'
      ? `AI Suggest in India (${(trip.vibes || []).join(', ') || 'Any Vibe'})`
      : `AI Suggest Outside India (${(trip.vibes || []).join(', ') || 'Any Vibe'} • ${trip.visaPreference})`);

  const datesSummary =
    trip.dateMode === 'exact'
      ? `${trip.startDate || '?'} → ${trip.endDate || '?'} (${stats.days} days)`
      : `${trip.flexibleMonth} • ${stats.days} Days`;

  const transitMap = {
    ai_suggest: 'AI Cheapest/Fastest',
    flight: 'Flight',
    train: 'Train',
    bus: 'Bus / Volvo',
    own_vehicle: 'Own Car / Bike',
  };

  const rows = [
    { label: 'Origin City', val: trip.originCity || 'Not set', step: 1 },
    { label: 'Destination', val: destinationSummary, step: 1 },
    { label: 'Dates & Duration', val: datesSummary, step: 2 },
    {
      label: 'Travelers',
      val: `${trip.groupType} (${stats.adults}A${stats.children ? `, ${stats.children}C` : ''})`,
      step: 3,
    },
    {
      label: 'Budget',
      val: `${formatINR(stats.totalBudget)} total (${formatINR(stats.perPersonBudget)}/person)`,
      step: 4,
    },
    {
      label: 'Transit & Local',
      val: `${transitMap[trip.mainTransit] || trip.mainTransit} • ${trip.localCommute}`,
      step: 5,
    },
    {
      label: 'Style & Food',
      val: [
        ...(trip.roomTypes || []),
        ...(trip.foodPrefs || []),
        trip.pace,
      ]
        .filter(Boolean)
        .join(', ') || 'Balanced defaults',
      step: 6,
    },
  ];

  return (
    <div>
      <div className="step-eyebrow">Step 7 of 7 • Review</div>
      <h2 className="step-title">
        {recommendations.length > 0 && needsDiscovery
          ? 'Pick one of GhoomiGhoomi’s top matches'
          : 'Ready to build your custom travel guide'}
      </h2>
      <p className="step-desc">
        Double-check your inputs below. Tap any pencil icon to tweak a detail before
        generating.
      </p>

      <div className="summary-list">
        {rows.map((row) => (
          <div key={row.label} className="summary-row">
            <div>
              <div className="summary-row-label">{row.label}</div>
              <div className="summary-row-val">{row.val}</div>
            </div>
            <button
              type="button"
              className="edit-mini-btn"
              title={`Edit ${row.label}`}
              onClick={() => onJumpToStep(row.step)}
            >
              <Pencil size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* Smart Budget Feasibility Warning */}
      {budgetWarning && (
        <div className="info-banner warning" style={{ marginTop: 18 }}>
          <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>Budget Heads-Up</div>
            <div>{budgetWarning.message}</div>
            <div className="chips-wrap" style={{ marginTop: 10 }}>
              {budgetWarning.fixes.map((fix) => (
                <button
                  key={fix.id}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => updateTrip(fix.apply(trip))}
                >
                  {fix.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="info-banner error" style={{ marginTop: 16 }}>
          <span>{error}</span>
        </div>
      )}

      {/* AI Destination Recommendations View */}
      {recommendations.length > 0 && trip.destinationMode !== 'specific' && (
        <div style={{ marginTop: 24 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>
              Tap a destination to generate your full guide
            </h3>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={loading}
              onClick={onSuggestDestinations}
            >
              <RefreshCw size={14} /> Refresh Picks
            </button>
          </div>

          <div className="rec-grid">
            {recommendations.map((rec) => (
              <button
                key={rec.name}
                type="button"
                className="rec-card"
                disabled={loading}
                onClick={() => onPickRecommendation(rec)}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      marginBottom: 6,
                    }}
                  >
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: 'var(--teal)',
                        background: 'var(--teal-soft)',
                        padding: '3px 9px',
                        borderRadius: 999,
                      }}
                    >
                      {rec.region_tag || rec.country}
                    </span>
                    <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                      {rec.visa_status}
                    </span>
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.22rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <MapPin size={16} color="var(--accent)" />
                    {rec.name}
                  </div>
                  <div
                    style={{
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      color: 'var(--accent)',
                      marginTop: 3,
                    }}
                  >
                    {rec.tagline}
                  </div>
                  <p
                    className="clamp-2"
                    style={{
                      fontSize: '0.82rem',
                      color: 'var(--ink-muted)',
                      margin: '6px 0 0',
                      lineHeight: 1.4,
                    }}
                  >
                    {rec.why_it_fits}
                  </p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderTop: '1px solid var(--border)',
                    paddingTop: 10,
                    fontSize: '0.84rem',
                  }}
                >
                  <div>
                    <strong>Est. {formatINR(rec.estimated_total_inr)}</strong>{' '}
                    <span style={{ color: 'var(--ink-subtle)' }}>total</span>
                  </div>
                  <span
                    style={{
                      color: 'var(--accent)',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    Select <ArrowRight size={14} />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Primary CTA */}
      <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end' }}>
        {needsDiscovery && recommendations.length === 0 ? (
          <button
            type="button"
            className="btn btn-primary"
            disabled={loading}
            onClick={onSuggestDestinations}
          >
            {loading ? (
              <>
                <span className="spinner" /> Finding Best Destinations...
              </>
            ) : (
              <>
                <Sparkles size={18} /> Suggest Matching Destinations
              </>
            )}
          </button>
        ) : (
          !needsDiscovery && (
            <button
              type="button"
              className="btn btn-primary"
              disabled={loading}
              onClick={() => onGenerate()}
            >
              {loading ? (
                <>
                  <span className="spinner" /> Generating Full Travel Guide...
                </>
              ) : (
                <>
                  <Sparkles size={18} /> Generate GhoomiGhoomi Guide
                </>
              )}
            </button>
          )
        )}
      </div>
    </div>
  );
}
