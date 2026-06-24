import { useState } from 'react'
import './DiceRoller.css'

function Die({ value, rolling }) {
  return (
    <div className={`die${rolling ? ' die--rolling' : value !== null ? ' die--landed' : ''}`}>
      {!rolling && value !== null ? value : ''}
    </div>
  )
}

export default function DiceRoller() {
  const [die1, setDie1]     = useState(null)
  const [die2, setDie2]     = useState(null)
  const [rolling, setRolling] = useState(false)

  const roll = () => {
    if (rolling) return
    setRolling(true)
    setTimeout(() => {
      setDie1(Math.floor(Math.random() * 6) + 1)
      setDie2(Math.floor(Math.random() * 6) + 1)
      setRolling(false)
    }, 1500)
  }

  const hasResult = !rolling && die1 !== null

  return (
    <div className="card dice-card">
      <div className="dice-header">
        <h2 className="dice-title">Dice Roller</h2>
        {hasResult && (
          <span className="dice-sum-badge">Sum: {die1 + die2}</span>
        )}
      </div>

      <div className="dice-body">
        <div className="dice-pair">
          <Die value={die1} rolling={rolling} />
          <Die value={die2} rolling={rolling} />
        </div>

        {hasResult && (
          <div className="dice-results">
            <div className="dice-result-item">
              <span className="dice-result-label">Die 1</span>
              <span className="dice-result-val">{die1}</span>
            </div>
            <span className="dice-result-op">+</span>
            <div className="dice-result-item">
              <span className="dice-result-label">Die 2</span>
              <span className="dice-result-val">{die2}</span>
            </div>
            <span className="dice-result-op">=</span>
            <div className="dice-result-item dice-result-sum">
              <span className="dice-result-label">Total</span>
              <span className="dice-result-val">{die1 + die2}</span>
            </div>
          </div>
        )}

        {rolling && <p className="dice-rolling-msg">Rolling the dice…</p>}
      </div>

      <button className="btn dice-btn" onClick={roll} disabled={rolling}>
        {die1 === null ? '🎲 Roll Dice' : '🎲 Roll Again'}
      </button>
    </div>
  )
}
