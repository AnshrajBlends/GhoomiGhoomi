import React, { useState } from 'react';
import { X, Sparkles } from 'lucide-react';

const SECTION_PRESETS = {
  budget_split: [
    'Cut overall cost by 20%',
    'Allocate more to food & experiences',
    'Keep a larger emergency buffer',
  ],
  stays: [
    'Swap to cheaper budget stays',
    'Show boutique homestays instead',
    'Focus on walkable central areas',
  ],
  transit: [
    'Find the cheapest overnight route',
    'Prioritize fastest arrival time',
    'Include scenic stopover ideas',
  ],
  itinerary: [
    'Make Day 2 cheaper',
    'Make the schedule more relaxed',
    'Add more hidden gems & sunrise spots',
  ],
  essentials: [
    'Focus on pure vegetarian food spots',
    'Add monsoon / rain backup packing items',
    'Include budget street-food picks',
  ],
};

const SECTION_LABELS = {
  budget_split: 'Budget Breakdown',
  stays: 'Best Rooms & Stays',
  transit: 'Travel Route & Commute',
  itinerary: 'Day-by-Day Itinerary',
  essentials: 'Essentials & Packing',
};

export default function RegenerateModal({
  sectionKey,
  onClose,
  onConfirm,
  loading,
}) {
  const [instruction, setInstruction] = useState('');
  if (!sectionKey) return null;

  const presets = SECTION_PRESETS[sectionKey] || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!instruction.trim()) return;
    onConfirm(sectionKey, instruction.trim());
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 12,
          }}
        >
          <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>
            Regenerate {SECTION_LABELS[sectionKey]}
          </h3>
          <button
            type="button"
            className="edit-mini-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
          Update only this section without regenerating your whole trip. Tap a preset or
          write your own tweak:
        </p>

        <div className="chips-wrap" style={{ marginBottom: 14 }}>
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              className={`chip ${instruction === p ? 'selected' : ''}`}
              onClick={() => setInstruction(p)}
            >
              {p}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <textarea
            rows={3}
            className="text-input no-icon"
            placeholder="e.g., Swap hotel to a quiet riverside stay under ₹2,500/night..."
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
          />

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 10,
              marginTop: 16,
            }}
          >
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || !instruction.trim()}
            >
              {loading ? (
                <>
                  <span className="spinner" /> Updating...
                </>
              ) : (
                <>
                  <Sparkles size={16} /> Update Section
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
