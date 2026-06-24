import { useState, useRef, useEffect } from 'react'
import './DiceRoller.css'

// Rotation that brings each face number to the front
const FACE_ROTATIONS = {
  1: 'rotateX(0deg)    rotateY(0deg)',
  2: 'rotateY(-90deg)',
  3: 'rotateX(90deg)',
  4: 'rotateX(-90deg)',
  5: 'rotateY(90deg)',
  6: 'rotateY(180deg)',
}

// 3×3 grid positions [row, col] where pips appear (1-indexed)
const PIP_POSITIONS = {
  1: [[2,2]],
  2: [[1,3],[3,1]],
  3: [[1,3],[2,2],[3,1]],
  4: [[1,1],[1,3],[3,1],[3,3]],
  5: [[1,1],[1,3],[2,2],[3,1],[3,3]],
  6: [[1,1],[1,3],[2,1],[2,3],[3,1],[3,3]],
}

function Pips({ count }) {
  const active = new Set(PIP_POSITIONS[count].map(([r, c]) => `${r}-${c}`))
  return (
    <div className="face-pips">
      {[1, 2, 3].flatMap(row =>
        [1, 2, 3].map(col => (
          <div
            key={`${row}-${col}`}
            className={active.has(`${row}-${col}`) ? 'pip' : 'pip-empty'}
          />
        ))
      )}
    </div>
  )
}

function Die({ value, rolling, seed }) {
  const cubeRef = useRef(null)
  const rafRef  = useRef(null)
  const t0      = useRef(null)

  useEffect(() => {
    if (rolling) {
      t0.current = null
      // Each die spins at a different rate / starting angle based on seed
      const rx0 = (seed * 137.5) % 360
      const ry0 = (seed * 97.3)  % 360
      const rxSpeed = 280 + (seed % 80)
      const rySpeed = 360 + (seed % 120)

      const animate = (ts) => {
        if (!t0.current) t0.current = ts
        const t = (ts - t0.current) / 1000
        if (cubeRef.current) {
          cubeRef.current.style.transition = 'none'
          cubeRef.current.style.transform =
            `rotateX(${rx0 + t * rxSpeed}deg) rotateY(${ry0 + t * rySpeed}deg)`
        }
        rafRef.current = requestAnimationFrame(animate)
      }
      rafRef.current = requestAnimationFrame(animate)
      return () => cancelAnimationFrame(rafRef.current)
    }

    if (value !== null) {
      cancelAnimationFrame(rafRef.current)
      if (cubeRef.current) {
        cubeRef.current.style.transition =
          'transform 0.65s cubic-bezier(0.34, 1.56, 0.64, 1)'
        cubeRef.current.style.transform = FACE_ROTATIONS[value]
      }
    }
  }, [rolling, value, seed])

  return (
    <div className={`die-scene${rolling ? ' die-scene--rolling' : ''}`}>
      <div className="die-cube" ref={cubeRef}>
        {[1, 2, 3, 4, 5, 6].map(n => (
          <div key={n} className={`face face-${n}`}>
            <Pips count={n} />
          </div>
        ))}
      </div>
      <div className="die-shadow" />
    </div>
  )
}

export default function DiceRoller() {
  const [die1, setDie1]       = useState(null)
  const [die2, setDie2]       = useState(null)
  const [rolling, setRolling] = useState(false)
  const [seed, setSeed]       = useState(42)

  const roll = () => {
    if (rolling) return
    setSeed(Math.random() * 1000)
    setDie1(null)
    setDie2(null)
    setRolling(true)
    setTimeout(() => {
      setDie1(Math.floor(Math.random() * 6) + 1)
      setDie2(Math.floor(Math.random() * 6) + 1)
      setRolling(false)
    }, 1600)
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
          <Die value={die1} rolling={rolling} seed={seed} />
          <Die value={die2} rolling={rolling} seed={seed + 500} />
        </div>

        <div className="dice-right">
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
          {rolling && <p className="dice-rolling-msg">Rolling…</p>}
          {!rolling && die1 === null && (
            <p className="dice-hint">Press the button to roll</p>
          )}
        </div>
      </div>

      <button className="btn dice-btn" onClick={roll} disabled={rolling}>
        {die1 === null ? '🎲 Roll Dice' : '🎲 Roll Again'}
      </button>
    </div>
  )
}
