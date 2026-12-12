import React, { useState } from 'react';
import { MapPin, Compass, Globe2, Search, Check } from 'lucide-react';
import {
  ORIGIN_CITIES,
  POPULAR_DESTINATIONS,
  VIBES,
  VISA_PREFERENCES,
} from '../../data/travelOptions.js';

export default function Step1OriginDestination({ trip, updateTrip }) {
  const [originFocus, setOriginFocus] = useState(false);
  const [destFocus, setDestFocus] = useState(false);

  const originMatches = ORIGIN_CITIES.filter((c) =>
    c.name.toLowerCase().includes((trip.originCity || '').toLowerCase())
  ).slice(0, 6);

  const destMatches = POPULAR_DESTINATIONS.filter((d) =>
    d.name.toLowerCase().includes((trip.specificPlace || '').toLowerCase())
  ).slice(0, 7);

  const toggleVibe = (vibeId) => {
    const current = trip.vibes || [];
    const exists = current.includes(vibeId);
    updateTrip({
      vibes: exists ? current.filter((v) => v !== vibeId) : [...current, vibeId],
    });
  };

  return (
    <div>
      <div className="step-eyebrow">Step 1 of 7 • Route & Vibe</div>
      <h2 className="step-title">Where are you starting from, and where to?</h2>
      <p className="step-desc">
        Pick your origin city for accurate transit routes and prices, then choose a
        specific place or let GhoomiGhoomi recommend hidden gems.
      </p>

      {/* Origin City */}
      <div className="field-group">
        <label className="field-label">
          <span>Your Origin City</span>
          <span className="field-hint">Needed for travel routes & fares</span>
        </label>
        <div className="input-wrap">
          <MapPin size={18} className="input-icon" />
          <input
            type="text"
            className="text-input"
            placeholder="e.g., Lucknow, Delhi, Mumbai..."
            value={trip.originCity}
            onFocus={() => setOriginFocus(true)}
            onBlur={() => setTimeout(() => setOriginFocus(false), 160)}
            onChange={(e) => updateTrip({ originCity: e.target.value })}
          />
          {originFocus && originMatches.length > 0 && (
            <div className="autocomplete-list">
              {originMatches.map((city) => (
                <button
                  key={city.name}
                  type="button"
                  className="autocomplete-item"
                  onMouseDown={() => {
                    updateTrip({ originCity: city.name });
                    setOriginFocus(false);
                  }}
                >
                  <strong>{city.name}</strong>
                  <span className="autocomplete-tag">{city.tag}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Destination Mode */}
      <div className="field-group">
        <label className="field-label">
          <span>Destination Path</span>
        </label>
        <div className="cards-grid-3">
          <button
            type="button"
            className={`select-card ${trip.destinationMode === 'specific' ? 'selected' : ''}`}
            onClick={() =>
              updateTrip({ destinationMode: 'specific', chosenDestination: null })
            }
          >
            <div className="select-card-icon">
              <Search size={18} />
            </div>
            <div className="select-card-title">Enter Specific Place</div>
            <div className="select-card-sub">
              Already have Manali, Goa, or Bali in mind
            </div>
          </button>

          <button
            type="button"
            className={`select-card ${trip.destinationMode === 'india' ? 'selected' : ''}`}
            onClick={() =>
              updateTrip({ destinationMode: 'india', chosenDestination: null })
            }
          >
            <div className="select-card-icon">
              <Compass size={18} />
            </div>
            <div className="select-card-title">Suggest Best in India</div>
            <div className="select-card-sub">
              AI picks 4 Indian spots matching your vibe
            </div>
          </button>

          <button
            type="button"
            className={`select-card ${
              trip.destinationMode === 'outside_india' ? 'selected' : ''
            }`}
            onClick={() =>
              updateTrip({
                destinationMode: 'outside_india',
                chosenDestination: null,
                mainTransit: ['train', 'bus', 'own_vehicle'].includes(trip.mainTransit)
                  ? 'flight'
                  : trip.mainTransit,
              })
            }
          >
            <div className="select-card-icon">
              <Globe2 size={18} />
            </div>
            <div className="select-card-title">Suggest Outside India</div>
            <div className="select-card-sub">
              International trips with visa filter & tips
            </div>
          </button>
        </div>
      </div>

      {/* Specific Place Autocomplete */}
      {trip.destinationMode === 'specific' && (
        <div className="field-group">
          <label className="field-label">
            <span>Destination Name</span>
            <span className="field-hint">Type any city, state, or country</span>
          </label>
          <div className="input-wrap">
            <Search size={18} className="input-icon" />
            <input
              type="text"
              className="text-input"
              placeholder="Search Manali, Goa, Bali, Kyoto, Paris..."
              value={trip.specificPlace}
              onFocus={() => setDestFocus(true)}
              onBlur={() => setTimeout(() => setDestFocus(false), 160)}
              onChange={(e) => updateTrip({ specificPlace: e.target.value })}
            />
            {destFocus && destMatches.length > 0 && (
              <div className="autocomplete-list">
                {destMatches.map((dest) => (
                  <button
                    key={dest.name}
                    type="button"
                    className="autocomplete-item"
                    onMouseDown={() => {
                      updateTrip({
                        specificPlace: dest.name,
                        mainTransit:
                          dest.isInternational &&
                          ['train', 'bus', 'own_vehicle'].includes(trip.mainTransit)
                            ? 'flight'
                            : trip.mainTransit,
                      });
                      setDestFocus(false);
                    }}
                  >
                    <span>
                      <strong>{dest.name}</strong>{' '}
                      <span style={{ color: 'var(--ink-muted)', fontSize: '0.82rem' }}>
                        • {dest.country}
                      </span>
                    </span>
                    <span className="autocomplete-tag">{dest.tag}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Vibe & Visa Filters for AI Suggest modes */}
      {(trip.destinationMode === 'india' || trip.destinationMode === 'outside_india') && (
        <div className="field-group">
          <label className="field-label">
            <span>Pick Your Vibe</span>
            <span className="field-hint">Select one or more</span>
          </label>
          <div className="chips-wrap">
            {VIBES.map((v) => {
              const selected = (trip.vibes || []).includes(v.id);
              return (
                <button
                  key={v.id}
                  type="button"
                  className={`chip ${selected ? 'selected' : ''}`}
                  onClick={() => toggleVibe(v.id)}
                >
                  <span>{v.emoji}</span>
                  <span>{v.label}</span>
                  {selected && <Check size={14} />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {trip.destinationMode === 'outside_india' && (
        <div className="field-group">
          <label className="field-label">
            <span>Visa Preference (Indian Passport)</span>
          </label>
          <div className="segmented">
            {VISA_PREFERENCES.map((vp) => (
              <button
                key={vp.id}
                type="button"
                className={`segmented-btn ${
                  trip.visaPreference === vp.id ? 'active' : ''
                }`}
                onClick={() => updateTrip({ visaPreference: vp.id })}
              >
                {vp.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
