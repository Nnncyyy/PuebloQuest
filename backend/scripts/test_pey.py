
import os
import base64
from pathlib import Path

import httpx
from dotenv import load_dotenv


BASE_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BASE_DIR / ".env")


class PeyClient:

    def __init__(self):
        self.api_key = os.getenv("PEY_API_KEY")
        self.base_url = os.getenv(
            "PEY_BASE_URL", "https://api.pey.mx"
        ).rstrip("/")

        if not self.api_key:
            raise ValueError("API Key no configurada")

    def crear_qr(self):
        payload = {
            "amount": 0.01,
            "concept": "PuebloQuest Prueba",
            "expiration": 600,
            "numRef": "1001",
            "generateImage": True,
            "metadata": {
                "project": "PuebloQuest",
                "environment": "development"
            }
        }

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
            "Accept": "application/json"
        }

        with httpx.Client(timeout=30.0) as client:
            response = client.post(
                f"{self.base_url}/codi/qr",
                headers=headers,
                json=payload
            )

        print(f"Estado HTTP: {response.status_code}")

        if response.status_code != 201:
            print("No se pudo generar el QR.")
            print(response.text)
            return None

        return response.json()


def main():
    print("=" * 45)
    print(" PUEBLOQUEST - INTEGRACION PEY")
    print("=" * 45)

    try:
        pey = PeyClient()
        resultado = pey.crear_qr()

        if resultado is None:
            return

        print("Conexion con Pey: EXITOSA")
        print("QR CoDi generado correctamente")
        print(f"ID: {resultado.get('id')}")
        print("Monto: $0.01 MXN")
        print("Expiracion: 600 segundos")
        print("Estado del pago: PENDIENTE")

        imagen = resultado.get("qrImage")

        if imagen:
            output = BASE_DIR / "pey_test_qr.png"
            output.write_bytes(base64.b64decode(imagen))
            print(f"Imagen guardada: {output.name}")

    except (httpx.HTTPError, ValueError) as error:
        print(f"Error: {error}")


if __name__ == "__main__":
    main()
