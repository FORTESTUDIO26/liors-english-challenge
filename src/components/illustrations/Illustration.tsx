import type { ReactNode } from 'react';
import { Kid, type Mood } from './Kid';

/**
 * Original flat SVG illustrations. Every key maps to one consistent scene.
 * viewBox 0 0 120 120, soft circular background.
 */

const P = {
  purple: '#49358B',
  violet: '#7957D5',
  lav: '#EDE7FF',
  pink: '#FFDDEB',
  hot: '#FF6FA8',
  mint: '#CFF4E7',
  green: '#2F9E44',
  blue: '#3B82F6',
  sky: '#D0EBFF',
  orange: '#F08C2E',
  yellow: '#FFC94D',
  red: '#E8484C',
  brown: '#8B5A3C',
  ink: '#2B2440',
  grey: '#C9C5DA',
  white: '#FFFFFF',
};

function Frame({ bg = P.lav, children, label }: { bg?: string; children: ReactNode; label?: string }) {
  return (
    <svg viewBox="0 0 120 120" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className="h-full w-full">
      <circle cx="60" cy="60" r="56" fill={bg} />
      {children}
    </svg>
  );
}

const Ball = ({ x, y, r = 9 }: { x: number; y: number; r?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#fff" stroke={P.ink} strokeWidth="1.6" />
    <path d={`M0 ${-r * 0.45} l${r * 0.42} ${r * 0.3} l-${r * 0.16} ${r * 0.5} h-${r * 0.52} l-${r * 0.16} -${r * 0.5}z`} fill={P.ink} />
  </g>
);

const SCENES: Record<string, (label?: string) => ReactNode> = {
  goal: (l) => (
    <Frame bg={P.mint} label={l}>
      <rect x="18" y="86" width="84" height="6" rx="3" fill="#8FD9A8" />
      <path d="M24 88 V40 H96 V88" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
      <g stroke="#ffffff" strokeOpacity=".75" strokeWidth="1.2">
        {[34, 44, 54, 64, 74, 84].map((x) => (
          <path key={x} d={`M${x} 43 V86`} />
        ))}
        {[50, 60, 70, 80].map((y) => (
          <path key={y} d={`M27 ${y} H93`} />
        ))}
      </g>
      <path d="M24 88 V40 H96 V88" fill="none" stroke={P.ink} strokeOpacity=".15" strokeWidth="1" />
      <Ball x={70} y={72} r={10} />
    </Frame>
  ),
  kick: (l) => (
    <Frame bg={P.mint} label={l}>
      <rect x="14" y="94" width="92" height="5" rx="2.5" fill="#8FD9A8" />
      <Kid x={44} y={40} s={1.05} mood="happy" shirt={P.orange} arm="up" />
      <path d="M38 88 L36 100" stroke={P.purple} strokeWidth="7" strokeLinecap="round" />
      <path d="M50 86 L66 80" stroke={P.purple} strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="70" cy="79" rx="6" ry="4" fill={P.ink} />
      <Ball x={86} y={74} r={9} />
      <path d="M96 70 l8 -3 M96 76 l9 0" stroke={P.ink} strokeWidth="2" strokeLinecap="round" />
    </Frame>
  ),
  throw: (l) => (
    <Frame bg={P.sky} label={l}>
      <Kid x={48} y={52} s={1.05} mood="happy" shirt={P.blue} arm="wave" girl />
      <path d="M78 34 q10 -10 24 -6" stroke={P.ink} strokeWidth="2" strokeDasharray="4 4" fill="none" />
      <circle cx="78" cy="34" r="9" fill={P.orange} stroke={P.ink} strokeWidth="1.5" />
      <path d="M69 34 h18 M78 25 v18" stroke={P.ink} strokeWidth="1.2" />
    </Frame>
  ),
  piano: (l) => (
    <Frame bg={P.lav} label={l}>
      <rect x="20" y="36" width="80" height="44" rx="6" fill={P.ink} />
      <rect x="24" y="56" width="72" height="22" rx="2" fill="#fff" />
      {[33, 42, 51, 60, 69, 78, 87].map((x) => (
        <path key={x} d={`M${x} 56 V78`} stroke={P.grey} strokeWidth="1.2" />
      ))}
      {[30, 39, 56, 65, 74, 90].map((x) => (
        <rect key={x} x={x} y="56" width="5" height="13" rx="1" fill={P.ink} />
      ))}
      <rect x="26" y="80" width="5" height="18" fill={P.ink} />
      <rect x="89" y="80" width="5" height="18" fill={P.ink} />
    </Frame>
  ),
  guitar: (l) => (
    <Frame bg={P.pink} label={l}>
      <g transform="rotate(-35 60 62)">
        <rect x="56" y="10" width="8" height="52" rx="2" fill={P.brown} />
        <rect x="53" y="6" width="14" height="10" rx="3" fill={P.ink} />
        <circle cx="60" cy="72" r="20" fill={P.red} />
        <circle cx="60" cy="56" r="14" fill={P.red} />
        <circle cx="60" cy="66" r="6" fill={P.ink} />
        <rect x="52" y="82" width="16" height="4" rx="2" fill={P.ink} />
        <path d="M58 14 V84 M62 14 V84" stroke="#fff" strokeWidth=".8" />
      </g>
    </Frame>
  ),
  song: (l) => (
    <Frame bg={P.lav} label={l}>
      <path d="M44 84 V38 L84 30 V76" stroke={P.purple} strokeWidth="6" fill="none" strokeLinejoin="round" />
      <ellipse cx="37" cy="84" rx="10" ry="8" fill={P.purple} />
      <ellipse cx="77" cy="76" rx="10" ry="8" fill={P.purple} />
      <path d="M44 48 L84 40" stroke={P.purple} strokeWidth="6" />
      <circle cx="92" cy="22" r="4" fill={P.hot} />
      <circle cx="26" cy="40" r="3" fill={P.hot} />
    </Frame>
  ),
  israel: (l) => (
    <Frame bg={P.sky} label={l}>
      <rect x="22" y="32" width="2.5" height="66" rx="1" fill={P.ink} />
      <rect x="24" y="34" width="72" height="50" rx="3" fill="#fff" stroke="#D5DCEB" />
      <rect x="24" y="40" width="72" height="6" fill="#0038B8" />
      <rect x="24" y="72" width="72" height="6" fill="#0038B8" />
      <g fill="none" stroke="#0038B8" strokeWidth="2.4" transform="translate(60 59)">
        <path d="M0 -10 L8.7 5 H-8.7 Z" />
        <path d="M0 10 L8.7 -5 H-8.7 Z" />
      </g>
    </Frame>
  ),
  classroom: (l) => (
    <Frame bg={P.sky} label={l}>
      <rect x="22" y="26" width="76" height="40" rx="4" fill="#2F6B4F" stroke={P.brown} strokeWidth="3" />
      <text x="34" y="46" fill="#fff" fontSize="11" fontFamily="sans-serif">ABC</text>
      <text x="66" y="58" fill="#fff" fontSize="10" fontFamily="sans-serif">1+2</text>
      <rect x="22" y="80" width="30" height="6" rx="2" fill={P.orange} />
      <rect x="25" y="86" width="3" height="12" fill={P.brown} />
      <rect x="46" y="86" width="3" height="12" fill={P.brown} />
      <rect x="68" y="80" width="30" height="6" rx="2" fill={P.orange} />
      <rect x="71" y="86" width="3" height="12" fill={P.brown} />
      <rect x="92" y="86" width="3" height="12" fill={P.brown} />
    </Frame>
  ),
  'dining-room': (l) => (
    <Frame bg={P.pink} label={l}>
      <rect x="20" y="62" width="80" height="7" rx="3" fill={P.brown} />
      <rect x="26" y="69" width="4" height="26" fill={P.brown} />
      <rect x="90" y="69" width="4" height="26" fill={P.brown} />
      <ellipse cx="42" cy="58" rx="11" ry="4" fill="#fff" stroke={P.grey} />
      <ellipse cx="78" cy="58" rx="11" ry="4" fill="#fff" stroke={P.grey} />
      <circle cx="42" cy="55" r="4" fill={P.orange} />
      <circle cx="78" cy="55" r="4" fill={P.green} />
      <path d="M60 40 v14 M56 40 v6 q4 4 8 0 v-6" stroke={P.grey} strokeWidth="2" fill="none" />
      <path d="M20 40 l6 -14 h68 l6 14" fill={P.yellow} opacity=".55" />
    </Frame>
  ),
  forty: (l) => (
    <Frame bg="#FFEEDD" label={l}>
      <text x="60" y="78" textAnchor="middle" fontSize="54" fontWeight="800" fill={P.orange} fontFamily="Nunito Variable, sans-serif">
        40
      </text>
    </Frame>
  ),
  student: (l) => (
    <Frame bg={P.lav} label={l}>
      <rect x="62" y="58" width="22" height="28" rx="5" fill={P.orange} />
      <rect x="66" y="62" width="14" height="6" rx="2" fill="#fff" opacity=".6" />
      <Kid x={50} y={52} s={1.1} girl mood="happy" shirt={P.violet} />
      <rect x="28" y="88" width="20" height="14" rx="2" fill={P.blue} transform="rotate(-10 38 95)" />
    </Frame>
  ),
  trip: (l) => (
    <Frame bg={P.mint} label={l}>
      <rect x="18" y="46" width="84" height="38" rx="8" fill={P.yellow} />
      {[24, 42, 60, 78].map((x) => (
        <rect key={x} x={x} y="52" width="14" height="13" rx="2" fill="#fff" />
      ))}
      <rect x="18" y="72" width="84" height="4" fill={P.orange} />
      <circle cx="36" cy="86" r="7" fill={P.ink} />
      <circle cx="84" cy="86" r="7" fill={P.ink} />
      <circle cx="36" cy="86" r="2.5" fill="#fff" />
      <circle cx="84" cy="86" r="2.5" fill="#fff" />
      <path d="M86 32 l6 -10 l6 10z" fill={P.green} />
      <rect x="91" y="32" width="2" height="6" fill={P.brown} />
    </Frame>
  ),
  bathroom: (l) => (
    <Frame bg={P.sky} label={l}>
      <path d="M18 64 H102 V70 Q102 92 80 92 H40 Q18 92 18 70 Z" fill="#fff" stroke={P.grey} strokeWidth="2" />
      <rect x="28" y="92" width="5" height="8" fill={P.grey} />
      <rect x="87" y="92" width="5" height="8" fill={P.grey} />
      <path d="M90 64 V34 q0 -6 -6 -6 h-6" stroke={P.grey} strokeWidth="4" fill="none" />
      <circle cx="44" cy="58" r="6" fill="#fff" stroke={P.blue} strokeWidth="1.5" />
      <circle cx="56" cy="54" r="4" fill="#fff" stroke={P.blue} strokeWidth="1.5" />
      <circle cx="66" cy="58" r="5" fill="#fff" stroke={P.blue} strokeWidth="1.5" />
    </Frame>
  ),
  toilet: (l) => (
    <Frame bg={P.mint} label={l}>
      <rect x="62" y="26" width="26" height="34" rx="5" fill="#fff" stroke={P.grey} strokeWidth="2" />
      <rect x="68" y="32" width="8" height="4" rx="2" fill={P.grey} />
      <path d="M30 62 H88 Q88 84 62 86 L58 98 H46 L44 86 Q30 80 30 62 Z" fill="#fff" stroke={P.grey} strokeWidth="2" />
      <ellipse cx="56" cy="62" rx="26" ry="6" fill={P.sky} stroke={P.grey} strokeWidth="2" />
    </Frame>
  ),
  building: (l) => (
    <Frame bg={P.lav} label={l}>
      <rect x="36" y="18" width="48" height="84" rx="3" fill={P.violet} />
      {[26, 40, 54, 68].map((y) =>
        [42, 56, 70].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="8" height="9" rx="1.5" fill={P.yellow} />),
      )}
      <rect x="54" y="84" width="12" height="18" rx="2" fill={P.purple} />
      <rect x="20" y="100" width="80" height="4" rx="2" fill={P.grey} />
    </Frame>
  ),
  sofa: (l) => (
    <Frame bg={P.pink} label={l}>
      <rect x="22" y="48" width="76" height="26" rx="10" fill={P.green} />
      <rect x="16" y="58" width="16" height="30" rx="6" fill="#26893A" />
      <rect x="88" y="58" width="16" height="30" rx="6" fill="#26893A" />
      <rect x="30" y="68" width="60" height="18" rx="5" fill="#37B24D" />
      <path d="M60 68 V86" stroke="#26893A" strokeWidth="2" />
      <rect x="22" y="88" width="5" height="8" fill={P.brown} />
      <rect x="93" y="88" width="5" height="8" fill={P.brown} />
    </Frame>
  ),
  candy: (l) => (
    <Frame bg={P.pink} label={l}>
      <path d="M28 60 L14 46 L16 74 Z" fill={P.hot} />
      <path d="M92 60 L106 46 L104 74 Z" fill={P.hot} />
      <ellipse cx="60" cy="60" rx="32" ry="20" fill={P.hot} />
      <path d="M42 46 q6 14 0 28 M60 40 q6 20 0 40 M78 46 q6 14 0 28" stroke="#fff" strokeWidth="4" fill="none" />
    </Frame>
  ),
  flour: (l) => (
    <Frame bg="#FFF4DE" label={l}>
      <path d="M34 36 H86 L90 100 H30 Z" fill="#F4E9D8" stroke="#C9B79C" strokeWidth="2" />
      <path d="M34 36 l6 -8 h40 l6 8" fill="#E9DCC6" stroke="#C9B79C" strokeWidth="2" />
      <path d="M50 60 q10 -14 20 0 q-10 14 -20 0z" fill={P.yellow} />
      <path d="M60 54 v14" stroke="#C99A2E" strokeWidth="1.5" />
      <text x="60" y="88" textAnchor="middle" fontSize="11" fill="#8A7558" fontFamily="sans-serif" fontWeight="700">
        ✿ ✿ ✿
      </text>
    </Frame>
  ),
  balloons: (l) => (
    <Frame bg={P.lav} label={l}>
      <path d="M44 62 Q48 80 56 100 M76 56 Q72 80 62 100 M60 48 V100" stroke={P.ink} strokeWidth="1.2" fill="none" />
      <ellipse cx="44" cy="46" rx="14" ry="17" fill={P.blue} />
      <ellipse cx="76" cy="40" rx="14" ry="17" fill={P.hot} />
      <ellipse cx="60" cy="32" rx="14" ry="17" fill={P.yellow} />
      <path d="M40 38 q2 -6 6 -7" stroke="#fff" strokeWidth="2" opacity=".6" fill="none" />
    </Frame>
  ),
  gift: (l) => (
    <Frame bg={P.pink} label={l}>
      <rect x="28" y="52" width="64" height="44" rx="4" fill={P.violet} />
      <rect x="24" y="42" width="72" height="14" rx="3" fill={P.purple} />
      <rect x="55" y="42" width="10" height="54" fill={P.yellow} />
      <path d="M60 42 q-18 -18 -22 -4 q4 6 22 4 q18 2 22 -4 q-4 -14 -22 4z" fill={P.yellow} />
    </Frame>
  ),
  ribbon: (l) => (
    <Frame bg={P.pink} label={l}>
      <rect x="28" y="78" width="4" height="26" rx="2" fill={P.purple} transform="rotate(-30 30 90)" />
      <path className="anim-ribbon" d="M36 80 C 50 40, 90 90, 92 50 S 60 20, 80 18" stroke={P.hot} strokeWidth="6" fill="none" strokeLinecap="round" />
      <circle cx="80" cy="18" r="3" fill={P.hot} />
    </Frame>
  ),
  hoop: (l) => (
    <Frame bg={P.mint} label={l}>
      <circle cx="60" cy="60" r="32" fill="none" stroke={P.violet} strokeWidth="8" />
      <path d="M36 38 l8 6 M82 82 l-6 -6" stroke={P.hot} strokeWidth="8" strokeLinecap="round" />
    </Frame>
  ),
  ball: (l) => (
    <Frame bg={P.sky} label={l}>
      <circle cx="60" cy="62" r="30" fill={P.hot} />
      <path d="M38 48 q22 -10 44 0" stroke="#fff" strokeWidth="3" fill="none" opacity=".6" />
      <circle cx="48" cy="48" r="6" fill="#fff" opacity=".45" />
    </Frame>
  ),
  family: (l) => (
    <Frame bg={P.mint} label={l}>
      <Kid x={30} y={50} s={0.95} mood="happy" shirt={P.blue} />
      <Kid x={90} y={50} s={0.95} girl mood="happy" shirt={P.hot} />
      <Kid x={60} y={66} s={0.75} girl mood="funny" shirt={P.yellow} />
    </Frame>
  ),

  /* ---------- pronoun scenes ---------- */
  'pron-i': (l) => (
    <Frame bg={P.lav} label={l}>
      <Kid x={58} y={52} s={1.15} girl mood="happy" shirt={P.violet} arm="self" mark />
    </Frame>
  ),
  'pron-you': (l) => (
    <Frame bg={P.mint} label={l}>
      <Kid x={44} y={52} s={1.1} girl mood="happy" shirt={P.green} arm="forward" />
      <path d="M96 74 l6 6 M96 74 l-1 8 M96 74 l8 -1" stroke={P.ink} strokeWidth="2.5" strokeLinecap="round" />
    </Frame>
  ),
  'pron-he': (l) => (
    <Frame bg={P.sky} label={l}>
      <Kid x={60} y={52} s={1.2} mood="happy" shirt={P.blue} arm="wave" />
    </Frame>
  ),
  'pron-she': (l) => (
    <Frame bg={P.pink} label={l}>
      <Kid x={60} y={52} s={1.2} girl mood="happy" shirt={P.hot} arm="wave" />
    </Frame>
  ),
  'pron-it': (l) => (
    <Frame bg="#FFEEDD" label={l}>
      <g transform="translate(60 66)">
        <ellipse cx="0" cy="10" rx="26" ry="16" fill={P.orange} />
        <circle cx="-24" cy="-6" r="15" fill={P.orange} />
        <ellipse cx="-34" cy="-12" rx="6" ry="11" fill={P.brown} transform="rotate(25 -34 -12)" />
        <ellipse cx="-14" cy="-14" rx="6" ry="11" fill={P.brown} transform="rotate(-25 -14 -14)" />
        <circle cx="-28" cy="-6" r="2" fill={P.ink} />
        <circle cx="-19" cy="-6" r="2" fill={P.ink} />
        <ellipse cx="-24" cy="1" rx="3.5" ry="2.5" fill={P.ink} />
        <rect x="-16" y="22" width="6" height="12" rx="3" fill={P.orange} />
        <rect x="10" y="22" width="6" height="12" rx="3" fill={P.orange} />
        <path d="M24 4 q12 -10 8 -18" stroke={P.orange} strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
    </Frame>
  ),
  'pron-we': (l) => (
    <Frame bg={P.mint} label={l}>
      <ellipse cx="60" cy="64" rx="52" ry="38" fill="none" stroke={P.green} strokeWidth="2.5" strokeDasharray="6 5" />
      <Kid x={30} y={58} s={0.85} mood="happy" shirt={P.blue} />
      <Kid x={60} y={54} s={0.95} girl mood="happy" shirt={P.violet} arm="self" mark />
      <Kid x={90} y={58} s={0.85} girl mood="happy" shirt={P.hot} />
    </Frame>
  ),
  'pron-they': (l) => (
    <Frame bg={P.lav} label={l}>
      <ellipse cx="78" cy="62" rx="34" ry="34" fill="none" stroke={P.violet} strokeWidth="2.5" strokeDasharray="6 5" />
      <Kid x={66} y={58} s={0.8} mood="happy" shirt={P.blue} />
      <Kid x={92} y={58} s={0.8} girl mood="happy" shirt={P.green} />
      <Kid x={24} y={62} s={0.72} girl mood="happy" shirt={P.violet} arm="forward" />
    </Frame>
  ),

  /* ---------- track icons ---------- */
  'track-vocab': (l) => (
    <Frame bg="#FFEEDD" label={l}>
      <rect x="30" y="34" width="50" height="62" rx="8" fill="#fff" stroke={P.orange} strokeWidth="3" transform="rotate(-10 55 65)" />
      <rect x="42" y="26" width="50" height="62" rx="8" fill={P.orange} transform="rotate(8 67 57)" />
      <text x="66" y="64" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff" fontFamily="Nunito Variable, sans-serif" transform="rotate(8 67 57)">
        Aa
      </text>
    </Frame>
  ),
  'track-listening': (l) => (
    <Frame bg={P.sky} label={l}>
      <path d="M32 70 V60 a28 28 0 0 1 56 0 V70" stroke={P.blue} strokeWidth="7" fill="none" strokeLinecap="round" />
      <rect x="24" y="64" width="16" height="26" rx="7" fill={P.blue} />
      <rect x="80" y="64" width="16" height="26" rx="7" fill={P.blue} />
      <path d="M52 50 q4 4 0 8 M58 46 q8 8 0 16" stroke={P.violet} strokeWidth="3" fill="none" strokeLinecap="round" />
    </Frame>
  ),
  'track-pronouns': (l) => (
    <Frame bg={P.mint} label={l}>
      <Kid x={42} y={54} s={0.85} girl mood="happy" shirt={P.violet} />
      <Kid x={78} y={54} s={0.85} mood="happy" shirt={P.blue} />
      <rect x="44" y="92" width="32" height="14" rx="7" fill={P.green} />
      <text x="60" y="103" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff" fontFamily="sans-serif">
        WE
      </text>
    </Frame>
  ),
  'track-grammar': (l) => (
    <Frame bg={P.lav} label={l}>
      <rect x="18" y="30" width="26" height="22" rx="6" fill="#FFEADB" stroke="#C2410C" strokeWidth="2" />
      <text x="31" y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#C2410C" fontFamily="sans-serif">am</text>
      <rect x="47" y="50" width="26" height="22" rx="6" fill="#DCEAFE" stroke="#1D5FB0" strokeWidth="2" />
      <text x="60" y="66" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1D5FB0" fontFamily="sans-serif">is</text>
      <rect x="76" y="70" width="26" height="22" rx="6" fill="#D9F6E6" stroke="#18794A" strokeWidth="2" />
      <text x="89" y="86" textAnchor="middle" fontSize="11" fontWeight="800" fill="#18794A" fontFamily="sans-serif">are</text>
    </Frame>
  ),
  'track-reading': (l) => (
    <Frame bg={P.pink} label={l}>
      <path d="M60 40 Q40 30 22 36 V88 Q40 82 60 92 Q80 82 98 88 V36 Q80 30 60 40Z" fill="#fff" stroke={P.violet} strokeWidth="3" />
      <path d="M60 40 V92" stroke={P.violet} strokeWidth="3" />
      <path d="M30 50 h20 M30 58 h20 M30 66 h16 M70 50 h20 M70 58 h20 M70 66 h14" stroke={P.grey} strokeWidth="2.5" strokeLinecap="round" />
    </Frame>
  ),
  'track-writing': (l) => (
    <Frame bg={P.mint} label={l}>
      <rect x="26" y="28" width="56" height="70" rx="6" fill="#fff" stroke={P.green} strokeWidth="3" />
      <path d="M36 46 h36 M36 58 h36 M36 70 h24" stroke={P.grey} strokeWidth="3" strokeLinecap="round" />
      <g transform="rotate(35 84 66)">
        <rect x="78" y="34" width="12" height="50" rx="3" fill={P.yellow} />
        <path d="M78 84 l6 12 l6 -12z" fill="#F4D6A8" />
        <path d="M82 92 l2 4 l2 -4z" fill={P.ink} />
      </g>
    </Frame>
  ),
  'track-mistakes': (l) => (
    <Frame bg="#FFF1D1" label={l}>
      <circle cx="54" cy="56" r="22" fill="#fff" stroke={P.orange} strokeWidth="5" />
      <path d="M70 72 L92 94" stroke={P.orange} strokeWidth="8" strokeLinecap="round" />
      <path d="M46 56 l6 6 l12 -12" stroke={P.green} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Frame>
  ),
  'track-exam': (l) => (
    <Frame bg={P.lav} label={l}>
      <path d="M44 24 h32 v20 a16 16 0 0 1 -32 0z" fill={P.yellow} />
      <path d="M44 30 h-10 q0 14 12 16 M76 30 h10 q0 14 -12 16" stroke={P.yellow} strokeWidth="4" fill="none" />
      <rect x="56" y="58" width="8" height="16" fill={P.yellow} />
      <rect x="42" y="74" width="36" height="10" rx="3" fill={P.violet} />
      <path d="M60 30 l3 6 l6 1 l-4.5 4 l1 6 l-5.5 -3 l-5.5 3 l1 -6 l-4.5 -4 l6 -1z" fill="#fff" />
    </Frame>
  ),
};

