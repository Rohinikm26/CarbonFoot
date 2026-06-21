// ================================================================
// Learn.tsx — Educational section about Carbon Footprints
// ================================================================
import React from 'react';

const Learn: React.FC = () => {
  return (
    <div className="page-container animate-fade-in">
      <div className="section-header">
        <h1 className="section-title">🎓 What is a Carbon Footprint?</h1>
        <p className="section-subtitle">
          Let's learn about our impact on the Earth, explained simply!
        </p>
      </div>

      <div className="grid grid-2">
        {/* What is it? */}
        <div className="card animate-fade-in-up">
          <div className="feature-icon" aria-hidden="true" style={{ fontSize: '3rem', marginBottom: '1rem' }}>👣</div>
          <h2 className="card-title" style={{ fontSize: '1.5rem', color: 'var(--color-accent-teal)' }}>
            The Invisible Footprints
          </h2>
          <p style={{ fontSize: '1.1rem', lineHeight: '1.8' }}>
            Imagine you walked through a muddy puddle and then walked all over your house. You would leave messy muddy footprints everywhere you go! 
          </p>
          <p style={{ fontSize: '1.1rem', lineHeight: '1.8', marginTop: '1rem' }}>
            A <strong>Carbon Footprint</strong> is a lot like that, but instead of mud, it's invisible gas (called carbon dioxide) that goes up into the sky. Every time we drive a car, turn on the lights, or buy new toys, we use energy. Making that energy puts those invisible gases into the air. 
          </p>
        </div>

        {/* Why is a Big Footprint Bad? (Disadvantages) */}
        <div className="card animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="feature-icon" aria-hidden="true" style={{ fontSize: '3rem', marginBottom: '1rem' }}>🥵</div>
          <h2 className="card-title" style={{ fontSize: '1.5rem', color: 'var(--color-accent-red)' }}>
            Why is a Big Footprint Bad?
          </h2>
          <p style={{ fontSize: '1.1rem', lineHeight: '1.8' }}>
            When too much of this invisible gas gets stuck in the sky, it acts like a giant, invisible blanket wrapping around the Earth.
          </p>
          <p style={{ fontSize: '1.1rem', lineHeight: '1.8', marginTop: '1rem' }}>
            If you wear too many blankets in bed, you get too hot and uncomfortable! That's exactly what happens to our planet. It gets too warm, which melts the ice where polar bears live and changes the weather, making it harder for plants and animals to survive.
          </p>
        </div>

        {/* Advantages of knowing your footprint */}
        <div className="card animate-fade-in-up" style={{ animationDelay: '0.2s', gridColumn: '1 / -1' }}>
          <div className="feature-icon" aria-hidden="true" style={{ fontSize: '3rem', marginBottom: '1rem' }}>🦸‍♂️</div>
          <h2 className="card-title" style={{ fontSize: '1.5rem', color: 'var(--color-accent-green)' }}>
            The Superpower of Knowing Your Footprint! (Advantages)
          </h2>
          <div className="grid grid-3" style={{ marginTop: '1.5rem' }}>
            <div>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🧹</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.5rem' }}>We Can Clean Up</h3>
              <p className="text-muted">Once we know where we are leaving the biggest invisible footprints, we can figure out how to stop making them!</p>
            </div>
            <div>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🐻</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.5rem' }}>Protect Animals</h3>
              <p className="text-muted">By making our footprint smaller, we take blankets off the Earth. This keeps the weather nice for all the animals and plants.</p>
            </div>
            <div>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🌱</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.5rem' }}>Grow Healthier</h3>
              <p className="text-muted">Walking, biking, and eating more veggies makes our footprints tiny, and it makes our bodies super healthy too!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Learn;
