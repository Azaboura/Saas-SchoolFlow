'use client';

import React, { useRef } from 'react';

const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';

/**
 * Carte qui s'incline en 3D sous la souris (relief + reflet de lumière).
 * Toucher : simple enfoncement à l'appui (CSS). Inerte si « réduire les animations ».
 */
export function Tilt3D({
  className = '',
  max = 9,
  children,
}: {
  className?: string;
  max?: number;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.transition = `transform 120ms ${EASE}`;
    el.style.transform = `perspective(900px) rotateX(${((0.5 - y) * max).toFixed(2)}deg) rotateY(${((x - 0.5) * max).toFixed(2)}deg) scale(1.02)`;
    el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transition = `transform 500ms ${EASE}`;
    el.style.transform = '';
  };

  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className={`sf-tilt ${className}`}>
      {children}
    </div>
  );
}
