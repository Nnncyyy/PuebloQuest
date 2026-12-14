
import React from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  qrUrl?: string;
  status: "idle" | "pending" | "paid" | "expired" | "error";
  onGenerate: () => void;
  onVerify: () => void;
};

export default function CheckoutPolished({ open, onClose, qrUrl, status, onGenerate, onVerify }: Props) {
  if (!open) return null;

  const statusLabel = {
    idle: "Aún no generas el cobro",
    pending: "Pendiente de pago",
    paid: "Pago confirmado",
    expired: "Solicitud expirada",
    error: "Error de verificación",
  }[status];

  return (
    <div className="pq10-modal-overlay" onClick={onClose}>
      <div className="pq10-modal checkout" onClick={(e) => e.stopPropagation()}>
        <button className="pq10-close" onClick={onClose}>×</button>
        <div className="pq10-eyebrow">PUEBLOQUEST · TIENDA</div>
        <h2>Descubre lo local</h2>

        <section className="pq10-product-card">
          <div className="thumb" />
          <div>
            <strong>Postal digital del Centro Histórico</strong>
            <p>Recuerdo de tu aventura chilanga.</p>
            <span>$0.01 MXN</span>
          </div>
        </section>

        <section className="pq10-flow-card">
          <h3>Flujo de compra</h3>
          <div className="pq10-flow-steps">
            <span>Producto</span>
            <span>→</span>
            <span>Cobro</span>
            <span>→</span>
            <span>Verificación</span>
            <span>→</span>
            <span>Postal</span>
          </div>
        </section>

        <section className="pq10-qr-zone">
          <div className={`pq10-status ${status}`}>{statusLabel}</div>
          {qrUrl ? <img src={qrUrl} alt="QR CoDi" className="pq10-qr" /> : <div className="pq10-qr placeholder">QR CoDi</div>}
          <p>La postal se habilitará únicamente cuando Pey confirme el pago.</p>
        </section>

        <div className="pq10-modal-actions">
          <button className="pq10-secondary" onClick={onGenerate}>Generar QR CoDi</button>
          <button className="pq10-primary" onClick={onVerify}>Verificar pago</button>
        </div>
      </div>
    </div>
  );
}
