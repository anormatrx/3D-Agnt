import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const WS_URL = 'ws://localhost:3001';
const RECONNECT_DELAY = 3000; // 3 ثوانٍ

export default function MagicalOrder3D() {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const spheresRef = useRef({});
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  
  const [isConnected, setIsConnected] = useState(false);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState(null);

  // إعداد المشهد ثلاثي الأبعاد
  useEffect(() => {
    if (!mountRef.current) return;

    // إنشاء المشهد
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x1e1b4b, 0.04);
    sceneRef.current = scene;

    // إنشاء الكاميرا
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);
    camera.position.set(0, 8, 22);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // إنشاء المُرسِم
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(500, 500);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x1e1b4b, 0.95);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;
    
    mountRef.current.appendChild(renderer.domElement);

    // إضافة الإضاءة
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0x3b82f6, 1.5);
    mainLight.position.set(10, 20, 10);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 1024;
    mainLight.shadow.mapSize.height = 1024;
    scene.add(mainLight);

    const pointLight1 = new THREE.PointLight(0xa855f7, 2, 50);
    pointLight1.position.set(-10, 10, -10);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x22c55e, 1.5, 40);
    pointLight2.position.set(10, 5, -5);
    scene.add(pointLight2);

    // إضافة أرضية
    const groundGeometry = new THREE.PlaneGeometry(50, 50);
    const groundMaterial = new THREE.MeshStandardMaterial({
      color: 0x1e1b4b,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -5;
    ground.receiveShadow = true;
    scene.add(ground);

    // إضافة شبكة خلفية
    const gridHelper = new THREE.GridHelper(50, 50, 0x3b82f6, 0x1e1b4b);
    gridHelper.position.y = -5;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.2;
    scene.add(gridHelper);

    // حلقة الرسم
    let animationId;
    const animate = (time) => {
      animationId = requestAnimationFrame(animate);
      
      const t = time * 0.001;
      
      // حركة الكاميرا الدائرية
      const radius = 25;
      camera.position.x = Math.sin(t * 0.3) * radius;
      camera.position.z = Math.cos(t * 0.3) * radius;
      camera.position.y = 8 + Math.sin(t * 0.5) * 3;
      camera.lookAt(0, 0, 0);

      // تحديث الكرات
      Object.values(spheresRef.current).forEach((sphere, idx) => {
        if (sphere && sphere.userData) {
          const offset = sphere.userData.index || 0;
          
          // حركة عمودية موجية
          sphere.position.y = Math.sin(t * 2 + offset * 0.5) * 2;
          
          // دوران
          sphere.rotation.x = t * 0.5 + offset;
          sphere.rotation.y = t * 0.7 + offset * 1.2;
          sphere.rotation.z = t * 0.3 + offset * 0.8;
          
          // تأثير النبض
          const scale = 1 + Math.sin(t * 3 + offset) * 0.1;
          sphere.scale.set(scale, scale, scale);
        }
      });

      renderer.render(scene, camera);
    };
    
    animate(0);

    // التنظيف
    return () => {
      if (animationId) cancelAnimationFrame(animationId);
      
      // تنظيف الكرات
      Object.values(spheresRef.current).forEach(sphere => {
        if (sphere) {
          scene.remove(sphere);
          if (sphere.geometry) sphere.geometry.dispose();
          if (sphere.material) sphere.material.dispose();
        }
      });
      spheresRef.current = {};

      // تنظيف المشهد
      if (renderer) {
        renderer.dispose();
        if (mountRef.current && renderer.domElement) {
          try {
            mountRef.current.removeChild(renderer.domElement);
          } catch (e) {
            console.warn('Error removing renderer:', e);
          }
        }
      }
    };
  }, []);

  // دالة الحصول على لون الحالة
  const getStatusColor = (status) => {
    const colors = {
      pending: 0xfbbf24,      // أصفر
      processing: 0x3b82f6,   // أزرق
      completed: 0x22c55e,    // أخضر
      failed: 0xef4444,       // أحمر
      default: 0xa855f7       // بنفسجي
    };
    return colors[status] || colors.default;
  };

  // إنشاء مادة متوهجة
  const createGlowMaterial = (color) => {
    return new THREE.MeshStandardMaterial({
      color: color,
      emissive: color,
      emissiveIntensity: 0.6,
      metalness: 0.8,
      roughness: 0.2,
      transparent: true,
      opacity: 0.95,
    });
  };

  // تحديث الكرات عند تغيير الطلبات
  useEffect(() => {
    if (!sceneRef.current) return;

    const scene = sceneRef.current;
    const currentOrders = orders;

    // إزالة الكرات القديمة
    const currentIds = new Set(currentOrders.map(o => o.id));
    Object.keys(spheresRef.current).forEach(id => {
      if (!currentIds.has(id)) {
        const sphere = spheresRef.current[id];
        if (sphere) {
          scene.remove(sphere);
          if (sphere.geometry) sphere.geometry.dispose();
          if (sphere.material) sphere.material.dispose();
          delete spheresRef.current[id];
        }
      }
    });

    // إضافة/تحديث الكرات
    currentOrders.forEach((order, idx) => {
      const color = getStatusColor(order.status);
      let sphere = spheresRef.current[order.id];

      if (!sphere) {
        // إنشاء كرة جديدة
        const geometry = new THREE.IcosahedronGeometry(1, 2);
        const material = createGlowMaterial(color);
        sphere = new THREE.Mesh(geometry, material);
        sphere.castShadow = true;
        sphere.receiveShadow = true;
        sphere.userData = { index: idx, orderId: order.id };
        
        // تحديد الموقع في شبكة
        const cols = 4;
        const row = Math.floor(idx / cols);
        const col = idx % cols;
        sphere.position.set(
          (col - cols / 2 + 0.5) * 3,
          0,
          (row - Math.floor(currentOrders.length / cols) / 2) * 3
        );
        
        spheresRef.current[order.id] = sphere;
        scene.add(sphere);
      } else {
        // تحديث اللون
        sphere.material.color.setHex(color);
        sphere.material.emissive.setHex(color);
        sphere.userData.index = idx;
      }
    });
  }, [orders]);

  // إدارة WebSocket
  useEffect(() => {
    let isMounted = true;

    const connectWebSocket = () => {
      if (!isMounted) return;

      try {
        const ws = new WebSocket(WS_URL);
        wsRef.current = ws;

        ws.onopen = () => {
          if (!isMounted) return;
          console.log('✅ WebSocket متصل');
          setIsConnected(true);
          setError(null);
          
          // إرسال بيانات تجريبية عند الاتصال
          const demoOrders = [
            { id: 'order-1', status: 'pending', title: 'طلب 1' },
            { id: 'order-2', status: 'processing', title: 'طلب 2' },
            { id: 'order-3', status: 'completed', title: 'طلب 3' },
            { id: 'order-4', status: 'failed', title: 'طلب 4' },
            { id: 'order-5', status: 'pending', title: 'طلب 5' },
            { id: 'order-6', status: 'processing', title: 'طلب 6' },
            { id: 'order-7', status: 'completed', title: 'طلب 7' },
            { id: 'order-8', status: 'pending', title: 'طلب 8' },
          ];
          setOrders(demoOrders);
        };

        ws.onmessage = (event) => {
          if (!isMounted) return;
          try {
            const data = JSON.parse(event.data);
            if (data.orders && Array.isArray(data.orders)) {
              setOrders(data.orders);
            }
          } catch (e) {
            console.error('خطأ في تحليل البيانات:', e);
          }
        };

        ws.onerror = (error) => {
          if (!isMounted) return;
          console.error('خطأ WebSocket:', error);
          setError('فشل الاتصال بالخادم');
        };

        ws.onclose = () => {
          if (!isMounted) return;
          console.log('🔴 WebSocket مقطوع');
          setIsConnected(false);
          
          // إعادة الاتصال التلقائي
          if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
          }
          reconnectTimeoutRef.current = setTimeout(() => {
            if (isMounted) {
              console.log('🔄 محاولة إعادة الاتصال...');
              connectWebSocket();
            }
          }, RECONNECT_DELAY);
        };
      } catch (e) {
        console.error('خطأ في إنشاء WebSocket:', e);
        setError('فشل الاتصال: ' + e.message);
        setIsConnected(false);
      }
    };

    connectWebSocket();

    // التنظيف
    return () => {
      isMounted = false;
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, []);

  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(30, 27, 75, 0.9) 0%, rgba(17, 24, 39, 0.9) 100%)',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(59, 130, 246, 0.3)',
      borderRadius: '1.5rem',
      padding: '1.5rem',
      boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
    }}>
      {/* الرأسية */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        marginBottom: '1rem' 
      }}>
        <h3 style={{ 
          fontSize: '1.5rem', 
          fontWeight: 'bold', 
          color: 'white',
          margin: 0,
          textShadow: '0 0 20px rgba(59, 130, 246, 0.5)'
        }}>
          🔮 الطلبات ثلاثية الأبعاد
        </h3>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{
            padding: '0.5rem 1rem',
            borderRadius: '9999px',
            fontSize: '0.875rem',
            fontWeight: '600',
            background: isConnected 
              ? 'rgba(34, 197, 94, 0.2)' 
              : 'rgba(239, 68, 68, 0.2)',
            color: isConnected ? '#22c55e' : '#ef4444',
            border: `1px solid ${isConnected ? 'rgba(34, 197, 94, 0.4)' : 'rgba(239, 68, 68, 0.4)'}`,
            boxShadow: isConnected 
              ? '0 0 20px rgba(34, 197, 94, 0.3)' 
              : '0 0 20px rgba(239, 68, 68, 0.3)'
          }}>
            {isConnected ? '🟢 متصل' : '🔴 غير متصل'}
          </span>
        </div>
      </div>

      {/* رسالة الخطأ */}
      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: '0.75rem',
          padding: '0.75rem 1rem',
          marginBottom: '1rem',
          color: '#fca5a5',
          fontSize: '0.875rem'
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* عداد الطلبات */}
      <div style={{
        background: 'rgba(59, 130, 246, 0.1)',
        border: '1px solid rgba(59, 130, 246, 0.3)',
        borderRadius: '0.75rem',
        padding: '0.75rem 1rem',
        marginBottom: '1rem',
        color: '#93c5fd',
        fontSize: '0.875rem',
        textAlign: 'center'
      }}>
        📊 عدد الطلبات: <strong>{orders.length}</strong>
      </div>

      {/* المشهد ثلاثي الأبعاد */}
      <div 
        ref={mountRef} 
        style={{ 
          width: '500px',
          height: '500px',
          margin: '0 auto',
          borderRadius: '1rem',
          overflow: 'hidden',
          boxShadow: '0 0 40px rgba(59, 130, 246, 0.4), inset 0 0 20px rgba(0, 0, 0, 0.5)',
          border: '2px solid rgba(59, 130, 246, 0.4)',
          background: 'rgba(0, 0, 0, 0.3)'
        }} 
      />

      {/* مفتاح الألوان */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        gap: '1rem', 
        marginTop: '1.5rem',
        flexWrap: 'wrap'
      }}>
        {[
          { color: '#fbbf24', label: 'قيد الانتظار', status: 'pending' },
          { color: '#3b82f6', label: 'قيد المعالجة', status: 'processing' },
          { color: '#22c55e', label: 'مكتمل', status: 'completed' },
          { color: '#ef4444', label: 'فشل', status: 'failed' }
        ].map(({ color, label, status }) => (
          <div 
            key={status}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              background: `${color}20`,
              padding: '0.5rem 1rem',
              borderRadius: '9999px',
              border: `1px solid ${color}40` 
            }}
          >
            <span style={{ 
              width: '12px', 
              height: '12px', 
              borderRadius: '50%', 
              background: color,
              boxShadow: `0 0 10px ${color}` 
            }} />
            <span style={{ 
              fontSize: '0.875rem',
              color: color,
              fontWeight: '600'
            }}>
              {label}
            </span>
          </div>
        ))}
      </div>

      {/* معلومات إضافية */}
      <div style={{
        marginTop: '1rem',
        padding: '1rem',
        background: 'rgba(168, 85, 247, 0.1)',
        border: '1px solid rgba(168, 85, 247, 0.3)',
        borderRadius: '0.75rem',
        fontSize: '0.75rem',
        color: '#c4b5fd',
        textAlign: 'center'
      }}>
        💡 <strong>نصيحة:</strong> الكرات تتحرك وتدور تلقائياً، كل لون يمثل حالة الطلب
      </div>
    </div>
  );
}
