import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

/** Crisp seashell brand mark used beside "Okuyanus" on every screen. */
export function ShellIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" {...props}>
      <path
        d="M18 5C10.2 5 4 10.6 4 18.2c0 4.5 2.4 7.7 5.8 9.2l2.1 2.8c.5.7 1.3 1.1 2.1 1.1h8c.8 0 1.6-.4 2.1-1.1l2.1-2.8c3.4-1.5 5.8-4.7 5.8-9.2C32 10.6 25.8 5 18 5Z"
        fill="url(#shellGrad)"
        stroke="#DFF5FF"
        strokeWidth="2"
      />
      <path
        d="M18 6v23M18 28L10.5 9.2M18 28L25.5 9.2M18 28L6.5 16.5M18 28L29.5 16.5"
        stroke="#0F5C9E"
        strokeOpacity="0.45"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient id="shellGrad" x1="18" y1="5" x2="18" y2="31" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="0.5" stopColor="#BCEBFF" />
          <stop offset="1" stopColor="#6DC4F6" />
        </linearGradient>
      </defs>
    </svg>
  )
}

/** Crisp flame icon for Streak counter. */
export function StreakIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" {...props}>
      <path
        d="M14.8 3.2c.6 3.5-1.5 5.4-3.1 7.2-1.8 2-2.7 3.8-2.7 6.1 0 3.7 2.8 6.5 6.4 6.5 4 0 6.8-3 6.8-7.1 0-3.2-1.7-5.8-3.8-8-.4 1.6-1.2 2.5-2.2 2.9.6-2.5.4-5.4-1.4-7.6Z"
        fill="url(#flameOuter)"
        stroke="#FFF0C4"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M14.7 13.5c.3 1.4-.6 2.3-1.3 3.1-.7.8-1 1.6-1 2.5 0 1.6 1.2 2.8 2.8 2.8 1.7 0 2.9-1.3 2.9-3.1 0-1.6-.9-3-3.4-5.3Z"
        fill="#FFE873"
      />
      <defs>
        <linearGradient id="flameOuter" x1="14" y1="3" x2="14" y2="23" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FF9E3D" />
          <stop offset="1" stopColor="#F25C38" />
        </linearGradient>
      </defs>
    </svg>
  )
}

/** Crisp star icon for Yıldız counter & prices. */
export function StarIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" {...props}>
      <path
        d="M14 3.4l3.1 6.4 7 1-5.1 4.9 1.2 7L14 19.3 7.8 22.7l1.2-7-5.1-4.9 7-1L14 3.4Z"
        fill="url(#starGrad)"
        stroke="#FFF4BF"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="starGrad" x1="14" y1="3" x2="14" y2="23" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFE66D" />
          <stop offset="1" stopColor="#F4A524" />
        </linearGradient>
      </defs>
    </svg>
  )
}

/** Crisp fish-food jar icon for Yem counter & feed button. */
export function FoodJarIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" {...props}>
      <rect x="8.5" y="4" width="11" height="3.6" rx="1.6" fill="#FF7C9C" stroke="#FFF4F7" strokeWidth="1.2" />
      <rect
        x="6.5"
        y="7.6"
        width="15"
        height="16.4"
        rx="4"
        fill="#DDF4FF"
        stroke="#92D6FF"
        strokeWidth="1.5"
      />
      <rect x="8.5" y="11.5" width="11" height="8.5" rx="2.2" fill="#FFF7EC" />
      <path
        d="M11.6 15.8c1.1-1.3 3-1.4 4.2-.2.5.5.8 1 .8 1s-.3.5-.8 1c-1.2 1.2-3.1 1.1-4.2-.2l-1.4 1v-3.6l1.4 1Z"
        fill="#FF844B"
      />
      <circle cx="15.2" cy="15.7" r="0.65" fill="#183A6B" />
    </svg>
  )
}

export function HomeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M4 10.6L12 4l8 6.6V19a1.8 1.8 0 0 1-1.8 1.8h-4.1v-5.3h-4.2v5.3H5.8A1.8 1.8 0 0 1 4 19v-8.4Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function BookNavIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M3.5 6.2A2.2 2.2 0 0 1 5.7 4h4.5c1 0 1.8.8 1.8 1.8V19c0-.8-.7-1.4-1.6-1.4H5.7a2.2 2.2 0 0 1-2.2-2.2V6.2Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M20.5 6.2A2.2 2.2 0 0 0 18.3 4h-4.5c-1 0-1.8.8-1.8 1.8V19c0-.8.7-1.4 1.6-1.4h4.7a2.2 2.2 0 0 0 2.2-2.2V6.2Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function AquariumNavIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M6.8 6.5h10.4c1.6 1.7 2.8 4 2.8 6.7 0 3.9-3 6.8-8 6.8s-8-2.9-8-6.8c0-2.7 1.2-5 2.8-6.7Z"
        fill="#66C7FF"
        fillOpacity="0.32"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M7.5 6.2h9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M10.4 13.8c1-1.2 2.8-1.3 4-.1l.6.6-.6.6c-1.2 1.2-3 1.1-4-.1l-1.3.9v-2.8l1.3.9Z"
        fill="#FF8642"
      />
    </svg>
  )
}

export function ShopNavIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M4 9.5L5.6 5h12.8L20 9.5a2.3 2.3 0 0 1-2.3 2.3 2.2 2.2 0 0 1-1.9-1.1 2.2 2.2 0 0 1-3.8 0 2.2 2.2 0 0 1-3.8 0A2.2 2.2 0 0 1 6.3 11.8 2.3 2.3 0 0 1 4 9.5Z"
        fill="#FF849D"
        fillOpacity="0.35"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M5.5 12v6.5A1.5 1.5 0 0 0 7 20h10a1.5 1.5 0 0 0 1.5-1.5V12"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M10 20v-4.5h4V20" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  )
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M15 6l-6 6 6 6"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function PlayIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M7.5 5.4l11.2 6.6-11.2 6.6V5.4Z" fill="currentColor" />
    </svg>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M5.5 12.6l4.4 4.4 8.8-9.4"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function LockIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5" fill="currentColor" />
      <path
        d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M6 9l6 6 6-6"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
