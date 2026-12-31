// People never see this field. Programs that send spam fill it in, and those messages go to the Spam tab.
export default function Trap({ value, onChange }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] top-0 h-px w-px overflow-hidden">
      <label>Leave this empty<input type="text" name="extra" tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} /></label>
    </div>
  )
}
