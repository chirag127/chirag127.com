// Header navigation, built from the per-page flags so a disabled page never appears in the menu.
import { enabledGroupPages, type PageFlagMeta } from '../data/page-flags.ts';

export interface NavGroup {
  readonly label: string;
  readonly href: string;
  readonly items: readonly PageFlagMeta[];
}

export function navGroups(): NavGroup[] {
  const groups: NavGroup[] = [
    { label: 'Work', href: '/work/', items: enabledGroupPages('work') },
    { label: 'Library', href: '/library/', items: enabledGroupPages('library') },
    { label: 'Me', href: '/me/', items: enabledGroupPages('me') },
    { label: 'Connect', href: '/connect/', items: enabledGroupPages('connect') },
  ];
  return groups.filter(g => g.items.length > 0);
}
