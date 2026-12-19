import type { ThemeId } from '../../types';

/**
 * "Nova" – the friendly star companion. Accessory changes with the theme:
 * gym → ribbon, space → orbit ring, sports → headband & ball.
 */
export function Mascot({
  theme = 'gym',
  mood = 'happy',
  className = 'h-20 w-20',
  float = false,
}: {
  theme?: ThemeId;
  mood?: 'happy' | 'cheer' | 'think' | 'calm';
  className?: string;
  float?: boolean;
}) {
  const body = theme === 'space' ? '#FFD166' : theme === 'sports' ? '#FFC94D' : '#FFC2DA';
  const stroke = theme === 'space' ? '#E0A800' : theme === 'sports' ? '#D99A00' : '#F27BAA';
  return (
    <div className={`${className} ${float ? 'anim-float' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 120 120" className="h-full w-full overflow-visible">
        {theme === 'gym' && (
          <path
            className="anim-ribbon"
            d="M88 78 C 112 70, 112 40, 96 34 S 70 46, 84 20"
            stroke="#7957D5"
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
          />
        )}
        {theme === 'space' && <ellipse cx="60" cy="66" rx="56" ry="14" fill="none" stroke="#7C8CF8" strokeWidth="4" transform="rotate(-12 60 66)" />}
        <path
          d="M60 10 L73 42 L108 44 L81 66 L90 100 L60 81 L30 100 L39 66 L12 44 L47 42 Z"
          fill={body}
          stroke={stroke}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {theme === 'space' && <path d="M60 81 L30 100" stroke="#7C8CF8" strokeWidth="4" opacity="0" />}
        {theme === 'sports' && <path d="M36 46 Q60 36 84 46" stroke="#13805F" strokeWidth="6" fill="none" strokeLinecap="round" />}
        {/* face */}
        {mood === 'think' ? (
          <>
            <circle cx="50" cy="56" r="3.5" fill="#2B2440" />
            <circle cx="70" cy="56" r="3.5" fill="#2B2440" />
            <path d="M54 68 h12" stroke="#2B2440" strokeWidth="3" strokeLinecap="round" />
          </>
        ) : mood === 'cheer' ? (
          <>
            <path d="M45 56 q5 -6 10 0 M65 56 q5 -6 10 0" stroke="#2B2440" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M50 64 Q60 78 70 64 Z" fill="#2B2440" />
          </>
        ) : (
          <>
            <circle cx="50" cy="56" r="3.5" fill="#2B2440" />
            <circle cx="70" cy="56" r="3.5" fill="#2B2440" />
            <path d="M51 65 Q60 73 69 65" stroke="#2B2440" strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        )}
        <circle cx="42" cy="64" r="4" fill="#FF6FA8" opacity=".45" />
        <circle cx="78" cy="64" r="4" fill="#FF6FA8" opacity=".45" />
        {theme === 'sports' && (
          <g transform="translate(98 92)">
            <circle r="11" fill="#fff" stroke="#2B2440" strokeWidth="2" />
            <path d="M0 -5 l5 3.5 l-2 5.5 h-6 l-2 -5.5z" fill="#2B2440" />
          </g>
        )}
        {theme === 'space' && <circle cx="100" cy="20" r="4" fill="#FFD166" />}
      </svg>
    </div>
  );
}

/** Medal for achievements & round completion */
export function Medal({ className = 'h-16 w-16', tone = 'gold' }: { className?: string; tone?: 'gold' | 'silver' | 'violet' }) {
  const c = tone === 'gold' ? ['#FFC94D', '#E0A800'] : tone === 'silver' ? ['#E5E7F0', '#A9AEC2'] : ['#B9A4F5', '#7957D5'];
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M20 4 h10 l6 18 h-10z" fill="#FF6FA8" />
      <path d="M44 4 h-10 l-6 18 h10z" fill="#7957D5" />
      <circle cx="32" cy="40" r="18" fill={c[0]} stroke={c[1]} strokeWidth="3" />
      <path d="M32 30 l3.2 6.4 l7 1 l-5.1 5 l1.2 7 l-6.3 -3.3 l-6.3 3.3 l1.2 -7 l-5.1 -5 l7 -1z" fill="#fff" />
    </svg>
  );
}
