import React, { useRef, useState } from 'react';

interface VirtualJoystickProps {
  onMove: (x: number, y: number) => void;
}

export function VirtualJoystick({ onMove }: VirtualJoystickProps) {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const originRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isActive, setIsActive] = useState(false);

  const maxRadius = 38;

  const updateFromPointer = (clientX: number, clientY: number) => {
    const dx = clientX - originRef.current.x;
    const dy = clientY - originRef.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);

    const offsetX = dist > 0.001 ? Math.cos(angle) * clamped : 0;
    const offsetY = dist > 0.001 ? Math.sin(angle) * clamped : 0;

    setKnobOffset({ x: offsetX, y: offsetY });

    // Screen dy is negative when pushing UP; pass positive Y for forward movement
    const normX = offsetX / maxRadius;
    const normY = -offsetY / maxRadius;
    onMove(normX, normY);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const el = baseRef.current;
    if (!el || activePointerId.current !== null) return;

    activePointerId.current = e.pointerId;
    el.setPointerCapture(e.pointerId);

    const rect = el.getBoundingClientRect();
    originRef.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2
    };
    setIsActive(true);
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    e.preventDefault();
    updateFromPointer(e.clientX, e.clientY);
  };

  const resetStick = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    const el = baseRef.current;
    if (el && el.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }
    activePointerId.current = null;
    setIsActive(false);
    setKnobOffset({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div
      ref={baseRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={resetStick}
      onPointerCancel={resetStick}
      style={{ touchAction: 'none' }}
      aria-label="Movement Joystick"
      className={`relative flex h-24 w-24 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
        isActive
          ? 'border-white/55 bg-slate-950/45 shadow-lg shadow-lagoon-500/20'
          : 'border-white/30 bg-slate-950/30'
      }`}
    >
      {/* Subtle cross guide */}
      <div className="pointer-events-none absolute inset-3 rounded-full border border-dashed border-white/15" />

      {/* Movable thumbstick knob */}
      <div
        style={{
          transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`
        }}
        className={`pointer-events-none h-10 w-10 rounded-full border border-white/60 shadow-md transition-transform duration-75 ${
          isActive
            ? 'bg-gradient-to-br from-white to-sand-200 scale-105'
            : 'bg-white/75'
        }`}
      />
    </div>
  );
}