const MOODS: Mood[] = ['happy', 'sad', 'tired', 'hungry', 'cold', 'wet', 'angry', 'thirsty', 'funny'];

function kidScene(who: string, mood: Mood, label?: string) {
  const shirt = { i: P.violet, he: P.blue, she: P.hot, they: P.green, we: P.orange }[who] ?? P.violet;
  const bg = mood === 'cold' || mood === 'wet' ? P.sky : mood === 'angry' ? '#FFE4E9' : mood === 'tired' ? P.lav : P.mint;
  if (who === 'they' || who === 'we') {
    return (
      <Frame bg={bg} label={label}>
        {mood === 'wet' && <path d="M20 22 h80" stroke={P.blue} strokeWidth="0" />}
        <Kid x={38} y={56} s={0.95} girl mood={mood} shirt={shirt} arm={who === 'we' ? 'self' : 'down'} mark={who === 'we'} />
        <Kid x={82} y={56} s={0.95} girl={who === 'they'} mood={mood} shirt={who === 'we' ? P.blue : P.violet} />
      </Frame>
    );
  }
  return (
    <Frame bg={bg} label={label}>
      <Kid x={58} y={54} s={1.2} girl={who !== 'he'} mood={mood} shirt={shirt} arm={who === 'i' ? 'self' : 'down'} mark={who === 'i'} />
    </Frame>
  );
}

export function hasIllustration(key?: string): boolean {
  if (!key) return false;
  if (SCENES[key]) return true;
  const m = /^kid-(i|he|she|they|we)-(\w+)$/.exec(key);
  return !!m && MOODS.includes(m[2] as Mood);
}

export function Illustration({ name, label, className = 'h-24 w-24' }: { name: string; label?: string; className?: string }) {
  const m = /^kid-(i|he|she|they|we)-(\w+)$/.exec(name);
  const content = m ? kidScene(m[1], m[2] as Mood, label) : SCENES[name]?.(label);
  if (!content) return null;
  return <div className={`shrink-0 ${className}`}>{content}</div>;
}

export const ILLUSTRATION_KEYS = Object.keys(SCENES);
