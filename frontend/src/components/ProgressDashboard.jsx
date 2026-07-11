import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import ScoreDashboard from './ScoreDashboard';
import SessionComparison from './SessionComparison';
import { Line, Bar } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement, 
  ArcElement, 
  Filler, 
  Tooltip, 
  Legend 
} from 'chart.js';
import { 
  BarChart2, 
  TrendingUp, 
  Calendar, 
  Trash2, 
  ChevronRight, 
  Clock, 
  MessageSquare,
  AlertCircle,
  Activity,
  User,
  LogOut,
  History,
  RefreshCw,
  GitCompare,
  Award,
  Target,
  TrendingDown,
  BarChart,
  PlayCircle,
  X
} from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Filler, Tooltip, Legend);

const API_BASE = 'http://localhost:8000/api';

const StatCard = ({ icon, label, value, sub, color }) => (
  <div style={{
    background: 'var(--bg-panel)', borderRadius: '16px', padding: '1.5rem',
    border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.5rem'
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600 }}>
      {icon} {label}
    </div>
    <div style={{ fontSize: '2rem', fontWeight: 900, color: color || 'var(--text-main)' }}>{value}</div>
    {sub && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{sub}</div>}
  </div>
);

const ProgressDashboard = () => {
  const { token } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showCompare, setShowCompare] = useState(false);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/sessions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setSessions(data.sessions || []);
      setError(null);
    } catch (err) {
      setError('Failed to load session history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSessions(); }, []);

  const deleteSession = async (id, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm('Delete this session?')) return;
    try {
      await fetch(`${API_BASE}/sessions/${id}`, { 
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setSessions(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      alert('Failed to delete session');
    }
  };

  const fetchAndShowSession = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/sessions/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const s = await res.json();
      
      // Map DB row back to ScoreDashboard expected results format
      const mappedResults = {
        topic: s.topic,
        transcription: s.transcription,
        overall: s.overall,
        clarity: s.clarity,
        confidence: s.confidence,
        engagement: s.engagement,
        metrics: {
          wpm: s.wpm,
          wordCount: s.word_count,
          duration: s.duration,
          fillers: s.fillers,
          silenceRatio: s.silence_ratio,
          smileRatio: s.smile_ratio,
          eyeContactRatio: s.eye_contact,
          meanPitch: s.mean_pitch,
          pitchVariability: s.pitch_variability,
          energyLevel: s.energy_level,
          faceTimeRatio: s.face_time_ratio,
          activeSpeech: s.active_speech,
          sentiment: s.sentiment,
          sentimentScores: s.sentiment_scores,
          bodyPostureScore: s.body_posture,
          handMovement: s.hand_movement
        },
        feedback: s.feedback || [],
        grad_cam_b64: s.grad_cam
      };
      
      setSelectedSession(mappedResults);
      setIsModalOpen(true);
    } catch (err) {
      alert('Failed to load session details');
    }
  };

  /* ─── Computed Stats ─── */
  const stats = useMemo(() => {
    if (!sessions.length) return null;
    const overalls = sessions.map(s => s.overall * 100);
    const best = Math.max(...overalls);
    const avg = overalls.reduce((a, b) => a + b, 0) / overalls.length;
    const first = overalls[0];
    const last = overalls[overalls.length - 1];
    const improvement = last - first;
    const streak = sessions.length;
    return { best, avg, improvement, streak, first, last };
  }, [sessions]);

  /* ─── Chart Data ─── */
  const labels = sessions.map((s, i) => {
    const d = new Date(s.created_at);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' #' + (i + 1);
  });

  const scoreChartData = {
    labels,
    datasets: [
      { label: 'Overall', data: sessions.map(s => (s.overall * 100).toFixed(1)), borderColor: '#007F73', backgroundColor: 'rgba(0,127,115,0.1)', fill: true, tension: 0.4, pointRadius: 5, pointHoverRadius: 8, borderWidth: 3 },
      { label: 'Clarity', data: sessions.map(s => (s.clarity * 100).toFixed(1)), borderColor: '#04B080', backgroundColor: 'transparent', tension: 0.4, pointRadius: 4, borderWidth: 2, borderDash: [5, 5] },
      { label: 'Confidence', data: sessions.map(s => (s.confidence * 100).toFixed(1)), borderColor: '#92D28D', backgroundColor: 'transparent', tension: 0.4, pointRadius: 4, borderWidth: 2, borderDash: [5, 5] },
      { label: 'Engagement', data: sessions.map(s => (s.engagement * 100).toFixed(1)), borderColor: '#F5A623', backgroundColor: 'transparent', tension: 0.4, pointRadius: 4, borderWidth: 2, borderDash: [5, 5] },
    ]
  };

  const scoreChartOptions = {
    responsive: true, maintainAspectRatio: false,
    scales: {
      y: { beginAtZero: true, max: 100, grid: { color: 'rgba(0,127,115,0.06)' }, ticks: { font: { size: 11 } } },
      x: { grid: { display: false }, ticks: { font: { size: 10 }, maxRotation: 45 } }
    },
    plugins: { legend: { position: 'top', labels: { font: { size: 11, weight: '600' }, usePointStyle: true, padding: 15 } } }
  };

  const wpmData = {
    labels,
    datasets: [{
      label: 'WPM', data: sessions.map(s => s.wpm || 0),
      backgroundColor: sessions.map(s => {
        const w = s.wpm || 0;
        return w >= 110 && w <= 160 ? 'rgba(4,176,128,0.7)' : w > 160 ? 'rgba(245,166,35,0.7)' : 'rgba(220,53,69,0.5)';
      }),
      borderRadius: 8, barThickness: 28
    }]
  };

  const wpmOptions = {
    responsive: true, maintainAspectRatio: false,
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,127,115,0.06)' }, ticks: { font: { size: 11 } } },
      x: { grid: { display: false }, ticks: { font: { size: 10 }, maxRotation: 45 } }
    },
    plugins: {
      legend: { display: false },
      annotation: { annotations: { idealLine: { type: 'line', yMin: 130, yMax: 130, borderColor: '#007F73', borderWidth: 2, borderDash: [6, 4] } } }
    }
  };

  const fillerData = {
    labels,
    datasets: [{
      label: 'Filler Words', data: sessions.map(s => s.fillers || 0),
      backgroundColor: sessions.map(s => (s.fillers || 0) <= 1 ? 'rgba(4,176,128,0.6)' : (s.fillers || 0) <= 3 ? 'rgba(245,166,35,0.6)' : 'rgba(220,53,69,0.6)'),
      borderRadius: 8, barThickness: 28
    }]
  };

  const fillerOptions = {
    responsive: true, maintainAspectRatio: false,
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,127,115,0.06)' }, ticks: { stepSize: 1, font: { size: 11 } } },
      x: { grid: { display: false }, ticks: { font: { size: 10 }, maxRotation: 45 } }
    },
    plugins: { legend: { display: false } }
  };

  /* ─── Heatmap Calendar Generation ─── */
  const heatmapData = useMemo(() => {
    const counts = {};
    sessions.forEach(s => {
      const d = s.created_at.split('T')[0];
      counts[d] = (counts[d] || 0) + 1;
    });
    
    // Generate last 30 days
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      days.push({
        date: dateStr,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        count: counts[dateStr] || 0
      });
    }
    return days;
  }, [sessions]);

  /* ─── Render ─── */
  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', color: 'var(--text-muted)', fontSize: '1.1rem' }}>
        <RefreshCw size={20} className="spin-icon" style={{ marginRight: '0.5rem' }} /> Loading session history...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', color: '#dc3545', fontSize: '1.1rem' }}>
        {error}
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1rem' }}>
        <div style={{ fontSize: '4rem' }}>📊</div>
        <h2 style={{ color: 'var(--text-main)', fontWeight: 800, fontSize: '1.8rem' }}>No Sessions Yet</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '400px', textAlign: 'center', lineHeight: 1.6 }}>
          Upload and analyze your first video to start tracking your communication progress over time.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      {/* Hero Header */}
      <div style={{ 
        padding: '6rem 2rem 4rem', 
        background: 'var(--bg-hero)', color: '#FFFFFF',
        position: 'relative', overflow: 'hidden', textAlign: 'center'
      }}>
        <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '200px', height: '200px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ 
            display: 'inline-block', padding: '0.4rem 1.2rem', borderRadius: '50px',
            background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)',
            fontSize: '0.85rem', fontWeight: 600, marginBottom: '1.5rem', letterSpacing: '0.5px'
          }}>
            📈 Tracking Excellence
          </div>
          <h1 style={{ fontSize: '3rem', fontWeight: 900, marginBottom: '1rem', lineHeight: 1.1 }}>
            My Communication <span style={{ color: 'var(--color-kiwi-pale)' }}>Progress</span>
          </h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-on-dark-muted)', maxWidth: '600px', margin: '0 auto', lineHeight: '1.6' }}>
            Analyze your growth across {sessions.length} session{sessions.length > 1 ? 's' : ''} and master your presentation skills.
          </p>
        </div>
      </div>

      <div style={{ padding: '3rem 2rem', maxWidth: '1400px', margin: '0 auto', width: '100%' }}>
        {/* Actions Row */}
        <div style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          {sessions.length >= 2 && (
            <button className="btn-primary" onClick={() => setShowCompare(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <GitCompare size={18} /> Compare Sessions
            </button>
          )}
        </div>

      {/* Heatmap Calendar (30 Days) */}
      <div className="panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <div className="panel-header" style={{ marginBottom: '1rem' }}>
          <Calendar size={16} /> Practice Consistency (Last 30 Days)
        </div>
        <div style={{ display: 'flex', gap: '4px', overflowX: 'auto', paddingBottom: '0.5rem' }}>
          {heatmapData.map((d, i) => (
            <div key={i} title={`${d.label}: ${d.count} sessions`} style={{
              width: '24px', height: '24px', borderRadius: '4px',
              backgroundColor: d.count === 0 ? 'var(--bg-section-alt)' : 
                               d.count === 1 ? 'rgba(4,176,128,0.4)' : 
                               d.count === 2 ? 'rgba(4,176,128,0.7)' : '#04B080',
              border: d.count === 0 ? '1px solid var(--border-color)' : 'none',
              cursor: 'pointer', transition: 'transform 0.1s',
            }} onMouseEnter={e => e.target.style.transform='scale(1.1)'} 
               onMouseLeave={e => e.target.style.transform='scale(1)'} />
          ))}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span>Less</span>
          <div style={{ width:'12px', height:'12px', background:'var(--bg-section-alt)', border:'1px solid var(--border-color)', borderRadius:'2px'}}></div>
          <div style={{ width:'12px', height:'12px', background:'rgba(4,176,128,0.4)', borderRadius:'2px'}}></div>
          <div style={{ width:'12px', height:'12px', background:'rgba(4,176,128,0.7)', borderRadius:'2px'}}></div>
          <div style={{ width:'12px', height:'12px', background:'#04B080', borderRadius:'2px'}}></div>
          <span>More</span>
        </div>
      </div>

      {/* Stats Row */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          <StatCard
            icon={<Award size={16} />}
            label="Best Score"
            value={`${stats.best.toFixed(0)}%`}
            sub="Highest overall score"
            color="var(--color-kiwi-dark)"
          />
          <StatCard
            icon={<Target size={16} />}
            label="Average Score"
            value={`${stats.avg.toFixed(0)}%`}
            sub="Across all sessions"
            color="var(--color-kiwi-main)"
          />
          <StatCard
            icon={stats.improvement >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            label="Improvement"
            value={`${stats.improvement >= 0 ? '+' : ''}${stats.improvement.toFixed(1)}%`}
            sub={`From ${stats.first.toFixed(0)}% → ${stats.last.toFixed(0)}%`}
            color={stats.improvement >= 0 ? '#04B080' : '#dc3545'}
          />
          <StatCard
            icon={<Calendar size={16} />}
            label="Total Sessions"
            value={stats.streak}
            sub="Keep practicing daily!"
            color="var(--text-main)"
          />
        </div>
      )}

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Score Trends */}
        <div className="panel" style={{ padding: '1.5rem' }}>
          <div className="panel-header" style={{ marginBottom: '1rem' }}>
            <TrendingUp size={16} /> Score Trends Over Time
          </div>
          <div style={{ height: '350px' }}>
            <Line data={scoreChartData} options={scoreChartOptions} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* WPM Trend */}
          <div className="panel" style={{ padding: '1.5rem' }}>
            <div className="panel-header" style={{ marginBottom: '1rem' }}>
              <BarChart size={16} /> Words Per Minute
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
              🟢 Ideal range: 110-160 WPM
            </div>
            <div style={{ height: '250px' }}>
              <Bar data={wpmData} options={wpmOptions} />
            </div>
          </div>

          {/* Filler Words Trend */}
          <div className="panel" style={{ padding: '1.5rem' }}>
            <div className="panel-header" style={{ marginBottom: '1rem' }}>
              ⚠️ Filler Words Per Session
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
              🟢 0-1 = Great · 🟡 2-3 = Moderate · 🔴 4+ = Needs work
            </div>
            <div style={{ height: '250px' }}>
              <Bar data={fillerData} options={fillerOptions} />
            </div>
          </div>
        </div>
      </div>

      {/* Session History Table */}
      <div className="panel" style={{ padding: '1.5rem', overflow: 'auto' }}>
        <div className="panel-header" style={{ marginBottom: '1rem' }}>
          <Calendar size={16} /> Session History
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
              {['#', 'Date', 'Topic', 'Overall', 'Clarity', 'Confidence', 'Engagement', 'WPM', 'Fillers', 'Silence', ''].map((h, i) => (
                <th key={i} style={{ padding: '0.75rem 0.5rem', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sessions.slice().reverse().map((s, i) => {
              const d = new Date(s.created_at);
              const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
              const timeStr = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
              return (
                <tr key={s.id} style={{ borderBottom: '1px solid var(--border-color)', cursor: 'pointer', transition: 'background 0.2s' }}
                  onClick={() => fetchAndShowSession(s.id)}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-section-alt)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '0.75rem 0.5rem', fontWeight: 700, color: 'var(--text-muted)' }}>{sessions.length - i}</td>
                  <td style={{ padding: '0.75rem 0.5rem' }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{dateStr}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{timeStr}</div>
                  </td>
                  <td style={{ padding: '0.75rem 0.5rem' }}>
                    <div style={{ fontWeight: 600, color: '#04B080', maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={s.topic || 'General Communication'}>
                      {s.topic || 'General Communication'}
                    </div>
                  </td>
                  <td style={{ padding: '0.75rem 0.5rem' }}>
                    <span style={{ fontWeight: 800, color: 'var(--color-kiwi-dark)', fontSize: '1rem' }}>{(s.overall * 100).toFixed(0)}%</span>
                  </td>
                  <td style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>{(s.clarity * 100).toFixed(0)}%</td>
                  <td style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>{(s.confidence * 100).toFixed(0)}%</td>
                  <td style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>{(s.engagement * 100).toFixed(0)}%</td>
                  <td style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>{s.wpm || '—'}</td>
                  <td style={{ padding: '0.75rem 0.5rem' }}>
                    <span style={{ 
                      padding: '0.2rem 0.6rem', borderRadius: '12px', fontWeight: 700, fontSize: '0.75rem',
                      background: (s.fillers || 0) <= 1 ? 'rgba(4,176,128,0.12)' : (s.fillers || 0) <= 3 ? 'rgba(245,166,35,0.12)' : 'rgba(220,53,69,0.12)',
                      color: (s.fillers || 0) <= 1 ? '#04B080' : (s.fillers || 0) <= 3 ? '#F5A623' : '#dc3545'
                    }}>{s.fillers || 0}</span>
                  </td>
                  <td style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>{s.silence_ratio || '—'}</td>
                  <td style={{ padding: '0.75rem 0.5rem', textAlign: 'right' }}>
                    <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-kiwi-main)', padding: '0.3rem', marginRight: '0.5rem' }} title="Replay session">
                      <PlayCircle size={16} />
                    </button>
                    <button onClick={(e) => deleteSession(s.id, e)}  
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '0.3rem' }}
                      title="Delete session"
                      onMouseEnter={e => e.target.style.color = '#dc3545'}
                      onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Session Replay Modal overlay */}
      {isModalOpen && selectedSession && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.8)', zIndex: 99999,
          display: 'flex', flexDirection: 'column',
          padding: '2rem', overflowY: 'auto'
        }}>
          <div style={{ maxWidth: '1400px', width: '100%', margin: '0 auto', background: 'var(--bg-main)', borderRadius: '24px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '1rem 2rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <PlayCircle /> Session Replay
              </h2>
              <button className="btn-outline" onClick={() => setIsModalOpen(false)} style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <X size={16} /> Close Replay
              </button>
            </div>
            <div style={{ padding: '2rem', overflowY: 'auto' }}>
              <ScoreDashboard results={selectedSession} onReset={() => setIsModalOpen(false)} />
            </div>
          </div>
        </div>
      )}

      {/* Session Comparison Modal */}
      {showCompare && (
        <SessionComparison 
          sessions={sessions} 
          onClose={() => setShowCompare(false)} 
          onReplay={fetchAndShowSession} 
        />
      )}
      </div>
    </div>
  );
};

export default ProgressDashboard;
