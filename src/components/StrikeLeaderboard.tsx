import React, { useMemo, useState } from 'react';
import type { Member } from '@/lib/db';

function LeaderboardAvatar({ member }: { member: Member }) {
  const [failed, setFailed] = useState(false);
  const style = 'h-8 w-8 shrink-0 rounded-full bg-night-elevated';
  return member.avatar_url && !failed ? (
    <img src={member.avatar_url} alt="" loading="lazy" className={style + ' object-cover'}
      onError={() => setFailed(true)} />
  ) : (
    <span aria-hidden="true" className={style + ' grid place-items-center text-xs font-semibold text-cream-secondary'}>
      {Array.from(member.discord_username.trim())[0]?.toUpperCase() || '?'}
    </span>
  );
}

function monthlyStrikes(member: Member) {
  if (member.strike_counts_unavailable) return null;
  const counts = [member.strikes_used, member.strikes_count].filter(
    (value): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 0
  );
  return counts.length ? Math.max(...counts) : null;
}

export function rankByStrikes(members: Member[], mostFirst = false) {
  const rows = members.map(member => ({ member, count: monthlyStrikes(member) }));
  rows.sort((a, b) =>
    (a.count ?? Infinity) - (b.count ?? Infinity) ||
    a.member.discord_username.localeCompare(b.member.discord_username) ||
    a.member.id.localeCompare(b.member.id)
  );

  let rank = 0;
  const ranked = rows.map(({ member, count }, index) => {
    if (count !== rows[index - 1]?.count) rank = index + 1;
    return { member, count, rank: count === null ? null : rank };
  });
  // Reverse score groups while retaining alphabetical ties and unranked rows at the end.
  if (mostFirst) ranked.sort((a, b) => (b.rank ?? 0) - (a.rank ?? 0));
  return ranked;
}

interface Props {
  members: Member[];
  viewerId?: string;
  onOpenProfile: (id: string) => void;
}

export function StrikeLeaderboard({ members, viewerId, onOpenProfile }: Props) {
  const [mostFirst, setMostFirst] = useState(false);
  const rows = useMemo(() => rankByStrikes(members, mostFirst), [members, mostFirst]);

  return (
    <section aria-label="Strike leaderboard" className="rounded-2xl border border-night-border bg-night-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h2 className="font-semibold text-cream-primary">Monthly strikes</h2>
          <p className="mt-1 text-xs text-cream-secondary">
            Fewer strikes earn a higher rank. Each member&apos;s month starts at local midnight.
          </p>
        </div>
        <select
          aria-label="Sort by strikes"
          value={mostFirst ? 'most' : 'fewest'}
          onChange={event => setMostFirst(event.target.value === 'most')}
          className="min-h-[44px] rounded-xl border border-night-border bg-night-elevated px-3 text-sm text-cream-primary focus-visible:ring-2 focus-visible:ring-status-amber"
        >
          <option value="fewest">Fewest first</option>
          <option value="most">Most first</option>
        </select>
      </div>
      <ul className="divide-y divide-night-border border-t border-night-border">
        {rows.map(({ member, rank, count }) => (
          <li key={member.id}>
            <button
              type="button"
              onClick={() => onOpenProfile(member.id)}
              className="flex min-h-[52px] w-full items-center gap-2 px-3 text-left text-sm text-cream-primary hover:bg-night-elevated focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-status-amber sm:gap-4 sm:px-5"
            >
              <span className="min-w-9 font-semibold tabular-nums text-status-amber">
                {rank === null ? '—' : '#' + rank}
              </span>
              <LeaderboardAvatar key={member.avatar_url} member={member} />
              <span className="truncate">{member.discord_username}</span>
              {member.id === viewerId && <span className="text-xs text-status-amber">You</span>}
              <span className="ml-auto shrink-0 tabular-nums text-cream-secondary">
                {count === null ? 'Unavailable' : count + (count === 1 ? ' strike' : ' strikes')}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
