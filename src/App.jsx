import React, { useState } from 'react';
import { Compass, ArrowLeft, ArrowRight } from 'lucide-react';
import Step1OriginDestination from './components/wizard/Step1OriginDestination.jsx';
import Step2Dates from './components/wizard/Step2Dates.jsx';
import Step3Travelers from './components/wizard/Step3Travelers.jsx';
import Step4Budget from './components/wizard/Step4Budget.jsx';
import Step5Transit from './components/wizard/Step5Transit.jsx';
import Step6Style from './components/wizard/Step6Style.jsx';
import Step7Review from './components/wizard/Step7Review.jsx';
import OutputDashboard from './components/dashboard/OutputDashboard.jsx';
import {
  suggestDestinations,
  generateFullPlan,
  regenerateSection,
} from './utils/api.js';

const INITIAL_TRIP = {
  originCity: 'Lucknow',
  destinationMode: 'specific',
  specificPlace: 'Manali',
  vibes: ['Mountains'],
  visaPreference: 'Visa-Free',
  chosenDestination: null,
  dateMode: 'flexible',
  startDate: '',
  endDate: '',
  flexibleMonth: 'December',
  flexibleDays: 5,
  groupType: 'Family',
  adults: 2,
  children: 1,
  budgetScope: 'total',
  budgetAmount: 25000,
  budgetTier: 'Mid-Range',
  mainTransit: 'ai_suggest',
  localCommute: 'Rented Scooter/Car',
  roomTypes: ['Homestay/Airbnb'],
  foodPrefs: ['Local Mix'],
  pace: 'Relaxed',
  interests: ['Hidden Gems', 'Photography'],
};

const TOTAL_STEPS = 7;

export default function App() {
  const [trip, setTrip] = useState(INITIAL_TRIP);
  const [step, setStep] = useState(1);
  const [returnToReview, setReturnToReview] = useState(false);

  const [recommendations, setRecommendations] = useState([]);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [regenLoading, setRegenLoading] = useState(false);
  const [error, setError] = useState('');

  const updateTrip = (patch) => {
    setTrip((prev) => {
      const next = { ...prev, ...patch };
      if (
        patch.destinationMode !== undefined ||
        patch.specificPlace !== undefined ||
        patch.vibes !== undefined ||
        patch.visaPreference !== undefined
      ) {
        if (!patch.chosenDestination) {
          setRecommendations([]);
        }
      }
      return next;
    });
    setError('');
  };

  const canProceedStep = () => {
    if (step === 1) {
      if (!trip.originCity.trim()) return false;
      if (trip.destinationMode === 'specific' && !trip.specificPlace.trim()) return false;
      return true;
    }
    if (step === 2 && trip.dateMode === 'exact') {
      return Boolean(trip.startDate && trip.endDate && trip.endDate >= trip.startDate);
    }
    return true;
  };

  const handleNext = () => {
    if (!canProceedStep()) return;
    if (returnToReview) {
      setReturnToReview(false);
      setStep(7);
    } else {
      setStep((s) => Math.min(TOTAL_STEPS, s + 1));
    }
  };

  const handleBack = () => {
    if (returnToReview) {
      setReturnToReview(false);
      setStep(7);
    } else {
      setStep((s) => Math.max(1, s - 1));
    }
  };

  const handleJumpToStep = (targetStep) => {
    setReturnToReview(true);
    setStep(targetStep);
  };

  const handleSuggestDestinations = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await suggestDestinations(trip);
      setRecommendations(res.recommendations || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePlan = async (overrideTrip) => {
    const payload = overrideTrip || trip;
    setLoading(true);
    setError('');
    try {
      const res = await generateFullPlan(payload);
      setPlan(res.plan);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePickRecommendation = (rec) => {
    const updated = {
      ...trip,
      chosenDestination: rec,
      specificPlace: rec.name,
    };
    setTrip(updated);
    handleGeneratePlan(updated);
  };

  const handleRegenerateSection = async (sectionKey, instruction) => {
    setRegenLoading(true);
    setError('');
    try {
      const res = await regenerateSection({
        tripInput: trip,
        currentPlan: plan,
        sectionKey,
        instruction,
      });
      setPlan((prev) => ({
        ...prev,
        [sectionKey]: res.data,
      }));
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setRegenLoading(false);
    }
  };

  const handleResetAll = () => {
    setPlan(null);
    setRecommendations([]);
    setTrip(INITIAL_TRIP);
    setStep(1);
    setReturnToReview(false);
    setError('');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <button
            type="button"
            className="brand"
            onClick={() => setPlan(null)}
          >
            <div className="brand-mark">
              <Compass size={20} />
            </div>
            <div style={{ textAlign: 'left' }}>
              <div className="brand-title">GhoomiGhoomi</div>
              <span className="brand-sub">Step-by-Step AI Travel Guide</span>
            </div>
          </button>
        </div>
      </header>

      {plan ? (
        <OutputDashboard
          trip={trip}
          plan={plan}
          onEditInputs={() => {
            setPlan(null);
            setStep(7);
          }}
          onResetAll={handleResetAll}
          onRegenerateSection={handleRegenerateSection}
          regenLoading={regenLoading}
        />
      ) : (
        <main className="wizard-container">
          <div className="progress-header">
            <div className="progress-meta">
              <span>
                Step {step} of {TOTAL_STEPS}
              </span>
              <span>{Math.round((step / TOTAL_STEPS) * 100)}% complete</span>
            </div>
            <div className="step-dots">
              {Array.from({ length: TOTAL_STEPS }, (_, i) => {
                const s = i + 1;
                return (
                  <button
                    key={s}
                    type="button"
                    aria-label={`Go to step ${s}`}
                    className={`step-dot ${s < step ? 'done' : s === step ? 'active' : ''}`}
                    disabled={s > step && !returnToReview}
                    onClick={() => setStep(s)}
                  />
                );
              })}
            </div>
          </div>

          <section className="wizard-card">
            {step === 1 && <Step1OriginDestination trip={trip} updateTrip={updateTrip} />}
            {step === 2 && <Step2Dates trip={trip} updateTrip={updateTrip} />}
            {step === 3 && <Step3Travelers trip={trip} updateTrip={updateTrip} />}
            {step === 4 && <Step4Budget trip={trip} updateTrip={updateTrip} />}
            {step === 5 && <Step5Transit trip={trip} updateTrip={updateTrip} />}
            {step === 6 && (
              <Step6Style
                trip={trip}
                updateTrip={updateTrip}
                onSkip={() => {
                  setReturnToReview(false);
                  setStep(7);
                }}
              />
            )}
            {step === 7 && (
              <Step7Review
                trip={trip}
                updateTrip={updateTrip}
                onJumpToStep={handleJumpToStep}
                onGenerate={handleGeneratePlan}
                onSuggestDestinations={handleSuggestDestinations}
                recommendations={recommendations}
                onPickRecommendation={handlePickRecommendation}
                loading={loading}
                error={error}
              />
            )}

            {step < 7 && (
              <div className="wizard-footer">
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={step === 1 && !returnToReview}
                  onClick={handleBack}
                >
                  <ArrowLeft size={16} /> {returnToReview ? 'Cancel Edit' : 'Back'}
                </button>

                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!canProceedStep()}
                  onClick={handleNext}
                >
                  {returnToReview ? 'Save & Back to Review' : 'Continue'}{' '}
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </section>
        </main>
      )}
    </div>
  );
}
