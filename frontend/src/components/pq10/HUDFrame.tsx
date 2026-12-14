
import type { ReactNode } from "react";

type Props = {
  title: string;
  subtitle: string;
  level: number;
  xp: number;
  xpToNext: number;
  progressLabel: string;
  children: ReactNode;
};

export default function HUDFrame({ title, subtitle, level, xp, xpToNext, progressLabel, children }: Props) {
  const percent = Math.min(100, Math.round((xp / xpToNext) * 100));

  return (
    <div className="pq10-shell">
      <header className="pq10-topbar">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <div className="pq10-top-stats">
          <div className="pq10-stat-box">
            <span>Nivel {level}</span>
            <small>XP {xp} / {xpToNext}</small>
            <div className="pq10-xp-bar"><i style={{ width: `${percent}%` }} /></div>
          </div>
          <div className="pq10-stat-box compact">{progressLabel}</div>
        </div>
      </header>

      {children}

      <footer className="pq10-controls-bar">
        <span><kbd>W A S D</kbd> Mover</span>
        <span><kbd>E</kbd> Interactuar</span>
        <span><kbd>I</kbd> Inventario</span>
        <span><kbd>M</kbd> Mapa</span>
        <span><kbd>J</kbd> Misiones</span>
      </footer>
    </div>
  );
}
