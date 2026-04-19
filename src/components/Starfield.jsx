// Pre-computed stars — seeded so they're consistent across renders
const STARS = (() => {
  let s = 0xdeadbeef
  const rand = () => { s = (Math.imul(s ^ (s >>> 15), s | 1) ^ (s + (Math.imul(s ^ (s >>> 7), s | 61)))) >>> 0; return s / 0xffffffff }
  return Array.from({ length: 160 }, () => ({
    x: rand() * 100,
    y: rand() * 100,
    r: 0.4 + rand() * 0.9,
    o: 0.15 + rand() * 0.55,
  }))
})()

export default function Starfield() {
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        {STARS.map((s, i) => (
          <circle key={i} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} fill="#c9a84c" opacity={s.o} />
        ))}
      </svg>
    </div>
  )
}
