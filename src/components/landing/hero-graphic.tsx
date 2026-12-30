import styles from './landing.module.css'

/** Three paths share the same grid, with the original sorter's colours. */
export function HeroGraphic() {
  return (
    <div className={styles.graphic} aria-hidden="true">
      <svg viewBox="0 0 360 180" fill="none" shapeRendering="geometricPrecision">
        <g stroke="currentColor" strokeWidth="1.5">
          <path d="M24 35h72c72 0 96 110 168 110h72" />
          <path d="M24 145h72c72 0 96-110 168-110h72" />
          <path d="M24 90h312" />
        </g>
        <g fill="currentColor">
          {[35, 90, 145].map(y => (
            <g key={y}>
              <circle cx="24" cy={y} r="3" />
              <circle cx="336" cy={y} r="3" />
            </g>
          ))}
        </g>
        <g className={styles.nodes}>
          <circle cx="82" cy="35" r="15" fill="#ffc72e" />
          <path d="M98 90 114 74 130 90 114 106Z" fill="#a9c1f5" />
          <path d="M52 157v-10a14 14 0 0 1 28 0v10Z" fill="#ff7a59" />
          <circle cx="180" cy="90" r="25" fill="var(--link)" />
          <circle cx="180" cy="90" r="8" fill="var(--paper)" />
          <path d="M259 49V35a15 15 0 0 1 30 0v14Z" fill="#a9c1f5" />
          <circle cx="294" cy="90" r="13" fill="#ff7a59" />
          <path d="m229 145 17-17 17 17-17 17Z" fill="#ffc72e" />
        </g>
      </svg>
    </div>
  )
}
