/** Công tắc có đèn của khung BOM: đèn sáng (phát quang) khi bật. */
export function BomSwitch({ on, label, onChange, disabled }: {
  on: boolean
  label: string
  onChange: (on: boolean) => void
  disabled?: boolean
}) {
  return (
    <button
      type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled}
      className={`bsw ${on ? 'is-on' : ''}`} onClick={() => onChange(!on)}
    >
      <span className="bsw__lamp" aria-hidden="true" />
      <span className="bsw__track" aria-hidden="true"><span className="bsw__knob" /></span>
      <span className="bsw__lbl">{label}</span>
    </button>
  )
}
