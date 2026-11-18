//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Each room's picture for the room list, src/rooms/pictures/<id>.jpg, as this page finds it (see roomPictures in
// vite.config.ts): inside the page, in a page sent to a person as one file, or else at an address beside it. A page of a
// suite's runs (harness/share.ts) carries its rooms' pictures in itself, for its overview's cards, and those come first.
// A room without one yet (added since pictures.mjs, on the website branch, last shot them) has its card without a picture.

declare const __PICTURES__: { inline: Record<string, string> } | { at: string };
// Named once: the build writes out the whole of __PICTURES__ wherever it is named, every picture in a page sent to a
// person.
const PICTURES = __PICTURES__;

/** The pictures a page carries in itself (harness/share.ts), as data URLs by room, or null. */
const CARRIED: Record<string, string> | null = typeof document === 'undefined' ? null
  : JSON.parse(document.getElementById('pictures')?.textContent ?? 'null');

/** The address of a room's picture, or null if this page has none for it. */
export const pictureOf = ({ roomId }: { roomId: string }): string | null =>
  CARRIED ? (CARRIED[roomId] ?? null) : 'inline' in PICTURES ? (PICTURES.inline[roomId] ?? null) : `${PICTURES.at}${roomId}.jpg`;
