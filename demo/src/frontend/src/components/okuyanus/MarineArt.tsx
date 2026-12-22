import type { SeaPicture } from '../../data/activities'
import type { DecorKind, FishKind } from '../../data/okuyanus'

/**
 * High-definition crisp vector illustrations faithfully recreating the exact
 * marine characters, islands, and props from Okuyanus's design mockups.
 */

export function FishSprite({ kind, className }: { kind: FishKind; className?: string }) {
  switch (kind) {
    case 'clownfish':
      return (
        <svg viewBox="0 0 120 80" fill="none" className={className} aria-hidden="true">
          {/* Tail */}
          <path d="M27 40L8 23c-3 7-3 27 0 34l19-17Z" fill="#FF6B2B" stroke="#18345E" strokeWidth="3.5" strokeLinejoin="round" />
          {/* Top & bottom fins */}
          <path d="M46 18c8-10 24-10 31 0" fill="#FF6B2B" stroke="#18345E" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M50 61c6 8 18 8 24 0" fill="#FF6B2B" stroke="#18345E" strokeWidth="3.5" strokeLinecap="round" />
          {/* Body */}
          <ellipse cx="64" cy="40" rx="38" ry="24" fill="#FF7733" stroke="#18345E" strokeWidth="3.5" />
          {/* White stripes */}
          <path d="M44 19c-4 14-4 28 0 42h11c-3-14-3-28 0-42H44Z" fill="#FFF9F0" stroke="#18345E" strokeWidth="2.8" />
          <path d="M72 17c-3 15-3 31 0 46h10c-2-15-2-31 0-46H72Z" fill="#FFF9F0" stroke="#18345E" strokeWidth="2.8" />
          {/* Side fin */}
          <path d="M58 43c-5 8-1 14 7 11 4-2 5-6 3-11" fill="#FF8C42" stroke="#18345E" strokeWidth="2.8" strokeLinejoin="round" />
          {/* Eye & smile */}
          <circle cx="88" cy="36" r="5" fill="#18345E" />
          <circle cx="89.8" cy="34.2" r="1.8" fill="#FFFFFF" />
          <path d="M90 46c3 1.5 6 .5 8-1.5" stroke="#18345E" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )

    case 'bluetang':
      return (
        <svg viewBox="0 0 120 80" fill="none" className={className} aria-hidden="true">
          {/* Yellow tail */}
          <path d="M90 40l22-17c3 8 3 26 0 34L90 40Z" fill="#FFD43B" stroke="#152E5B" strokeWidth="3.5" strokeLinejoin="round" />
          {/* Body (facing left like aquarium/shop mockup) */}
          <ellipse cx="55" cy="40" rx="39" ry="25" fill="#2474EA" stroke="#152E5B" strokeWidth="3.5" />
          {/* Iconic dark palette stripe */}
          <path d="M35 24c16-6 34-4 47 7 5 4 5 11-2 12-12 2-24-4-32-10-4-3-10-3-13-9Z" fill="#132B58" />
          {/* Top highlight */}
          <path d="M30 22c12-6 34-6 48 2" stroke="#66B2FF" strokeWidth="3" strokeLinecap="round" />
          {/* Yellow side fin */}
          <path d="M52 44c6 7 13 6 12-2-1-4-5-6-10-3" fill="#FFD43B" stroke="#152E5B" strokeWidth="2.6" strokeLinejoin="round" />
          {/* Eye & smile */}
          <circle cx="31" cy="35" r="5.2" fill="#FFFFFF" stroke="#152E5B" strokeWidth="2.5" />
          <circle cx="30" cy="35" r="2.7" fill="#152E5B" />
          <circle cx="29" cy="33.8" r="1" fill="#FFFFFF" />
          <path d="M21 44c3 2 6 2 9 0" stroke="#152E5B" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )

    case 'puffer':
      return (
        <svg viewBox="0 0 120 80" fill="none" className={className} aria-hidden="true">
          {/* Tiny spikes */}
          <path d="M60 11l3-6 3 6M82 18l5-4-1 7M38 18l-5-4 1 7M87 58l5 4-6 1M33 58l-5 4 6 1M60 69l3 6 3-6" stroke="#D99B16" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Tail */}
          <path d="M89 41l18-11c3 6 3 16 0 22L89 41Z" fill="#FFD24C" stroke="#85510C" strokeWidth="3.2" strokeLinejoin="round" />
          {/* Round body */}
          <ellipse cx="58" cy="40" rx="33" ry="27" fill="#FFCC47" stroke="#85510C" strokeWidth="3.4" />
          {/* Cream belly */}
          <path d="M30 46c7 14 23 20 39 17 10-2 16-8 19-17-12 6-41 6-58 0Z" fill="#FFF7DF" />
          {/* Spots */}
          <circle cx="52" cy="24" r="3.5" fill="#E89E1E" />
          <circle cx="67" cy="21" r="3" fill="#E89E1E" />
          <circle cx="75" cy="33" r="3.5" fill="#E89E1E" />
          {/* Cute fin */}
          <ellipse cx="64" cy="45" rx="8" ry="5" fill="#FFE07D" stroke="#85510C" strokeWidth="2.4" />
          {/* Eye & cheeks */}
          <circle cx="38" cy="35" r="5" fill="#1E2C47" />
          <circle cx="36.6" cy="33.4" r="1.8" fill="#FFFFFF" />
          <circle cx="43" cy="43" r="3.4" fill="#FF9E9E" fillOpacity="0.65" />
          <path d="M27 42c3 2.5 6 2.5 9 .5" stroke="#85510C" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      )

    case 'betta':
      return (
        <svg viewBox="0 0 120 80" fill="none" className={className} aria-hidden="true">
          {/* Flowing fan tail */}
          <path
            d="M68 40c10-22 30-28 40-15 6 8 5 22-1 30-10 13-29 7-39-15Z"
            fill="url(#bettaTail)"
            stroke="#7B3E8C"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M74 37c12-10 24-11 31-6M76 41c13 0 24 2 30 6M73 45c11 10 20 13 28 11" stroke="#C56CE0" strokeWidth="2" strokeLinecap="round" />
          {/* Top & bottom silk fins */}
          <path d="M40 28c8-15 24-16 33-3" fill="#F6A5E0" stroke="#7B3E8C" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M44 52c8 14 23 15 30 2" fill="#E397F5" stroke="#7B3E8C" strokeWidth="2.8" strokeLinecap="round" />
          {/* Slender pearlescent body */}
          <ellipse cx="47" cy="40" rx="26" ry="14" fill="url(#bettaBody)" stroke="#7B3E8C" strokeWidth="3" />
          {/* Eye */}
          <circle cx="30" cy="38" r="3.8" fill="#1F2E52" />
          <circle cx="29" cy="36.8" r="1.3" fill="#FFFFFF" />
          <defs>
            <linearGradient id="bettaTail" x1="68" y1="20" x2="110" y2="62" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFB0D9" />
              <stop offset="1" stopColor="#C87AF2" />
            </linearGradient>
            <linearGradient id="bettaBody" x1="21" y1="30" x2="72" y2="50" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFF5FB" />
              <stop offset="1" stopColor="#F5B8E4" />
            </linearGradient>
          </defs>
        </svg>
      )

    case 'manta':
      return (
        <svg viewBox="0 0 130 84" fill="none" className={className} aria-hidden="true">
          {/* Tail */}
          <path d="M38 56c-10 8-19 14-27 16" stroke="#265B9E" strokeWidth="4" strokeLinecap="round" />
          {/* Outer wings */}
          <path
            d="M22 44C32 34 45 14 55 12c9-2 15 11 28 14 14 3 27-2 32 7 5 9-6 23-24 30-20 8-45 6-69-19Z"
            fill="#2E74C9"
            stroke="#163566"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          {/* Soft white belly */}
          <path
            d="M32 48c16 14 40 16 58 8 13-6 21-15 21-22-9 3-20 2-31-1-12-3-20-12-27-11-6 1-14 16-21 26Z"
            fill="#F4FBFF"
          />
          {/* Happy smiling eyes */}
          <path d="M77 38c2.2-3 6-3 8.2 0" stroke="#163566" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M95 36c2-2.6 5.2-2.6 7.2 0" stroke="#163566" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M84 44c3.5 3 8.5 2.5 11.5-.8" stroke="#163566" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      )

    case 'seahorse':
      return (
        <svg viewBox="0 0 90 100" fill="none" className={className} aria-hidden="true">
          {/* Dorsal fin */}
          <path d="M54 44c11-4 13 13 2 16" fill="#C78DFF" stroke="#533282" strokeWidth="2.8" strokeLinejoin="round" />
          {/* Body & curled tail */}
          <path
            d="M36 20c9-8 23-2 23 11 0 7-4 11-4 18 0 9 7 15 4 25-3 10-12 16-20 14-7-1-10-8-7-14 2-4 7-5 10-2 2 2 1 5-1 6 3 2 7 0 8-5 1-6-4-11-7-17-3-7-2-15 2-20-6 1-11 2-15 1-3-.7-3-5.2 0-6.2 4-1.2 7-2 7-10.8Z"
            fill="url(#seahorseGrad)"
            stroke="#533282"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Belly ridges */}
          <path d="M40 44h11M39 51h12M41 58h11" stroke="#E08B1F" strokeWidth="2.2" strokeLinecap="round" />
          {/* Crown */}
          <path d="M42 15l2-6 5 4 5-4 1 6" fill="#C78DFF" stroke="#533282" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Eye */}
          <circle cx="42" cy="27" r="3.6" fill="#1F2E52" />
          <circle cx="41" cy="25.8" r="1.2" fill="#FFFFFF" />
          <defs>
            <linearGradient id="seahorseGrad" x1="30" y1="16" x2="58" y2="88" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFE168" />
              <stop offset="0.6" stopColor="#FBB83D" />
              <stop offset="1" stopColor="#B87CF2" />
            </linearGradient>
          </defs>
        </svg>
      )
  }
}

