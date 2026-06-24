import WeatherWidget from './components/WeatherWidget'
import DiceRoller from './components/DiceRoller'
import './App.css'

function App() {
  return (
    <div className="app">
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
        <WeatherWidget />
        <DiceRoller />
      </main>

      <footer className="app-footer">
        Powered by OpenWeatherMap · SkyWatch Demo
      </footer>
    </div>
  )
}

export default App
