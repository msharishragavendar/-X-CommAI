import React, { useMemo, useState, useRef, useCallback } from 'react';
import CircularProgress from './CircularProgress';
import { Mic, Eye, Activity, AlertTriangle, BarChart, FileText, Loader, MessageSquare } from 'lucide-react';
import html2pdf from 'html2pdf.js';
import CoachChat from './CoachChat';
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend, ArcElement, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Radar, Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend, ArcElement, CategoryScale, LinearScale, BarElement);

/* ═══════════════ Small Helpers ═══════════════ */
const MetricBar = ({ label, value, color }) => {
  const numVal = typeof value === 'string' ? parseFloat(value) : (typeof value === 'number' ? value : 0);
  const pct = Math.min(100, Math.max(0, isNaN(numVal) ? 0 : numVal));
  const display = value === undefined || value === null || value === '—' ? '—' : value;
  return (
    <div style={{ marginBottom: '0.75rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
        <span style={{ color: 'var(--text-muted)' }}>{label}</span>
        <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{display}</span>
      </div>
      <div style={{ height: '6px', background: 'var(--bg-section-alt)', borderRadius: '3px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: '3px', transition: 'width 0.6s ease' }} />
      </div>
    </div>
  );
};

const FillerWordTag = ({ word, count }) => (
  <div style={{ 
    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
    padding: '0.3rem 0.7rem', borderRadius: '20px', 
    background: count > 2 ? 'rgba(220, 53, 69, 0.1)' : 'rgba(4, 176, 128, 0.08)',
    border: `1px solid ${count > 2 ? 'rgba(220, 53, 69, 0.25)' : 'var(--border-color)'}`,
    fontSize: '0.8rem', fontWeight: 600, margin: '0.2rem'
  }}>
    <span style={{ color: 'var(--text-main)' }}>"{word}"</span>
    <span style={{ 
      background: count > 2 ? '#dc3545' : 'var(--color-kiwi-main)', 
      color: '#fff', borderRadius: '10px', padding: '0px 6px', fontSize: '0.7rem', fontWeight: 700 
    }}>{count}</span>
  </div>
);

/* ═══════════════ Chart Configs ═══════════════ */
const radarOptions = {
  responsive: true, maintainAspectRatio: true,
  scales: { r: { beginAtZero: true, max: 100, ticks: { stepSize: 20, font: { size: 10 }, backdropColor: 'transparent' }, pointLabels: { font: { size: 12, weight: '600' }, color: '#1a3c34' }, grid: { color: 'rgba(0,127,115,0.12)' } } },
  plugins: { legend: { display: false } }
};

const doughnutOptions = {
  responsive: true, maintainAspectRatio: true, cutout: '65%',
  plugins: { legend: { position: 'bottom', labels: { font: { size: 11, weight: '600' }, padding: 12, usePointStyle: true, pointStyleWidth: 8 } } }
};

const barOptions = {
  responsive: true, maintainAspectRatio: true, indexAxis: 'y',
  scales: { x: { beginAtZero: true, max: 100, grid: { color: 'rgba(0,127,115,0.08)' }, ticks: { font: { size: 10 } } }, y: { grid: { display: false }, ticks: { font: { size: 11, weight: '600' }, color: '#1a3c34' } } },
  plugins: { legend: { display: false } }
};

/* ═══════════════ SVG chart helpers for PDF ═══════════════ */
const buildSVGRadar = (clarity, confidence, engagement) => {
  const size = 260, cx = size/2, cy = size/2, r = 90;
  const labels = ['Clarity', 'Confidence', 'Engagement'];
  const values = [clarity, confidence, engagement];
  const angles = values.map((_, i) => (Math.PI * 2 * i / 3) - Math.PI/2);
  const rings = [20,40,60,80,100];
  
  let gridLines = rings.map(ring => {
    const pts = angles.map(a => `${cx + (r*ring/100)*Math.cos(a)},${cy + (r*ring/100)*Math.sin(a)}`).join(' ');
    return `<polygon points="${pts}" fill="none" stroke="#e6f5ed" stroke-width="1"/>`;
  }).join('');
  
  const dataPts = values.map((v, i) => `${cx + (r*v/100)*Math.cos(angles[i])},${cy + (r*v/100)*Math.sin(angles[i])}`).join(' ');
  const dataPolygon = `<polygon points="${dataPts}" fill="rgba(4,176,128,0.25)" stroke="#04B080" stroke-width="2"/>`;
  
  const dots = values.map((v, i) => `<circle cx="${cx + (r*v/100)*Math.cos(angles[i])}" cy="${cy + (r*v/100)*Math.sin(angles[i])}" r="4" fill="#007F73"/>`).join('');
  
  const lbls = labels.map((l, i) => {
    const lx = cx + (r+25)*Math.cos(angles[i]);
    const ly = cy + (r+25)*Math.sin(angles[i]);
    return `<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" font-size="11" font-weight="600" fill="#1a3c34">${l} ${values[i]}%</text>`;
  }).join('');
  
  return `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">${gridLines}${dataPolygon}${dots}${lbls}</svg>`;
};

const buildSVGDoughnut = (active, silence) => {
  const size = 200, cx = size/2, cy = size/2, r = 70, r2 = 45;
  const activeAngle = (active / (active + silence)) * 360;
  const aRad = (activeAngle - 90) * Math.PI / 180;
  const large = activeAngle > 180 ? 1 : 0;
  const x1 = cx + r * Math.cos(-Math.PI/2), y1 = cy + r * Math.sin(-Math.PI/2);
  const x2 = cx + r * Math.cos(aRad), y2 = cy + r * Math.sin(aRad);
  const ix1 = cx + r2 * Math.cos(aRad), iy1 = cy + r2 * Math.sin(aRad);
  const ix2 = cx + r2 * Math.cos(-Math.PI/2), iy2 = cy + r2 * Math.sin(-Math.PI/2);
  
  const activePath = `M${x1},${y1} A${r},${r} 0 ${large} 1 ${x2},${y2} L${ix1},${iy1} A${r2},${r2} 0 ${large} 0 ${ix2},${iy2} Z`;
  
  return `<svg width="${size}" height="${size + 40}" xmlns="http://www.w3.org/2000/svg">
    <path d="${activePath}" fill="#04B080"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e6f5ed" stroke-width="${r-r2}"/>
    <path d="${activePath}" fill="#04B080"/>
    <text x="${cx}" y="${cy-5}" text-anchor="middle" font-size="18" font-weight="800" fill="#1a3c34">${Math.round(active/(active+silence)*100)}%</text>
    <text x="${cx}" y="${cy+12}" text-anchor="middle" font-size="9" fill="#5a7d6f">Active</text>
    <rect x="40" y="${size+8}" width="12" height="12" rx="2" fill="#04B080"/>
    <text x="56" y="${size+18}" font-size="10" fill="#1a3c34">Active Speech</text>
    <rect x="140" y="${size+8}" width="12" height="12" rx="2" fill="#e6f5ed"/>
    <text x="156" y="${size+18}" font-size="10" fill="#1a3c34">Silence</text>
  </svg>`;
};

const buildSVGBars = (items) => {
  const w = 320, barH = 24, gap = 8, pad = 100;
  const h = items.length * (barH + gap) + 10;
  const bars = items.map((it, i) => {
    const y = i * (barH + gap) + 5;
    const barW = Math.max(2, (parseFloat(it.value) || 0) / 100 * (w - pad - 10));
    return `<text x="0" y="${y + barH/2 + 4}" font-size="11" font-weight="600" fill="#1a3c34">${it.label}</text>
      <rect x="${pad}" y="${y}" width="${w-pad-10}" height="${barH}" rx="4" fill="#e6f5ed"/>
      <rect x="${pad}" y="${y}" width="${barW}" height="${barH}" rx="4" fill="${it.color}"/>
      <text x="${pad + barW + 5}" y="${y + barH/2 + 4}" font-size="10" font-weight="600" fill="#1a3c34">${it.value}</text>`;
  }).join('');
  return `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">${bars}</svg>`;
};

/* ═══════════════ Main Component ═══════════════ */
const ScoreDashboard = ({ results, videoFile, onReset }) => {
  const videoUrl = useMemo(() => videoFile ? URL.createObjectURL(videoFile) : '', [videoFile]);
  const [isGenerating, setIsGenerating] = useState(false);
  const m = results.metrics;
  const fillerDetail = m.fillerDetail || {};
  const fillerEntries = Object.entries(fillerDetail);

  const clarityPct = Math.round(results.clarity * 100);
  const confPct = Math.round(results.confidence * 100);
  const engPct = Math.round(results.engagement * 100);

  /* ─── Chart Data ─── */
  const radarData = {
    labels: ['Clarity', 'Confidence', 'Engagement'],
    datasets: [{ data: [clarityPct, confPct, engPct], backgroundColor: 'rgba(4,176,128,0.2)', borderColor: '#04B080', borderWidth: 2, pointBackgroundColor: '#007F73', pointRadius: 5 }]
  };

  const activeSec = parseFloat(m.activeSpeech) || 0;
  const silenceSec = parseFloat(m.silence) || 0;
  const doughnutData = {
    labels: ['Active Speech', 'Silence'],
    datasets: [{ data: [activeSec || 1, silenceSec || 0.1], backgroundColor: ['#04B080', '#E6F5ED'], borderColor: ['#007F73', '#C8E6D0'], borderWidth: 2 }]
  };

  const smileVal = parseFloat(m.smileRatio) || 0;
  const eyeVal = parseFloat(m.eyeContactRatio) || 0;
  const faceVal = parseFloat(m.faceTimeRatio) || 0;
  const barData = {
    labels: ['Smile', 'Eye Contact', 'Face Visible'],
    datasets: [{ data: [smileVal, eyeVal, faceVal], backgroundColor: ['#04B080', '#007F73', '#92D28D'], borderRadius: 6, barThickness: 20 }]
  };

  /* ─── PDF Generation ─── */
  const generateReport = useCallback(async () => {
    setIsGenerating(true);
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const overallPct = Math.round(results.overall * 100);

    let fillerHTML = '';
    if (fillerEntries.length > 0) {
      fillerHTML = fillerEntries.map(([w, c]) => '<span style="display:inline-block;padding:0.3rem 0.8rem;border-radius:20px;background:#fff3cd;border:1px solid #ffc107;font-size:0.85rem;font-weight:600;margin:0.2rem;">"' + w + '" &times; ' + c + '</span>').join(' ');
    } else if (m.fillers > 0) {
      fillerHTML = '<span style="color:#dc3545;font-weight:600;">' + m.fillers + ' filler word(s) detected</span>';
    } else {
      fillerHTML = '<span style="color:#007F73;font-weight:600;">None detected ✓</span>';
    }
    const feedbackHTML = results.feedback.map(fb => '<li style="margin-bottom:0.5rem;">' + fb + '</li>').join('');

    const radarSVG = buildSVGRadar(clarityPct, confPct, engPct);
    const doughnutSVG = buildSVGDoughnut(activeSec || 1, silenceSec || 0.1);
    const barSVG = buildSVGBars([
      { label: 'Smile', value: m.smileRatio, color: '#04B080' },
      { label: 'Eye Contact', value: m.eyeContactRatio, color: '#007F73' },
      { label: 'Face Visible', value: m.faceTimeRatio || '0%', color: '#92D28D' }
    ]);

    const metricBox = (val, lbl) => '<div style="padding:0.8rem;background:#f0faf4;border-radius:10px;text-align:center;-webkit-print-color-adjust:exact;print-color-adjust:exact;"><div style="font-size:1.2rem;font-weight:800;color:#1a3c34;">' + val + '</div><div style="font-size:0.7rem;color:#5a7d6f;margin-top:0.15rem;">' + lbl + '</div></div>';
    const sectionH = (t) => '<h2 style="font-size:1.2rem;font-weight:700;margin:1.5rem 0 0.8rem;color:#007F73;border-bottom:2px solid #e6f5ed;padding-bottom:0.4rem;">' + t + '</h2>';

    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;overflow:auto;z-index:99999;background:#fff;';
    
    const inner = document.createElement('div');
    inner.style.cssText = 'width:794px;margin:0 auto;background:#fff;';
    inner.innerHTML = [
      '<div style="font-family:Segoe UI,Tahoma,sans-serif;color:#1a3c34;background:#fff;">',
      '<div style="background:linear-gradient(135deg,#007F73,#04B080);color:#fff;padding:2rem 2.5rem;-webkit-print-color-adjust:exact;print-color-adjust:exact;">',
      '  <div style="font-size:1.8rem;font-weight:800;margin-bottom:0.2rem;">X-CommAI Analysis Report</div>',
      '  <div style="opacity:0.8;font-size:0.9rem;">Multimodal Communication Assessment</div>',
      '  <div style="opacity:0.7;font-size:0.8rem;margin-top:0.4rem;">Generated on ' + dateStr + ' at ' + timeStr + '</div>',
      '</div>',
      '<div style="padding:1.5rem 2.5rem;">',
      '  <div style="text-align:center;margin:1rem 0;padding:1.8rem;background:linear-gradient(135deg,#007F73,#04B080);color:#fff;border-radius:16px;-webkit-print-color-adjust:exact;print-color-adjust:exact;">',
      '    <div style="font-size:0.75rem;text-transform:uppercase;letter-spacing:2px;opacity:0.85;margin-bottom:0.4rem;">Overall Mastery Score</div>',
      '    <div style="font-size:4rem;font-weight:900;line-height:1;">' + overallPct + '%</div>',
      '  </div>',
      '  <div style="display:flex;gap:1.5rem;margin:1.5rem 0;align-items:center;">',
      '    <div style="flex:1;display:flex;flex-direction:column;gap:0.8rem;">',
      '      <div style="padding:1.2rem;border:2px solid #e6f5ed;border-radius:12px;text-align:center;"><div style="font-size:2rem;font-weight:800;color:#007F73;">' + clarityPct + '%</div><div style="font-size:0.75rem;color:#5a7d6f;">Clarity</div></div>',
      '      <div style="padding:1.2rem;border:2px solid #e6f5ed;border-radius:12px;text-align:center;"><div style="font-size:2rem;font-weight:800;color:#007F73;">' + confPct + '%</div><div style="font-size:0.75rem;color:#5a7d6f;">Confidence</div></div>',
      '      <div style="padding:1.2rem;border:2px solid #e6f5ed;border-radius:12px;text-align:center;"><div style="font-size:2rem;font-weight:800;color:#007F73;">' + engPct + '%</div><div style="font-size:0.75rem;color:#5a7d6f;">Engagement</div></div>',
      '    </div>',
      '    <div style="flex:1;text-align:center;">' + radarSVG + '</div>',
      '  </div>',
      sectionH('Speech Statistics'),
      '  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:0.8rem;margin:0.8rem 0;">',
      metricBox(m.wpm, 'Words/Min'),
      metricBox(m.wordCount || '\u2014', 'Total Words'),
      metricBox((m.duration || '\u2014') + 's', 'Duration'),
      metricBox((m.activeSpeech || '\u2014') + 's', 'Active Speech'),
      metricBox(m.fillers, 'Filler Words'),
      metricBox(m.silenceRatio, 'Silence Ratio'),
      '  </div>',
      '  <div style="display:flex;gap:2rem;margin:1.5rem 0;align-items:flex-start;">',
      '    <div style="flex:1;">' + sectionH('Speech Breakdown') + '<div style="text-align:center;padding:0.5rem;">' + doughnutSVG + '</div></div>',
      '    <div style="flex:1.3;">' + sectionH('Visual Metrics') + '<div style="padding:0.5rem;">' + barSVG + '</div></div>',
      '  </div>',
      sectionH('Acoustic Analysis'),
      '  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:0.8rem;margin:0.8rem 0;">',
      metricBox((m.meanPitch || '\u2014') + ' Hz', 'Mean Pitch'),
      metricBox((m.pitchVariability || '\u2014') + ' Hz', 'Pitch Variability'),
      metricBox(m.energyLevel || '\u2014', 'Energy Level'),
      '  </div>',
      sectionH('Filler Words'),
      '  <div style="margin:0.5rem 0;">' + fillerHTML + '</div>',
      sectionH('Transcription'),
      '  <div style="background:#f0faf4;border:1px solid #c8e6d0;border-radius:12px;padding:1.2rem;font-style:italic;line-height:1.6;font-size:0.9rem;margin:0.5rem 0;-webkit-print-color-adjust:exact;">"' + results.transcription + '"</div>',
      sectionH('AI Feedback & Recommendations'),
      '  <ul style="padding-left:1.5rem;line-height:1.7;font-size:0.9rem;">' + feedbackHTML + '</ul>',
      '</div>',
      '<div style="padding:1rem 2.5rem;background:#f0faf4;text-align:center;font-size:0.75rem;color:#5a7d6f;-webkit-print-color-adjust:exact;">',
      '  X-CommAI \u2014 AI-Powered Communication Coach \u00b7 Generated automatically using multimodal AI analysis.',
      '</div>',
      '</div>'
    ].join('\n');
    
    el.appendChild(inner);
    document.body.appendChild(el);

    // Wait for browser to paint the visible content
    await new Promise(r => setTimeout(r, 800));

    try {
      await html2pdf().set({
        margin: [0, 0, 0, 0],
        filename: 'X-CommAI_Report_' + now.toISOString().slice(0,10) + '.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0, windowWidth: 794 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
      }).from(inner).save();
    } catch(err) {
      console.error('PDF generation error:', err);
      alert('PDF generation failed. Please try again.');
    } finally {
      document.body.removeChild(el);
      setIsGenerating(false);
    }
  }, [results, m, fillerEntries, clarityPct, confPct, engPct, activeSec, silenceSec]);

  /* ═══════════════ RENDER ═══════════════ */
  return (
    <div className="dashboard-grid" style={{ 
      display: 'grid', 
      gridTemplateColumns: 'minmax(300px, 1fr) minmax(400px, 1.5fr) minmax(300px, 1fr)', 
      gap: '1.5rem', flex: 1
    }}>
      
      {/* ═══ COLUMN 1: AI Pipeline Metrics ═══ */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', margin: '0' }}>AI Pipeline: Multimodal Stream Parsing</h3>
        
        <div className="panel">
          <div className="panel-header" style={{ color: 'var(--text-main)' }}>Live Input Stream</div>
          {videoUrl && (
            <video src={videoUrl} controls style={{ width: '100%', borderRadius: '12px', border: '1px solid var(--border-color)', marginBottom: '0.75rem' }} />
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <span>Status: Processed</span>
            <span>Duration: {m.duration || '—'}s</span>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header" style={{ color: 'var(--color-kiwi-dark)' }}>
            <Eye size={16} /> Visual Processing (OpenCV)
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '0.75rem' }}>
            Keyframes: {results.visual?.analyzed_frames || 0}
          </div>
          <MetricBar label="Smile Duration" value={m.smileRatio} color="var(--color-kiwi-main)" />
          <MetricBar label="Eye Contact" value={m.eyeContactRatio} color="var(--color-kiwi-dark)" />
          <MetricBar label="Face Visibility" value={m.faceTimeRatio || '—'} color="var(--color-kiwi-light)" />
        </div>

        {/* ─── Body Language (MediaPipe) ─── */}
        <div className="panel">
          <div className="panel-header" style={{ color: 'var(--color-kiwi-dark)' }}>
            <Activity size={16} /> Body Language & Posture
          </div>
          <MetricBar label="Posture Alignment" value={`${Math.round((m.bodyPostureScore || 1) * 100)}%`} color="#007F73" />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginTop: '0.75rem', padding: '0.5rem', background: 'var(--bg-section-alt)', borderRadius: '8px' }}>
            <span style={{ color: 'var(--text-muted)' }}>Hand Movement:</span>
            <span style={{ 
              fontWeight: 700,
              color: m.handMovement === 'Active' ? '#04B080' : m.handMovement === 'Moderate' ? '#F5A623' : '#dc3545'
            }}>{m.handMovement || 'Unknown'}</span>
          </div>
        </div>

        {/* ─── Visual Metrics Bar Chart ─── */}
        <div className="panel">
          <div className="panel-header"><BarChart size={16} /> Visual Metrics Chart</div>
          <Bar data={barData} options={barOptions} />
        </div>

        <div className="panel">
          <div className="panel-header" style={{ color: 'var(--color-kiwi-main)' }}>
            <Mic size={16} /> Acoustic Processing (Librosa)
          </div>
          <div style={{ fontSize: '0.85rem', lineHeight: '1.9' }}>
            <div><span style={{ color: 'var(--text-muted)' }}>Mean Pitch:</span> <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{m.meanPitch || '175'} Hz</span></div>
            <div><span style={{ color: 'var(--text-muted)' }}>Pitch Variability:</span> <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{m.pitchVariability || '—'} Hz</span></div>
            <div><span style={{ color: 'var(--text-muted)' }}>Energy Level:</span> <span style={{ color: 'var(--color-kiwi-dark)', fontWeight: 700 }}>{m.energyLevel || 'High'}</span></div>
            <div><span style={{ color: 'var(--text-muted)' }}>Silence Duration:</span> <span style={{ color: 'var(--color-kiwi-main)', fontWeight: 600 }}>{m.silence}s ({m.silenceRatio})</span></div>
            <div><span style={{ color: 'var(--text-muted)' }}>Active Speech:</span> <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{m.activeSpeech || '—'}s</span></div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header" style={{ color: 'var(--color-kiwi-light)' }}>
            <Activity size={16} /> Linguistic Processing (Whisper)
          </div>
          <div style={{ fontSize: '0.85rem', lineHeight: '1.9' }}>
            <div><span style={{ color: 'var(--text-muted)' }}>Pacing:</span> <span style={{ color: 'var(--color-kiwi-dark)', fontWeight: 700 }}>{m.wpm} WPM</span></div>
            <div><span style={{ color: 'var(--text-muted)' }}>Word Count:</span> <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{m.wordCount || '—'} words</span></div>
            <div><span style={{ color: 'var(--text-muted)' }}>Filler Words:</span> <span style={{ color: m.fillers > 2 ? '#dc3545' : 'var(--color-kiwi-main)', fontWeight: 600 }}>{m.fillers} detected</span></div>
          </div>
        </div>

        {/* ─── Sentiment Analysis (VADER) ─── */}
        <div className="panel">
          <div className="panel-header" style={{ color: 'var(--text-main)' }}>
            <Eye size={16} /> Emotional Sentiment
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
            <div style={{ fontSize: '2.5rem' }}>
              {m.sentiment === 'Positive' ? '😊' : m.sentiment === 'Negative' ? '😟' : '😐'}
            </div>
            <div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: m.sentiment === 'Positive' ? '#04B080' : m.sentiment === 'Negative' ? '#dc3545' : '#F5A623' }}>
                {m.sentiment || 'Neutral'} Tone
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Detected from speech transcript</div>
            </div>
          </div>
          {m.sentimentScores && (
            <div style={{ display: 'flex', gap: '4px', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: `${(m.sentimentScores.pos || 0) * 100}%`, background: '#04B080' }} title="Positive" />
              <div style={{ width: `${(m.sentimentScores.neu || 0) * 100}%`, background: '#e6f5ed' }} title="Neutral" />
              <div style={{ width: `${(m.sentimentScores.neg || 0) * 100}%`, background: '#dc3545' }} title="Negative" />
            </div>
          )}
        </div>
      </div>

      {/* ═══ COLUMN 2: XAI, Charts, Transcription, Topic, Chat ═══ */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        
        {/* TOPIC CARD */}
        <div className="panel" style={{ background: 'linear-gradient(135deg, #04B080, #007F73)', color: 'white', padding: '1.5rem', borderRadius: '16px', boxShadow: '0 8px 32px rgba(4,176,128,0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.9 }}>
            <MessageSquare size={14} /> Main Topic Detected
          </div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, marginTop: '0.4rem', lineHeight: '1.3' }}>
            {results.topic || "General Communication"}
          </div>
        </div>

        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', margin: '0' }}>Explainable AI (XAI) Architecture</h3>
        
        <div className="panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="panel-header">Grad-CAM Attention Maps</div>
          {results.grad_cam_b64 ? (
            <img src={results.grad_cam_b64} alt="Grad-CAM overlay" style={{ width: '100%', borderRadius: '12px', objectFit: 'contain', background: '#f0f4f2', maxHeight: '350px' }} />
          ) : (
            <div style={{ padding: '4rem', background: '#f0f4f2', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>No Heatmap Data</div>
          )}
          <div style={{ marginTop: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
               <div style={{ width: '12px', height: '50px', background: 'linear-gradient(to bottom, #007F73, #04B080, #92D28D, #FFEBAE)', borderRadius: '4px' }}></div>
               <div style={{ display: 'flex', flexDirection: 'column', height: '50px', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                 <span>High Attention</span><span>Low Attention</span>
               </div>
            </div>
          </div>
        </div>

        {/* ─── Speech Breakdown Doughnut ─── */}
        <div className="panel">
          <div className="panel-header">Speech Time Breakdown</div>
          <div style={{ maxWidth: '220px', margin: '0 auto' }}>
            <Doughnut data={doughnutData} options={doughnutOptions} />
          </div>
        </div>

        {/* FILLER WORDS BREAKDOWN */}
        <div className="panel">
          <div className="panel-header" style={{ color: m.fillers > 2 ? '#dc3545' : 'var(--color-kiwi-dark)' }}>
            <AlertTriangle size={16} /> Filler Words Analysis
          </div>
          {m.fillers > 0 ? (
            <div>
              {fillerEntries.length > 0 && (
                <div style={{ marginBottom: '0.75rem' }}>
                  {fillerEntries.map(([word, count]) => (
                    <FillerWordTag key={word} word={word} count={count} />
                  ))}
                </div>
              )}
              {fillerEntries.length === 0 && (
                <div style={{ marginBottom: '0.75rem', fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 600 }}>
                  {m.fillers} filler word(s) detected in speech
                </div>
              )}
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', padding: '0.75rem', background: 'var(--bg-section-alt)', borderRadius: '10px', lineHeight: '1.5' }}>
                {m.fillers <= 1 ? '✅ Minimal filler word usage — great fluency!' : m.fillers <= 3 ? '⚠️ Moderate filler usage. Try pausing instead.' : '🔴 High filler frequency. Practice deliberate pausing.'}
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--color-kiwi-dark)', fontWeight: 600 }}>
              ✅ No filler words detected — excellent fluency!
            </div>
          )}
        </div>

        {/* TRANSCRIPTION */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="panel-header" style={{ color: 'var(--color-kiwi-dark)' }}>Transcription Script</div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontStyle: 'italic', lineHeight: 1.6, background: 'var(--bg-section-alt)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)', maxHeight: '200px', overflowY: 'auto' }}>
            "{results.transcription}"
          </div>
        </div>

        {/* COACH CHAT */}
        <div style={{ flex: 1, minHeight: '400px' }}>
          <CoachChat sessionData={results} />
        </div>
      </div>

      {/* ═══ COLUMN 3: Scoring & A2E ═══ */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', margin: '0' }}>Fusion Engine & Outputs</h3>
        
        {/* OVERALL SCORE */}
        <div className="panel" style={{ textAlign: 'center', padding: '2.5rem 1rem', background: 'linear-gradient(135deg, var(--color-kiwi-dark), var(--color-kiwi-main))', color: '#FFFFFF', borderRadius: '16px' }}>
           <div style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '0.5rem', opacity: 0.85 }}>Overall Mastery Score</div>
           <div style={{ fontSize: '4.5rem', fontWeight: 900, lineHeight: '1' }}>
             {Math.round(results.overall * 100)}<span style={{ fontSize: '2rem', fontWeight: '600', opacity: 0.8 }}>%</span>
           </div>
        </div>

        {/* ─── Radar Chart ─── */}
        <div className="panel">
          <div className="panel-header">Communication Radar</div>
          <div style={{ padding: '0.5rem' }}>
            <Radar data={radarData} options={radarOptions} />
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">Communication Vectors</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem' }}>
            <CircularProgress value={results.clarity} label="Clarity" color="var(--color-kiwi-dark)" />
            <CircularProgress value={results.confidence} label="Confidence" color="var(--color-kiwi-main)" />
            <CircularProgress value={results.engagement} label="Engagement" color="var(--color-kiwi-light)" />
          </div>
        </div>

        {/* SPEECH STATS GRID */}
        <div className="panel">
          <div className="panel-header"><BarChart size={16} /> Speech Statistics</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            {[
              { label: 'Words/Min', value: m.wpm, icon: '🎯' },
              { label: 'Word Count', value: m.wordCount || '—', icon: '📝' },
              { label: 'Duration', value: `${m.duration || '—'}s`, icon: '⏱️' },
              { label: 'Active Speech', value: `${m.activeSpeech || '—'}s`, icon: '🗣️' },
              { label: 'Filler Words', value: m.fillers, icon: '⚠️' },
              { label: 'Silence', value: m.silenceRatio, icon: '🔇' },
            ].map((stat, i) => (
              <div key={i} style={{ padding: '0.7rem', background: 'var(--bg-section-alt)', borderRadius: '10px', textAlign: 'center' }}>
                <div style={{ fontSize: '1.1rem', marginBottom: '0.2rem' }}>{stat.icon}</div>
                <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)' }}>{stat.value}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500 }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div className="panel-header">A2E: Attention-to-Explanation</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 600 }}>Fusion Summary:</div>
          <ul style={{ paddingLeft: '1rem', margin: 0, fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.6, flex: 1 }}>
            {results.feedback.map((fb, idx) => (
              <li key={idx} style={{ marginBottom: '0.8rem' }}>{fb}</li>
            ))}
          </ul>
        </div>

        <div className="panel" style={{ padding: '0.75rem', display: 'flex', gap: '0.75rem' }}>
          <button className="btn-primary" style={{ 
            flex: 1, fontSize: '0.95rem', padding: '1rem',
            background: isGenerating ? '#5a7d6f' : 'linear-gradient(135deg, #007F73, #04B080)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
            opacity: isGenerating ? 0.8 : 1, cursor: isGenerating ? 'wait' : 'pointer'
          }} onClick={generateReport} disabled={isGenerating}>
            {isGenerating ? <><Loader size={18} className="spin-icon" /> Generating...</> : <><FileText size={18} /> Download PDF</>}
          </button>
          <button className="btn-outline" style={{ flex: 1, fontSize: '0.95rem', padding: '1rem' }} onClick={onReset}>
            End Session
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScoreDashboard;
