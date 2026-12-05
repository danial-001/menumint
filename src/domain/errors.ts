export const MESSAGES = {
  INVALID_INPUT: 'Some fields need attention.',
  DUPLICATE_EMAIL: 'An account with that email already exists. Sign in instead.',
  INVALID_LOGIN: 'That email and password don’t match.',
  THROTTLED: 'Too many attempts. Wait 15 minutes and try again.',
  NOT_FOUND: 'We couldn’t find that. It may have been deleted.',
  DUPLICATE_NAME: 'You already have one with that name.',
  DUPLICATE_SLUG: 'That web address is taken. Try another.',
  IN_USE: 'It’s used elsewhere, so it can’t be deleted yet.',
  CYCLE: 'A prep can’t use itself, directly or through another prep.',
  LIMIT: 'You’ve reached the demo limit for this.',
  NOTHING_TO_PUBLISH: 'Nothing changed since the live version.',
  EMPTY_MENU: 'Add at least one dish before publishing.',
  COSTING: 'Fix the highlighted lines before saving.',
  PUBLISHED_MENU: 'Published menus keep their history, so they can’t be deleted.',
  CONFIRM: 'Type the restaurant name exactly to confirm.',
} as const;
export type ErrorCode = keyof typeof MESSAGES;

export class DomainError extends Error {
  constructor(readonly code: ErrorCode, readonly fields?: Record<string, string>) {
    super(code);
  }
}

export interface FormState {
  ok?: boolean;
  message?: string;
  fields?: Record<string, string>;
}
