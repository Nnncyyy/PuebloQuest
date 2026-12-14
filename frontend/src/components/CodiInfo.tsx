
import { useEffect } from "react";

interface CodiInfoProps {
  open: boolean;
  onClose: () => void;
}

export default function CodiInfo({
  open,
  onClose,
}: CodiInfoProps) {
  useEffect(() => {
    if (!open) return;

    const handleKey = (
      event: KeyboardEvent
    ) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener(
      "keydown",
      handleKey
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKey
      );
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
    >
      <section
        className="codi-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="codi-title"
        onClick={(event) =>
          event.stopPropagation()
        }
      >
        <button
          className="close-button"
          onClick={onClose}
          aria-label="Cerrar información"
        >
          ×
        </button>

        <div className="codi-tag">
          EDUCACIÓN FINANCIERA
        </div>

        <h2 id="codi-title">
          Descubre CoDi
        </h2>

        <p className="codi-subtitle">
          Pagos digitales. Comunidades
          conectadas.
        </p>

        <p>
          CoDi (Cobro Digital) es una
          plataforma desarrollada por Banco
          de México para facilitar pagos y
          cobros electrónicos mediante
          dispositivos móviles.
        </p>

        <div className="codi-benefits">
          <article>
            <strong>Sin efectivo</strong>
            <span>
              Realiza pagos digitales desde
              una aplicación compatible.
            </span>
          </article>

          <article>
            <strong>Sin comisiones CoDi</strong>
            <span>
              Las operaciones de la plataforma
              CoDi no tienen comisión.
            </span>
          </article>

          <article>
            <strong>Confirmación</strong>
            <span>
              Comprador y vendedor reciben
              información del resultado de
              la operación.
            </span>
          </article>
        </div>

        <h3>¿Cómo funciona?</h3>

        <ol className="codi-steps">
          <li>
            El comercio genera una solicitud
            de cobro.
          </li>

          <li>
            El cliente escanea el código QR
            con su aplicación financiera.
          </li>

          <li>
            Revisa el importe, concepto y
            destinatario.
          </li>

          <li>
            Autoriza el pago y consulta su
            confirmación.
          </li>
        </ol>

        <div className="pey-info">
          <strong>
            Pey + PuebloQuest
          </strong>

          <p>
            PuebloQuest prepara su integración
            con la API de Pey para conectar
            las experiencias del videojuego
            con solicitudes de cobro CoDi.
          </p>
        </div>

        <p className="codi-disclaimer">
          Módulo educativo independiente.
          Actualmente no realiza cobros ni
          solicita información bancaria.
        </p>

        <div className="codi-actions">
          <a
            href="https://www.codi.org.mx/"
            target="_blank"
            rel="noopener noreferrer"
            className="official-link"
          >
            Información oficial
          </a>

          <button
            className="primary-button"
            onClick={onClose}
          >
            Continuar explorando
          </button>
        </div>
      </section>
    </div>
  );
}
