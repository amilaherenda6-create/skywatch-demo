import './WeatherIcon.css'

/* Map OWM icon code prefix → condition key */
export function getCondition(iconCode) {
  if (!iconCode) return 'default'
  const pfx   = iconCode.slice(0, 2)
  const isDay = iconCode.endsWith('d')
  if (pfx === '01') return isDay ? 'clear-day' : 'clear-night'
  if (['02', '03'].includes(pfx)) return isDay ? 'few-clouds-day' : 'few-clouds-night'
  if (pfx === '04') return 'overcast'
  if (pfx === '09') return 'shower'
  if (pfx === '10') return 'rain'
  if (pfx === '11') return 'storm'
  if (pfx === '13') return 'snow'
  if (pfx === '50') return 'mist'
  return 'default'
}

/* Sky gradient per condition (used in WeatherWidget via CSS class) */
export const SKY_CLASS = {
  'clear-day':       'sky-clear-day',
  'clear-night':     'sky-clear-night',
  'few-clouds-day':  'sky-few-clouds',
  'few-clouds-night':'sky-few-clouds',
  'overcast':        'sky-overcast',
  'shower':          'sky-rain',
  'rain':            'sky-rain',
  'storm':           'sky-storm',
  'snow':            'sky-snow',
  'mist':            'sky-mist',
  'default':         'sky-default',
}

/* ── Individual icons ─────────────────────────────────────────── */

function SunIcon() {
  return (
    <div className="wx-icon wx-sun">
      <div className="sun-rays">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="sun-ray" style={{ transform: `rotate(${i * 45}deg)` }} />
        ))}
      </div>
      <div className="sun-core" />
    </div>
  )
}

function MoonIcon() {
  return (
    <div className="wx-icon wx-moon">
      <div className="moon-crescent" />
      {[0, 1, 2, 3].map(i => (
        <div key={i} className={`moon-star moon-star-${i}`} />
      ))}
    </div>
  )
}

function CloudShape({ className = '' }) {
  return <div className={`cloud-shape ${className}`} />
}

function FewCloudsDayIcon() {
  return (
    <div className="wx-icon wx-few-clouds-day">
      <div className="mini-sun">
        <div className="mini-sun-core" />
      </div>
      <CloudShape className="cloud-main" />
    </div>
  )
}

function FewCloudsNightIcon() {
  return (
    <div className="wx-icon wx-few-clouds-night">
      <div className="mini-moon" />
      <CloudShape className="cloud-main cloud-night" />
    </div>
  )
}

function OvercastIcon() {
  return (
    <div className="wx-icon wx-overcast">
      <CloudShape className="cloud-back" />
      <CloudShape className="cloud-front" />
    </div>
  )
}

function RainDrops({ count = 7, dark = false }) {
  return (
    <div className="rain-drops">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`raindrop ${dark ? 'raindrop-dark' : ''}`}
          style={{
            left: `${(i / count) * 88 + 4}%`,
            animationDelay: `${(i * 0.13).toFixed(2)}s`,
            animationDuration: `${0.75 + (i % 3) * 0.12}s`,
          }}
        />
      ))}
    </div>
  )
}

function ShowerIcon() {
  return (
    <div className="wx-icon wx-shower">
      <CloudShape className="cloud-rain" />
      <RainDrops count={6} />
    </div>
  )
}

function RainIcon() {
  return (
    <div className="wx-icon wx-rain">
      <CloudShape className="cloud-rain cloud-dark" />
      <RainDrops count={8} dark />
    </div>
  )
}

function StormIcon() {
  return (
    <div className="wx-icon wx-storm">
      <CloudShape className="cloud-rain cloud-storm" />
      <RainDrops count={5} dark />
      <div className="lightning-bolt" />
    </div>
  )
}

function Snowflake({ style }) {
  return <div className="snowflake" style={style}>❄</div>
}

function SnowIcon() {
  return (
    <div className="wx-icon wx-snow">
      <CloudShape className="cloud-snow" />
      <div className="snow-flakes">
        {Array.from({ length: 6 }).map((_, i) => (
          <Snowflake
            key={i}
            style={{
              left: `${(i / 6) * 84 + 4}%`,
              animationDelay: `${(i * 0.18).toFixed(2)}s`,
              animationDuration: `${1.4 + (i % 3) * 0.2}s`,
            }}
          />
        ))}
      </div>
    </div>
  )
}

function MistIcon() {
  return (
    <div className="wx-icon wx-mist">
      {[0, 1, 2, 3].map(i => (
        <div key={i} className="mist-line" style={{ animationDelay: `${i * 0.4}s` }} />
      ))}
    </div>
  )
}

const ICON_MAP = {
  'clear-day':        SunIcon,
  'clear-night':      MoonIcon,
  'few-clouds-day':   FewCloudsDayIcon,
  'few-clouds-night': FewCloudsNightIcon,
  'overcast':         OvercastIcon,
  'shower':           ShowerIcon,
  'rain':             RainIcon,
  'storm':            StormIcon,
  'snow':             SnowIcon,
  'mist':             MistIcon,
  'default':          SunIcon,
}

export default function WeatherIcon({ iconCode }) {
  const condition = getCondition(iconCode)
  const Icon      = ICON_MAP[condition] || SunIcon
  return (
    <div className="weather-icon-animated">
      <Icon />
    </div>
  )
}