/** Smiling ocean whale with orange snorkel goggles (from daily.jpeg). */
export function WhaleArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 120" fill="none" className={className} aria-hidden="true">
      {/* Tail */}
      <path
        d="M164 60c18-10 26-26 37-27 6 8 2 20-9 29 12 3 20 12 18 20-12 4-28-4-44-12"
        fill="#2A6AC9"
        stroke="#153B7A"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Body */}
      <path
        d="M32 56c0-28 28-42 64-40 35 2 62 18 74 44-10 24-38 38-74 38-38 0-64-15-64-42Z"
        fill="url(#whaleBody)"
        stroke="#153B7A"
        strokeWidth="3.4"
      />
      {/* Grooved belly */}
      <path
        d="M36 66c16 20 48 28 84 23-8 6-24 9-38 9-28 0-46-11-46-32Z"
        fill="#DCEFFF"
      />
      <path d="M52 74v15M66 78v16M80 80v15M94 80v14" stroke="#7EB3E6" strokeWidth="2.2" strokeLinecap="round" />
      {/* Flipper */}
      <path d="M96 72c12 14 26 16 32 10-4-11-12-18-24-18" fill="#2A6AC9" stroke="#153B7A" strokeWidth="3" strokeLinejoin="round" />
      {/* Swim goggles strap */}
      <path d="M98 40l18 4" stroke="#FF6F9B" strokeWidth="6" strokeLinecap="round" />
      {/* Orange swim goggles */}
      <rect x="28" y="24" width="74" height="32" rx="16" fill="#FF9240" stroke="#153B7A" strokeWidth="3" />
      <rect x="35" y="30" width="26" height="20" rx="10" fill="#A5E5FF" stroke="#153B7A" strokeWidth="2.4" />
      <rect x="68" y="30" width="26" height="20" rx="10" fill="#A5E5FF" stroke="#153B7A" strokeWidth="2.4" />
      {/* Happy closed eyes inside goggles */}
      <path d="M42 42c3-4 9-4 12 0" stroke="#153B7A" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M75 42c3-4 9-4 12 0" stroke="#153B7A" strokeWidth="2.6" strokeLinecap="round" />
      {/* Gentle smile */}
      <path d="M44 64c12 6 24 6 34 0" stroke="#153B7A" strokeWidth="2.6" strokeLinecap="round" />
      <defs>
        <linearGradient id="whaleBody" x1="32" y1="16" x2="170" y2="96" gradientUnits="userSpaceOnUse">
          <stop stopColor="#468BE8" />
          <stop offset="1" stopColor="#1E52A8" />
        </linearGradient>
      </defs>
    </svg>
  )
}

