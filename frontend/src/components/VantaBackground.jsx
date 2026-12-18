import { useEffect, useRef } from 'react';

export function VantaBackground() {
  const containerRef = useRef(null);

  useEffect(() => {
    let vantaEffect = null;
    let retryTimer = null;
    let cancelled = false;

    const initVanta = () => {
      if (cancelled || !containerRef.current) return;
      if (typeof window === 'undefined' || !window.VANTA?.TOPOLOGY || !window.p5) {
        retryTimer = window.setTimeout(initVanta, 100);
        return;
      }

      vantaEffect = window.VANTA.TOPOLOGY({
        el: containerRef.current,
        mouseControls: true,
        touchControls: true,
        gyroControls: false,
        minHeight: 200.0,
        minWidth: 200.0,
        scale: 1.0,
        scaleMobile: 1.0,
        color: 0x89964e,
        backgroundColor: 0x002222,
      });
    };

    initVanta();

    return () => {
      cancelled = true;
      if (retryTimer !== null) {
        window.clearTimeout(retryTimer);
      }
      if (vantaEffect && typeof vantaEffect.destroy === 'function') {
        vantaEffect.destroy();
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      id="vanta-bg"
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        pointerEvents: 'none',
      }}
    />
  );
}
