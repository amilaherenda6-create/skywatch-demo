import { useState } from 'react'
import WeatherIcon, { getCondition, SKY_CLASS } from './WeatherIcon'
import './WeatherWidget.css'

const DAYS   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function now() {
  const d = new Date()
  return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
}

function StatPill({ label, value, unit }) {
  return (
    <div className="stat-pill">
      <span className="stat-label">{label}</span>
      <div className="stat-value-row">
        <span className="stat-value">{value}</span>
        {unit && <span className="stat-unit">{unit}</span>}
      </div>
    </div>
  )
}

export default function WeatherWidget({ onSkyChange }) {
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
      const cond = getCondition(data.icon)
      onSkyChange?.(SKY_CLASS[cond] || 'sky-default')
    } catch (err) {
      setError(err.message)
      onSkyChange?.('sky-default')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card weather-card">

      {/* ── Search ── */}
      <div className="weather-search">
        <span className="search-icon-glyph">⌕</span>
        <input
          className="search-input"
          type="text"
          placeholder="Search any city…"
          value={city}
          onChange={e => setCity(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && fetchWeather()}
          disabled={loading}
        />
        <button className="btn search-btn" onClick={fetchWeather} disabled={loading || !city.trim()}>
          {loading ? 'Loading…' : 'Get Weather'}
        </button>
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="weather-error">
          <span>⚠</span> {error}
        </div>
      )}

      {/* ── Empty state ── */}
      {!weather && !error && !loading && (
        <div className="weather-empty">
          <div className="empty-globe">🌍</div>
          <p>Enter a city to see live weather</p>
          <p className="empty-hint">Try "New York", "London", or "Tokyo"</p>
        </div>
      )}

      {/* ── Loading shimmer ── */}
      {loading && (
        <div className="weather-shimmer">
          <div className="shimmer shimmer-circle" />
          <div className="shimmer-lines">
            <div className="shimmer shimmer-line" style={{ width: '55%' }} />
            <div className="shimmer shimmer-line" style={{ width: '35%' }} />
            <div className="shimmer shimmer-line" style={{ width: '70%' }} />
          </div>
        </div>
      )}

      {/* ── Result ── */}
      {weather && !loading && (
        <div className="weather-result">

          {/* Location row */}
          <div className="location-row">
            <span className="location-pin">📍</span>
            <div>
              <div className="location-name">{weather.city}, {weather.country}</div>
              <div className="location-date">{now()}</div>
            </div>
          </div>

          {/* Hero block: icon + temperature */}
          <div className="weather-hero">
            <WeatherIcon iconCode={weather.icon} />

            <div className="temp-block">
              <div className="temp-number">
                {weather.temperature}
                <span className="temp-unit">°C</span>
              </div>
              <div className="temp-desc">{weather.description}</div>
            </div>
          </div>

          {/* Divider */}
          <div className="stats-divider" />

          {/* Stats row */}
          <div className="stats-row">
            <StatPill label="Feels Like" value={`${weather.feels_like}°`} />
            <div className="stats-sep" />
            <StatPill label="Humidity"   value={weather.humidity} unit="%" />
            <div className="stats-sep" />
            <StatPill label="Wind Speed" value={weather.wind_speed} unit="km/h" />
          </div>

        </div>
      )}
    </div>
  )
}