/** Glowing pastel jellyfish. */
export function JellyfishArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 96" fill="none" className={className} aria-hidden="true">
      {/* Tentacles */}
      <path
        d="M23 48c-4 12 4 22-1 34M34 50c-3 14 4 24 1 38M46 50c3 14-4 24-1 38M57 48c4 12-4 22 1 34"
        stroke="#C5A3FF"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Bell */}
      <path
        d="M12 44C12 24 24 12 40 12s28 12 28 32c0 6-6 9-14 8-5-.7-9 2-14 2s-9-2.7-14-2c-8 1-14-2-14-8Z"
        fill="url(#jellyGrad)"
        stroke="#7F57C2"
        strokeWidth="3"
      />
      <ellipse cx="32" cy="26" rx="7" ry="4" transform="rotate(-20 32 26)" fill="#FFFFFF" fillOpacity="0.45" />
      <defs>
        <linearGradient id="jellyGrad" x1="40" y1="12" x2="40" y2="54" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F5C4FF" />
          <stop offset="1" stopColor="#9C7AF0" />
        </linearGradient>
      </defs>
    </svg>
  )
}

/** Smiling green sea turtle (from activities.jpeg). */
export function TurtleArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 76" fill="none" className={className} aria-hidden="true">
      {/* Flippers */}
      <path d="M50 52c-6 12-1 19 8 14 6-3 10-8 12-14" fill="#5ED18C" stroke="#184E3B" strokeWidth="3" strokeLinejoin="round" />
      <path d="M84 48c10 10 20 10 23 4-4-8-10-12-18-12" fill="#46B874" stroke="#184E3B" strokeWidth="3" strokeLinejoin="round" />
      {/* Head */}
      <circle cx="28" cy="36" r="14" fill="#6BE099" stroke="#184E3B" strokeWidth="3" />
      <circle cx="24" cy="33" r="3" fill="#184E3B" />
      <circle cx="23.2" cy="32" r="1" fill="#FFFFFF" />
      <path d="M22 41c4 3 8 2 11 0" stroke="#184E3B" strokeWidth="2.4" strokeLinecap="round" />
      {/* Shell */}
      <path
        d="M38 44c4-22 22-30 40-26 16 3 26 14 27 26-18 8-48 8-67 0Z"
        fill="#2C8C68"
        stroke="#184E3B"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path d="M52 24l14-2 10 12-12 10-14-4 2-16Z" fill="#4BB085" stroke="#184E3B" strokeWidth="2.2" strokeLinejoin="round" />
      {/* Rim */}
      <path d="M38 44c18 6 48 6 67 0" stroke="#E5D57C" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

