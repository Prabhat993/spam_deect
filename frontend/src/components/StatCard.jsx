import { useState, useEffect, useRef } from 'react';

export default function StatCard({ label, value, icon, iconClass, sub, delay = 0 }) {
  const [displayed, setDisplayed] = useState(0);
  const prevRef = useRef(0);

  // Number rollup animation
  useEffect(() => {
    const target = typeof value === 'number' ? value : parseFloat(value) || 0;
    const start = prevRef.current;
    const diff = target - start;
    const duration = 600;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setDisplayed(Math.round(start + diff * eased));
      if (progress < 1) requestAnimationFrame(step);
      else prevRef.current = target;
    };

    requestAnimationFrame(step);
  }, [value]);

  const displayValue = typeof value === 'string' && value.includes('%')
    ? `${displayed}%`
    : displayed;

  return (
    <div className="stat-card" style={{ animationDelay: `${delay}ms` }}>
      <div className="stat-header">
        <span className="stat-label">{label}</span>
        <div className={`stat-icon ${iconClass}`}>{icon}</div>
      </div>
      <div>
        <div className="stat-value">{displayValue}</div>
        {sub && <div className="stat-sub">{sub}</div>}
      </div>
    </div>
  );
}
