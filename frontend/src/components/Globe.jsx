export default function Globe() {
  return (
    <div className="globe-container" aria-hidden="true">
      <div className="globe-atmosphere-outer" />
      <div className="globe-sphere">
        <div className="globe-water" />
        <div className="globe-continents" />
        <div className="globe-clouds" />
        <div className="globe-shadow-inset" />
        <div className="globe-shine" />
      </div>
      <div className="globe-glow" />
    </div>
  )
}