/** Navy surface fishing boat with pink flag (from start.jpeg). */
export function BoatArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 150 110" fill="none" className={className} aria-hidden="true">
      {/* Mast */}
      <rect x="73" y="16" width="6" height="48" rx="3" fill="#102C52" />
      {/* Pink flag */}
      <path d="M73 19L39 27l34 11V19Z" fill="#F26B93" stroke="#102C52" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Cabin */}
      <rect x="58" y="54" width="38" height="24" rx="4" fill="#173D6E" stroke="#102C52" strokeWidth="3" />
      <rect x="65" y="61" width="10" height="9" rx="2" fill="#A9E3FF" />
      <rect x="79" y="61" width="10" height="9" rx="2" fill="#A9E3FF" />
      {/* Hull */}
      <path
        d="M16 76h118l-16 24H32L16 76Z"
        fill="#102C52"
        stroke="#0A1D38"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M24 84h102" stroke="#53B7E8" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

/** Pearl clam (Day 1 & Activities & Aquarium). */
export function PearlClamArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
      <ellipse cx="55" cy="70" rx="38" ry="12" fill="#A75DE0" stroke="#4D2175" strokeWidth="3" />
      <path
        d="M17 44c0-20 17-34 38-34s38 14 38 34c0 14-14 24-38 24S17 58 17 44Z"
        fill="url(#clamTop)"
        stroke="#4D2175"
        strokeWidth="3"
      />
      <path d="M55 12v44M36 18l14 40M74 18L60 58" stroke="#6E339E" strokeOpacity="0.45" strokeWidth="2.2" strokeLinecap="round" />
      {/* Luminous pearl */}
      <circle cx="55" cy="54" r="15" fill="url(#pearlGlow)" />
      <circle cx="55" cy="54" r="11" fill="#FFFDF5" stroke="#E5C89B" strokeWidth="2" />
      <circle cx="51" cy="50" r="3" fill="#FFFFFF" />
      <defs>
        <linearGradient id="clamTop" x1="55" y1="10" x2="55" y2="68" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E69BF8" />
          <stop offset="1" stopColor="#8A4BC7" />
        </linearGradient>
        <radialGradient id="pearlGlow" cx="50%" cy="50%" r="50%">
          <stop stopColor="#FFF7C4" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFF7C4" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  )
}

