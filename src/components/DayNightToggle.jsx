export default function DayNightToggle({ isDay, onToggle }) {
  return (
    <button
      className={`dn-toggle ${isDay ? 'dn-toggle-day' : 'dn-toggle-night'}`}
      onClick={onToggle}
      aria-label={isDay ? 'Switch to night mode' : 'Switch to day mode'}
      title={isDay ? 'Switch to night' : 'Switch to day'}
    >
      <div className={`dn-thumb ${isDay ? 'dn-thumb-day' : 'dn-thumb-night'}`}>
        {isDay ? '☀️' : '🌙'}
      </div>
    </button>
  )
}
