type Props = {
  on: boolean
  onToggle: () => void
  label: string
}

export function Toggle({ on, onToggle, label }: Props) {
  return (
    <button
      type="button"
      className={`toggle${on ? ' is-on' : ''}`}
      onClick={onToggle}
      role="switch"
      aria-checked={on}
      aria-label={label}
    >
      <span className="toggle-knob" />
    </button>
  )
}
