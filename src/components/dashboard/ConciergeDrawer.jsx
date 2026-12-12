import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Sparkles, MessageCircle } from 'lucide-react';
import { askFollowUpQuestion } from '../../utils/api.js';

const STARTER_QUESTIONS = [
  'What if it rains on Day 2—any indoor backups?',
  'Suggest top vegetarian cafes near my stay',
  'How can I shave ₹3,000 off this trip?',
  'Any local scams or tourist traps to avoid?',
];

export default function ConciergeDrawer({
  open,
  onClose,
  trip,
  plan,
}) {
  const [messages, setMessages] = useState([
    {
      role: 'model',
      text: `I have your full ${plan?.trip_meta?.destination || ''} itinerary and ₹${(
        plan?.trip_meta?.total_budget_inr || 0
      ).toLocaleString('en-IN')} budget loaded. Ask me anything else about this trip!`,
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  if (!open) return null;

  const sendQuestion = async (qText) => {
    const clean = (qText || input).trim();
    if (!clean || sending) return;

    const nextHistory = [...messages, { role: 'user', text: clean }];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const res = await askFollowUpQuestion({
        tripInput: trip,
        currentPlan: plan,
        question: clean,
        history: messages,
      });
      setMessages((prev) => [...prev, { role: 'model', text: res.answer }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: `Sorry, I couldn't process that right now: ${err.message}`,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            padding: '18px 20px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-mark" style={{ width: 34, height: 34 }}>
              <Sparkles size={17} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.98rem' }}>
                Ask GhoomiGhoomi Concierge
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                Knows your exact plan, stays & budget
              </div>
            </div>
          </div>
          <button type="button" className="edit-mini-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 18,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            background: 'var(--bg)',
          }}
        >
          {messages.length <= 1 && (
            <div style={{ marginBottom: 6 }}>
              <div
                style={{
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  color: 'var(--ink-subtle)',
                  marginBottom: 8,
                }}
              >
                QUICK FOLLOW-UP IDEAS
              </div>
              <div className="chips-wrap">
                {STARTER_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="chip"
                    style={{ fontSize: '0.79rem', padding: '7px 11px' }}
                    onClick={() => sendQuestion(q)}
                  >
                    <MessageCircle size={13} /> {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div
              key={idx}
              style={{
                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '88%',
                padding: '11px 14px',
                borderRadius: 14,
                background: msg.role === 'user' ? 'var(--ink)' : '#fff',
                color: msg.role === 'user' ? '#fff' : 'var(--ink)',
                border: msg.role === 'user' ? 'none' : '1px solid var(--border)',
                fontSize: '0.88rem',
                lineHeight: 1.5,
                whiteSpace: 'pre-wrap',
              }}
            >
              {msg.text}
            </div>
          ))}

          {sending && (
            <div
              style={{
                alignSelf: 'flex-start',
                padding: '10px 14px',
                borderRadius: 14,
                background: '#fff',
                border: '1px solid var(--border)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                fontSize: '0.85rem',
                color: 'var(--ink-muted)',
              }}
            >
              <span className="spinner dark" style={{ width: 16, height: 16 }} />
              GhoomiGhoomi is thinking...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion();
          }}
          style={{
            padding: 14,
            borderTop: '1px solid var(--border)',
            display: 'flex',
            gap: 8,
            background: '#fff',
          }}
        >
          <input
            type="text"
            className="text-input no-icon"
            placeholder="Ask any other travel question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button
            type="submit"
            className="btn btn-primary"
            style={{ padding: '0 16px' }}
            disabled={sending || !input.trim()}
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
