type Props = {
  size?: number
  className?: string
}

export function Logo({ size = 24, className }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={className}
      aria-hidden
    >
      <rect x="4" y="4" width="112" height="112" rx="26" fill="#0d0d0d" />
      <path
        d="M 88 42 A 32 32 0 1 0 91.5 62 L 60 62 L 60 47"
        fill="none"
        stroke="#fff"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(2,-2)"
      />
    </svg>
  )
}

export function BrandHeader() {
  return (
    <div className="brand-header">
      <Logo size={24} />
      <span className="header-title">Graze</span>
    </div>
  )
}
