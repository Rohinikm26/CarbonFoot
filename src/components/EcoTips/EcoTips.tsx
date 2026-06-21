// ================================================================
// EcoTips.tsx — Daily eco tips feed + Google Maps embed
// ================================================================
import React, { useState, useEffect } from 'react';

const ALL_TIPS = [
  { id: 't1',  category: 'transport', icon: '🚴', title: 'Bike More', tip: 'Cycling just 3 days a week instead of driving can save over 400 kg of CO₂ per year.' },
  { id: 't2',  category: 'transport', icon: '🚌', title: 'Try Carpooling', tip: 'Sharing a car ride with one other person halves each traveller\'s transport emissions.' },
  { id: 't3',  category: 'transport', icon: '✈️', title: 'Choose Train', tip: 'Rail travel emits ~80% less CO₂ per km than flying. Try it for trips under 600 km.' },
  { id: 't4',  category: 'home',      icon: '🌡️', title: 'Smart Thermostat', tip: 'Smart thermostats can cut heating bills and emissions by 10-15% automatically.' },
  { id: 't5',  category: 'home',      icon: '💡', title: 'Unplug Devices', tip: 'Standby power ("vampire power") can account for 10% of your electricity bill.' },
  { id: 't6',  category: 'home',      icon: '♻️', title: 'Recycle Right', tip: 'Correct recycling prevents materials from ending up in landfill and saves energy.' },
  { id: 't7',  category: 'diet',      icon: '🥦', title: 'Meat-Free Mondays', tip: 'Skipping meat one day per week could save ~330 kg CO₂ over a year.' },
  { id: 't8',  category: 'diet',      icon: '🛒', title: 'Plan Your Meals', tip: 'Meal planning reduces food waste — a key driver of unnecessary emissions.' },
  { id: 't9',  category: 'diet',      icon: '🌱', title: 'Grow Your Own', tip: 'Even a small herb garden reduces food miles and connects you with nature.' },
  { id: 't10', category: 'shopping',  icon: '👕', title: 'Buy Second-Hand', tip: 'Charity shops, eBay, and Vinted give items a second life and cut manufacturing waste.' },
  { id: 't11', category: 'shopping',  icon: '📱', title: 'Repair Don\'t Replace', tip: 'Fixing electronics instead of replacing them can save up to 150 kg CO₂ per device.' },
  { id: 't12', category: 'shopping',  icon: '🎁', title: 'Gift Experiences', tip: 'Gifting experiences instead of physical goods massively reduces embodied carbon.' },
  { id: 't13', category: 'home',      icon: '💧', title: 'Cold Wash', tip: 'Washing clothes at 30°C instead of 60°C uses about 60% less energy.' },
  { id: 't14', category: 'transport', icon: '⚡', title: 'EV Awareness', tip: 'Even if your grid uses fossil fuels, EVs typically emit 50-70% less CO₂ than petrol cars.' },
  { id: 't15', category: 'diet',      icon: '🍱', title: 'Use Leftovers', tip: 'Turning dinner leftovers into tomorrow\'s lunch is one of the easiest wins for reducing food waste.' },
];

const CATEGORY_FILTER_OPTIONS = [
  { value: 'all',       label: '🌍 All Tips' },
  { value: 'transport', label: '🚗 Transport' },
  { value: 'home',      label: '🏠 Home' },
  { value: 'diet',      label: '🥗 Diet' },
  { value: 'shopping',  label: '🛒 Shopping' },
];

// Google Maps embed — nearest eco locations placeholder
// Replace YOUR_MAPS_API_KEY with your actual key for full functionality
const MAPS_EMBED_URL =
  'https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d2483.5!2d-0.1276!3d51.5074!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1srecycling+center+near+me!5e0!3m2!1sen!2sgb!4v1699000000000!5m2!1sen!2sgb';

const EcoTips: React.FC = () => {
  const [filter,    setFilter]    = useState<string>('all');
  const [savedTips, setSavedTips] = useState<Set<string>>(() => {
    try { return new Set(JSON.parse(localStorage.getItem('carbonfoot_saved_tips') ?? '[]')); }
    catch { return new Set(); }
  });
  const [dailyTip, setDailyTip] = useState(ALL_TIPS[new Date().getDay() % ALL_TIPS.length]);

  useEffect(() => {
    localStorage.setItem('carbonfoot_saved_tips', JSON.stringify([...savedTips]));
  }, [savedTips]);

  const toggleSave = (id: string) => {
    setSavedTips((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const filtered = filter === 'all' ? ALL_TIPS : ALL_TIPS.filter((t) => t.category === filter);

  return (
    <div className="page-container animate-fade-in">
      <div className="section-header">
        <h1 className="section-title">🌿 Eco Tips</h1>
        <p className="section-subtitle">
          Daily actionable tips to reduce your footprint across all areas of life.
        </p>
      </div>

      {/* Tip of the Day */}
      <div className="tip-of-day animate-fade-in-up">
        <div className="tip-of-day-badge">✨ Tip of the Day</div>
        <div className="tip-of-day-content">
          <div className="tip-of-day-icon">{dailyTip.icon}</div>
          <div>
            <h3 className="tip-of-day-title">{dailyTip.title}</h3>
            <p className="tip-of-day-text">{dailyTip.tip}</p>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="action-filters" role="group" aria-label="Filter tips by category">
        {CATEGORY_FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            id={`tips-filter-${opt.value}`}
            className={`filter-tab ${filter === opt.value ? 'active' : ''}`}
            onClick={() => setFilter(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Tips grid */}
      <div className="tips-grid">
        {filtered.map((tip, idx) => (
          <div
            key={tip.id}
            id={`tip-${tip.id}`}
            className="tip-card animate-fade-in-up"
            style={{ animationDelay: `${idx * 0.04}s` }}
          >
            <div className="tip-card-header">
              <div className="tip-card-icon">{tip.icon}</div>
              <button
                id={`save-tip-${tip.id}`}
                className={`tip-save-btn ${savedTips.has(tip.id) ? 'saved' : ''}`}
                onClick={() => toggleSave(tip.id)}
                aria-pressed={savedTips.has(tip.id)}
                title={savedTips.has(tip.id) ? 'Remove from saved' : 'Save tip'}
              >
                {savedTips.has(tip.id) ? '🔖' : '📌'}
              </button>
            </div>
            <h4 className="tip-card-title">{tip.title}</h4>
            <p className="tip-card-text">{tip.tip}</p>
            <span className={`badge badge-${tip.category === 'transport' ? 'green' : tip.category === 'home' ? 'teal' : tip.category === 'diet' ? 'orange' : 'purple'}`}>
              {tip.category}
            </span>
          </div>
        ))}
      </div>

      {/* Google Maps Embed */}
      <div className="maps-section animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
        <h2 className="section-title" style={{ fontSize: '1.4rem', marginBottom: 'var(--space-2)' }}>
          📍 Find Nearby Eco Locations
        </h2>
        <p className="text-muted mb-4" style={{ marginBottom: 'var(--space-4)' }}>
          Locate recycling centres, EV charging stations, and eco-friendly shops near you.
        </p>
        <div className="maps-container">
          <iframe
            id="eco-maps-embed"
            title="Nearby eco-friendly locations"
            src={MAPS_EMBED_URL}
            width="100%"
            height="400"
            style={{ border: 0, borderRadius: 'var(--radius-lg)' }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <div className="maps-note">
            💡 Search for <strong>"recycling centre"</strong>, <strong>"EV charging"</strong>, or{' '}
            <strong>"zero waste shop"</strong> in the map above.
          </div>
        </div>
      </div>
    </div>
  );
};

export default EcoTips;
