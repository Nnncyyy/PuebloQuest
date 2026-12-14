
import React from "react";

type Badge = { icon: string; title: string; unlocked: boolean };

type Props = { open: boolean; onClose: () => void; badges: Badge[] };

export default function PassportPanel({ open, onClose, badges }: Props) {
  if (!open) return null;
  return (
    <div className="pq10-modal-overlay" onClick={onClose}>
      <div className="pq10-modal passport" onClick={(e) => e.stopPropagation()}>
        <button className="pq10-close" onClick={onClose}>×</button>
        <h2>Pasaporte Chilango</h2>
        <p>Colección de experiencias · Ciudad de México</p>
        <div className="pq10-badge-grid">
          {badges.map((badge) => (
            <article key={badge.title} className={`pq10-badge-card ${badge.unlocked ? "unlocked" : "locked"}`}>
              <div className="icon">{badge.unlocked ? badge.icon : "🔒"}</div>
              <strong>{badge.title}</strong>
              <small>{badge.unlocked ? "Desbloqueado" : "Por descubrir"}</small>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
