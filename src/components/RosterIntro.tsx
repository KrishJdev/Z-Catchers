'use client';

import React from 'react';
import { FoxMascot, type FoxMascotState } from '@/components/FoxMascot';

export interface RosterIntroProps {
  foxState: FoxMascotState;
  summary: string;
}

/**
 * Shared Roster heading block pairing the contextual Sleepy Fox mascot
 * with the community status summary line and `tour-roster-intro` target.
 */
export function RosterIntro({ foxState, summary }: RosterIntroProps) {
  return (
    <div data-tour="tour-roster-intro" className="inline-flex items-center gap-2.5 rounded-xl py-1 pr-2">
      <span aria-hidden="true">
        <FoxMascot state={foxState} size={32} />
      </span>
      <div>
        <h1 className="text-lg font-bold leading-tight tracking-tight md:text-2xl">Roster</h1>
        <p className="text-sm tabular-nums text-cream-secondary">{summary}</p>
      </div>
    </div>
  );
}
