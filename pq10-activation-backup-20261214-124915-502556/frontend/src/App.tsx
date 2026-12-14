import GlobalProgress from "./components/GlobalProgress";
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
  const [chapterNumber, setChapterNumber] = useState(1);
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
          ALPHA · 0.9.0
        </span>
      </header>

      <nav className="nav-actions" aria-label="Capítulos jugables" style={{marginBottom:16,flexWrap:'wrap'}}>
        <button className="codi-button" disabled={chapterNumber===1} onClick={()=>setChapterNumber(1)}>I · Zócalo</button>
        <button className="codi-button" disabled={chapterNumber===2} onClick={()=>setChapterNumber(2)}>II · Barrio Chino y Alameda</button>
        <button className="codi-button" disabled={chapterNumber===3} onClick={()=>setChapterNumber(3)}>III · Roma-Condesa</button>
        <button className="codi-button" disabled={chapterNumber===4} onClick={()=>setChapterNumber(4)}>IV · Chapultepec</button>
        <button className="codi-button" disabled={chapterNumber===5} onClick={()=>setChapterNumber(5)}>V · Xochimilco</button>
        <button className="codi-button" disabled={chapterNumber===6} onClick={()=>setChapterNumber(6)}>VI · Reforma</button>
        <span className="location">{chapterNumber===1?'Centro Histórico':chapterNumber===2?'Sabores del mundo':chapterNumber===3?'Distrito creativo':chapterNumber===4?'Entre naturaleza e historia':chapterNumber===5?'Raíces de México':'La ciudad del futuro'}</span>
      </nav>
      <section className="game-frame">
        <GameCanvas key={chapterNumber} chapter={chapterNumber} />
      </section>

      <GlobalProgress />
      {chapterNumber === 1 && <Explorer />}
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
          Comercios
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
