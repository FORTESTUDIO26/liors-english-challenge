import type { ReactNode } from 'react';
import { Kid } from '../../components/illustrations/Kid';
import { Illustration } from '../../components/illustrations/Illustration';
import { Mascot } from '../../components/illustrations/Mascot';
import { useApp } from '../../hooks/useApp';

/**
 * Extra illustrations for the lessons only, drawn in the same flat style
 * (120×120, soft circle background, the app's Kid character and palette).
 * Any other key falls back to the app's existing illustrations.
 */

const C = {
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
  ink: '#2B2440',
  grey: '#C9C5DA',
};

function Frame({ bg = C.lav, label, children }: { bg?: string; label?: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 120 120" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className="h-full w-full">
      <circle cx="60" cy="60" r="56" fill={bg} />
      {children}
    </svg>
  );
}

function Ball({ r, fill, x = 60, y = 64 }: { r: number; fill: string; x?: number; y?: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y + r + 4} rx={r * 0.9} ry={r * 0.18} fill={C.ink} opacity=".12" />
      <circle cx={x} cy={y} r={r} fill={fill} />
      <path d={`M${x - r} ${y} Q${x} ${y + r * 0.5} ${x + r} ${y}`} stroke="#fff" strokeOpacity=".55" strokeWidth={Math.max(1.5, r / 9)} fill="none" />
      <circle cx={x - r * 0.38} cy={y - r * 0.4} r={r * 0.16} fill="#fff" opacity=".55" />
    </g>
  );
}

function Book({ x, y, color, rot = 0 }: { x: number; y: number; color: string; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x="-12" y="-16" width="24" height="32" rx="3" fill={color} />
      <rect x="-12" y="-16" width="5" height="32" rx="2" fill={C.ink} opacity=".18" />
      <rect x="-3" y="-9" width="11" height="3" rx="1.5" fill="#fff" opacity=".8" />
    </g>
  );
}

