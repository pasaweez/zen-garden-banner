/** Takes what people paste, such as `@name` or a profile address, and leaves the name. */
export const cleanName = (text: string) =>
  text
    .trim()
    .replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\/|^@/i, '')
    .replace(/[/?#].*$/, '');

/** GitHub names ignore upper and lower case. */
export const nameKey = (text: string) => cleanName(text).toLowerCase();
