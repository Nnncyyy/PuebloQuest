# PuebloQuest

**Aventuras virtuales, impacto real.**

Videojuego web de exploración cultural, gamificación y pagos digitales, desarrollado para Hackatón México 2026.

[**Jugar ahora**](https://nice-wave-0f50b061e.5.azurestaticapps.net/) · [API / Swagger](https://puebloquest-api-c8a8bebufue8epfb.chilecentral-01.azurewebsites.net/docs) · [Código fuente](https://github.com/Nnncyyy/PuebloQuest)

## ¿Qué problema aborda?

Descubrir negocios locales y aprender a utilizar pagos digitales pueden ser experiencias desconectadas. PuebloQuest propone reunirlas en una aventura inspirada en Ciudad de México: explorar, descubrir comercios, completar misiones y adquirir recuerdos digitales mediante CoDi.

El prototipo no afirma tener alianzas comerciales ni ventas físicas de terceros. Los establecimientos son representaciones demostrativas y los recuerdos son productos digitales propios del juego.

## Experiencia de juego

| Capítulo | Zona | Experiencia |
|---|---|---|
| I | Zócalo | Patrimonio y comercio histórico |
| II | Barrio Chino y Alameda | Encuentro de culturas |
| III | Roma-Condesa | Arte y cultura creativa |
| IV | Chapultepec | Historia y naturaleza |
| V | Xochimilco | Tradiciones y chinampas |
| VI | Paseo de la Reforma | Ciudad contemporánea |

El juego cuenta con 24 establecimientos demostrativos, misiones, experiencia, niveles, personajes animados, recomendaciones, minimapa, inventario y Pasaporte Chilango. La actualización de tiendas contempla 46 recuerdos seleccionables y una postal original: 47 productos digitales en total.

![Chapultepec: captura de desarrollo](docs/img/chapultepec-desarrollo.png)

*Captura real de una versión de desarrollo; no representa necesariamente todos los ajustes finales.*

<img width="1304" height="866" alt="iamg2" src="https://github.com/user-attachments/assets/27e8850f-cca2-4038-b722-48135b935dce" />


## Cómo jugar

| Control | Acción |
|---|---|
| WASD / flechas | Movimiento |
| E | Interactuar |
| I | Inventario |
| M | Minimapa |
| J | Misiones |
| 1, 2, 3 | Preferencias de exploración |

Elige un capítulo, visita comercios y completa sus misiones. Abre un establecimiento para conocer su catálogo y, si están habilitados los cobros, adquirir recuerdos digitales voluntariamente.

## CoDi y pey

El servidor crea órdenes y solicita a pey un QR CoDi. Cada recuerdo cuesta $0.01 MXN; seleccionar dos suma $0.02 MXN. Artesanías del Centro conserva su postal original de $0.01 MXN. El importe se calcula en el servidor. Tras consultar el resultado mediante pey, el juego permite descargar el recuerdo cuando se confirma el pago.

La autora reportó una compra real exitosa en Artesanías del Centro y posteriormente pruebas locales y despliegue satisfactorios de las tiendas independientes. La validación específica de cada combinación de productos y la auditoría de seguridad completa no se presentan como realizadas.

## Arquitectura

```mermaid
flowchart LR
  U[Jugador] --> F[React / Phaser - Azure Static Web Apps]
  F --> A[FastAPI - Azure App Service]
  F --> L[localStorage]
  A --> D[(SQLite de órdenes)]
  A --> P[API de pey]
  P --> C[CoDi]
```

React, TypeScript, Phaser, Vite, Python 3.11, FastAPI, SQLite, Azure y GitHub Actions.

## Ejecución local

Requisitos: Git, Python 3.11 y Node.js compatible con Vite (se utilizó Node 24.11.1).

```powershell
git clone https://github.com/Nnncyyy/PuebloQuest.git
cd PuebloQuest/backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --port 8000
```

En otra terminal, desde la raíz del repositorio:

```powershell
cd frontend
npm ci
npm run dev
```

Abre http://localhost:5173/. Para compilar: `npm run build`.

Configura las variables del backend en un archivo privado `backend/.env` o en el entorno del servidor. Consulta [documentación técnica](docs/ARQUITECTURA.md). No necesitas una API Key para explorar el juego; los cobros requieren configuración autorizada.

## Documentación

- [Arquitectura y flujo de pagos](docs/ARQUITECTURA.md)
- [Instrucciones para el jurado](docs/PRUEBAS_JURADO.md)

## Alcance y componentes de terceros

Prototipo construido para Hackatón México 2026. Emplea frameworks y servicios de terceros, incluida la API de pey, y recursos visuales desarrollados con asistencia de IA generativa. Las recomendaciones se basan en reglas y agentes, no en un modelo neuronal entrenado. CoDi es una marca de Banco de México. No se afirma patrocinio ni afiliación comercial con los negocios representados.

## Interfaz Final
<img width="1536" height="1024" alt="PuebloQuest_ Six Chilango Adventures" src="https://github.com/user-attachments/assets/00a978c0-54c1-4c0a-8564-71f86a914102" />