const SCENES: Record<string, (label?: string) => ReactNode> = {
  'lesson-ball': (l) => (
    <Frame bg={C.lav} label={l}>
      <Ball r={22} fill={C.grey} />
      <text x="60" y="70" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff" fontFamily="sans-serif">
        ?
      </text>
    </Frame>
  ),
  'lesson-ball-red': (l) => (
    <Frame bg={C.pink} label={l}>
      <Ball r={24} fill={C.red} />
    </Frame>
  ),
  'lesson-ball-blue': (l) => (
    <Frame bg={C.sky} label={l}>
      <Ball r={24} fill={C.blue} />
    </Frame>
  ),
  'lesson-ball-big': (l) => (
    <Frame bg={C.mint} label={l}>
      <Ball r={34} fill={C.orange} y={58} />
    </Frame>
  ),
  'lesson-ball-small': (l) => (
    <Frame bg={C.mint} label={l}>
      <Ball r={11} fill={C.orange} y={78} />
    </Frame>
  ),
  'lesson-tall': (l) => (
    <Frame bg={C.sky} label={l}>
      <path d="M96 22 V98" stroke={C.ink} strokeOpacity=".25" strokeWidth="2" strokeDasharray="4 4" />
      <Kid x={60} y={34} s={1.3} mood="happy" shirt={C.blue} />
    </Frame>
  ),
  'lesson-short': (l) => (
    <Frame bg={C.sky} label={l}>
      <path d="M96 22 V98" stroke={C.ink} strokeOpacity=".25" strokeWidth="2" strokeDasharray="4 4" />
      <Kid x={60} y={70} s={0.62} mood="happy" shirt={C.blue} />
    </Frame>
  ),
  'lesson-fast': (l) => (
    <Frame bg={C.mint} label={l}>
      <g stroke={C.green} strokeWidth="3" strokeLinecap="round">
        <path d="M12 46 h20 M8 60 h24 M14 74 h18" />
      </g>
      <g transform="rotate(-8 64 60)">
        <Kid x={66} y={50} s={1} girl mood="happy" shirt={C.hot} arm="forward" />
      </g>
    </Frame>
  ),
  'lesson-slow': (l) => (
    <Frame bg={C.mint} label={l}>
      <g transform="translate(60 74)">
        <ellipse cx="0" cy="12" rx="30" ry="6" fill={C.green} opacity=".35" />
        <path d="M-26 10 Q-26 0 -12 0 H14 Q24 0 24 10 Z" fill="#E9C46A" />
        <circle cx="2" cy="-8" r="16" fill={C.orange} />
        <path d="M2 -8 m-9 0 a9 9 0 1 0 9 -9 a5 5 0 1 0 5 5" stroke="#B35C12" strokeWidth="2.5" fill="none" />
        <path d="M-22 2 l-4 -14 M-16 2 l0 -14" stroke="#E9C46A" strokeWidth="3" strokeLinecap="round" />
        <circle cx="-26" cy="-13" r="2.5" fill={C.ink} />
        <circle cx="-16" cy="-13" r="2.5" fill={C.ink} />
      </g>
    </Frame>
  ),
  'lesson-strong': (l) => (
    <Frame bg={C.lav} label={l}>
      <Kid x={60} y={56} s={1.05} mood="happy" shirt={C.violet} arm="up" />
      <g transform="translate(60 22)">
        <rect x="-34" y="-3" width="68" height="6" rx="3" fill={C.ink} />
        <rect x="-40" y="-11" width="9" height="22" rx="3" fill={C.ink} />
        <rect x="31" y="-11" width="9" height="22" rx="3" fill={C.ink} />
      </g>
    </Frame>
  ),
  'lesson-weak': (l) => (
    <Frame bg={C.lav} label={l}>
      <Kid x={60} y={52} s={1.05} mood="tired" shirt={C.violet} arm="down" />
      <g transform="translate(60 104)">
        <rect x="-34" y="-3" width="68" height="6" rx="3" fill={C.ink} />
        <rect x="-40" y="-11" width="9" height="22" rx="3" fill={C.ink} />
        <rect x="31" y="-11" width="9" height="22" rx="3" fill={C.ink} />
      </g>
    </Frame>
  ),
  'lesson-they-girls': (l) => (
    <Frame bg={C.pink} label={l}>
      <Kid x={38} y={56} s={0.95} girl mood="happy" shirt={C.hot} />
      <Kid x={82} y={56} s={0.95} girl mood="happy" shirt={C.violet} />
    </Frame>
  ),
  'lesson-they-boys': (l) => (
    <Frame bg={C.sky} label={l}>
      <Kid x={38} y={52} s={1} mood="happy" shirt={C.blue} />
      <Kid x={82} y={52} s={1} mood="happy" shirt={C.green} />
    </Frame>
  ),
  'lesson-books': (l) => (
    <Frame bg="#FFF1D1" label={l}>
      <Book x={38} y={66} color={C.blue} rot={-10} />
      <Book x={60} y={62} color={C.hot} />
      <Book x={82} y={66} color={C.green} rot={10} />
    </Frame>
  ),
  'lesson-you-group': (l) => (
    <Frame bg={C.mint} label={l}>
      <ellipse cx="82" cy="62" rx="30" ry="32" fill="none" stroke={C.green} strokeWidth="2.5" strokeDasharray="6 5" />
      <Kid x={26} y={60} s={0.78} girl mood="happy" shirt={C.violet} arm="forward" />
      <Kid x={70} y={58} s={0.72} mood="happy" shirt={C.blue} />
      <Kid x={94} y={58} s={0.72} girl mood="happy" shirt={C.hot} />
    </Frame>
  ),
};

export const LESSON_ART_KEYS = Object.keys(SCENES);

/** "We": the companion star and a friend inside one group circle */
function WeWithMascot({ className, label }: { className: string; label?: string }) {
  const { profile } = useApp();
  return (
    <div className={`relative shrink-0 ${className}`} role={label ? 'img' : undefined} aria-label={label}>
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full" aria-hidden>
        <circle cx="60" cy="60" r="56" fill={C.mint} />
        <ellipse cx="60" cy="64" rx="50" ry="36" fill="none" stroke={C.green} strokeWidth="2.5" strokeDasharray="6 5" />
        <Kid x={80} y={56} s={0.9} girl mood="happy" shirt={C.hot} />
      </svg>
      <Mascot theme={profile?.theme} mood="cheer" className="absolute left-[10%] top-[24%] h-[52%] w-[52%]" />
    </div>
  );
}

export function LessonArt({ name, label, className = 'h-24 w-24' }: { name: string; label?: string; className?: string }) {
  if (name === 'lesson-we-mascot') return <WeWithMascot className={className} label={label} />;
  const scene = SCENES[name];
  if (scene) return <div className={`shrink-0 ${className}`}>{scene(label)}</div>;
  return <Illustration name={name} label={label} className={className} />;
}
