import type { ReactNode } from 'react'

type IconProps = {
  size?: number
  color?: string
  strokeWidth?: number
}

const defaults = {
  size: 21,
  color: 'currentColor',
  strokeWidth: 1.8,
}

function Svg({
  size = defaults.size,
  color = defaults.color,
  strokeWidth = defaults.strokeWidth,
  children,
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  )
}

export function IconHome(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 9.5V21h13V9.5" />
    </Svg>
  )
}

export function IconPlan(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </Svg>
  )
}

export function IconSettings(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
    </Svg>
  )
}

export function IconFilter(props: IconProps) {
  return (
    <Svg {...props} size={props.size ?? 18}>
      <path d="M4 5h16l-6 7.5V19l-4 2v-8.5L4 5z" />
    </Svg>
  )
}

export function IconPersonPlus(props: IconProps) {
  return (
    <Svg {...props} size={props.size ?? 18}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19c.4-3.2 2.6-5 5.5-5s5.1 1.8 5.5 5" />
      <path d="M17 8v6M14 11h6" />
    </Svg>
  )
}

export function IconShare(props: IconProps) {
  return (
    <Svg {...props} size={props.size ?? 19}>
      <path d="M12 3v12" />
      <path d="M8 7l4-4 4 4" />
      <path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
    </Svg>
  )
}

export function IconApple(props: IconProps) {
  const size = props.size ?? 16
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M12.7 8.4c0-1.6 1.3-2.4 1.4-2.5-.8-1.1-2-1.3-2.4-1.3-1-.1-2 .6-2.5.6-.5 0-1.3-.6-2.2-.6-1.1 0-2.2.7-2.7 1.7-1.2 2.1-.3 5.2.8 6.9.6.8 1.2 1.7 2.1 1.7.8 0 1.1-.5 2.1-.5s1.2.5 2.1.5c.9 0 1.5-.9 2.1-1.7.6-.9.9-1.8.9-1.8s-1.8-.7-1.8-3zm-1.7-5c.5-.6.8-1.4.7-2.2-.7 0-1.6.5-2.1 1.1-.5.5-.9 1.4-.8 2.2.8.1 1.6-.4 2.2-1.1z" />
    </svg>
  )
}

export function IconRefresh(props: IconProps) {
  return (
    <Svg {...props} size={props.size ?? 14}>
      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
      <path d="M21 3v6h-6" />
    </Svg>
  )
}

export function IconClose(props: IconProps) {
  return (
    <Svg {...props} size={props.size ?? 14}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  )
}
