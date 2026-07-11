import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, LogOut } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav style={{ 
      display: 'flex', alignItems: 'center', padding: '1rem 2.5rem', 
      background: 'var(--bg-navbar)',
      position: 'sticky', top: 0, zIndex: 100,
      boxShadow: '0 2px 20px rgba(0, 127, 115, 0.2)'
    }}>
      <Link to="/" style={{ 
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(255,255,255,0.2)', color: '#FFFFFF',
        width: '36px', height: '36px', borderRadius: '10px', fontWeight: 900, fontSize: '1.1rem',
        marginRight: '0.75rem', cursor: 'pointer',
        backdropFilter: 'blur(10px)', textDecoration: 'none'
      }}>X</Link>
      
      <Link to="/" style={{ 
        fontSize: '1.2rem', fontWeight: 800, color: '#FFFFFF', 
        display: 'flex', alignItems: 'center', cursor: 'pointer', 
        letterSpacing: '-0.3px', textDecoration: 'none' 
      }}>
        X-CommAI
      </Link>
      
      <div style={{ marginLeft: '3rem', display: 'flex', gap: '2rem' }}>
        <Link to="/" style={{ color: 'var(--text-on-dark-muted)', cursor: 'pointer', fontSize: '0.95rem', fontWeight: 500, textDecoration: 'none' }} className="nav-link">Home</Link>
        <Link to="/progress" style={{ color: 'var(--text-on-dark-muted)', cursor: 'pointer', fontSize: '0.95rem', fontWeight: 500, textDecoration: 'none' }} className="nav-link">My Progress</Link>
        <Link to="/about" style={{ color: 'var(--text-on-dark-muted)', cursor: 'pointer', fontSize: '0.95rem', fontWeight: 500, textDecoration: 'none' }} className="nav-link">About</Link>
      </div>

      <style>{`
        .nav-link:hover { color: var(--color-kiwi-pale) !important; transition: color 0.3s; }
      `}</style>
      
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        {!user ? (
          <>
            <Link to="/login" style={{ color: 'white', fontWeight: 600, textDecoration: 'none', fontSize: '0.95rem' }}>Sign In</Link>
            <button className="btn-primary" style={{
              background: 'white', color: 'var(--color-kiwi-dark)',
              padding: '0.6rem 1.4rem', fontSize: '0.9rem', boxShadow: 'none'
            }} onClick={() => navigate('/signup')}>Sign Up</button>
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'white' }}>
              {user.avatar ? (
                <img src={user.avatar} style={{ width: '32px', height: '32px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)' }} alt="User" />
              ) : (
                <div style={{ background: 'rgba(255,255,255,0.2)', padding: '0.4rem', borderRadius: '50%' }}><User size={18} /></div>
              )}
              <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{user.full_name}</span>
            </div>
            <button 
              onClick={() => { logout(); navigate('/login'); }}
              style={{
                background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white',
                padding: '0.5rem', borderRadius: '8px', cursor: 'pointer', display: 'flex'
              }}
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
