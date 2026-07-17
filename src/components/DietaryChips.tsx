type Props = {
  options: readonly string[]
  selected: string[]
  onToggle: (name: string) => void
  size?: 'md' | 'sm'
}

export function DietaryChips({ options, selected, onToggle, size = 'md' }: Props) {
  return (
    <div className={`chip-row chip-row--${size}`}>
      {options.map((name) => {
        const on = selected.includes(name)
        return (
          <button
            key={name}
            type="button"
            className={`chip${on ? ' is-on' : ''}`}
            onClick={() => onToggle(name)}
            aria-pressed={on}
          >
            {name}
          </button>
        )
      })}
    </div>
  )
}
