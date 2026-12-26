import type { ReactNode, SVGProps } from 'react'

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

function Icon({
  children,
  className,
  ...props
}: SVGProps<SVGSVGElement> & { children: ReactNode }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" {...props}>
      {children}
    </svg>
  )
}

export function PhotoDropIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      <rect x="3.4" y="5.2" width="17.2" height="13.6" rx="3.4" {...stroke} />
      <circle cx="9.1" cy="10.1" r="1.55" {...stroke} />
      <path d="M4.8 16.15c1.7-2.35 3.25-3.45 5.05-3.45 1.45 0 2.45.72 3.7 2.05 1.05-.95 2.05-1.4 3.2-1.4 1.35 0 2.55.68 3.7 2.15" {...stroke} />
    </Icon>
  )
}

export function CopyIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      <rect x="8.1" y="8.1" width="11.2" height="11.2" rx="2.7" {...stroke} />
      <path d="M15.9 8.1V6.55A2.55 2.55 0 0 0 13.35 4H6.55A2.55 2.55 0 0 0 4 6.55v6.8A2.55 2.55 0 0 0 6.55 15.9H8.1" {...stroke} />
    </Icon>
  )
}

export function DownloadIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      <path d="M12 4.4v9.1" {...stroke} />
      <path d="M8.35 10.15 12 13.8l3.65-3.65" {...stroke} />
      <path d="M5.3 16.15v1.15A2.3 2.3 0 0 0 7.6 19.6h8.8a2.3 2.3 0 0 0 2.3-2.3v-1.15" {...stroke} />
    </Icon>
  )
}

export function RemoveIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      <path d="M8.1 8.1 15.9 15.9" {...stroke} />
      <path d="M15.9 8.1 8.1 15.9" {...stroke} />
    </Icon>
  )
}

export function ReplaceIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      <path d="M7.15 8.35A5.7 5.7 0 0 1 17.2 10.6" {...stroke} />
      <path d="M16.85 15.65A5.7 5.7 0 0 1 6.8 13.4" {...stroke} />
      <path d="M16.35 7.15v3.55h-3.55" {...stroke} />
      <path d="M7.65 16.85v-3.55h3.55" {...stroke} />
    </Icon>
  )
}

export function BackToTopIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      <path d="M12 18.6V6.15" {...stroke} />
      <path d="M7.35 10.55 12 5.9l4.65 4.65" {...stroke} />
    </Icon>
  )
}
