// Namen van spelers: 2 tot 12 letters, cijfers, spaties, _ of -. De accounts zelf zitten in konto.js.
export const cleanName = (n) => n.normalize('NFC').trim().replace(/\s+/g, ' ');
export const nameOk = (n) => /^[\p{L}\p{N}][\p{L}\p{N} _-]{1,11}$/u.test(cleanName(n));
