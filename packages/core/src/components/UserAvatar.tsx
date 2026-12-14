import { useState } from 'react';

import { isEmoji, safeUrl } from '../lib/security';
import { cn } from '../lib/utils';

type UserAvatarProps = {
  username: string;
  avatarUrl: string | null | undefined;
  /**
   * Merged last. The node says what it shows in data-kind (image, initial or emoji):
   * style one kind with `data-[kind=image]:…`, or `[data-slot=user-avatar][data-kind=emoji]` in a theme.
   */
  className?: string;
};

/**
 * Renders an avatar from an untrusted `avatarUrl`: an https image,
 * a single emoji as text, or the username's initial. A value is never parsed as
 * HTML, which closes audit finding C4. It has no look of its own: the caller gives it.
 */
export function UserAvatar({ username, avatarUrl, className }: UserAvatarProps) {
  const [failed, setFailed] = useState(false);
  const initial = (username.trim()[0] ?? '?').toUpperCase();
  const value = avatarUrl?.trim() ?? '';
  const imageUrl = value.startsWith('https://') ? safeUrl(value) : null;

  if (imageUrl && !failed) {
    return (
      <img
        data-slot="user-avatar"
        data-kind="image"
        src={imageUrl}
        alt=""
        referrerPolicy="no-referrer"
        className={cn(className)}
        onError={() => setFailed(true)}
      />
    );
  }

  const emoji = value !== '' && isEmoji(value);
  return (
    <span data-slot="user-avatar" data-kind={emoji ? 'emoji' : 'initial'} className={cn(className)} aria-hidden="true">
      {emoji ? value : initial}
    </span>
  );
}
