import { useState } from 'react'
import './WeatherWidget.css'

const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function formatDate() {
  const d = new Date()
  return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
}

function StatCard({ label, value, sub }) {
  return (
    <div className="stat-card">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {sub && <span className="stat-sub">{sub}</span>}
    </div>
  )
}

export default function WeatherWidget() {
  const [city, setCity]       = useState('')
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const fetchWeather = async () => {
    const q = city.trim()
    if (!q) return
    setLoading(true)
    setError(null)
    setWeather(null)
    try {
      const res  = await fetch(`/api/weather?city=${encodeURIComponent(q)}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to fetch')
      setWeather(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card weather-card">

      {/* ── Search bar ── */}
      <div className="weather-search">
        <div className="search-icon">⌕</div>
        <input
          className="search-input"
          type="text"
          placeholder="Search city or ZIP code..."
          value={city}
          onChange={e => setCity(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && fetchWeather()}
          disabled={loading}
        />
        <button className="btn" onClick={fetchWeather} disabled={loading || !city.trim()}>
          {loading ? 'Loading…' : 'Get Weather'}
        </button>
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="weather-error">
          <span className="error-icon">⚠</span>
          {error}
        </div>
      )}

      {/* ── Empty state ── */}
      {!weather && !error && !loading && (
        <div className="weather-empty">
          <div className="empty-icon">🌐</div>
          <p>Enter a city name to get current conditions</p>
          <p className="empty-hint">Try "New York", "London", or "Tokyo"</p>
        </div>
      )}

      {/* ── Loading shimmer ── */}
      {loading && (
        <div className="weather-loading">
          <div className="shimmer-circle" />
          <div className="shimmer-lines">
            <div className="shimmer-line w60" />
            <div className="shimmer-line w40" />
            <div className="shimmer-line w80" />
          </div>
        </div>
      )}

      {/* ── Result ── */}
      {weather && !loading && (
        <div className="weather-result">

          {/* Location + date */}
          <div className="weather-location">
            <span className="location-pin">📍</span>
            <div>
              <div className="location-city">{weather.city}, {weather.country}</div>
              <div className="location-date">{formatDate()}</div>
            </div>
          </div>

          {/* Hero: icon + temperature */}
          <div className="weather-hero">
            <div className="weather-icon-wrap">
              <img
                className="weather-icon"
                src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
                alt={weather.description}
              />
              <div className="icon-glow" />
            </div>
            <div className="weather-temp-block">
              <span className="weather-temp">{weather.temperature}</span>
              <span className="weather-unit">°C</span>
            </div>
          </div>

          {/* Description */}
          <div className="weather-description">{weather.description}</div>

          {/* Divider */}
          <div className="stats-divider" />

          {/* Stats row */}
          <div className="stats-row">
            <StatCard
              label="Feels Like"
              value={`${weather.feels_like}°C`}
            />
            <div className="stats-sep" />
            <StatCard
              label="Humidity"
              value={`${weather.humidity}%`}
              sub="relative"
            />
            <div className="stats-sep" />
            <StatCard
              label="Wind Speed"
              value={`${weather.wind_speed}`}
              sub="km/h"
            />
          </div>

        </div>
      )}

    </div>
  )
}
