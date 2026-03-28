// src/components/ChatPage.jsx - صفحة دردشة محسّنة
import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5001';

export default function ChatPage() {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [project, setProject] = useState({});
  const [analysis, setAnalysis] = useState(null);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [history, setHistory] = useState([]);
  const messagesEndRef = useRef(null);

  // التمرير التلقائي للأسفل
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [history, response]);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!prompt.trim()) return;
    
    // إضافة الرسالة للتاريخ
    const userMessage = { type: 'user', text: prompt, timestamp: new Date() };
    setHistory(prev => [...prev, userMessage]);
    
    const currentPrompt = prompt;
    setPrompt('');
    setLoading(true);
    setStatus('analyzing');
    setResponse('');
    
    try {
      const res = await axios.post(`${API_URL}/api/app-request`, { 
        prompt: currentPrompt 
      }, {
        timeout: 30000 // 30 ثانية
      });
      
      const aiMessage = {
        type: 'ai',
        text: res.data.message,
        status: res.data.status,
        project: res.data.project,
        analysis: res.data.analysis,
        code: res.data.code,
        timestamp: new Date()
      };
      
      setHistory(prev => [...prev, aiMessage]);
      setResponse(res.data.message);
      setStatus(res.data.status);
      setProject(res.data.project || {});
      setAnalysis(res.data.analysis || null);
      setCode(res.data.code || '');
      
    } catch (e) {
      const errorMessage = {
        type: 'error',
        text: e.response?.data?.message || e.message || 'حدث خطأ غير متوقع',
        timestamp: new Date()
      };
      setHistory(prev => [...prev, errorMessage]);
      setResponse('خطأ: ' + errorMessage.text);
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const clearHistory = () => {
    setHistory([]);
    setResponse('');
    setStatus('');
    setProject({});
    setAnalysis(null);
    setCode('');
  };

  const getStatusInfo = (currentStatus) => {
    const statusMap = {
      analyzing: { 
        icon: '🔍', 
        text: 'تحليل الطلب...', 
        bg: '#f6f8fa', 
        border: '#d0d7de',
        color: '#24292f'
      },
      approved: { 
        icon: '✅', 
        text: 'تمت الموافقة على الكود', 
        bg: '#dafbe1', 
        border: '#2ea44f',
        color: '#1a7f37'
      },
      pending_review: { 
        icon: '⏳', 
        text: 'يحتاج مراجعة يدوية', 
        bg: '#fff8c5', 
        border: '#d4a72c',
        color: '#9a6700'
      },
      error: { 
        icon: '❌', 
        text: 'حدث خطأ', 
        bg: '#ffebe9', 
        border: '#fa4549',
        color: '#d1242f'
      }
    };
    return statusMap[currentStatus] || { 
      icon: '📋', 
      text: currentStatus, 
      bg: '#f6f8fa', 
      border: '#d0d7de',
      color: '#24292f'
    };
  };

  return (
    <div style={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    }}>
      <div style={{ 
        maxWidth: '1200px', 
        margin: '0 auto',
        background: 'white',
        borderRadius: '16px',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        overflow: 'hidden'
      }}>
        {/* الرأسية */}
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: '24px',
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 'bold' }}>
              💬 Shannon AI Assistant
            </h1>
            <p style={{ margin: '8px 0 0 0', opacity: 0.9, fontSize: '14px' }}>
              مساعدك الذكي لإنشاء التطبيقات
            </p>
          </div>
          
          {history.length > 0 && (
            <button
              onClick={clearHistory}
              style={{
                padding: '10px 20px',
                background: 'rgba(255, 255, 255, 0.2)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                borderRadius: '8px',
                color: 'white',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                transition: 'all 0.3s'
              }}
              onMouseOver={e => e.target.style.background = 'rgba(255, 255, 255, 0.3)'}
              onMouseOut={e => e.target.style.background = 'rgba(255, 255, 255, 0.2)'}
            >
              🗑️ مسح المحادثة
            </button>
          )}
        </div>

        {/* منطقة المحادثة */}
        <div style={{
          height: '500px',
          overflowY: 'auto',
          padding: '20px',
          background: '#f8f9fa'
        }}>
          {history.length === 0 ? (
            <div style={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              color: '#6c757d'
            }}>
              <div style={{ fontSize: '64px', marginBottom: '20px' }}>🤖</div>
              <h2 style={{ margin: '0 0 12px 0', fontSize: '24px' }}>مرحباً بك!</h2>
              <p style={{ margin: 0, fontSize: '16px', textAlign: 'center', maxWidth: '400px' }}>
                اكتب وصفاً للتطبيق الذي تريد إنشاءه، وسأساعدك في بنائه
              </p>
              <div style={{ marginTop: '32px', display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
                {['تطبيق حساب مصاريف', 'مدونة شخصية', 'لوحة تحكم'].map(example => (
                  <button
                    key={example}
                    onClick={() => setPrompt(example)}
                    style={{
                      padding: '8px 16px',
                      background: 'white',
                      border: '1px solid #dee2e6',
                      borderRadius: '20px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      transition: 'all 0.3s'
                    }}
                    onMouseOver={e => {
                      e.target.style.background = '#667eea';
                      e.target.style.color = 'white';
                      e.target.style.borderColor = '#667eea';
                    }}
                    onMouseOut={e => {
                      e.target.style.background = 'white';
                      e.target.style.color = 'inherit';
                      e.target.style.borderColor = '#dee2e6';
                    }}
                  >
                    💡 {example}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            history.map((msg, idx) => (
              <div 
                key={idx}
                style={{
                  marginBottom: '16px',
                  display: 'flex',
                  justifyContent: msg.type === 'user' ? 'flex-end' : 'flex-start'
                }}
              >
                <div style={{
                  maxWidth: '70%',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  background: msg.type === 'user' 
                    ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                    : msg.type === 'error'
                    ? '#ffebe9'
                    : 'white',
                  color: msg.type === 'user' ? 'white' : '#24292f',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                  border: msg.type === 'error' ? '1px solid #fa4549' : 'none'
                }}>
                  <div style={{ fontSize: '14px', lineHeight: '1.6' }}>
                    {msg.text}
                  </div>
                  
                  {msg.analysis && (
                    <div style={{
                      marginTop: '12px',
                      padding: '12px',
                      background: 'rgba(0, 0, 0, 0.05)',
                      borderRadius: '8px',
                      fontSize: '13px'
                    }}>
                      <strong>📊 التحليل:</strong>
                      <ul style={{ margin: '8px 0 0 0', paddingRight: '20px' }}>
                        <li>النوع: {msg.analysis.appType}</li>
                        <li>التقنية: {msg.analysis.techStack}</li>
                        <li>التعقيد: {msg.analysis.complexity}</li>
                        <li>الوقت: {msg.analysis.estimatedTime}</li>
                      </ul>
                    </div>
                  )}
                  
                  {msg.code && (
                    <div style={{
                      marginTop: '12px',
                      padding: '12px',
                      background: '#161b22',
                      color: '#c9d1d9',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontFamily: 'monospace',
                      maxHeight: '200px',
                      overflow: 'auto'
                    }}>
                      <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{msg.code}</pre>
                    </div>
                  )}
                  
                  {msg.project?.link && (
                    <div style={{
                      marginTop: '12px',
                      padding: '12px',
                      background: 'rgba(46, 164, 79, 0.1)',
                      borderRadius: '8px',
                      border: '1px solid #2ea44f'
                    }}>
                      <strong>🔗 المشروع:</strong>
                      <br />
                      <a 
                        href={msg.project.link} 
                        target="_blank" 
                        rel="noreferrer"
                        style={{ color: '#2ea44f', textDecoration: 'none' }}
                      >
                        {msg.project.title}
                      </a>
                    </div>
                  )}
                  
                  <div style={{
                    fontSize: '11px',
                    opacity: 0.6,
                    marginTop: '8px',
                    textAlign: msg.type === 'user' ? 'left' : 'right'
                  }}>
                    {new Date(msg.timestamp).toLocaleTimeString('ar-IQ', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              </div>
            ))
          )}
          
          {loading && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px',
              background: 'white',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              width: 'fit-content'
            }}>
              <div className="loading-dots" style={{ display: 'flex', gap: '4px' }}>
                <span style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '50%', 
                  background: '#667eea',
                  animation: 'bounce 1.4s infinite ease-in-out both',
                  animationDelay: '-0.32s'
                }} />
                <span style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '50%', 
                  background: '#667eea',
                  animation: 'bounce 1.4s infinite ease-in-out both',
                  animationDelay: '-0.16s'
                }} />
                <span style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '50%', 
                  background: '#667eea',
                  animation: 'bounce 1.4s infinite ease-in-out both'
                }} />
              </div>
              <span style={{ fontSize: '14px', color: '#6c757d' }}>
                جاري التفكير...
              </span>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* حالة المعالجة */}
        {status && !loading && (
          <div style={{
            padding: '12px 20px',
            background: getStatusInfo(status).bg,
            borderTop: `2px solid ${getStatusInfo(status).border}`,
            color: getStatusInfo(status).color,
            fontSize: '14px',
            fontWeight: '500'
          }}>
            {getStatusInfo(status).icon} {getStatusInfo(status).text}
          </div>
        )}

        {/* حقل الإدخال */}
        <form onSubmit={handleSubmit} style={{
          padding: '20px',
          background: 'white',
          borderTop: '1px solid #dee2e6'
        }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
            <textarea
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="اكتب رسالتك هنا... (اضغط Enter للإرسال)"
              rows={2}
              style={{
                flex: 1,
                padding: '12px 16px',
                borderRadius: '12px',
                border: '2px solid #dee2e6',
                fontSize: '15px',
                fontFamily: 'inherit',
                resize: 'none',
                outline: 'none',
                transition: 'border-color 0.3s'
              }}
              onFocus={e => e.target.style.borderColor = '#667eea'}
              onBlur={e => e.target.style.borderColor = '#dee2e6'}
            />
            <button 
              type="submit"
              disabled={loading || !prompt.trim()}
              style={{
                padding: '12px 32px',
                background: loading || !prompt.trim() 
                  ? '#dee2e6' 
                  : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                cursor: loading || !prompt.trim() ? 'not-allowed' : 'pointer',
                fontSize: '15px',
                fontWeight: '600',
                transition: 'all 0.3s',
                boxShadow: loading || !prompt.trim() 
                  ? 'none' 
                  : '0 4px 12px rgba(102, 126, 234, 0.4)'
              }}
              onMouseOver={e => {
                if (!loading && prompt.trim()) {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.6)';
                }
              }}
              onMouseOut={e => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = loading || !prompt.trim() 
                  ? 'none' 
                  : '0 4px 12px rgba(102, 126, 234, 0.4)';
              }}
            >
              {loading ? '⏳ جاري الإرسال...' : '🚀 إرسال'}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { 
            transform: scale(0);
          } 
          40% { 
            transform: scale(1);
          }
        }
        
        ::-webkit-scrollbar {
          width: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: #f1f1f1;
        }
        
        ::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: #555;
        }
      `}</style>
    </div>
  );
}
