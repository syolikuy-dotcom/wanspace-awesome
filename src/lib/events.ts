export const OPEN_MUSIC = "ikhwan:open-music";
export const OPEN_PALETTE = "ikhwan:open-palette";

export const emit = (name: string) => window.dispatchEvent(new Event(name));
