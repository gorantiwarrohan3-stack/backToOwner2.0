import type { Category, ItemDraft, ReportDraft } from '@/types';

const TITLE_MAX = 40;

/** Short feed title: the user's first clause, else category plus kept AI tags, else category. */
export function deriveTitle(draft: ReportDraft, category: Category): string {
  const clause = draft.userWords
    .split(/[.\n,;]/)
    .map((c) => c.trim())
    .find(Boolean);
  if (clause) return clause.length > TITLE_MAX ? `${clause.slice(0, TITLE_MAX - 1)}…` : clause;
  const kept = draft.aiTags.filter((t) => t.kept).map((t) => t.label);
  return kept.length ? `${category}: ${kept.slice(0, 2).join(', ')}` : category;
}

/** Builds the item to store, or undefined while required fields are missing. */
export function draftToItem(draft: ReportDraft): ItemDraft | undefined {
  const { category, buildingId, floor, pin } = draft;
  if (!category) return undefined;
  if (pin ? false : !buildingId || !floor) return undefined;
  const found = draft.status === 'found';
  const trimmed = (s: string) => s.trim() || undefined;
  return {
    status: draft.status,
    category,
    title: deriveTitle(draft, category),
    photoUri: draft.photoUri,
    aiTags: draft.aiTags.map((t) => ({ ...t })),
    userWords: trimmed(draft.userWords),
    buildingId: pin ? undefined : buildingId,
    pin,
    floor: pin ? undefined : floor,
    placeNote: trimmed(draft.placeNote),
    custody: found ? draft.custody : 'with_finder',
    safeZoneId: found && draft.custody === 'safe_zone' ? draft.safeZoneId : undefined,
    ownerCheckQuestion: found ? trimmed(draft.ownerCheckQuestion) : undefined,
    knownDetail: found ? undefined : trimmed(draft.knownDetail),
    lostWhen: found ? undefined : draft.lostWhen,
    mine: true,
  };
}

/** True when the user has entered anything worth confirming before discarding. */
export function isDraftDirty(draft: ReportDraft): boolean {
  return (
    !!draft.photoUri ||
    !!draft.category ||
    draft.aiTags.length > 0 ||
    !!draft.userWords.trim() ||
    !!draft.buildingId ||
    !!draft.pin ||
    !!draft.placeNote.trim() ||
    !!draft.ownerCheckQuestion.trim() ||
    !!draft.knownDetail.trim() ||
    !!draft.lostWhen ||
    draft.custody !== 'with_finder'
  );
}
