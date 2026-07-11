import React, { useState } from 'react';
import { Radar } from 'react-chartjs-2';
import { X, ArrowUpRight, ArrowDownRight, Minus, PlayCircle } from 'lucide-react';

const MetricDiff = ({ label, left, right, type = 'higher_better', suffix = '' }) => {
  const l = parseFloat(left) || 0;
  const r = parseFloat(right) || 0;
  const diff = r - l;
  
  let color = 'var(--text-muted)';
  let Icon = Minus;
  
  if (diff > 0) {
    color = type === 'higher_better' ? '#04B080' : '#dc3545';
    Icon = ArrowUpRight;
  } else if (diff < 0) {
    color = type === 'higher_better' ? '#dc3545' : '#04B080';
    Icon = ArrowDownRight;
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.8rem', borderBottom: '1px solid var(--border-color)', alignItems: 'center' }}>
      <div style={{ flex: 1, fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>{label}</div>
      <div style={{ flex: 1, textAlign: 'center', fontWeight: 700, fontSize: '1.1rem' }}>{left}{suffix}</div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.2rem', color, fontWeight: 800, fontSize: '0.85rem' }}>
        <Icon size={14} /> {Math.abs(diff).toFixed(1)}{suffix}
      </div>
      <div style={{ flex: 1, textAlign: 'center', fontWeight: 700, fontSize: '1.1rem' }}>{right}{suffix}</div>
    </div>
  );
};

const SessionComparison = ({ sessions, onClose, onReplay }) => {
  const [leftId, setLeftId] = useState(sessions.length > 1 ? sessions[1].id : sessions[0]?.id);
  const [rightId, setRightId] = useState(sessions[0]?.id);

  const left = sessions.find(s => s.id === Number(leftId));
  const right = sessions.find(s => s.id === Number(rightId));

  if (!left || !right) return null;

  const radarData = {
    labels: ['Overall', 'Clarity', 'Confidence', 'Engagement'],
    datasets: [
      {
        label: `Session ${left.id}`,
        data: [left.overall * 100, left.clarity * 100, left.confidence * 100, left.engagement * 100],
        backgroundColor: 'rgba(220, 53, 69, 0.2)',
        borderColor: 'rgba(220, 53, 69, 1)',
        borderWidth: 2,
      },
      {
        label: `Session ${right.id}`,
        data: [right.overall * 100, right.clarity * 100, right.confidence * 100, right.engagement * 100],
        backgroundColor: 'rgba(4, 176, 128, 0.2)',
        borderColor: '#04B080',
        borderWidth: 2,
      }
    ]
  };

  const radarOptions = {
    responsive: true, maintainAspectRatio: true,
    scales: { 
      r: { 
        beginAtZero: true, max: 100, 
        ticks: { stepSize: 20, font: { size: 10 }, backdropColor: 'transparent', display: false }, 
        pointLabels: { font: { size: 11, weight: '600' }, color: '#1a3c34' }, 
        grid: { color: 'rgba(0,127,115,0.12)' } 
      } 
    },
    plugins: { legend: { position: 'bottom', labels: { font: { size: 10, weight: '600' }, padding: 10, usePointStyle: true } } }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.85)', zIndex: 99999,
      display: 'flex', flexDirection: 'column',
      padding: '2rem', overflowY: 'auto'
    }}>
      <div style={{ maxWidth: '1000px', width: '100%', margin: '0 auto', background: 'var(--bg-main)', borderRadius: '24px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        
        {/* Header */}
        <div style={{ padding: '1rem 2rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            📊 Session Comparison
          </h2>
          <button className="btn-outline" onClick={onClose} style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <X size={16} /> Close
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Selectors */}
          <div style={{ display: 'flex', gap: '2rem' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 600 }}>BASELINE SESSION</label>
              <select className="select-input" style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-panel)', color: 'var(--text-main)', outline: 'none' }} value={leftId} onChange={e => setLeftId(e.target.value)}>
                {sessions.map((s, i) => (
                  <option key={s.id} value={s.id}>#{sessions.length - i} — {new Date(s.created_at).toLocaleDateString()} (Score: {(s.overall*100).toFixed(0)}%)</option>
                ))}
              </select>
              <button className="btn-outline" onClick={() => onReplay(left.id)} style={{ width: '100%', marginTop: '0.5rem', padding: '0.5rem', fontSize: '0.8rem', display: 'flex', gap: '0.4rem', justifyContent: 'center' }}><PlayCircle size={14} /> Full Replay</button>
            </div>
            
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 600 }}>COMPARISON SESSION</label>
              <select className="select-input" style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-panel)', color: 'var(--text-main)', outline: 'none' }} value={rightId} onChange={e => setRightId(e.target.value)}>
                {sessions.map((s, i) => (
                  <option key={s.id} value={s.id}>#{sessions.length - i} — {new Date(s.created_at).toLocaleDateString()} (Score: {(s.overall*100).toFixed(0)}%)</option>
                ))}
              </select>
              <button className="btn-outline" onClick={() => onReplay(right.id)} style={{ width: '100%', marginTop: '0.5rem', padding: '0.5rem', fontSize: '0.8rem', display: 'flex', gap: '0.4rem', justifyContent: 'center' }}><PlayCircle size={14} /> Full Replay</button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '2rem', alignItems: 'stretch' }}>
            
            {/* Radar Overlay */}
            <div className="panel" style={{ flex: 1, padding: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '1rem' }}>Score Overlay</div>
              <div style={{ width: '100%', maxWidth: '300px' }}>
                <Radar data={radarData} options={radarOptions} />
              </div>
            </div>

            {/* Metrics List */}
            <div className="panel" style={{ flex: 1.5, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', padding: '1rem 0.8rem', background: 'var(--bg-section-alt)', borderBottom: '2px solid var(--border-color)', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                <div style={{ flex: 1 }}>Metric</div>
                <div style={{ flex: 1, textAlign: 'center' }}>Baseline</div>
                <div style={{ flex: 1, textAlign: 'center' }}>Diff</div>
                <div style={{ flex: 1, textAlign: 'center' }}>Comparison</div>
              </div>
              
              <MetricDiff label="Overall Score" left={(left.overall*100).toFixed(0)} right={(right.overall*100).toFixed(0)} type="higher_better" suffix="%" />
              <MetricDiff label="Clarity" left={(left.clarity*100).toFixed(0)} right={(right.clarity*100).toFixed(0)} type="higher_better" suffix="%" />
              <MetricDiff label="Confidence" left={(left.confidence*100).toFixed(0)} right={(right.confidence*100).toFixed(0)} type="higher_better" suffix="%" />
              <MetricDiff label="Engagement" left={(left.engagement*100).toFixed(0)} right={(right.engagement*100).toFixed(0)} type="higher_better" suffix="%" />
              <MetricDiff label="WPM" left={left.wpm} right={right.wpm} type="neutral" />
              <MetricDiff label="Filler Words" left={left.fillers} right={right.fillers} type="lower_better" />
              <MetricDiff label="Posture Score" left={(left.body_posture*100 || 100).toFixed(0)} right={(right.body_posture*100 || 100).toFixed(0)} type="higher_better" suffix="%" />
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

export default SessionComparison;
