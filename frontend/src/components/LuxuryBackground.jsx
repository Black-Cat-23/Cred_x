import React, { useEffect, useRef } from 'react';

const LuxuryBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const isMobile = width < 768;
    const particleCount = isMobile ? 30 : 70;
    
    let targetX = width / 2;
    let targetY = height / 2;
    let mouseX = width / 2;
    let mouseY = height / 2;
    let hasMouse = false;

    const handleMouseMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      hasMouse = true;
    };

    window.addEventListener('mousemove', handleMouseMove);
    
    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    window.addEventListener('resize', handleResize);

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.baseSize = Math.random() * 1.5 + 0.5;
        this.phase = Math.random() * Math.PI * 2;
      }
      update(time) {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;
        this.size = this.baseSize + Math.sin(time * 0.002 + this.phase) * 0.5;
      }
      draw(ctx, offsetX, offsetY) {
        ctx.beginPath();
        ctx.arc(this.x + offsetX, this.y + offsetY, Math.max(0.1, this.size), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(45, 212, 191, 0.8)';
        ctx.fill();
      }
    }

    const particles = Array.from({ length: particleCount }, () => new Particle());

    let waves = [];
    let lastWaveTime = 0;

    const createWave = (x, y) => {
      waves.push({ x, y, radius: 0, life: 1 });
    };

    const paths = Array.from({ length: 4 }, () => ({
      yOffset: Math.random() * height,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.0005 + 0.0002
    }));

    let animationFrameId;
    let time = 0;

    const render = () => {
      time += 16;
      
      mouseX += (targetX - mouseX) * 0.08;
      mouseY += (targetY - mouseY) * 0.08;

      ctx.clearRect(0, 0, width, height);

      const parallaxX = (mouseX - width / 2) * 0.03;
      const parallaxY = (mouseY - height / 2) * 0.03;
      const breathScale = 1 + Math.sin(time * 0.0005) * 0.02;

      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.scale(breathScale, breathScale);
      ctx.translate(-width / 2, -height / 2);

      ctx.lineWidth = 1;
      paths.forEach(p => {
        ctx.beginPath();
        ctx.moveTo(-100, p.yOffset + Math.sin(time * p.speed + p.phase) * 100);
        for (let x = 0; x <= width + 100; x += 100) {
          ctx.lineTo(x, p.yOffset + Math.sin(x * 0.005 + time * p.speed + p.phase) * 150 + parallaxY);
        }
        ctx.strokeStyle = 'rgba(45, 212, 191, 0.08)';
        ctx.stroke();
      });

      ctx.lineWidth = 0.5;
      for (let i = 0; i < particles.length; i++) {
        particles[i].update(time);
        particles[i].draw(ctx, parallaxX * 2, parallaxY * 2);
        
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < 150) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x + parallaxX * 2, particles[i].y + parallaxY * 2);
            ctx.lineTo(particles[j].x + parallaxX * 2, particles[j].y + parallaxY * 2);
            const alpha = (1 - dist / 150) * 0.15;
            ctx.strokeStyle = `rgba(45, 212, 191, ${alpha})`;
            ctx.stroke();
          }
        }
      }

      if (time - lastWaveTime > 4000) {
        createWave(hasMouse ? targetX : width / 2, hasMouse ? targetY : height / 2);
        lastWaveTime = time;
      }

      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.radius += 2;
        w.life -= 0.005;
        
        if (w.life <= 0) {
          waves.splice(i, 1);
        } else {
          ctx.beginPath();
          ctx.arc(w.x + parallaxX, w.y + parallaxY, w.radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(45, 212, 191, ${w.life * 0.2})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      ctx.restore();

      if (!isMobile && hasMouse) {
        ctx.globalCompositeOperation = 'screen';
        const gradient = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, 300);
        gradient.addColorStop(0, 'rgba(45, 212, 191, 0.15)');
        gradient.addColorStop(0.5, 'rgba(45, 212, 191, 0.05)');
        gradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(mouseX, mouseY, 300, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="bg-effects-layer fixed inset-0 z-[-1] pointer-events-none bg-[#050508] overflow-hidden">
      
      {/* ── High-Visibility Gradient Animation (Moving Aurora) ── */}
      <div 
        className="absolute top-[-20%] left-[-10%] w-[60%] h-[70%] bg-teal-500/20 rounded-full blur-[140px] pointer-events-none mix-blend-screen animate-aurora-1"
        style={{ willChange: 'transform, opacity' }}
      />
      <div 
        className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[60%] bg-teal-400/15 rounded-full blur-[120px] pointer-events-none mix-blend-screen animate-aurora-2"
        style={{ willChange: 'transform, opacity' }}
      />

      {/* ── The Ethereal "Hourglass / Chalice" Structure (Previous Context) ── */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[45%] w-[1000px] h-[1000px] opacity-70 mix-blend-screen scale-110 sm:scale-100 pointer-events-none">
        {/* Top Rim Lights */}
        <div className="absolute top-[8%] left-1/2 -translate-x-1/2 w-[800px] h-[300px] border-b-[2px] border-teal-200/50 rounded-[100%] blur-[3px]" />
        <div className="absolute top-[12%] left-1/2 -translate-x-1/2 w-[900px] h-[400px] border-b-[1px] border-teal-100/30 rounded-[100%] blur-[1px]" />
        
        {/* Side Curves */}
        <div className="absolute top-[-5%] left-[-15%] w-[600px] h-[110%] border-r-[3px] border-teal-300/30 rounded-[100%] blur-[5px] transform -rotate-[15deg]" />
        <div className="absolute top-[-5%] right-[-15%] w-[600px] h-[110%] border-l-[3px] border-teal-300/30 rounded-[100%] blur-[5px] transform rotate-[15deg]" />

        {/* Sharp Side Highlights */}
        <div className="absolute top-[30%] left-[8%] w-[100px] h-[40%] border-r-[2px] border-white/40 rounded-[100%] blur-[1px] transform -rotate-[10deg]" />
        <div className="absolute top-[30%] right-[8%] w-[100px] h-[40%] border-l-[2px] border-white/40 rounded-[100%] blur-[1px] transform rotate-[10deg]" />

        {/* Center Vertical Core Beam */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[2px] h-[75%] bg-gradient-to-b from-transparent via-teal-100 to-transparent blur-[1px] opacity-90 shadow-[0_0_30px_5px_rgba(45,212,191,0.5)]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[8px] h-[60%] bg-gradient-to-b from-transparent via-teal-300/80 to-transparent blur-[8px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[40%] w-[60px] h-[40%] bg-gradient-to-b from-transparent via-teal-400/20 to-transparent blur-[20px]" />

        {/* Bottom Base / Stem Highlight */}
        <div className="absolute bottom-[5%] left-1/2 -translate-x-1/2 w-[500px] h-[200px] border-t-[3px] border-teal-200/60 rounded-[100%] blur-[6px] shadow-[0_-20px_50px_rgba(45,212,191,0.3)]" />
        <div className="absolute bottom-[2%] left-1/2 -translate-x-1/2 w-[300px] h-[100px] border-t-[2px] border-white/50 rounded-[100%] blur-[8px]" />
      </div>

      {/* ── Interactive Native Canvas for Particles, Waves, and Cursor ── */}
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full pointer-events-none mix-blend-screen" 
      />

      {/* ── Dark Vignette Overlay for Depth Readability ── */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#050508_100%)] pointer-events-none opacity-90" />

      <style jsx>{`
        @keyframes aurora-1 {
          0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.5; }
          33% { transform: translate(15%, 5%) scale(1.1); opacity: 0.8; }
          66% { transform: translate(5%, 15%) scale(0.9); opacity: 0.6; }
        }
        @keyframes aurora-2 {
          0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.4; }
          33% { transform: translate(-10%, -10%) scale(1.1); opacity: 0.7; }
          66% { transform: translate(-20%, 5%) scale(0.9); opacity: 0.5; }
        }
        .animate-aurora-1 {
          animation: aurora-1 10s ease-in-out infinite;
        }
        .animate-aurora-2 {
          animation: aurora-2 8s ease-in-out infinite alternate;
        }
      `}</style>
    </div>
  );
};

export default LuxuryBackground;
