import type { Profile } from '@/lib/garden';

const CODES = [
  'bad_name',
  'not_found',
  'rate_limited',
  'busy',
  'github_down',
] as const;
export type FailureCode = (typeof CODES)[number] | 'no_answer';
export type Failure = { code: FailureCode; retryAfter: number };

type Answer = { profile: Profile } | { failure: Failure };

const isCode = (code: unknown): code is (typeof CODES)[number] =>
  (CODES as readonly unknown[]).includes(code);

export async function fetchProfile(name: string): Promise<Answer> {
  try {
    const response = await fetch(`/api/garden?u=${encodeURIComponent(name)}`);
    const body = await response.json();
    if (response.ok) return { profile: body };
    return {
      failure: {
        code: isCode(body.code) ? body.code : 'no_answer',
        retryAfter: Number(body.retryAfter) || 60,
      },
    };
  } catch {
    // No network, or something between the visitor and the server sent a page.
    return { failure: { code: 'no_answer', retryAfter: 60 } };
  }
}
