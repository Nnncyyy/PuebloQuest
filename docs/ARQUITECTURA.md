# PuebloQuest — Documentación técnica

## Diseño y despliegue

El frontend React/TypeScript administra interfaces, catálogos y checkout; Phaser 3.90 ejecuta escenarios, colisiones, movimiento y eventos. FastAPI administra cobros y consulta estados mediante httpx. SQLite registra órdenes, mientras localStorage conserva progreso y referencias de compra en el navegador. Azure Static Web Apps sirve la compilación `dist`; Azure App Service Linux ejecuta Uvicorn. GitHub Actions despliega ambos servicios.

```mermaid
flowchart TD
  G[GitHub main] --> W[CI frontend]
  G --> B[CI backend]
  W --> S[Static Web Apps]
  B --> A[App Service Linux]
  S -->|HTTPS y CORS| A
  A --> D[(SQLite /home/data)]
  A --> P[pey API]
```

## Sistema de agentes

`MerchantAgent` propone un lugar según el contexto; `GuideAgent` ordena propuestas; `QuestAgent` evalúa visitas objetivo; `ExplorationCoordinator` coordina planificación y progreso. El contexto incluye interés, visitas y posición. La puntuación del código consultado es 4 por coincidencia de interés, más 6 si no fue visitado, menos distancia/1500. Los empates se ordenan por ID. Es un mecanismo heurístico, determinista y explicable, no un LLM.

```mermaid
flowchart TD
  C[Contexto del jugador] --> E[ExplorationCoordinator]
  E --> M[MerchantAgent: propuestas]
  M --> G[GuideAgent: clasificación]
  G --> R[Recomendación]
  E --> Q[QuestAgent: evaluación]
  Q --> H[Progreso de misión]
```

## Compra y verificación

La actualización 17 incorpora selección de artículos por comercio y migración aditiva de SQLite: merchant, items y amount_cents. Se conserva la postal anterior de Artesanías. Se registra una orden antes de pedir el QR; el servidor valida la selección y calcula el monto en centavos. La verificación consulta la transacción y contrasta estado PAID, moneda MXN, método CODI e importe. El ID de transacción es único en la base. El cliente habilita la descarga tras la confirmación y almacena referencias por comercio.

```mermaid
sequenceDiagram
  actor J as Jugador
  participant F as Frontend
  participant A as FastAPI
  participant D as SQLite
  participant P as pey
  J->>F: Selección y consentimiento
  F->>A: POST /api/orders
  A->>A: Validar selección y calcular centavos
  A->>D: Registrar orden
  A->>P: POST /codi/qr
  P-->>A: QR e identificador
  A->>D: Guardar referencia
  A-->>F: QR y orden pendiente
  J->>J: Autorizar en banca compatible
  J->>F: Verificar pago
  F->>A: GET /api/orders/id
  A->>P: GET /transaction/codi/qr/id
  P-->>A: Estado de transacción
  A->>D: Actualizar estado validado
  A-->>F: Estado
  alt Confirmado
    F-->>J: Habilitar recuerdo
  else Pendiente o error
    F-->>J: Informar sin confirmar compra
  end
```

## Configuración

| Variable | Uso |
|---|---|
| PEY_API_KEY | Credencial privada en backend |
| PQ_RECEIVER | Destinatario mostrado, autorizado |
| PQ_ENABLE_PAYMENTS | Habilitación de nuevos cobros; false por defecto recomendado |
| PQ_DB_PATH | Ruta persistente de SQLite |
| PQ_BANK_ACCOUNT_ID | Cuenta destino opcional según configuración |
| PQ_FRONTEND_ORIGINS | Orígenes permitidos por FastAPI |
| VITE_API_URL | URL pública del backend, incorporada al compilar frontend |

En Azure se configuró CORS para el origen público exacto del juego y SQLite en `/home/data/puebloquest_orders.sqlite3`. El comando de inicio es `python -m uvicorn app.main:app --host 0.0.0.0 --port 8000`. Las credenciales nunca deben aparecer en VITE_* ni en GitHub.

## Límites y seguridad

La implementación contempla límite global de tres creaciones por minuto, comprobación de importe y referencia única de transacción. No incluye autenticación de usuarios ni control completo de acceso a órdenes; los identificadores de recuperación deben mantenerse privados. Los SVG descargables se generan en el cliente, no constituyen DRM ni comprobantes fiscales. No representa un sistema de liquidación a múltiples comerciantes. Se recomienda mantener deshabilitados nuevos cobros públicos hasta revisar autenticación, idempotencia, conciliación, abuso y persistencia; coordinar una modalidad de evaluación autorizada con los organizadores. No repetir pagos inciertos.

## Evidencia y límites de revisión

La autora reportó ambos workflows exitosos, respuesta HTTP 200 del catálogo, QR real, consulta de estado pendiente y pago exitoso en Artesanías. La prueba local del paquete 17 fue reportada como OK. El código público recuperado durante esta revisión aún mostraba la implementación anterior de importe fijo; la descripción de la actualización 17 se basa en el instalador entregado y en los resultados reportados por la autora. No se ejecutaron cobros externos ni una auditoría independiente.

Fuentes: [repositorio](https://github.com/Nnncyyy/PuebloQuest), [Agents.ts](https://github.com/Nnncyyy/PuebloQuest/blob/main/frontend/src/game/systems/Agents.ts), [backend](https://github.com/Nnncyyy/PuebloQuest/blob/main/backend/app/main.py), paquete 17 e historial de pruebas.
