import Explorer from "./components/Explorer";

import {
  useEffect,
  useState,
  useCallback,
} from "react";

import GameCanvas from "./components/GameCanvas";
import CodiInfo from "./components/CodiInfo";
import Checkout from "./components/Checkout";

import "./App.css";

function App() {
  const [codiOpen, setCodiOpen] =
    useState(false);

  const openCodi = useCallback(() => {
    setCodiOpen(true);
  }, []);

  const closeCodi = useCallback(() => {
    setCodiOpen(false);
  }, []);

  useEffect(() => {
    window.addEventListener(
      "puebloquest:open-codi",
      openCodi
    );

    return () => {
      window.removeEventListener(
        "puebloquest:open-codi",
        openCodi
      );
    };
  }, [openCodi]);

  return (
    <main className="app">
      <nav className="navbar">
        <div className="nav-brand">
          PUEBLOQUEST
          <span>MX</span>
        </div>

        <div className="nav-actions">
          <span className="chapter">
            CDMX EDITION
          </span>

          <button
            className="codi-button"
            onClick={openCodi}
          >
            Conoce CoDi
          </button>
        </div>
      </nav>

      <header className="header">
        <div className="brand">
          <span className="eyebrow">
            AVENTURAS VIRTUALES,
            IMPACTO REAL
          </span>

          <h1>PuebloQuest</h1>

          <p>
            Una ciudad por explorar.
            Miles de historias por descubrir.
          </p>

          <div className="location">
            MÉXICO · CENTRO HISTÓRICO
          </div>
        </div>

        <span className="version">
          ALPHA · 0.2.0
        </span>
      </header>

      <section className="game-frame">
        <GameCanvas />
      </section>

      <Explorer />
      <section className="game-bottom">
        <div className="controls">
          <span>
            <kbd>W</kbd>
            <kbd>A</kbd>
            <kbd>S</kbd>
            <kbd>D</kbd>
            Movimiento
          </span>

          <span>
            <kbd>↑</kbd>
            <kbd>←</kbd>
            <kbd>↓</kbd>
            <kbd>→</kbd>
          </span>

          <span>
            <kbd>E</kbd>
            Interactuar
          </span>
        </div>

        <span className="game-status">
          Exploración libre
        </span>
      </section>

      <section className="information-grid">
        <article className="info-card">
          <span className="card-tag">
            01 · EXPLORA
          </span>

          <h3>Descubre el Zócalo</h3>

          <p>
            Recorre una representación
            interactiva del corazón de la
            Ciudad de México.
          </p>
        </article>

        <article className="info-card">
          <span className="card-tag">
            02 · CONECTA
          </span>

          <h3>Apoya lo local</h3>

          <p>
            Conoce comercios, completa
            misiones y colecciona experiencias.
          </p>
        </article>

        <article className="info-card">
          <span className="card-tag">
            03 · DESCUBRE
          </span>

          <h3>Pagos digitales</h3>

          <p>
            Aprende cómo CoDi puede conectar
            a compradores y comerciantes.
          </p>

          <button
            className="text-button"
            onClick={openCodi}
          >
            Aprender sobre CoDi
          </button>
        </article>
      </section>

      <footer className="footer">
        <span>
          PuebloQuest · Hackatón México 2026
        </span>

        <span>
          Prototipo independiente · Comercios
          demostrativos
        </span>
      </footer>

     <Checkout />

      <CodiInfo
        open={codiOpen}
        onClose={closeCodi}
      />
    </main>
  );
}

export default App;
