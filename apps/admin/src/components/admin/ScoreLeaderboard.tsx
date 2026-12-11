import type { AdminLeaderboardEntry } from '@pupitre/core/lib/api-types';
import { UserAvatar } from '@pupitre/core/components/UserAvatar';
import { brandIcon } from '@pupitre/core/lib/branding';
import { BrandIcon } from '@pupitre/core/components/BrandIcon';

// Rows of the admin score leaderboard,
// markup of pupitre's admin/leaderboard and monitoring pages.

const MEDALS = [brandIcon('medal.1'), brandIcon('medal.2'), brandIcon('medal.3')];

/** The medal in the metal's colour: the icon is the same for the three places. */
const MEDAL_COLORS = ['text-gold-text', 'text-silver-text', 'text-bronze-text'];

export function ScoreLeaderboardRows({ entries, showEmail = false }: { entries: AdminLeaderboardEntry[]; showEmail?: boolean }) {
  return entries.map((entry, index) => (
    <div key={entry.id} className="lb-row-padded">
      <span className={`lb-rank-lg${index < 3 ? ` top ${MEDAL_COLORS[index]}` : ''}`}>{index < 3 ? <BrandIcon glyph={MEDALS[index]} /> : index + 1}</span>
      <div className="lb-avatar-lg lb-avatar-user">
        <UserAvatar
          username={entry.username}
          avatarUrl={entry.avatarUrl}
          className="data-[kind=image]:size-full data-[kind=image]:object-cover data-[kind=image]:rounded-full"
        />
      </div>
      <div className="lb-info">
        <div className="lb-name">{entry.username}</div>
        {showEmail && <div className="lb-sub">{entry.email}</div>}
        <div className="lb-stats">
          {entry.enrolledCourses ?? 0} cours · {entry.passedModules ?? 0} {(entry.passedModules ?? 0) > 1 ? 'modules validés' : 'module validé'}
        </div>
      </div>
      <div className="lb-score-col">
        <div className="lb-score-main">{entry.totalScore ?? 0} pts</div>
      </div>
    </div>
  ));
}
