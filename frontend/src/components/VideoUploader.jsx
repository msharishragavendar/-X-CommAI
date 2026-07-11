import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Upload, Cloud, Lock, AlertCircle, Loader2 } from 'lucide-react';

const VideoUploader = ({ onUploadComplete, isAnalyzing, setIsAnalyzing }) => {
  const { token, user } = useAuth();
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = async (file) => {
    setIsAnalyzing(true);
    
    const formData = new FormData();
    formData.append('file', file);

    const headers = { 
      'Content-Type': 'multipart/form-data'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await axios.post('http://localhost:8000/api/analyze', formData, { headers });
      onUploadComplete({ data: response.data, file: file });
    } catch (error) {
      console.error("Error analyzing video:", error);
      alert("Failed to analyze video. Please make sure the Python backend is running (uvicorn app.main:app --host 0.0.0.0 --port 8000).");
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (isAnalyzing) {
    return (
      <div className="panel" style={{ textAlign: 'center', padding: '5rem 2rem', maxWidth: '550px', margin: '3rem auto', background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(20px)' }}>
        <Loader2 className="spin" color="var(--color-kiwi-main)" size={48} style={{ animation: 'spin 2s linear infinite', margin: '0 auto 1.5rem' }} />
        <h2 style={{ fontSize: '1.3rem', color: 'var(--text-main)', fontWeight: 700 }}>Extracting Feature Matrices...</h2>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Running Multimodal Fusion Engine Inference.</p>
      </div>
    );
  }

  return (
    <div className="panel" style={{ maxWidth: '550px', margin: '3rem auto', background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(20px)' }}>
      <div 
        className={`upload-dropzone ${dragActive ? "drag-active" : ""}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div style={{ 
          width: '80px', height: '80px', borderRadius: '50%', 
          background: 'linear-gradient(135deg, var(--color-kiwi-main), var(--color-kiwi-light))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1.5rem',
          boxShadow: '0 8px 24px rgba(4, 176, 128, 0.25)'
        }}>
          <Upload color="#FFFFFF" size={36} />
        </div>
        <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem', fontWeight: 700, color: 'var(--text-main)' }}>Upload Your Video</h3>
        <p style={{ marginBottom: '2rem', color: 'var(--text-muted)', fontSize: '0.95rem' }}>Drag & drop or browse to analyze your communication</p>
        <input 
          type="file" 
          accept="video/*" 
          id="video-upload" 
          style={{ display: 'none' }} 
          onChange={handleChange} 
        />
        <label htmlFor="video-upload" className="btn-primary" style={{ display: 'inline-block' }}>
          Browse Files
        </label>
      </div>
      
      {!user && (
        <div style={{
          marginTop: '1.5rem', padding: '1rem', background: 'var(--bg-section-alt)',
          borderRadius: '12px', fontSize: '0.9rem', color: 'var(--text-muted)'
        }}>
          💡 <Link to="/login" style={{ color: 'var(--color-kiwi-main)', fontWeight: 600 }}>Sign in</Link> to save your sessions and track your progress over time.
        </div>
      )}
    </div>
  );
};

export default VideoUploader;
