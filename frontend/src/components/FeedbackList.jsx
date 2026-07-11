import React from 'react';
import { Target, Smile, Mic, Volume2 } from 'lucide-react';

const MetricBadge = ({ icon, label, value, accentColor }) => (
  <div style={{ 
    display: 'flex', 
    alignItems: 'center', 
    gap: '1rem', 
    background: '#FFFFFF',
    padding: '1.25rem',
    borderRadius: '16px',
    border: '1px solid var(--border-color)',
    boxShadow: '0 2px 8px rgba(0, 127, 115, 0.06)',
    transition: 'transform 0.2s ease',
  }}>
    <div style={{ 
      color: accentColor || 'var(--color-kiwi-main)', 
      background: 'var(--bg-section-alt)',
      padding: '0.7rem',
      borderRadius: '12px',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>{icon}</div>
    <div>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
      <div style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '1.2rem' }}>{value}</div>
    </div>
  </div>
);

const FeedbackList = ({ metrics, feedback }) => {
  return (
    <div className="panel" style={{ marginTop: '2rem' }}>
      <h3 style={{ marginBottom: '2rem', fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)' }}>AI Actionable Insights</h3>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '1rem',
        marginBottom: '2rem' 
      }}>
        <MetricBadge icon={<Volume2 size={24}/>} label="Speech Pace" value={`${metrics.wpm} wpm`} accentColor="var(--color-kiwi-dark)" />
        <MetricBadge icon={<Mic size={24}/>} label="Silence Ratio" value={metrics.silenceRatio} accentColor="var(--color-kiwi-main)" />
        <MetricBadge icon={<Smile size={24}/>} label="Smile Ratio" value={metrics.smileRatio} accentColor="var(--color-kiwi-light)" />
        <MetricBadge icon={<Target size={24}/>} label="Eye Contact" value={metrics.eyeContactRatio} accentColor="var(--color-kiwi-dark)" />
      </div>

      <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
        <ul style={{ paddingLeft: '0', margin: 0, listStyle: 'none' }}>
          {feedback.map((item, idx) => (
            <li key={idx} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', padding: '0.8rem 0' }}>
              <div style={{
                background: 'linear-gradient(135deg, var(--color-kiwi-dark), var(--color-kiwi-main))',
                color: 'white',
                minWidth: '28px',
                height: '28px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '0.85rem',
                marginTop: '2px',
                boxShadow: '0 2px 8px rgba(4, 176, 128, 0.3)'
              }}>{idx + 1}</div> 
              <span style={{ color: 'var(--text-main)', fontSize: '1rem', lineHeight: '1.6' }}>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default FeedbackList;
