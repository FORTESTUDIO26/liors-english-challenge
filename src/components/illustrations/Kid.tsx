/** Reusable original kid character for illustrations (flat style). */
export type Mood = 'happy' | 'sad' | 'tired' | 'hungry' | 'cold' | 'wet' | 'angry' | 'thirsty' | 'funny' | 'neutral';

interface KidProps {
  x: number;
  y: number;
  s?: number;
  girl?: boolean;
  mood?: Mood;
  shirt?: string;
  skin?: string;
  hair?: string;
  /** arm pose */
  arm?: 'down' | 'self' | 'forward' | 'wave' | 'up';
  mark?: boolean;
}

export function Kid({ x, y, s = 1, girl = false, mood = 'happy', shirt = '#7957D5', skin = '#F5C9A6', hair = '#4A2E25', arm = 'down', mark }: KidProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {mark && <circle cx="0" cy="8" r="34" fill="none" stroke="#FFB020" strokeWidth="3" strokeDasharray="5 5" />}
      {/* body */}
      <path d="M-18 46 Q-18 18 0 18 Q18 18 18 46 Z" fill={shirt} />
      {mood === 'cold' && <rect x="-14" y="16" width="28" height="7" rx="3.5" fill="#E8590C" />}
      {/* arms */}
      {arm === 'down' && (
        <>
          <path d="M-16 26 Q-24 36 -22 44" stroke={shirt} strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M16 26 Q24 36 22 44" stroke={shirt} strokeWidth="7" strokeLinecap="round" fill="none" />
        </>
      )}
      {arm === 'self' && (
        <>
          <path d="M-16 26 Q-24 36 -22 44" stroke={shirt} strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M16 26 Q22 34 6 32" stroke={shirt} strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="4" cy="32" r="4.5" fill={skin} />
        </>
      )}
      {arm === 'forward' && (
        <>
          <path d="M-16 26 Q-24 36 -22 44" stroke={shirt} strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M16 26 L32 24" stroke={shirt} strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="36" cy="24" r="4.5" fill={skin} />
          <path d="M40 24 L46 24" stroke={skin} strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {arm === 'wave' && (
        <>
          <path d="M-16 26 Q-24 36 -22 44" stroke={shirt} strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M16 26 Q26 18 26 6" stroke={shirt} strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="26" cy="3" r="4.5" fill={skin} />
        </>
      )}
      {arm === 'up' && (
        <>
          <path d="M-16 26 Q-26 18 -26 6" stroke={shirt} strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M16 26 Q26 18 26 6" stroke={shirt} strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="-26" cy="3" r="4.5" fill={skin} />
          <circle cx="26" cy="3" r="4.5" fill={skin} />
        </>
      )}
      {/* head */}
      {girl && <path d="M-15 -4 Q-24 18 -16 26 L-10 4 Z" fill={hair} />}
      {girl && <path d="M15 -4 Q24 18 16 26 L10 4 Z" fill={hair} />}
      <circle cx="0" cy="0" r="16" fill={skin} />
      {girl ? (
        <path d="M-16 -1 Q-16 -18 0 -18 Q16 -18 16 -1 Q8 -9 -2 -8 Q-10 -8 -16 -1 Z" fill={hair} />
      ) : (
        <path d="M-16 -2 Q-15 -18 0 -17 Q15 -18 16 -2 Q10 -10 0 -9 Q-10 -10 -16 -2 Z" fill={hair} />
      )}
      {girl && <circle cx="13" cy="-12" r="4" fill="#FF6FA8" />}
      <Face mood={mood} />
      {/* mood extras */}
      {mood === 'wet' && (
        <g fill="#4DABF7">
          <path d="M-22 -24 q3 6 0 8 q-3 -2 0 -8z" />
          <path d="M20 -28 q3 6 0 8 q-3 -2 0 -8z" />
          <path d="M-4 -30 q3 6 0 8 q-3 -2 0 -8z" />
        </g>
      )}
      {mood === 'cold' && (
        <g stroke="#4DABF7" strokeWidth="2" strokeLinecap="round">
          <path d="M-24 -6 l-6 -2 M-24 2 l-7 0 M24 -6 l6 -2 M24 2 l7 0" />
        </g>
      )}
      {mood === 'tired' && (
        <text x="16" y="-16" fontSize="11" fontWeight="700" fill="#7957D5" fontFamily="sans-serif">
          z z
        </text>
      )}
      {mood === 'thirsty' && (
        <g transform="translate(24 10)">
          <path d="M-5 -8 L5 -8 L4 8 L-4 8 Z" fill="#D0EBFF" stroke="#4DABF7" strokeWidth="1.5" />
        </g>
      )}
      {mood === 'hungry' && (
        <g transform="translate(26 -18)">
          <ellipse cx="0" cy="0" rx="12" ry="9" fill="#fff" stroke="#C9C2E8" />
          <circle cx="0" cy="0" r="5" fill="#F59F00" />
          <circle cx="0" cy="0" r="2" fill="#E8590C" />
        </g>
      )}
      {mood === 'angry' && (
        <g stroke="#E03131" strokeWidth="2" strokeLinecap="round">
          <path d="M18 -20 l5 -5 M22 -16 l6 -2 M14 -24 l1 -6" />
        </g>
      )}
    </g>
  );
}

function Face({ mood }: { mood: Mood }) {
  const eye = '#2B2440';
  switch (mood) {
    case 'sad':
      return (
        <g>
          <circle cx="-6" cy="0" r="2" fill={eye} />
          <circle cx="6" cy="0" r="2" fill={eye} />
          <path d="M-6 10 Q0 5 6 10" stroke={eye} strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M-7 4 q1.5 4 0 5 q-1.5 -1 0 -5z" fill="#4DABF7" />
        </g>
      );
    case 'tired':
      return (
        <g stroke={eye} strokeWidth="2" strokeLinecap="round" fill="none">
          <path d="M-9 0 h6 M3 0 h6" />
          <ellipse cx="0" cy="9" rx="3" ry="2.5" fill={eye} stroke="none" />
        </g>
      );
    case 'angry':
      return (
        <g>
          <path d="M-10 -5 l7 3 M10 -5 l-7 3" stroke={eye} strokeWidth="2" strokeLinecap="round" />
          <circle cx="-6" cy="1" r="2" fill={eye} />
          <circle cx="6" cy="1" r="2" fill={eye} />
          <path d="M-5 10 h10" stroke={eye} strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'cold':
      return (
        <g>
          <circle cx="-6" cy="-1" r="2" fill={eye} />
          <circle cx="6" cy="-1" r="2" fill={eye} />
          <path d="M-6 9 l3 -2 l3 2 l3 -2 l3 2" stroke={eye} strokeWidth="1.8" fill="none" strokeLinejoin="round" />
          <circle cx="-10" cy="5" r="2.5" fill="#FF8FA3" opacity=".6" />
          <circle cx="10" cy="5" r="2.5" fill="#FF8FA3" opacity=".6" />
        </g>
      );
    case 'hungry':
      return (
        <g>
          <circle cx="-6" cy="-1" r="2" fill={eye} />
          <circle cx="6" cy="-1" r="2" fill={eye} />
          <ellipse cx="0" cy="9" rx="4" ry="3.5" fill={eye} />
          <path d="M3 10 q2 4 -1 6" stroke="#4DABF7" strokeWidth="1.5" fill="none" />
        </g>
      );
    case 'thirsty':
      return (
        <g>
          <circle cx="-6" cy="-1" r="2" fill={eye} />
          <circle cx="6" cy="-1" r="2" fill={eye} />
          <path d="M-4 9 q4 -3 8 0" stroke={eye} strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M-1 10 q1 4 2 0" fill="#FF6B81" />
        </g>
      );
    case 'funny':
      return (
        <g>
          <path d="M-9 -1 q3 -3 6 0 M3 -1 q3 -3 6 0" stroke={eye} strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M-7 5 Q0 15 7 5 Z" fill={eye} />
          <path d="M-3 9 Q0 12 3 9" fill="#FF6B81" />
        </g>
      );
    case 'neutral':
      return (
        <g>
          <circle cx="-6" cy="-1" r="2" fill={eye} />
          <circle cx="6" cy="-1" r="2" fill={eye} />
          <path d="M-4 8 h8" stroke={eye} strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'wet':
    case 'happy':
    default:
      return (
        <g>
          <circle cx="-6" cy="-1" r="2" fill={eye} />
          <circle cx="6" cy="-1" r="2" fill={eye} />
          <path d="M-7 6 Q0 13 7 6" stroke={eye} strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <circle cx="-10" cy="4" r="2.5" fill="#FF8FA3" opacity=".5" />
          <circle cx="10" cy="4" r="2.5" fill="#FF8FA3" opacity=".5" />
        </g>
      );
  }
}