/** Orange coral tubes (Day 2 active island). */
export function CoralTubesArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 110 92" fill="none" className={className} aria-hidden="true">
      <path d="M28 80L20 34c-1-6 12-8 14-2l12 46" fill="#FF7952" stroke="#8C2E2B" strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="27" cy="33" rx="7" ry="4" transform="rotate(-12 27 33)" fill="#D94B3D" stroke="#8C2E2B" strokeWidth="2.4" />
      <path d="M50 82L46 18c0-7 16-7 16 0l4 64" fill="#FF9248" stroke="#8C2E2B" strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="54" cy="18" rx="8" ry="4.2" fill="#D94B3D" stroke="#8C2E2B" strokeWidth="2.4" />
      <path d="M72 82l10-36c2-6 14-3 12 3L84 82" fill="#FF7362" stroke="#8C2E2B" strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="88" cy="47" rx="6.5" ry="3.8" transform="rotate(14 88 47)" fill="#D94B3D" stroke="#8C2E2B" strokeWidth="2.4" />
    </svg>
  )
}

/** Oak & gold treasure chest (Day 3 & Aquarium & Decor). */
export function TreasureChestArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 110 86" fill="none" className={className} aria-hidden="true">
      <path d="M18 38c0-14 14-22 37-22s37 8 37 22H18Z" fill="#B56E3D" stroke="#4D2915" strokeWidth="3.2" />
      <rect x="18" y="38" width="74" height="38" rx="6" fill="#9E5B2F" stroke="#4D2915" strokeWidth="3.2" />
      {/* Gold straps */}
      <rect x="28" y="19" width="10" height="57" fill="#F6C545" stroke="#4D2915" strokeWidth="2.4" />
      <rect x="72" y="19" width="10" height="57" fill="#F6C545" stroke="#4D2915" strokeWidth="2.4" />
      <rect x="16" y="35" width="78" height="9" rx="3" fill="#F6C545" stroke="#4D2915" strokeWidth="2.6" />
      {/* Lock plate */}
      <rect x="48" y="34" width="14" height="18" rx="4" fill="#FFE073" stroke="#4D2915" strokeWidth="2.6" />
      <circle cx="55" cy="43" r="2.5" fill="#4D2915" />
    </svg>
  )
}

/** Pastel pink underwater sandcastle (Day 4). */
export function SandcastleArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 110 96" fill="none" className={className} aria-hidden="true">
      {/* Flag */}
      <path d="M55 10v18" stroke="#53327A" strokeWidth="3" strokeLinecap="round" />
      <path d="M55 11l20 6-20 6V11Z" fill="#FF7CA8" stroke="#53327A" strokeWidth="2.2" strokeLinejoin="round" />
      {/* Center tower */}
      <rect x="41" y="28" width="28" height="56" rx="4" fill="#DFB0F5" stroke="#53327A" strokeWidth="3" />
      {/* Side towers */}
      <rect x="20" y="42" width="24" height="42" rx="4" fill="#CFA0EC" stroke="#53327A" strokeWidth="3" />
      <rect x="66" y="42" width="24" height="42" rx="4" fill="#CFA0EC" stroke="#53327A" strokeWidth="3" />
      {/* Arch door */}
      <path d="M46 84V66a9 9 0 0 1 18 0v18H46Z" fill="#53327A" />
      {/* Tiny windows */}
      <rect x="29" y="54" width="6" height="9" rx="3" fill="#7D4FA8" />
      <rect x="75" y="54" width="6" height="9" rx="3" fill="#7D4FA8" />
    </svg>
  )
}

