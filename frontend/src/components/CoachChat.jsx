import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Send, Bot, User, Loader2 } from 'lucide-react';

const CoachChat = ({ sessionData }) => {
  const { token } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hi there! I'm X-CommAI, your personal communication coach. Let's talk about your presentation on "${sessionData.topic || 'General Communication'}". What would you like to know?`,
    },
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const defaultQuestions = [
    "How can I improve my eye contact?",
    "Did I use too many filler words?",
    "How was my pacing?",
    "What was my strongest point?",
    "How can I sound more confident?"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!inputMsg.trim() || isLoading) return;

    const userMessage = inputMsg.trim();
    setInputMsg('');
    
    // Add user message to UI
    const updatedMessages = [...messages, { role: 'user', content: userMessage }];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: userMessage,
          history: messages.slice(1).map(m => ({ role: m.role, content: m.content })),
          metrics: sessionData,
        }),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Oops, I had trouble connecting. Please try asking again later.' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      background: 'var(--bg-panel)', border: '1px solid var(--border-color)',
      borderRadius: '16px', overflow: 'hidden',
      boxShadow: '0 4px 20px rgba(0, 127, 115, 0.08)'
    }}>
      {/* Header */}
      <div style={{
        padding: '1rem', background: 'var(--bg-section-alt)',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex', alignItems: 'center', gap: '0.6rem'
      }}>
        <div style={{ background: 'var(--color-kiwi-dark)', padding: '6px', borderRadius: '10px', color: '#fff', display: 'flex' }}>
          <Bot size={18} />
        </div>
        <div>
          <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-main)' }}>Interactive AI Coach</h3>
          <div style={{ fontSize: '0.7rem', color: 'var(--color-kiwi-dark)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
            <span style={{ width: '6px', height: '6px', background: 'var(--color-kiwi-main)', borderRadius: '50%', display: 'inline-block' }}></span>
            Online
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div style={{
        flex: 1, overflowY: 'auto', padding: '1.25rem',
        display: 'flex', flexDirection: 'column', gap: '1rem',
        minHeight: '350px', maxHeight: '500px', background: '#fafdfb'
      }}>
        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          return (
            <div key={idx} style={{
              display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
              flexDirection: isUser ? 'row-reverse' : 'row'
            }}>
              <div style={{
                flexShrink: 0, width: '32px', height: '32px', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: isUser ? 'var(--color-kiwi-main)' : 'var(--bg-section-alt)',
                color: isUser ? '#fff' : 'var(--color-kiwi-dark)',
                boxShadow: isUser ? '0 2px 8px rgba(4,176,128,0.2)' : 'none'
              }}>
                {isUser ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div style={{
                maxWidth: '80%', padding: '0.8rem 1rem',
                borderRadius: '16px',
                borderTopRightRadius: isUser ? '4px' : '16px',
                borderTopLeftRadius: isUser ? '16px' : '4px',
                background: isUser ? 'var(--color-kiwi-dark)' : '#ffffff',
                color: isUser ? '#ffffff' : 'var(--text-main)',
                border: isUser ? 'none' : '1px solid var(--border-color)',
                boxShadow: isUser ? '0 4px 12px rgba(0,127,115,0.15)' : '0 2px 8px rgba(0,0,0,0.02)'
              }}>
                <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: '1.55', whiteSpace: 'pre-wrap' }}>
                  {msg.content}
                </p>
              </div>
            </div>
          );
        })}
        {isLoading && (
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
            <div style={{ flexShrink: 0, width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-section-alt)' }}>
              <Loader2 size={16} className="spin-icon" style={{ color: 'var(--color-kiwi-dark)' }} />
            </div>
            <div style={{ background: '#ffffff', borderRadius: '16px', borderTopLeftRadius: '4px', padding: '1rem', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center', height: '10px' }}>
                <span className="spin-icon" style={{ width: '6px', height: '6px', background: 'var(--color-kiwi-light)', borderRadius: '50%', display: 'inline-block' }}></span>
                <span className="spin-icon" style={{ width: '6px', height: '6px', background: 'var(--color-kiwi-main)', borderRadius: '50%', display: 'inline-block', animationDelay: '0.1s' }}></span>
                <span className="spin-icon" style={{ width: '6px', height: '6px', background: 'var(--color-kiwi-dark)', borderRadius: '50%', display: 'inline-block', animationDelay: '0.2s' }}></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div style={{
        padding: '1rem', background: 'var(--bg-panel)',
        borderTop: '1px solid var(--border-color)',
        display: 'flex', flexDirection: 'column', gap: '0.75rem'
      }}>
        {/* Default Questions */}
        {messages.length === 1 && (
          <div style={{
            display: 'flex', gap: '0.5rem', overflowX: 'auto',
            paddingBottom: '0.2rem', scrollbarWidth: 'none', msOverflowStyle: 'none'
          }}>
            {defaultQuestions.map((q, i) => (
              <button
                key={i}
                onClick={(e) => {
                  setInputMsg(q);
                  // Optional: auto-send
                  // handleSend(e, q); 
                }}
                style={{
                  background: 'var(--bg-section-alt)', border: '1px solid var(--color-kiwi-light)',
                  color: 'var(--color-kiwi-dark)', padding: '0.5rem 0.8rem',
                  borderRadius: '16px', fontSize: '0.8rem', fontWeight: 600,
                  whiteSpace: 'nowrap', cursor: 'pointer', transition: 'all 0.2s ease',
                  flexShrink: 0
                }}
                onMouseEnter={e => { e.target.style.background = 'var(--color-kiwi-main)'; e.target.style.color = '#fff'; }}
                onMouseLeave={e => { e.target.style.background = 'var(--bg-section-alt)'; e.target.style.color = 'var(--color-kiwi-dark)'; }}
              >
                {q}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSend} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <input
            type="text"
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            placeholder="Ask your coach anything..."
            style={{
              width: '100%', background: 'var(--bg-section-alt)',
              border: '1px solid var(--border-color)',
              borderRadius: '24px', padding: '0.8rem 3rem 0.8rem 1.2rem',
              fontSize: '0.9rem', color: 'var(--text-main)',
              outline: 'none', transition: 'all 0.2s ease',
              fontFamily: 'inherit'
            }}
            onFocus={(e) => e.target.style.borderColor = 'var(--color-kiwi-main)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
          />
          <button
            type="submit"
            disabled={!inputMsg.trim() || isLoading}
            style={{
              position: 'absolute', right: '6px', top: '50%', transform: 'translateY(-50%)',
              background: inputMsg.trim() && !isLoading ? 'var(--color-kiwi-main)' : 'var(--color-kiwi-light)',
              border: 'none', borderRadius: '50%', width: '36px', height: '36px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', cursor: inputMsg.trim() && !isLoading ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s ease'
            }}
          >
            <Send size={16} style={{ marginLeft: '-2px' }} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default CoachChat;
