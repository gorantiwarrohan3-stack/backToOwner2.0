import type { ItemStatus } from '@/types';

export type ReportStep = 'photo' | 'describe' | 'where' | 'review' | 'posted';

export const reportPath = (status: ItemStatus, step: ReportStep): string =>
  `/report/${status}/${step}`;

/** Copy that differs between Report Found and Report Lost (PRD section 7). */
export const reportCopy: Record<
  ItemStatus,
  {
    title: string;
    whereHeading: string | null;
    postLabel: string;
    postedTitle: string;
    postedBody: string | null;
    reviewHeading: string;
  }
> = {
  found: {
    title: 'Found item',
    whereHeading: null,
    postLabel: 'Post found item',
    postedTitle: 'Your found item is live',
    postedBody: null,
    reviewHeading: 'Found',
  },
  lost: {
    title: 'Lost item',
    whereHeading: 'Where did you lose it?',
    postLabel: 'Post lost report',
    postedTitle: 'Your lost report is live',
    postedBody: "We'll alert you for Possible or stronger matches.",
    reviewHeading: 'Lost',
  },
};

export const LOST_WHEN_CHIPS = ['Just now', 'Today', 'Yesterday'] as const;
export const LOST_WHEN_PICK = ['This morning', 'Last night', '2 days ago', 'Last week'] as const;