/** Open story book (Activities: Okuma Etkinlikleri). */
export function OpenBookArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 88" fill="none" className={className} aria-hidden="true">
      {/* Hardcover */}
      <path
        d="M12 24c16-4 34-2 48 8 14-10 32-12 48-8v48c-16-4-34-2-48 8-14-10-32-12-48-8V24Z"
        fill="#E05C88"
        stroke="#52204B"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Pages */}
      <path
        d="M18 18c14-3 30-1 42 8v44c-12-8-28-10-42-7V18Z"
        fill="#FFFBF2"
        stroke="#52204B"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path
        d="M102 18c-14-3-30-1-42 8v44c12-8 28-10 42-7V18Z"
        fill="#FFF6E6"
        stroke="#52204B"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Text lines */}
      <path d="M26 30h24M26 40h22M26 50h20M70 30h24M70 40h22M70 50h18" stroke="#85AAD4" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  )
}

/** Stacked A-B-C blocks (Activities: Kelime Etkinlikleri). */
export function AbcBlocksArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 96" fill="none" className={className} aria-hidden="true">
      {/* Top block A */}
      <rect x="40" y="10" width="40" height="38" rx="9" fill="#FFF8EC" stroke="#E8845B" strokeWidth="3.5" />
      <text x="60" y="36" textAnchor="middle" fill="#1E5EA8" fontSize="22" fontWeight="700" fontFamily="Lexend, sans-serif">
        A
      </text>
      {/* Bottom left block B */}
      <rect x="18" y="48" width="40" height="38" rx="9" fill="#FFF8EC" stroke="#E06B92" strokeWidth="3.5" />
      <text x="38" y="74" textAnchor="middle" fill="#C94B77" fontSize="22" fontWeight="700" fontFamily="Lexend, sans-serif">
        B
      </text>
      {/* Bottom right block C */}
      <rect x="62" y="48" width="40" height="38" rx="9" fill="#FFF8EC" stroke="#9B6ED9" strokeWidth="3.5" />
      <text x="82" y="74" textAnchor="middle" fill="#7D4AB8" fontSize="22" fontWeight="700" fontFamily="Lexend, sans-serif">
        C
      </text>
    </svg>
  )
}

/** Friendly pink brain (Activities: Dikkat Etkinlikleri). */
export function BrainArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 88" fill="none" className={className} aria-hidden="true">
      <path
        d="M36 62c-12 0-20-9-19-20 1-7 5-12 10-14 2-11 12-18 24-17 5 0 9 2 12 5 4-4 11-6 18-4 11 2 18 11 18 21 5 3 9 9 8 16-1 10-9 17-20 17-5 0-9-1-12-4-4 4-11 5-17 3-6 2-14 1-22-3Z"
        fill="url(#brainGrad)"
        stroke="#663280"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path
        d="M60 18v44M36 32c6 0 10 4 10 9M34 49c6-2 11 1 13 6M84 31c-6 0-11 4-11 9M86 48c-6-2-11 1-13 6"
        stroke="#8F4CA8"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient id="brainGrad" x1="20" y1="14" x2="100" y2="70" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFAFDE" />
          <stop offset="1" stopColor="#C988F5" />
        </linearGradient>
      </defs>
    </svg>
  )
}

