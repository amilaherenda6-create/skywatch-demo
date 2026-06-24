# Business Requirements & Deployment Guide

## Project Overview
A demo web application combining a dice roller with animation and a weather lookup widget.
Primary purpose: practice and compare different deployment strategies across multiple platforms.

## Tech Stack
- **Frontend:** React 18 (Vite bundler)
- **Backend — local dev:** Python / Flask (runs on localhost:5000)
- **Backend — Vercel:** Python serverless functions in `/api` folder
- **Streamlit version:** Pure Python, self-contained (no React)
- **Weather data:** OpenWeatherMap REST API (free tier)

---

## Features

### 1. Dice Roller
- Two dice rendered as styled boxes with large numerals
- Pressing "Roll Dice" triggers a CSS spin animation (~1.5 s)
- After animation ends, each die shows its final value (1–6)
- Individual results and their sum are displayed below the dice
- "Roll Again" button repeats the process

### 2. Weather Widget
- Text input for a city name
- Submit via Enter key **or** "Get Temperature" button
- Fetches current weather from OpenWeatherMap
- Displays: temperature (°C), feels-like (°C), humidity (%), weather description
- Shows friendly error messages for unknown cities or network failures

---

## OpenWeatherMap API Setup
1. Go to https://openweathermap.org/
2. Click "Sign In" → "Create an Account" (free, no credit card required)
3. After login, open the "API Keys" tab in your account dashboard
4. Copy the default API key (or click "Generate" for a new one)
5. **Important:** New keys can take up to 2 hours to activate
6. Free tier limits: 60 calls/minute, 1 000 000 calls/month — more than sufficient

---

## Project Structure

```
project/
├── business_requirements.md   ← This file (self-instructions)
├── .gitignore
├── .env.example               ← Copy to .env, fill in your key
├── vercel.json                ← Vercel build + routing config
├── requirements.txt           ← Python deps for Vercel serverless functions
│
├── api/
│   └── weather.py             ← Vercel Python serverless function
│
├── frontend/                  ← React (Vite) application
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── App.css
│       └── components/
│           ├── DiceRoller.jsx
│           ├── DiceRoller.css
│           ├── WeatherWidget.jsx
│           └── WeatherWidget.css
│
├── streamlit_app/
│   ├── app.py                 ← Complete Streamlit version (standalone)
│   └── requirements.txt
│
├── backend/
│   ├── server.py              ← Flask dev server (proxies weather API locally)
│   └── requirements.txt
│
└── nginx/
    └── nginx.conf             ← VPS reverse-proxy configuration
```

---

## Deployment Options

### Option A — Local Development

**Step 1: Start the Python backend** (needed for weather calls)
```bash
cd backend
python -m venv venv

# Activate — Windows:
venv\Scripts\activate
# Activate — Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt

# Create .env file with your key:
# OPENWEATHER_API_KEY=your_key_here

python server.py          # Runs on http://localhost:5000
```

**Step 2: Start the React frontend**
```bash
cd frontend
npm install
npm run dev               # Opens http://localhost:5173
```

Vite's dev server proxies `/api/*` requests to localhost:5000 automatically (configured in `vite.config.js`).

---

### Option B — Vercel Deployment

Vercel hosts the React frontend as a static build and the weather endpoint as a Python serverless function.

**Prerequisites:** GitHub account + Vercel account (free at vercel.com, sign in with GitHub)

**Step 1: Create a GitHub repository and push**
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

**Step 2: Import into Vercel**
1. Go to https://vercel.com → click "Add New Project"
2. Click "Import" next to your GitHub repository
3. Vercel detects `vercel.json` automatically — no extra settings needed
4. Before deploying, set the environment variable:
   - Go to "Environment Variables"
   - Name: `OPENWEATHER_API_KEY`, Value: `your_key_here`
5. Click "Deploy"
6. Vercel gives you a live URL: `your-project.vercel.app`

**Subsequent deploys:** Every `git push` to `main` triggers an automatic redeploy.

---

### Option C — Streamlit Cloud

The Streamlit app is a separate, self-contained Python file (no React involved).

**Local test:**
```bash
cd streamlit_app
pip install -r requirements.txt

# Set env variable — Windows:
set OPENWEATHER_API_KEY=your_key_here
# Mac/Linux:
export OPENWEATHER_API_KEY=your_key_here

streamlit run app.py       # Opens http://localhost:8501
```

**Streamlit Cloud (free hosting):**
1. Ensure code is pushed to GitHub (can use the same repo as Vercel)
2. Go to https://share.streamlit.io → sign in with GitHub
3. Click "New app"
4. Select repository, branch `main`, and set main file path to `streamlit_app/app.py`
5. Open "Advanced settings" → "Secrets" and paste:
   ```toml
   OPENWEATHER_API_KEY = "your_key_here"
   ```
6. Click "Deploy" → get a `yourapp.streamlit.app` URL

---

### Option D — VPS with nginx (Ubuntu/Debian)

**One-time server setup:**
```bash
sudo apt update
sudo apt install nginx python3 python3-pip python3-venv nodejs npm -y

# Upload or clone the project
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git /var/www/demo-app
cd /var/www/demo-app

# Build the React frontend
cd frontend
npm install
npm run build
# Built files are now in frontend/dist/

# Set up Python backend
cd /var/www/demo-app/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

**Create a systemd service for the Python backend:**
```bash
sudo nano /etc/systemd/system/demo-backend.service
```
Paste this content:
```ini
[Unit]
Description=Demo App Python Backend
After=network.target

[Service]
User=www-data
WorkingDirectory=/var/www/demo-app/backend
Environment="OPENWEATHER_API_KEY=your_key_here"
ExecStart=/var/www/demo-app/backend/venv/bin/python server.py
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```
```bash
sudo systemctl daemon-reload
sudo systemctl enable demo-backend
sudo systemctl start demo-backend
```

**Configure nginx:**
```bash
sudo cp /var/www/demo-app/nginx/nginx.conf /etc/nginx/sites-available/demo-app
# Edit the file: replace "your-domain.com" with your actual domain or server IP
sudo nano /etc/nginx/sites-available/demo-app

# Also update the root path to point at the built React files:
# root /var/www/demo-app/frontend/dist;

sudo ln -s /etc/nginx/sites-available/demo-app /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

**Add HTTPS with Let's Encrypt (recommended):**
```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d your-domain.com
```

---

## Environment Variables Reference

| Variable | Where set | Description |
|---|---|---|
| `OPENWEATHER_API_KEY` | `.env` (local), Vercel dashboard, Streamlit secrets, systemd service | OpenWeatherMap API key |

---

## API Contract

**Weather endpoint:** `GET /api/weather?city={cityName}`

**Success response (200):**
```json
{
  "city": "London",
  "country": "GB",
  "temperature": 14.2,
  "feels_like": 12.8,
  "description": "light rain",
  "humidity": 82
}
```

**Error responses:**
- `400` — missing city parameter
- `404` — city not found
- `500` — API key not configured or upstream error
- `504` — weather service timeout
