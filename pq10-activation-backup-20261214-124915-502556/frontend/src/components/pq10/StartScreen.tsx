
import React from "react";

type StartScreenProps = {
  open: boolean;
  onStart: () => void;
};

const chapters = [
  "I · Zócalo",
  "II · Barrio Chino y Alameda",
  "III · Roma-Condesa",
  "IV · Chapultepec",
  "V · Xochimilco",
  "VI · Paseo de la Reforma",
];

export default function StartScreen({ open, onStart }: StartScreenProps) {
  if (!open) return null;

  return (
    <div className="pq10-overlay">
      <section className="pq10-start-card">
        <div className="pq10-badge">VERSIÓN 1.0 · HACKATÓN MÉXICO</div>
        <h1>PuebloQuest</h1>
        <p className="pq10-subtitle">
          Una ciudad por explorar. Miles de historias por descubrir.
        </p>

        <div className="pq10-start-grid">
          <article>
            <h3>Explora la ciudad</h3>
            <p>
              Recorre seis capítulos inspirados en la Ciudad de México, conoce
              comercios locales y colecciona experiencias.
            </p>
          </article>
          <article>
            <h3>Descubre CoDi</h3>
            <p>
              Aprende y prueba un flujo de cobro digital integrado con Pey.
            </p>
          </article>
          <article>
            <h3>Pasaporte Chilango</h3>
            <p>
              Desbloquea logros, rutas y sellos al completar misiones temáticas.
            </p>
          </article>
        </div>

        <div className="pq10-chip-row">
          {chapters.map((chapter) => (
            <span key={chapter} className="pq10-chip">{chapter}</span>
          ))}
        </div>

        <div className="pq10-actions">
          <button className="pq10-primary" onClick={onStart}>Comenzar aventura</button>
        </div>
      </section>
    </div>
  );
}
