export default function Logo({ size = 36, light = false }) {
  return (
    <span className="inline-flex items-center gap-2.5">
        <span className={`inline-flex items-center justify-center rounded-[10px] font-bold
            ${light ? 'bg-white text-[#0f172a]' : 'bg-[#0f172a] text-white'}`}
            style={{ width: size, height: size, fontSize: size * 0.55 }}>
                L
        </span>
        <span className={`text-xl font-bold ${light ? 'text-white' : 'text-[color:var(--text)]'}`}>
            Ledgerly
        </span>
    </span>
  )
}