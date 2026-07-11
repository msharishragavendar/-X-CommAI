import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import VideoUploader from './components/VideoUploader';
import ScoreDashboard from './components/ScoreDashboard';
import ProgressDashboard from './components/ProgressDashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { Activity, Mic, Eye, BarChart, ArrowRight, Zap, Shield, TrendingUp } from 'lucide-react';

const ProtectedRoute = ({ children }) => {
  const { token, loading } = useAuth();
  if (loading) return null;
  if (!token) return <Navigate to="/login" />;
  return children;
};

function LandingPage({ onUploadComplete, isAnalyzing, setIsAnalyzing }) {
  const { user } = useAuth();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      {/* Hero Section */}
      <div style={{ 
        padding: '6rem 2rem 4rem', 
        background: 'var(--bg-hero)', color: '#FFFFFF',
        position: 'relative', overflow: 'hidden'
      }}>
        {/* Decorative circles */}
        <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'absolute', bottom: '-50px', left: '-80px', width: '200px', height: '200px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        
        <div style={{ 
          position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', 
          gap: '3rem', maxWidth: '1200px', margin: '0 auto', flexWrap: 'wrap'
        }}>
          {/* Left: Image */}
          <div style={{ flex: '1.2 1 500px', minWidth: '350px' }}>
            <img 
              src="/images/hero_communication.png" 
              alt="AI-Powered Communication Analysis"
              style={{ 
                width: '100%', borderRadius: '20px', 
                boxShadow: '0 20px 60px rgba(0, 127, 115, 0.25)',
                border: '3px solid rgba(255,255,255,0.3)'
              }} 
            />
          </div>

          {/* Right: Text & Uploader */}
          <div style={{ flex: '0.8 1 350px', textAlign: 'center', minWidth: '300px' }}>
            <div style={{ 
              display: 'inline-block', padding: '0.4rem 1.2rem', borderRadius: '50px',
              background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)',
              fontSize: '0.85rem', fontWeight: 600, marginBottom: '2rem', letterSpacing: '0.5px'
            }}>
              🚀 AI-Powered Communication Coach
            </div>
            
            <h1 style={{ fontSize: '3.8rem', fontWeight: 900, marginBottom: '1.5rem', lineHeight: 1.1, letterSpacing: '-1px' }}>
              Master Your<br />
              <span style={{ color: 'var(--color-kiwi-pale)' }}>Communication</span> Skills
            </h1>
            <p style={{ fontSize: '1.2rem', color: 'var(--text-on-dark-muted)', maxWidth: '650px', margin: '0 auto 3rem', lineHeight: '1.7' }}>
              X-CommAI analyzes your facial expressions, vocal tonality, and speech pacing using multimodal AI to deliver actionable, real-time feedback.
            </p>

            <VideoUploader 
              onUploadComplete={onUploadComplete} 
              isAnalyzing={isAnalyzing}
              setIsAnalyzing={setIsAnalyzing}
            />
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div style={{ 
        display: 'flex', justifyContent: 'center', gap: '4rem', padding: '3rem 2rem',
        background: 'var(--bg-section-alt)', flexWrap: 'wrap'
      }}>
        {[
          { num: '3', label: 'AI Modalities' },
          { num: '60+', label: 'Metrics Tracked' },
          { num: '<30s', label: 'Analysis Time' },
          { num: '98%', label: 'Accuracy Rate' },
        ].map((stat, i) => (
          <div key={i} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2.2rem', fontWeight: 900, color: 'var(--color-kiwi-dark)' }}>{stat.num}</div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 500 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Features Section */}
      <div style={{ padding: '5rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '1rem' }}>How It Works</h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto' }}>
            Three powerful AI engines work together to give you a complete communication analysis.
          </p>
        </div>
        <div className="features-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
          <FeatureCard 
            image="/images/feature_visual.png"
            icon={<Eye size={28} color="#FFFFFF"/>} 
            accentColor="var(--color-kiwi-dark)"
            title="Visual Processing" 
            desc="Tracks eye contact, smile duration, and micro-expressions frame-by-frame via OpenCV." 
          />
          <FeatureCard 
            image="/images/feature_voice.png"
            icon={<Mic size={28} color="#FFFFFF"/>} 
            accentColor="var(--color-kiwi-main)"
            title="Acoustic Analysis" 
            desc="Librosa isolates pitch dynamics, energy bounds, and deep-calculated hesitation silence ratios." 
          />
          <FeatureCard 
            image="/images/feature_nlp.png"
            icon={<Activity size={28} color="#FFFFFF"/>} 
            accentColor="var(--color-kiwi-light)"
            title="Linguistic Parsing" 
            desc="Whisper NLP translates your audio to extract precise WPM, script accuracy, and filler word analysis." 
          />
        </div>
      </div>
    </div>
  );
}

const FeatureCard = ({ icon, title, desc, image, accentColor }) => (
  <div className="panel" style={{ textAlign: 'center', padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
    <div style={{ height: '200px', overflow: 'hidden', position: 'relative' }}>
      <img src={image} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      <div style={{ 
        position: 'absolute', bottom: '-20px', left: '50%', transform: 'translateX(-50%)',
        width: '48px', height: '48px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: accentColor, boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        border: '3px solid white'
      }}>{icon}</div>
    </div>
    <div style={{ padding: '2.5rem 1.5rem 2rem' }}>
      <h3 style={{ fontSize: '1.2rem', marginBottom: '0.8rem', color: 'var(--text-main)', fontWeight: 700 }}>{title}</h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6', margin: 0 }}>{desc}</p>
    </div>
  </div>
);

function MainApp() {
  const [analysisPayload, setAnalysisPayload] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { user } = useAuth();

  return (
    <div className="app-container" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        <Route path="/" element={
          !analysisPayload ? (
            <LandingPage 
              onUploadComplete={(payload) => setAnalysisPayload(payload)} 
              isAnalyzing={isAnalyzing}
              setIsAnalyzing={setIsAnalyzing}
            />
          ) : (
            <main style={{ padding: '2rem', width: '100%', maxWidth: '1600px', margin: '0 auto', flex: 1, display: 'flex', flexDirection: 'column' }}>
               <button className="btn-outline" style={{ marginBottom: '2rem', alignSelf: 'flex-start' }} onClick={() => setAnalysisPayload(null)}>
                 &larr; Back to Home
               </button>
               <ScoreDashboard 
                 results={analysisPayload.data} 
                 videoFile={analysisPayload.file}
                 onReset={() => setAnalysisPayload(null)} 
               />
            </main>
          )
        } />

        <Route path="/progress" element={
          <ProtectedRoute>
            <ProgressDashboard />
          </ProtectedRoute>
        } />

        <Route path="/about" element={
          <div style={{ flex: 1 }}>
            <div style={{ 
              padding: '6rem 2rem 4rem', background: 'var(--bg-hero)', color: '#FFFFFF', textAlign: 'center'
            }}>
              <h1 style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '1.5rem' }}>About The Technology</h1>
              <p style={{ fontSize: '1.15rem', color: 'var(--text-on-dark-muted)', lineHeight: '1.8', maxWidth: '700px', margin: '0 auto' }}>
                We are dedicated to making professional communication coaching accessible through cutting-edge multimodal machine learning.
              </p>
            </div>
          </div>
        } />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
