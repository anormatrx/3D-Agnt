// ai-client/src/App.jsx - Baumiko Theme + 3D Max AI Agent
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Canvas, useFrame } from '@react-three/fiber';
import MagicalOrder3D from './components/MagicalOrder3D.jsx';
import Max3DAgent from './Max3DAgent';
import ICONRoom from './ICONRoom';
import IndonesiaCodeEditor3D from './IndonesiaCodeEditor3D';
import IndonesiaIconsGallery from './IndonesiaIconsGallery';
import './styles/Baumiko.css';

// مكون SpotLight متحرك عند الكلام
function AnimatedSpotLight({ isSpeaking }) {
  const lightRef = useRef();
  
  useFrame(({ clock }) => {
    if (lightRef.current && isSpeaking) {
      const t = clock.getElapsedTime();
      lightRef.current.position.x = Math.sin(t * 2) * 2;
      lightRef.current.position.z = Math.cos(t * 2) * 2;
    }
  });
  
  return (
    <spotLight
      ref={lightRef}
      position={[2, 3, 2]}
      intensity={isSpeaking ? 3 : 0}
      distance={10}
      angle={0.5}
      penumbra={0.5}
      color={0xffd700}
      castShadow
    />
  );
}

// مكون Audio Effect - تشغيل صوت عند الكلام
function AudioEffect({ isSpeaking }) {
  const audioRef = useRef(null);

  useEffect(() => {
    // إنشاء Audio element
    if (!audioRef.current) {
      audioRef.current = new Audio('/audio/max_ai_speak.mp3');
      audioRef.current.loop = true;
      audioRef.current.volume = 0.3;
    }

    if (isSpeaking) {
      audioRef.current.play().catch(() => {}); // تجاهل أخطاء التشغيل التلقائي
    } else {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [isSpeaking]);

  return null;
}

const API_URL = 'http://localhost:5001';

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [modelId] = useState('max-ai');
  const [response, setResponse] = useState('');
  const [models, setModels] = useState([]);
  const [repos, setRepos] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMaxSpeaking, setIsMaxSpeaking] = useState(false);
  const [responseText, setResponseText] = useState(''); // نص الرد للـ Speech Bubble
  const [userSpeaking, setUserSpeaking] = useState(false); // User يكتب
  const [userText, setUserText] = useState(''); // نص المستخدم
  const [kimiStatus, setKimiStatus] = useState('🟡 غير معروف');
  const [kimiLastCheck, setKimiLastCheck] = useState('—');
  const [kimiIssuesCount, setKimiIssuesCount] = useState(0);
  const [kimiAlert, setKimiAlert] = useState(null);
  const [kimiLogs, setKimiLogs] = useState([]);
  const [showIconRoom, setShowIconRoom] = useState(false);
  const [indonesiaCode, setIndonesiaCode] = useState('');
  const [icons, setIcons] = useState([
    { name: 'icon32', url: '/icons/icon32.png', size: 32 },
    { name: 'icon64', url: '/icons/icon64.png', size: 64 },
    { name: 'icon128', url: '/icons/icon128.png', size: 128 },
  ]);

  const runPythonCode = async () => {
    if (!indonesiaCode.trim()) return;
    
    try {
      const res = await axios.post(`${API_URL}/api/icon/execute`, { code: indonesiaCode });
      console.log('✅ Python code executed:', res.data);
    } catch (err) {
      console.error('❌ Error executing Python code:', err);
    }
  };

  const runPythonCodeWithFix = async () => {
    if (!indonesiaCode.trim()) return;
    
    try {
      const res = await axios.post(`${API_URL}/api/icon/analyze`, { code: indonesiaCode });
      console.log('✅ Python code analyzed and fixed:', res.data);
    } catch (err) {
      console.error('❌ Error analyzing Python code:', err);
    }
  };

  const callKimi = async () => {
    try {
      setKimiStatus('🟡 يستدعى...');
      const res = await axios.post(`${API_URL}/api/kimi`, { action: "maintenance" });
      setKimiStatus('✅ كيمي نشط');
      console.log("🧙 كيمي:", res.data);
    } catch (err) {
      setKimiStatus('❌ خطأ');
      console.error("❌ خطأ في استدعاء كيمي:", err);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [modelsRes, reposRes, filesRes] = await Promise.all([
          axios.get(`${API_URL}/api/models`),
          axios.get(`${API_URL}/github/repos`),
          axios.get(`${API_URL}/drive/list`)
        ]);
        setModels(modelsRes.data.models);
        setRepos(reposRes.data.repos);
        setFiles(filesRes.data.files);
      } catch (e) {
        console.error(e);
      }
    };
    fetchData();

    const fetchKimiAlerts = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/kimi/alerts`);
        setKimiAlert(res.data.alert);
      } catch (err) {
        setKimiAlert(null);
      }
    };
    fetchKimiAlerts();
    const alertId = setInterval(fetchKimiAlerts, 10000);

    const fetchKimiLogs = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/kimi/logs`);
        setKimiLogs(res.data.logs || []);
      } catch (err) {
        setKimiLogs([]);
      }
    };
    fetchKimiLogs();
    const logsId = setInterval(fetchKimiLogs, 10000);

    return () => {
      clearInterval(alertId);
      clearInterval(logsId);
    };
  }, []);

  const handleChatSubmit = async () => {
    if (!prompt.trim()) return;
    
    // User يتحدث
    setUserSpeaking(true);
    setUserText(prompt);
    
    setLoading(true);
    setIsMaxSpeaking(true); // Max AI يبدأ بالتفكير/الرد
    setResponseText('أفكر...'); // نص مؤقت في الـ Speech Bubble
    
    try {
      const res = await axios.post(`${API_URL}/api/chat`, { modelId, prompt });
      const responseData = res.data;
      setResponse(JSON.stringify(responseData, null, 2));
      // استخراج النص للـ Speech Bubble
      const text = responseData.response || responseData.text || responseData.message || 'تم!';
      setResponseText(text.substring(0, 100)); // اقتطاع للـ Speech Bubble
    } catch (e) {
      console.error(e);
      setResponseText('حدث خطأ');
    } finally {
      setLoading(false);
      // User انتهى
      setTimeout(() => setUserSpeaking(false), 500);
      setTimeout(() => setIsMaxSpeaking(false), 2000); // Max AI انتهى - أطول لرؤية الـ Bubble
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 50%, #0d0d0d 100%)',
      color: '#f2f2f2',
      fontFamily: '"Segoe UI", "Roboto", sans-serif',
      overflow: 'hidden'
    }}>
      {/* Indonesia Style Background Effect */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: `
          radial-gradient(circle at 20% 80%, rgba(0, 168, 255, 0.15) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, rgba(255, 107, 53, 0.1) 0%, transparent 50%)
        `,
        pointerEvents: 'none'
      }} />
      
      {/* Audio Effect */}
      <AudioEffect isSpeaking={isMaxSpeaking} />
      
      {/* 3D Canvas Layer */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        <Canvas shadows camera={{ position: [0, 1.5, 4], fov: 60 }}>
          <React.Suspense fallback={null}>
          <ambientLight intensity={0.3} />
          <directionalLight position={[5, 5, 5]} intensity={0.8} />
          
          {/* 3D Agent Max AI + User Avatar + Kimi Dashboard */}
          <Max3DAgent 
            isSpeaking={isMaxSpeaking} 
            responseText={responseText}
            userSpeaking={userSpeaking}
            userText={userText}
            kimiStatus={kimiStatus}
            kimiLastCheck={kimiLastCheck}
            kimiIssuesCount={kimiIssuesCount}
            kimiAlert={kimiAlert}
            kimiLogs={kimiLogs}
          />
          
          {/* ICON Room */}
          {showIconRoom && <ICONRoom onClose={() => setShowIconRoom(false)} />}
          
          {/* Indonesia Code Editor 3D */}
          <IndonesiaCodeEditor3D
            code={indonesiaCode}
            setCode={setIndonesiaCode}
            onRun={runPythonCode}
            onRunWithFix={runPythonCodeWithFix}
          />
          
          {/* Indonesia Icons Gallery 3D */}
          <IndonesiaIconsGallery icons={icons} />
          
          {/* Spot Light متحرك عند الكلام */}
          </React.Suspense>
          <AnimatedSpotLight isSpeaking={isMaxSpeaking} />
          
          {/* Point Light ذهبي حول الـ Agent */}
          <pointLight
            position={[0, 1, -1]}
            intensity={isMaxSpeaking ? 2 : 0.2}
            distance={5}
            color={isMaxSpeaking ? 0xffd700 : 0x4444ff}
          />
        </Canvas>
      </div>

      {/* Indonesia Baumiko Dashboard */}
      <div style={{
        position: 'absolute',
        bottom: '40px',
        left: '40px',
        background: 'rgba(40, 40, 60, 0.9)',
        border: '2px solid #00a8ff',
        borderRadius: '12px',
        padding: '16px',
        color: '#fff',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 0 30px rgba(0, 168, 255, 0.3)',
        zIndex: 10,
        minWidth: '220px'
      }}>
        <div style={{
          fontSize: '18px',
          fontWeight: 800,
          background: 'linear-gradient(90deg, #00a8ff, #fff700)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '12px',
          textAlign: 'center',
          letterSpacing: '1px'
        }}>
          🇮🇩 BAUMIKO – Indonesia Style
        </div>
        
        <div style={{ 
          fontSize: '12px', 
          color: '#8b8b8b',
          marginBottom: '8px',
          borderBottom: '1px solid #2a2a2a',
          paddingBottom: '8px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span>Status:</span>
            <span style={{ color: '#00ff00' }}>{kimiStatus}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Issues:</span>
            <span style={{ color: kimiIssuesCount > 0 ? '#ff6b35' : '#00ff00' }}>{kimiIssuesCount}</span>
          </div>
        </div>
        
        <button 
          onClick={callKimi}
          style={{
            width: '100%',
            background: 'linear-gradient(90deg, #00a8ff, #008cd6)',
            border: '1px solid #00a8ff',
            borderRadius: '8px',
            padding: '10px 16px',
            color: '#fff',
            fontWeight: 700,
            cursor: 'pointer',
            textShadow: '0 0 10px rgba(3, 244, 255, 0.6)',
            boxShadow: '0 4px 15px rgba(0, 168, 255, 0.3)',
            marginBottom: '8px',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
          }}
        >
          🧙 Activate Kimi
        </button>
      </div>

      {/* ICON Room Button - Indonesia Style */}
      <button
        onClick={() => setShowIconRoom(!showIconRoom)}
        style={{
          position: 'absolute',
          bottom: '40px',
          right: '40px',
          background: 'linear-gradient(90deg, #00a8ff, #008cd6)',
          color: '#fff',
          border: '2px solid #00a8ff',
          padding: '12px 24px',
          borderRadius: '8px',
          fontSize: '14px',
          fontWeight: 700,
          cursor: 'pointer',
          boxShadow: '0 0 20px rgba(0, 168, 255, 0.4)',
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          textShadow: '0 0 10px rgba(3, 244, 255, 0.6)'
        }}
      >
        🧩 ICON Room (Indonesia)
      </button>

      {/* Kimi Log Panel - Right Side */}
      <div style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        background: 'rgba(20, 20, 40, 0.9)',
        border: '1px solid #00a8ff',
        borderRadius: '12px',
        padding: '12px',
        color: '#fff',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 0 20px rgba(0, 168, 255, 0.2)',
        zIndex: 10,
        maxWidth: '280px',
        maxHeight: '200px',
        overflow: 'hidden'
      }}>
        <div style={{
          fontSize: '12px',
          fontWeight: 700,
          color: '#00a8ff',
          marginBottom: '8px',
          textTransform: 'uppercase',
          letterSpacing: '1px'
        }}>
          📜 Kimi Logs
        </div>
        <div style={{
          fontSize: '11px',
          color: '#8b8b8b',
          maxHeight: '150px',
          overflowY: 'auto'
        }}>
          {kimiLogs.length > 0 ? (
            kimiLogs.slice(0, 5).map((log, i) => (
              <div key={i} style={{ marginBottom: '4px', padding: '4px', background: 'rgba(0,0,0,0.3)', borderRadius: '4px' }}>
                <span style={{ color: log.level === 'ERROR' ? '#ff6b35' : log.level === 'WARNING' ? '#fff700' : '#00a8ff' }}>
                  [{log.level}]
                </span>{' '}
                {log.message}
              </div>
            ))
          ) : (
            <div style={{ color: '#5a5a5a' }}>No logs yet...</div>
          )}
        </div>
      </div>

      {/* Alert Panel */}
      {kimiAlert && (
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(255, 107, 53, 0.9)',
          border: '2px solid #ff6b35',
          borderRadius: '12px',
          padding: '12px 24px',
          color: '#fff',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 0 30px rgba(255, 107, 53, 0.4)',
          zIndex: 20,
          fontWeight: 700,
          animation: 'pulse 2s infinite'
        }}>
          🔥 {kimiAlert.message}
        </div>
      )}
    </div>
  );
}