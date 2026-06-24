import { useState } from 'react'
import Globe from './components/Globe'
import WeatherWidget from './components/WeatherWidget'
import DiceRoller from './components/DiceRoller'
import './components/Globe.css'
import './App.css'

export default function App() {
  const [skyClass, setSkyClass] = useState('sky-default')

  return (
    <div className={`app ${skyClass}`}>

      {/* Sky layers — one per condition, shown via opacity transition */}
      {['default','clear-day','clear-night','few-clouds','overcast','rain','storm','snow','mist'].map(c => (
        <div key={c} className={`sky-layer sky-${c} ${skyClass === `sky-${c}` ? 'sky-active' : ''}`} />
      ))}

      {/* 3D Globe in background */}
      <Globe />

      {/* Page content sits above globe */}
      <div className="app-content">
        <header className="app-header">
          <div className="logo">
            <span className="logo-icon">◈</span>
            <span className="logo-text">SkyWatch</span>
          </div>
          <nav className="app-nav">
            <span>Weather</span>
            <span>Dice</span>
          </nav>
        </header>

        <main className="app-main">
          <WeatherWidget onSkyChange={setSkyClass} />
          <DiceRoller />
        </main>

        <footer className="app-footer">
          Powered by OpenWeatherMap · SkyWatch Demo
        </footer>
      </div>
    </div>
  )
}
