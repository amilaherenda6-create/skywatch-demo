from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs, quote
import json
import urllib.request
import urllib.error
import os


class handler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        self.send_response(200)
        self._cors_headers()
        self.end_headers()

    def do_GET(self):
        params = parse_qs(urlparse(self.path).query)
        city = params.get("city", [""])[0].strip()

        if not city:
            self._respond(400, {"error": "City parameter is required"})
            return

        api_key = os.environ.get("OPENWEATHER_API_KEY", "")
        if not api_key:
            self._respond(500, {"error": "API key not configured on server"})
            return

        url = (
            f"https://api.openweathermap.org/data/2.5/weather"
            f"?q={quote(city)}&appid={api_key}&units=metric"
        )

        try:
            with urllib.request.urlopen(url, timeout=10) as resp:
                data = json.loads(resp.read().decode())
            wind_ms = data.get("wind", {}).get("speed", 0)
            result = {
                "city":        data["name"],
                "country":     data["sys"]["country"],
                "temperature": round(data["main"]["temp"], 1),
                "feels_like":  round(data["main"]["feels_like"], 1),
                "description": data["weather"][0]["description"],
                "humidity":    data["main"]["humidity"],
                "wind_speed":  round(wind_ms * 3.6),
                "icon":        data["weather"][0]["icon"],
            }
            self._respond(200, result)
        except urllib.error.HTTPError as e:
            if e.code == 404:
                self._respond(404, {"error": f'City "{city}" not found'})
            else:
                self._respond(502, {"error": "Weather service error"})
        except Exception:
            self._respond(504, {"error": "Weather service timed out"})

    def _cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def _respond(self, status, data):
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self._cors_headers()
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())

    def log_message(self, format, *args):
        pass
