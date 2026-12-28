import React from 'react';
import { TEAMS, type TeamId } from '../data/tixoraData';

interface TeamCrestProps {
  teamId: TeamId;
  size?: number;
  className?: string;
}

export const TeamCrest: React.FC<TeamCrestProps> = ({ teamId, size = 32, className = '' }) => {
  const team = TEAMS[teamId];
  const isIndia = teamId === 'IND';

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full shrink-0 select-none overflow-hidden shadow-md ${className}`}
      style={{
        width: size,
        height: size,
        background: isIndia
          ? 'radial-gradient(circle at 30% 25%, #2563EB, #0B1E5B)'
          : `radial-gradient(circle at 30% 25%, ${team.primary}, ${team.secondary})`,
        border: `1.5px solid ${team.accent}99`,
        boxShadow: `0 0 14px ${team.primary}66`,
      }}
      title={team.name}
    >
      {/* Subtle diagonal gloss */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 48%)',
        }}
      />

      {/* Tricolor top arc for Team India */}
      {isIndia && (
        <div
          className="absolute inset-x-0 top-0 h-[4px]"
          style={{
            background: 'linear-gradient(90deg, #FF9933 0%, #FFFFFF 50%, #138808 100%)',
          }}
        />
      )}

      <svg
        width={size * 0.72}
        height={size * 0.72}
        viewBox="0 0 24 24"
        fill="none"
        className="relative z-10 opacity-75"
      >
        {(teamId === 'RCB' || teamId === 'CSK' || teamId === 'PBKS') && (
          <path
            d="M12 2.5L15.2 7.5L19.5 6L17.5 11.5L19 16L12 21.5L5 16L6.5 11.5L4.5 6L8.8 7.5L12 2.5Z"
            stroke={team.accent}
            strokeWidth="1.5"
            fill="rgba(255,255,255,0.08)"
          />
        )}
        {(teamId === 'MI' || teamId === 'IND') && (
          <>
            <circle cx="12" cy="12" r="7.5" stroke={team.accent} strokeWidth="1.5" />
            <path
              d="M12 4.5V19.5M4.5 12H19.5"
              stroke={team.accent}
              strokeWidth="1.1"
              opacity="0.65"
            />
          </>
        )}
        {(teamId === 'DC' || teamId === 'KKR' || teamId === 'GT' || teamId === 'LSG') && (
          <path
            d="M12 3L20 7.5V14C20 18.2 16.5 20.5 12 21.8C7.5 20.5 4 18.2 4 14V7.5L12 3Z"
            stroke={team.accent}
            strokeWidth="1.5"
            fill="rgba(255,255,255,0.08)"
          />
        )}
        {(teamId === 'GG' || teamId === 'SRH' || teamId === 'AUS' || teamId === 'ZIM') && (
          <path
            d="M4 17L9 6L14 12L17 7L20 17H4Z"
            stroke={team.accent}
            strokeWidth="1.5"
            fill="rgba(255,255,255,0.1)"
          />
        )}
        {(teamId === 'UPW' || teamId === 'RR' || teamId === 'TBD') && (
          <path
            d="M12 3L18.5 8L15 20H9L5.5 8L12 3Z"
            stroke={team.accent}
            strokeWidth="1.5"
            fill="rgba(255,255,255,0.1)"
          />
        )}
      </svg>

      <span
        className="absolute font-display font-extrabold tracking-tighter text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]"
        style={{
          fontSize:
            team.monogram.length >= 4 ? Math.max(7, size * 0.22) : Math.max(8, size * 0.27),
        }}
      >
        {team.monogram}
      </span>
    </div>
  );
};
