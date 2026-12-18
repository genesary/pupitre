import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';

import { leaderboard } from '@pupitre/core/lib/api';
import type { LeaderboardEntry } from '@pupitre/core/lib/api-types';
import { UserAvatar } from '@pupitre/core/components/UserAvatar';
import { LoadError, LoadingState } from '@pupitre/ui/components/page-states';
import { brandIcon } from '@pupitre/core/lib/branding';
import { BrandIcon } from '@pupitre/core/components/BrandIcon';
import { Breadcrumb } from '@pupitre/core/components/Breadcrumb';
import { PageHeading } from '@pupitre/core/components/PageHeading';

// /leaderboard, markup of pupitre's leaderboard.astro.
// Usernames and avatars come from other users: rendered as text or through
// <UserAvatar>, never as HTML.

const MEDALS: Record<number, string> = { 1: brandIcon('medal.1'), 2: brandIcon('medal.2'), 3: brandIcon('medal.3') };

/** The medal in the metal's colour: the icon is the same for the three places. */
const MEDAL_COLORS: Record<number, string> = { 1: 'text-gold-text', 2: 'text-silver-text', 3: 'text-bronze-text' };

const AVATAR_SIZES: Record<number, string> = {
  1: 'w-44 h-44 text-display border-gold-line bg-gradient-to-br from-gold-from to-gold-to text-gold-text',
  2: 'w-36 h-36 text-headline border-silver-line bg-gradient-to-br from-silver-from to-silver-to text-silver-text',
  3: 'w-34 h-34 text-title border-bronze-line bg-gradient-to-br from-bronze-from to-bronze-to text-bronze-text',
};

const BLOCKS: Record<number, string> = {
  1: 'h-42.5 bg-gradient-to-b from-gold-bar-from to-gold-bar-to text-gold-text',
  2: 'h-29.75 bg-gradient-to-b from-silver-bar-from to-silver-bar-to text-silver-bar-text',
  3: 'h-21.25 bg-gradient-to-b from-bronze-bar-from to-bronze-bar-to text-bronze-bar-text',
};

const ORDER: Record<number, string> = { 1: 'order-2', 2: 'order-1', 3: 'order-3' };

const badges = (count: number) => `${count} badge${count > 1 ? 's' : ''}`;

function Avatar({ entry }: { entry: LeaderboardEntry }) {
  return (
    <UserAvatar
      username={entry.username}
      avatarUrl={entry.avatarUrl}
      className="data-[kind=image]:size-full data-[kind=image]:object-cover"
    />
  );
}

function PodiumCard({ entry }: { entry: LeaderboardEntry }) {
  const first = entry.rank === 1;
  return (
    <Link to={`/users/${entry.userId}`} className={`lb-podium-card ${ORDER[entry.rank] ?? ''}`}>
      <div className={`lb-podium-avatar ${AVATAR_SIZES[entry.rank] ?? 'w-34 h-34 text-lg border-line bg-surface-inset'}`}>
        <Avatar entry={entry} />
      </div>
      <div className={`lb-podium-medal text-headline ${MEDAL_COLORS[entry.rank] ?? ''}`}>
        {MEDALS[entry.rank] ? <BrandIcon glyph={MEDALS[entry.rank]} /> : `#${entry.rank}`}
      </div>
      <div className={`lb-podium-name ${first ? 'text-base' : 'text-lede'}`}>{entry.username}</div>
      <div className="lb-podium-count">{badges(entry.count)}</div>
      <div className={`lb-podium-block ${BLOCKS[entry.rank] ?? 'h-17 bg-surface-inset text-ink-muted'}`}>{entry.rank}</div>
    </Link>
  );
}

function ListRow({ entry }: { entry: LeaderboardEntry }) {
  const icons = entry.icons ?? [];
  return (
    <Link to={`/users/${entry.userId}`} className="lb-row">
      <div className="lb-rank">#{entry.rank}</div>
      <div className="lb-avatar">
        <Avatar entry={entry} />
      </div>
      <div className="lb-info">
        <div className="lb-username">{entry.username}</div>
        <div className="lb-count">{badges(entry.count)}</div>
      </div>
      <div className="lb-icons sm:hidden">
        {icons.slice(0, 10).join(' ')}
        {icons.length > 10 && <span className="text-label text-ink-muted">+{icons.length - 10}</span>}
      </div>
    </Link>
  );
}

export function Leaderboard() {
  const board = useQuery({ queryKey: ['leaderboard'], queryFn: leaderboard });
  const entries = board.data?.leaderboard ?? [];
  const top = entries.filter((e) => e.rank <= 3);
  const rest = entries.filter((e) => e.rank > 3);

  return (
    <div className="page-outer">
      <div className="page-inner">
        <Breadcrumb items={[{ label: 'Classement' }]} />
        <PageHeading icon="nav.leaderboard" title="Classement" subtitle="badges obtenus" className="justify-center mb-25.5" />

        {board.isPending ? (
          <LoadingState />
        ) : board.isError ? (
          <LoadError icon={<BrandIcon name="page.error" />} error={board.error} onRetry={() => board.refetch()} />
        ) : entries.length === 0 ? (
          <div className="text-center py-42.5 px-12.75 text-ink-muted">
            <div className="text-jumbo mb-6.5"><BrandIcon name="badge" /></div>
            <p>Aucun badge décerné pour l'instant.</p>
          </div>
        ) : (
          <>
            {top.length > 0 && (
              <div className="flex justify-center items-end gap-compact mb-21.25 sm:gap-default">
                {top.map((entry) => (
                  <PodiumCard key={entry.userId} entry={entry} />
                ))}
              </div>
            )}
            {rest.length > 0 && (
              <>
                <div className="divider-text mb-default">Autres participants</div>
                <div className="flex flex-col gap-compact">
                  {rest.map((entry) => (
                    <ListRow key={entry.userId} entry={entry} />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
