from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)


@app.route("/api/weather")
def weather():
    city = request.args.get("city", "").strip()
    if not city:
        return jsonify({"error": "City parameter is required"}), 400

    api_key = os.environ.get("OPENWEATHER_API_KEY", "")
    if not api_key:
        return jsonify({"error": "Set OPENWEATHER_API_KEY in your .env file"}), 500

    try:
        res = requests.get(
            "https://api.openweathermap.org/data/2.5/weather",
            params={"q": city, "appid": api_key, "units": "metric"},
            timeout=10,
        )
        if res.status_code == 404:
            return jsonify({"error": f'City "{city}" not found'}), 404
        res.raise_for_status()
        data = res.json()
        wind_ms = data.get("wind", {}).get("speed", 0)
        return jsonify({
            "city":        data["name"],
            "country":     data["sys"]["country"],
            "temperature": round(data["main"]["temp"], 1),
            "feels_like":  round(data["main"]["feels_like"], 1),
            "description": data["weather"][0]["description"],
            "humidity":    data["main"]["humidity"],
            "wind_speed":  round(wind_ms * 3.6),   # m/s → km/h
            "icon":        data["weather"][0]["icon"],
        })
    except requests.exceptions.Timeout:
        return jsonify({"error": "Weather service timed out"}), 504
    except requests.exceptions.RequestException as e:
        return jsonify({"error": str(e)}), 502


if __name__ == "__main__":
    app.run(port=5000, debug=True)
