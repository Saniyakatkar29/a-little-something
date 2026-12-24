/**
 * Saniya — hand-drawn SVG illustration
 * Style: webtoon / cute anime sketch
 * Dark wavy hair, round glasses, cropped blue striped shirt,
 * wide-leg denim shorts, white sneakers, black bag with bear charm,
 * chalk doodles in the background
 */
export default function SaniyaCharacter({ size = 280 }) {
  return (
    <svg
      width={size}
      height={size * 1.55}
      viewBox="0 0 280 434"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Illustration of Saniya"
    >
      {/* ── CHALK DOODLE BACKGROUND ── */}
      {/* Dark board area */}
      <rect x="10" y="10" width="260" height="414" rx="18" fill="#2a2a3a" opacity="0.85"/>

      {/* Chalk hearts */}
      <text x="20" y="55" fontSize="22" fill="#f48fb1" opacity="0.9" fontFamily="serif">♡</text>
      <text x="220" y="80" fontSize="18" fill="#f48fb1" opacity="0.8" fontFamily="serif">♡</text>
      <text x="30" y="200" fontSize="14" fill="#f48fb1" opacity="0.7" fontFamily="serif">♡</text>

      {/* Chalk stars */}
      <text x="230" y="50" fontSize="20" fill="#fff176" opacity="0.9">★</text>
      <text x="18" y="130" fontSize="16" fill="#fff176" opacity="0.7">★</text>
      <text x="245" y="180" fontSize="14" fill="#fff176" opacity="0.8">✦</text>

      {/* Chalk bows */}
      <text x="210" y="140" fontSize="20" fill="#ce93d8" opacity="0.85">🎀</text>
      <text x="22" y="300" fontSize="16" fill="#ce93d8" opacity="0.7">🎀</text>

      {/* Chalk letters */}
      <text x="230" y="300" fontSize="28" fill="#80cbc4" opacity="0.6" fontFamily="cursive" fontWeight="bold">Ce</text>
      <text x="20" y="380" fontSize="20" fill="#a5d6a7" opacity="0.6" fontFamily="cursive">✦</text>
      <text x="235" y="370" fontSize="18" fill="#fff176" opacity="0.5">+</text>
      <text x="22" y="90" fontSize="16" fill="#80deea" opacity="0.7">✿</text>

      {/* Chalk arrows */}
      <line x1="230" y1="220" x2="255" y2="240" stroke="#80cbc4" strokeWidth="2" opacity="0.6" strokeLinecap="round"/>
      <line x1="255" y1="240" x2="248" y2="232" stroke="#80cbc4" strokeWidth="2" opacity="0.6" strokeLinecap="round"/>
      <line x1="255" y1="240" x2="247" y2="246" stroke="#80cbc4" strokeWidth="2" opacity="0.6" strokeLinecap="round"/>

      {/* ── BODY ── */}
      {/* Shoes */}
      <ellipse cx="118" cy="412" rx="22" ry="9" fill="#e8e4df"/>
      <ellipse cx="162" cy="412" rx="22" ry="9" fill="#e8e4df"/>
      <rect x="97" y="404" width="42" height="12" rx="6" fill="#f0ede8"/>
      <rect x="141" y="404" width="42" height="12" rx="6" fill="#f0ede8"/>
      {/* Shoe soles */}
      <rect x="97" y="410" width="42" height="5" rx="2.5" fill="#d4cfc9"/>
      <rect x="141" y="410" width="42" height="5" rx="2.5" fill="#d4cfc9"/>
      {/* Laces */}
      <line x1="105" y1="406" x2="130" y2="406" stroke="white" strokeWidth="1.5" opacity="0.8"/>
      <line x1="149" y1="406" x2="174" y2="406" stroke="white" strokeWidth="1.5" opacity="0.8"/>

      {/* Legs (wide-leg denim) */}
      <rect x="98" y="310" width="38" height="100" rx="10" fill="#6b8db5"/>
      <rect x="142" y="310" width="38" height="100" rx="10" fill="#6b8db5"/>
      {/* Denim stitching */}
      <line x1="117" y1="315" x2="117" y2="405" stroke="#5a7da5" strokeWidth="1" opacity="0.5"/>
      <line x1="161" y1="315" x2="161" y2="405" stroke="#5a7da5" strokeWidth="1" opacity="0.5"/>

      {/* Wide-leg denim shorts body */}
      <path d="M82 230 L82 320 Q95 335 118 330 L140 320 L162 330 Q185 335 198 320 L198 230 Z" fill="#6b8db5"/>
      {/* Shorts waistband */}
      <rect x="82" y="225" width="116" height="14" rx="4" fill="#5a7da5"/>
      {/* Shorts detail */}
      <line x1="140" y1="230" x2="140" y2="310" stroke="#5a7da5" strokeWidth="1.5" opacity="0.4"/>
      {/* Belt loops */}
      <rect x="92" y="225" width="6" height="12" rx="2" fill="#4a6a92"/>
      <rect x="182" y="225" width="6" height="12" rx="2" fill="#4a6a92"/>
      <rect x="137" y="225" width="6" height="12" rx="2" fill="#4a6a92"/>

      {/* Cropped shirt */}
      <path d="M82 148 L78 230 L198 230 L202 148 Q180 135 158 132 L140 140 L122 132 Q100 135 82 148 Z" fill="#c8d8f0"/>
      {/* Shirt stripes (vertical blue) */}
      {[0,1,2,3,4,5,6].map(i => (
        <line key={i}
          x1={88 + i * 16} y1="148"
          x2={86 + i * 16} y2="230"
          stroke="#8aaad4" strokeWidth="3" opacity="0.45"/>
      ))}
      {/* Shirt collar */}
      <path d="M125 132 Q140 145 155 132" stroke="#8aaad4" strokeWidth="2" fill="none"/>
      {/* Shirt crop hem */}
      <line x1="80" y1="230" x2="200" y2="230" stroke="#a8c0e0" strokeWidth="2"/>
      {/* Shirt buttons */}
      {[0,1,2].map(i => (
        <circle key={i} cx="140" cy={155 + i * 24} r="2.5" fill="#8aaad4"/>
      ))}

      {/* Left arm — raised holding phone */}
      <path d="M82 160 Q55 145 48 120 Q44 105 52 100 Q62 96 68 110 Q72 125 85 148" fill="#f4c5a0" stroke="#e8b090" strokeWidth="1"/>

      {/* Right arm — down at side */}
      <path d="M198 165 Q218 170 224 200 Q228 220 220 230 Q212 238 206 225 Q200 210 195 185" fill="#f4c5a0" stroke="#e8b090" strokeWidth="1"/>

      {/* Phone (held up by left hand) */}
      <rect x="30" y="62" width="30" height="52" rx="6" fill="#1a1a2e"/>
      <rect x="33" y="65" width="24" height="43" rx="4" fill="#87ceeb"/>
      {/* Phone screen reflection */}
      <rect x="34" y="66" width="10" height="8" rx="2" fill="rgba(255,255,255,0.3)"/>
      {/* Phone camera */}
      <circle cx="45" cy="60" r="4" fill="#2d2d4e"/>
      <circle cx="45" cy="60" r="2.5" fill="#1a1a2e"/>
      <circle cx="44" cy="59" r="0.8" fill="white" opacity="0.6"/>

      {/* Neck */}
      <rect x="128" y="118" width="24" height="26" rx="12" fill="#f4c5a0"/>

      {/* ── HEAD ── */}
      {/* Hair back layer */}
      <ellipse cx="140" cy="88" rx="52" ry="54" fill="#1a1a1a"/>
      {/* Long hair flowing down — left side */}
      <path d="M90 100 Q72 130 68 175 Q66 200 72 220 Q76 215 80 218 Q75 195 78 170 Q82 145 96 115" fill="#1a1a1a"/>
      {/* Long hair flowing down — right side */}
      <path d="M190 100 Q205 128 208 170 Q210 195 205 220 Q200 215 196 218 Q202 195 200 170 Q196 145 184 115" fill="#1a1a1a"/>
      {/* Hair strands detail */}
      <path d="M72 220 Q68 250 70 270" stroke="#1a1a1a" strokeWidth="10" strokeLinecap="round" fill="none"/>
      <path d="M205 220 Q210 248 208 268" stroke="#1a1a1a" strokeWidth="8" strokeLinecap="round" fill="none"/>

      {/* Face */}
      <ellipse cx="140" cy="92" rx="46" ry="48" fill="#f7d4b5"/>
      {/* Face shading */}
      <ellipse cx="140" cy="92" rx="46" ry="48" fill="url(#faceGrad)" opacity="0.3"/>

      {/* Hair front — top sweep */}
      <path d="M94 78 Q102 38 140 34 Q178 38 186 78 Q174 58 140 55 Q106 58 94 78 Z" fill="#1a1a1a"/>
      {/* Hair parting detail */}
      <path d="M140 34 Q142 50 143 65" stroke="#2a2a2a" strokeWidth="2" fill="none" opacity="0.5"/>
      {/* Side swept fringe */}
      <path d="M94 78 Q88 68 86 58 Q90 52 96 60 Q98 70 100 78" fill="#1a1a1a"/>

      {/* Ear */}
      <ellipse cx="94" cy="96" rx="7" ry="9" fill="#f4c5a0"/>
      <ellipse cx="186" cy="96" rx="7" ry="9" fill="#f4c5a0"/>

      {/* Round glasses */}
      <circle cx="124" cy="94" r="17" stroke="#2d2d2d" strokeWidth="2.5" fill="rgba(200,220,255,0.15)"/>
      <circle cx="156" cy="94" r="17" stroke="#2d2d2d" strokeWidth="2.5" fill="rgba(200,220,255,0.15)"/>
      {/* Bridge */}
      <line x1="141" y1="94" x2="139" y2="94" stroke="#2d2d2d" strokeWidth="2.5"/>
      {/* Arms */}
      <line x1="107" y1="94" x2="94" y2="90" stroke="#2d2d2d" strokeWidth="2"/>
      <line x1="173" y1="94" x2="186" y2="90" stroke="#2d2d2d" strokeWidth="2"/>
      {/* Glasses shine */}
      <path d="M113 85 Q117 82 122 84" stroke="white" strokeWidth="1.5" opacity="0.6" fill="none"/>
      <path d="M145 85 Q149 82 154 84" stroke="white" strokeWidth="1.5" opacity="0.6" fill="none"/>

      {/* Eyes (behind glasses) */}
      <ellipse cx="124" cy="96" rx="7" ry="8" fill="#1a1a1a"/>
      <ellipse cx="156" cy="96" rx="7" ry="8" fill="#1a1a1a"/>
      {/* Eye shine */}
      <circle cx="127" cy="93" r="2.5" fill="white"/>
      <circle cx="159" cy="93" r="2.5" fill="white"/>
      <circle cx="121" cy="97" r="1" fill="white" opacity="0.5"/>
      <circle cx="153" cy="97" r="1" fill="white" opacity="0.5"/>

      {/* Eyebrows */}
      <path d="M112 82 Q118 78 128 80" stroke="#1a1a1a" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      <path d="M148 80 Q154 77 162 81" stroke="#1a1a1a" strokeWidth="2.5" fill="none" strokeLinecap="round"/>

      {/* Blush */}
      <ellipse cx="108" cy="104" rx="12" ry="7" fill="#f4a0a0" opacity="0.45"/>
      <ellipse cx="172" cy="104" rx="12" ry="7" fill="#f4a0a0" opacity="0.45"/>

      {/* Nose */}
      <path d="M137 108 Q140 114 143 108" stroke="#d4956a" strokeWidth="1.5" fill="none" strokeLinecap="round"/>

      {/* Mouth / smile */}
      <path d="M128 120 Q140 132 152 120" stroke="#c47878" strokeWidth="2" fill="none" strokeLinecap="round"/>
      {/* Teeth hint */}
      <path d="M131 122 Q140 128 149 122" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.7"/>

      {/* ── BAG ── */}
      {/* Main bag body */}
      <rect x="195" y="270" width="52" height="62" rx="10" fill="#1a1a2e"/>
      {/* Bag handle */}
      <path d="M205 270 Q205 252 215 248 Q221 246 221 254 L221 270" stroke="#1a1a2e" strokeWidth="6" fill="none" strokeLinecap="round"/>
      {/* Bag hardware */}
      <rect x="215" y="262" width="12" height="8" rx="2" fill="#c0a060"/>
      {/* Bag texture lines */}
      <line x1="200" y1="290" x2="242" y2="290" stroke="#2d2d4e" strokeWidth="1" opacity="0.5"/>
      <line x1="200" y1="302" x2="242" y2="302" stroke="#2d2d4e" strokeWidth="1" opacity="0.5"/>

      {/* Bear charm hanging from bag */}
      {/* String */}
      <line x1="221" y1="332" x2="221" y2="352" stroke="#888" strokeWidth="1.5"/>
      {/* Bear head */}
      <circle cx="221" cy="362" r="10" fill="#f7e8d0"/>
      {/* Bear ears */}
      <circle cx="213" cy="354" r="5" fill="#f7e8d0"/>
      <circle cx="229" cy="354" r="5" fill="#f7e8d0"/>
      <circle cx="213" cy="354" r="3" fill="#f4c5a0"/>
      <circle cx="229" cy="354" r="3" fill="#f4c5a0"/>
      {/* Bear face */}
      <circle cx="218" cy="361" r="1.5" fill="#2d2d2d"/>
      <circle cx="224" cy="361" r="1.5" fill="#2d2d2d"/>
      <circle cx="221" cy="365" r="2" fill="#f4a0a0"/>
      <path d="M219 367 Q221 370 223 367" stroke="#c47878" strokeWidth="1" fill="none"/>

      {/* ── GRADIENTS ── */}
      <defs>
        <radialGradient id="faceGrad" cx="50%" cy="40%" r="50%">
          <stop offset="0%" stopColor="#f9e0c0"/>
          <stop offset="100%" stopColor="#e8a870"/>
        </radialGradient>
      </defs>
    </svg>
  )
}
