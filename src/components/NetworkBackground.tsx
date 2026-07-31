import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseRadius: number;
  pulseSpeed: number;
  pulsePhase: number;
  color: string;
}

interface DataPacket {
  fromIndex: number;
  toIndex: number;
  progress: number; // 0 to 1
  speed: number;
}

export const NetworkBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Check prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initNodes();
    };

    window.addEventListener('resize', handleResize);

    // Particle nodes configuration
    const nodeCount = Math.min(Math.floor((width * height) / 18000), 70);
    let particles: Particle[] = [];
    let packets: DataPacket[] = [];

    const colors = [
      'rgba(56, 189, 248, ',  // sky 400
      'rgba(16, 185, 129, ',  // emerald 500
      'rgba(129, 140, 248, ', // indigo 400
      'rgba(6, 182, 212, ',   // cyan 500
    ];

    const initNodes = () => {
      particles = [];
      packets = [];
      for (let i = 0; i < nodeCount; i++) {
        const radius = Math.random() * 2 + 1.5;
        const colorPrefix = colors[Math.floor(Math.random() * colors.length)];
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * (prefersReducedMotion ? 0.05 : 0.4),
          vy: (Math.random() - 0.5) * (prefersReducedMotion ? 0.05 : 0.4),
          radius: radius,
          baseRadius: radius,
          pulseSpeed: Math.random() * 0.03 + 0.01,
          pulsePhase: Math.random() * Math.PI * 2,
          color: colorPrefix,
        });
      }
    };

    initNodes();

    // Mouse position for subtle magnetic field
    let mouseX = -1000;
    let mouseY = -1000;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Data packet spawner
    const spawnPacket = () => {
      if (prefersReducedMotion || particles.length < 2) return;
      if (packets.length > 12) return;

      const p1 = Math.floor(Math.random() * particles.length);
      let p2 = Math.floor(Math.random() * particles.length);
      while (p2 === p1) {
        p2 = Math.floor(Math.random() * particles.length);
      }

      const dx = particles[p1].x - particles[p2].x;
      const dy = particles[p1].y - particles[p2].y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 180) {
        packets.push({
          fromIndex: p1,
          toIndex: p2,
          progress: 0,
          speed: 0.008 + Math.random() * 0.012,
        });
      }
    };

    const packetInterval = setInterval(spawnPacket, 800);

    // Main render loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Deep dark cyber background grid
      ctx.fillStyle = '#070b15';
      ctx.fillRect(0, 0, width, height);

      // Subtle grid pattern
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.25)';
      ctx.lineWidth = 1;
      const gridSize = 60;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw connection vectors
      const maxDistance = 150;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDistance) {
            const alpha = (1 - dist / maxDistance) * 0.22;
            ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Render & update data packets
      for (let k = packets.length - 1; k >= 0; k--) {
        const pkt = packets[k];
        const pFrom = particles[pkt.fromIndex];
        const pTo = particles[pkt.toIndex];

        if (!pFrom || !pTo) {
          packets.splice(k, 1);
          continue;
        }

        pkt.progress += pkt.speed;
        if (pkt.progress >= 1) {
          packets.splice(k, 1);
          continue;
        }

        const currX = pFrom.x + (pTo.x - pFrom.x) * pkt.progress;
        const currY = pFrom.y + (pTo.y - pFrom.y) * pkt.progress;

        // Glowing packet head
        ctx.fillStyle = '#38bdf8';
        ctx.shadowColor = '#06b6d4';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(currX, currY, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Update & render node particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;

          // Pulse sizing
          p.pulsePhase += p.pulseSpeed;
          p.radius = p.baseRadius + Math.sin(p.pulsePhase) * 0.8;

          // Mouse proximity field
          const mdx = mouseX - p.x;
          const mdy = mouseY - p.y;
          const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
          if (mdist < 120) {
            const angle = Math.atan2(mdy, mdx);
            p.x -= Math.cos(angle) * 0.5;
            p.y -= Math.sin(angle) * 0.5;
          }
        }

        // Draw particle node
        ctx.fillStyle = `${p.color}0.85)`;
        ctx.shadowColor = p.color + '0.8)';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      clearInterval(packetInterval);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-80"
      aria-hidden="true"
    />
  );
};
