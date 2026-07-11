import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Mail, Lock, Loader2, Globe } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('username', email);
    formData.append('password', password);

    try {
      const res = await fetch('http://localhost:8000/api/login', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        login(data.access_token, data.user);
        navigate('/');
      } else {
        setError(data.detail || 'Login failed');
      }
    } catch (err) {
      setError('Could not connect to the server');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // Mock Google Login Flow - In real apps, use @react-oauth/google
    console.log("Redirecting to Google...");
    setError("Google Login requires a Client ID configuration. This button is a UI placeholder.");
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-hero)', padding: '2rem'
    }}>
      <div className="animate-in" style={{
        width: '100%', maxWidth: '450px', background: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(20px)', borderRadius: '24px', padding: '3rem',
        boxShadow: '0 25px 50px rgba(0, 0, 0, 0.2)', border: '1px solid rgba(255, 255, 255, 0.3)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{
            width: '64px', height: '64px', background: 'var(--color-kiwi-main)',
            borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.5rem', boxShadow: '0 10px 20px rgba(4, 176, 128, 0.3)'
          }}>
            <LogIn color="white" size={32} />
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.5rem' }}>Welcome Back</h1>
          <p style={{ color: 'var(--text-muted)' }}>Continue your communication journey</p>
        </div>

        {error && (
          <div style={{
            padding: '1rem', background: '#FEE2E2', color: '#B91C1C',
            borderRadius: '12px', fontSize: '0.9rem', marginBottom: '1.5rem',
            textAlign: 'center', fontWeight: 500
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          <div style={{ position: 'relative' }}>
            <Mail style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={20} />
            <input
              type="email"
              placeholder="Email address"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: '100%', padding: '1rem 1rem 1rem 3rem', borderRadius: '14px',
                border: '1px solid var(--border-color)', outline: 'none', fontSize: '1rem',
                transition: 'all 0.2s ease', background: 'white'
              }}
            />
          </div>
          <div style={{ position: 'relative' }}>
            <Lock style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={20} />
            <input
              type="password"
              placeholder="Password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: '100%', padding: '1rem 1rem 1rem 3rem', borderRadius: '14px',
                border: '1px solid var(--border-color)', outline: 'none', fontSize: '1rem',
                transition: 'all 0.2s ease', background: 'white'
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
            style={{ padding: '1.1rem', fontSize: '1rem', marginTop: '0.5rem' }}
          >
            {loading ? <Loader2 className="spin-icon" size={24} style={{ margin: '0 auto' }} /> : 'Sign In'}
          </button>
        </form>

        <div style={{ margin: '1.5rem 0', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }} />
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>OR</span>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }} />
        </div>

        <button
          onClick={handleGoogleLogin}
          style={{
            width: '100%', padding: '1rem', borderRadius: '14px', border: '1px solid var(--border-color)',
            background: 'white', color: 'var(--text-main)', fontSize: '0.95rem', fontWeight: 600,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem',
            cursor: 'pointer', transition: 'all 0.2s ease'
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#f9fafb'; e.currentTarget.style.borderColor = 'var(--color-kiwi-main)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.borderColor = 'var(--border-color)'; }}
        >
          <Globe size={20} color="#4285F4" />
          Continue with Google
        </button>

        <p style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.95rem', color: 'var(--text-muted)' }}>
          Don't have an account? <Link to="/signup" style={{ color: 'var(--color-kiwi-main)', fontWeight: 700, textDecoration: 'none' }}>Sign Up</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