/** Two tilted memory cards: one face-down, one showing a fish (Dikkat: Hafıza Kartları). */
export function MemoryCardsArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 96" fill="none" className={className} aria-hidden="true">
      {/* Face-down card */}
      <g transform="rotate(-12 40 50)">
        <rect x="16" y="16" width="48" height="66" rx="10" fill="#2F86D4" stroke="#18345E" strokeWidth="3.2" />
        <rect x="23" y="23" width="34" height="52" rx="6" stroke="#A5E5FF" strokeWidth="2.4" strokeDasharray="5 4" />
        <path d="M40 38c-7 0-11 6-11 12h22c0-6-4-12-11-12Z" fill="#FFF8EC" />
        <path d="M33 50l2-9M40 50v-11M47 50l-2-9" stroke="#2F86D4" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      {/* Face-up card */}
      <g transform="rotate(10 80 50)">
        <rect x="56" y="14" width="48" height="66" rx="10" fill="#FFF8EC" stroke="#18345E" strokeWidth="3.2" />
        <path d="M68 48l-6-6v12l6-6Z" fill="#FF6B2B" stroke="#18345E" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="82" cy="48" rx="15" ry="10" fill="#FF7733" stroke="#18345E" strokeWidth="2.4" />
        <path d="M76 39c-2 6-2 12 0 18" stroke="#FFF9F0" strokeWidth="3.4" strokeLinecap="round" />
        <circle cx="90" cy="46" r="2.2" fill="#18345E" />
      </g>
    </svg>
  )
}

/** Golden magnifying glass over letters (Dikkat: Farklı Olanı Bul). */
export function MagnifierArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 96" fill="none" className={className} aria-hidden="true">
      <path d="M77 63l22 22" stroke="#18345E" strokeWidth="13" strokeLinecap="round" />
      <path d="M77 63l22 22" stroke="#E8845B" strokeWidth="7" strokeLinecap="round" />
      <circle cx="56" cy="42" r="30" fill="#E9F8FF" stroke="#18345E" strokeWidth="3.4" />
      <circle cx="56" cy="42" r="24" stroke="#F6C445" strokeWidth="5" />
      <text x="45" y="51" textAnchor="middle" fill="#1E5EA8" fontSize="24" fontWeight="700" fontFamily="Lexend, sans-serif">
        b
      </text>
      <text x="67" y="51" textAnchor="middle" fill="#C94B77" fontSize="24" fontWeight="700" fontFamily="Lexend, sans-serif">
        d
      </text>
      <path d="M38 26c4-5 10-7 16-7" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

/** Two syllable blocks snapping together (Kelime: Heceleri Birleştir). */
export function SyllableBlocksArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 96" fill="none" className={className} aria-hidden="true">
      <rect x="10" y="30" width="48" height="40" rx="10" fill="#FFF8EC" stroke="#2E8B66" strokeWidth="3.5" />
      <text x="34" y="57" textAnchor="middle" fill="#23705A" fontSize="20" fontWeight="700" fontFamily="Lexend, sans-serif">
        ba
      </text>
      <rect x="62" y="30" width="50" height="40" rx="10" fill="#FFF8EC" stroke="#2457A6" strokeWidth="3.5" />
      <text x="87" y="57" textAnchor="middle" fill="#2457A6" fontSize="20" fontWeight="700" fontFamily="Lexend, sans-serif">
        lık
      </text>
      <path d="M48 18c8-8 20-8 28 0" stroke="#F6C445" strokeWidth="4" strokeLinecap="round" />
      <path d="M72 12l4 6-7 2" stroke="#F6C445" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M30 80h62" stroke="#A5E5FF" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 8" />
    </svg>
  )
}

/** Sound waves with counting dots (Kelime: Hece Sayma). */
export function SyllableCountArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 96" fill="none" className={className} aria-hidden="true">
      <path d="M14 38h14l18-14v48L28 58H14V38Z" fill="#FF9240" stroke="#18345E" strokeWidth="3.2" strokeLinejoin="round" />
      <path d="M56 36c5 7 5 17 0 24M66 28c10 12 10 28 0 40" stroke="#3FAAE3" strokeWidth="4" strokeLinecap="round" />
      <circle cx="86" cy="30" r="9" fill="#23705A" />
      <circle cx="104" cy="48" r="9" fill="#2457A6" />
      <circle cx="86" cy="66" r="9" fill="#7A3E9D" />
      <text x="86" y="35" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="Lexend, sans-serif">1</text>
      <text x="104" y="53" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="Lexend, sans-serif">2</text>
      <text x="86" y="71" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="Lexend, sans-serif">3</text>
    </svg>
  )
}

