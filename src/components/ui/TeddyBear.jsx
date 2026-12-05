// Soft line-drawn teddy bear in the site palette. data-* hooks let the homepage animate the head and waving paw.
const LINE = '#b89e74' // gold
const FUR = '#e9ddc8' // champagne
const FUR_DEEP = '#d8c8b4' // beige
const CREAM = '#faf8f3' // ivory
const INK = '#26384a' // navy

export function TeddyBear({ className = '' }) {
  return (
    <svg viewBox="0 0 140 160" className={className} aria-hidden="true">
      <g stroke={LINE} strokeWidth="1.4" strokeLinejoin="round">
        {/* body, feet and resting arm */}
        <ellipse cx="70" cy="126" rx="40" ry="29" fill={FUR} />
        <ellipse cx="70" cy="132" rx="20" ry="16" fill={CREAM} />
        <ellipse cx="45" cy="150" rx="15" ry="9" fill={FUR} />
        <ellipse cx="95" cy="150" rx="15" ry="9" fill={FUR} />
        <ellipse cx="45" cy="151" rx="7" ry="4.5" fill={FUR_DEEP} />
        <ellipse cx="95" cy="151" rx="7" ry="4.5" fill={FUR_DEEP} />
        <ellipse cx="33" cy="120" rx="11" ry="17" transform="rotate(-18 33 120)" fill={FUR} />

        {/* head tilts on hover (CSS) */}
        <g data-bear-head className="bear-head">
          <circle cx="37" cy="30" r="16" fill={FUR} />
          <circle cx="103" cy="30" r="16" fill={FUR} />
          <circle cx="37" cy="30" r="8" fill={FUR_DEEP} />
          <circle cx="103" cy="30" r="8" fill={FUR_DEEP} />
          <ellipse cx="70" cy="62" rx="44" ry="40" fill={FUR} />
          <ellipse cx="70" cy="77" rx="18" ry="13" fill={CREAM} />
          <g stroke="none">
            <circle cx="46" cy="73" r="5.5" fill="#e3b3a4" opacity="0.55" />
            <circle cx="94" cy="73" r="5.5" fill="#e3b3a4" opacity="0.55" />
            <circle cx="54" cy="57" r="3.8" fill={INK} />
            <circle cx="86" cy="57" r="3.8" fill={INK} />
            <circle cx="55.3" cy="55.6" r="1.2" fill="#fff" />
            <circle cx="87.3" cy="55.6" r="1.2" fill="#fff" />
            <ellipse cx="70" cy="70.5" rx="6.2" ry="4.6" fill={INK} />
          </g>
          <path d="M70 75v4m0 0c-2.5 3.5-6.5 3.8-9 1.5m9-1.5c2.5 3.5 6.5 3.8 9 1.5" fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
        </g>

        {/* dusty-blue bow tie */}
        <path d="M70 101l-15-8v16zM70 101l15-8v16z" fill="#a9bbcb" stroke="#6f879c" strokeWidth="1.2" />
        <circle cx="70" cy="101" r="3.6" fill="#a9bbcb" stroke="#6f879c" strokeWidth="1.2" />

        {/* waving arm, pivots at the shoulder (GSAP) */}
        <g data-bear-paw>
          <ellipse cx="111" cy="106" rx="11" ry="17" transform="rotate(28 111 106)" fill={FUR} />
        </g>
      </g>
    </svg>
  )
}

export function PawPrint({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <ellipse cx="12" cy="15.5" rx="5.2" ry="4.3" />
      <circle cx="6.3" cy="9.4" r="2" />
      <circle cx="10" cy="6.4" r="2.1" />
      <circle cx="14" cy="6.4" r="2.1" />
      <circle cx="17.7" cy="9.4" r="2" />
    </svg>
  )
}
