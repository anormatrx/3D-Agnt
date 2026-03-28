import React from "react";
import { useGLTF, Text3D } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import KimiStatusPanel from "./KimiStatusPanel";
import KimiAlert from "./KimiAlert";
import KimiLogPanel from "./KimiLogPanel";

// 3D Text في الـ Space فوق الـ Agent مع تأثير Floating Up
function SpeechBubble3D({ text, isSpeaking }) {
  const textRef = React.useRef();
  const [opacity, setOpacity] = React.useState(1);
  const [isVisible, setIsVisible] = React.useState(false);
  const startY = React.useRef(1.4);

  React.useEffect(() => {
    if (isSpeaking && text) {
      setIsVisible(true);
      setOpacity(1);
      startY.current = 1.4;
      
      // Fade out after 2 seconds
      const timeout = setTimeout(() => {
        const fadeInterval = setInterval(() => {
          setOpacity(prev => {
            if (prev <= 0) {
              clearInterval(fadeInterval);
              setIsVisible(false);
              return 0;
            }
            return prev - 0.05;
          });
        }, 50);
        
        return () => clearInterval(fadeInterval);
      }, 2000);
      
      return () => clearTimeout(timeout);
    }
  }, [isSpeaking, text]);

  useFrame(() => {
    if (textRef.current && isVisible) {
      // Float up animation
      textRef.current.position.y += 0.003;
      // Fade out
      textRef.current.material.opacity = opacity;
      textRef.current.material.transparent = true;
    }
  });

  if (!isVisible || !text) return null;

  return (
    <Text3D
      ref={textRef}
      font="/fonts/Roboto_Regular.json"
      size={0.08}
      height={0.02}
      position={[-0.5, startY.current, -1.8]}
      anchorX="center"
      anchorY="middle"
    >
      {text.substring(0, 20)}
      <meshStandardMaterial
        color="#ffffff"
        emissive="#f0b323"
        emissiveIntensity={opacity * 0.8}
        opacity={opacity}
        transparent={true}
      />
    </Text3D>
  );
}

// استخدم نموذج Max AI Agent (GLB) مع 3D Text + User Avatar + Kimi Dashboard
export default function Max3DAgent({ 
  isSpeaking = false, 
  responseText = "", 
  userSpeaking = false,
  userText = "",
  kimiStatus = "Unknown",
  kimiLastCheck = "—",
  kimiIssuesCount = 0,
  kimiAlert = null,
  kimiLogs = []
}) {
  const { scene } = useGLTF("/max_ai_agent.glb");
  const agentRef = React.useRef();
  const userRef = React.useRef();

  useFrame(() => {
    if (agentRef.current) {
      // تأرجح وحركة بسيطة عند الكلام
      agentRef.current.position.y = Math.sin(Date.now() / 700) * (isSpeaking ? 0.3 : 0.1) + 0.5;
      agentRef.current.rotation.y += 0.005;
    }
    
    if (userRef.current) {
      // User Avatar يتحرك عند الكلام
      userRef.current.position.y = Math.sin(Date.now() / 700) * (userSpeaking ? 0.2 : 0.1) + 0.5;
      userRef.current.rotation.y -= 0.005;
    }
  });

  return (
    <>
      {/* Max AI Agent */}
      <group ref={agentRef} position={[0, 0.5, -2]}>
        <primitive
          object={scene}
          castShadow
          receiveShadow
          scale={isSpeaking ? 1.3 : 1.1}
        />
        <SpeechBubble3D text={responseText} isSpeaking={isSpeaking} />
      </group>
      
      {/* User Avatar - مكعب بسيط مؤقتاً */}
      <group ref={userRef} position={[0, 0.5, 2]}>
        <mesh castShadow receiveShadow scale={userSpeaking ? 1.2 : 1.0}>
          <boxGeometry args={[0.5, 0.7, 0.5]} />
          <meshStandardMaterial color={userSpeaking ? "#4ade80" : "#3b82f6"} />
        </mesh>
        {userSpeaking && userText && (
          <Text3D
            font="/fonts/Roboto_Regular.json"
            size={0.05}
            height={0.01}
            position={[-0.3, 0.8, 0]}
            anchorX="center"
            anchorY="middle"
          >
            {userText.substring(0, 15)}
            <meshStandardMaterial color="#4ade80" />
          </Text3D>
        )}
      </group>
      {/* Kimi Alert */}
      <KimiAlert alert={kimiAlert} />

      {/* Kimi Log Panel */}
      <KimiLogPanel logs={kimiLogs} />

      {/* Kimi Status Dashboard */}
      <KimiStatusPanel 
        status={kimiStatus} 
        lastCheck={kimiLastCheck} 
        issuesCount={kimiIssuesCount} 
      />
    </>
  );
}