/** A word card cut into syllables by a dashed line (Kelime: Heceleri Ayır). */
export function SyllableSplitArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 96" fill="none" className={className} aria-hidden="true">
      <rect x="8" y="26" width="104" height="46" rx="12" fill="#FFF8EC" stroke="#18345E" strokeWidth="3.2" />
      <text x="35" y="56" textAnchor="middle" fill="#23705A" fontSize="20" fontWeight="700" fontFamily="Lexend, sans-serif">
        yu
      </text>
      <text x="82" y="56" textAnchor="middle" fill="#2457A6" fontSize="20" fontWeight="700" fontFamily="Lexend, sans-serif">
        nus
      </text>
      <path d="M58 14v68" stroke="#E8845B" strokeWidth="4" strokeLinecap="round" strokeDasharray="6 6" />
      <circle cx="58" cy="12" r="6" fill="#F6C445" stroke="#18345E" strokeWidth="2.4" />
    </svg>
  )
}

/** Picture of a sea word, reusing the existing creature drawings. */
export function SeaPictureArt({ picture, className }: { picture: SeaPicture; className?: string }) {
  switch (picture) {
    case 'fish':
      return <FishSprite kind="clownfish" className={className} />
    case 'turtle':
      return <TurtleArt className={className} />
    case 'jellyfish':
      return <JellyfishArt className={className} />
    case 'whale':
      return <WhaleArt className={className} />
    case 'clam':
      return <PearlClamArt className={className} />
    case 'seahorse':
      return <FishSprite kind="seahorse" className={className} />
  }
}

/** Crisp SVG decoration icons for Shop & Aquarium. */
export function DecorArt({ kind, className }: { kind: DecorKind; className?: string }) {
  switch (kind) {
    case 'coral':
      return <CoralTubesArt className={className} />
    case 'clam':
      return <PearlClamArt className={className} />
    case 'chest':
      return <TreasureChestArt className={className} />
    case 'starfish':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path
            d="M48 12l10.5 23.5L84 39 65 56.5 69.8 82 48 69.5 26.2 82 31 56.5 12 39l25.5-3.5L48 12Z"
            fill="#FF7B94"
            stroke="#872D4B"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          <circle cx="42" cy="46" r="2.6" fill="#4A1A2C" />
          <circle cx="54" cy="46" r="2.6" fill="#4A1A2C" />
          <path d="M44 53c2.5 2.5 5.5 2.5 8 0" stroke="#4A1A2C" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      )
  }
}

/** Decorative crisp underwater coral silhouettes for seabed framing. */
export function SeabedBackdrop() {
  return (
    <svg
      className="oku-seabed-svg"
      viewBox="0 0 1440 220"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      {/* Distant reef hills */}
      <path
        d="M0 155c130-45 270-35 410 5s290 25 460-15 350-20 570 12v63H0v-65Z"
        fill="#052C61"
        fillOpacity="0.65"
      />
      <path
        d="M0 178c180-32 340-10 520 8s360-30 560-12 240 20 360 2v44H0v-42Z"
        fill="#041F4A"
      />
      {/* Left coral cluster */}
      <g opacity="0.9">
        <path d="M55 210c-8-40-20-62-38-78M58 210c4-48 18-76 38-92M72 170c14-14 26-20 38-20" stroke="#F06F9B" strokeWidth="14" strokeLinecap="round" />
        <path d="M128 210c-6-30-4-54 8-76M136 210c12-26 24-40 38-46" stroke="#26A6B5" strokeWidth="12" strokeLinecap="round" />
      </g>
      {/* Right coral cluster */}
      <g opacity="0.9">
        <path d="M1370 212c8-44 20-70 38-88M1365 212c-10-46-26-72-46-88M1344 176c-14-12-28-16-42-14" stroke="#E877A8" strokeWidth="14" strokeLinecap="round" />
        <path d="M1290 212c4-32 0-58-14-80M1280 212c-14-24-26-36-40-40" stroke="#229EB5" strokeWidth="12" strokeLinecap="round" />
      </g>
    </svg>
  )
}
