import { PALETTES, type Palette, type Pattern, type RecordInput } from '@/lib/records'

type Colours = (typeof PALETTES)[Palette]

/** Each pattern leaves the top third free for the title. */
const ART: Record<Pattern, (p: Colours) => React.ReactNode> = {
  rings: (p) =>
    [46, 38, 30, 22, 14, 6].map((r, i) => (
      <circle key={r} cx="66" cy="78" r={r} fill={[p.c, p.a, p.ground, p.b, p.c, p.ink][i]} />
    )),
  sun: (p) => (
    <>
      <circle cx="50" cy="72" r="32" fill={p.a} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} y={70 + i * 6.4} width="100" height={1.4 + i * 0.9} fill={p.ground} />
      ))}
      <rect y="98" width="100" height="2" fill={p.b} />
    </>
  ),
  bars: (p) =>
    [30, 48, 22, 58, 38, 52, 18, 44, 28].map((h, i) => (
      <rect
        key={i}
        x={8 + i * 9.55}
        y={100 - h}
        width="7.6"
        height={h}
        fill={[p.a, p.b, p.c][i % 3]}
      />
    )),
  arcs: (p) =>
    [0, 1, 2, 3, 4, 5].map((i) => {
      const [x, y] = [(i % 3) * 33.34, 33.32 + Math.floor(i / 3) * 33.34]
      const turned = (i * 5) % 3
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${turned * 90} 16.67 16.67)`}>
          <path
            d="M16 0H33.4A33.4 33.4 0 0 1 0 33.4V16A16 16 0 0 0 16 0Z"
            fill={[p.a, p.c, p.b][i % 3]}
          />
        </g>
      )
    }),
  dots: (p) =>
    Array.from({ length: 48 }, (_, i) => {
      const [column, row] = [i % 8, Math.floor(i / 8)]
      return (
        <circle
          key={i}
          cx={11 + column * 11.15}
          cy={40 + row * 10.4}
          r={1.1 + ((column + row) / 12) * 4}
          fill={(column * 3 + row) % 7 === 0 ? p.b : p.a}
        />
      )
    }),
  waves: (p) =>
    [0, 1, 2, 3, 4].map((i) => {
      const y = 44 + i * 11
      return (
        <path
          key={i}
          d={`M0 ${y}q12.5 -11 25 0t25 0t25 0t25 0V100H0Z`}
          fill={[p.c, p.a, p.b, p.ground, p.c][i]}
        />
      )
    }),
  blocks: (p) => (
    <>
      <rect y="36" width="42" height="36" fill={p.a} />
      <circle cx="71" cy="54" r="18" fill={p.b} />
      <path d="M0 100V72H28Z" fill={p.b} />
      <rect x="42" y="72" width="58" height="28" fill={p.c} />
      <circle cx="56" cy="86" r="7" fill={p.a} />
      <path d="M72 100L86 72L100 100Z" fill={p.ground} />
    </>
  ),
  slant: (p) => (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          d={`M${-30 + i * 27} 100L${8 + i * 27} 38h12L${-18 + i * 27} 100Z`}
          fill={[p.a, p.c, p.b][i % 3]}
        />
      ))}
      <circle cx="74" cy="68" r="17" fill={p.ink} />
    </>
  ),
}

type CoverRecord = Pick<RecordInput, 'title' | 'artist' | 'pattern' | 'palette'>

export function CoverArt({ pattern, palette }: Pick<CoverRecord, 'pattern' | 'palette'>) {
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden="true">
      {ART[pattern](PALETTES[palette])}
    </svg>
  )
}

/** A record sleeve, drawn from the record's own title, artist, pattern and colours. */
export function Cover({ record, plain = false }: { record: CoverRecord; plain?: boolean }) {
  const { ground, ink } = PALETTES[record.palette]
  const length = record.title.length
  const size = length <= 12 ? 13 : length <= 20 ? 10.5 : length <= 34 ? 8.2 : 6
  return (
    <div
      aria-hidden="true"
      className="@container relative aspect-square w-full overflow-hidden rounded-[2px] transition-colors duration-300"
      style={{ background: ground, color: ink }}
    >
      <CoverArt pattern={record.pattern} palette={record.palette} />
      {!plain && (
        <div className="absolute inset-x-[6%] top-[5.5%] max-h-[30%] overflow-hidden break-words">
          <div
            className="condensed leading-[0.9] font-bold tracking-[-0.03em]"
            style={{ fontSize: `${size}cqw` }}
          >
            {record.title || 'Untitled'}
          </div>
          <div className="mt-[2cqw] truncate text-[4cqw] leading-tight font-medium">
            {record.artist || 'Unknown artist'}
          </div>
        </div>
      )}
    </div>
  )
}

export function Disc({ palette, spinning = false }: { palette: Palette; spinning?: boolean }) {
  const { ground, ink, a } = PALETTES[palette]
  return (
    <div
      aria-hidden="true"
      className={`disc grid aspect-square w-full place-items-center ${spinning ? 'spin' : ''}`}
    >
      <div
        className="relative grid size-[34%] place-items-center overflow-hidden rounded-full"
        style={{ background: a }}
      >
        <div className="absolute inset-x-0 bottom-0 h-1/2" style={{ background: ground }} />
        <div
          className="absolute top-[22%] h-[4%] w-[36%] rounded-full"
          style={{ background: ink }}
        />
        <div className="relative size-[11%] rounded-full bg-white" />
      </div>
    </div>
  )
}
