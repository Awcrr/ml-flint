//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Whether this page is the project's website's (built with FLINT_WEBSITE=1 by build.ts on the website branch), for
// anyone who comes to it, rather than a page for playtesters, who send their play back to us. It has no room list (an
// address that names no room goes to the front page's), asks for no name, notes or rating, has nothing to download and
// email, and it offers each room's first variant alone (see variantsOffered in record.ts). It keeps nothing in the
// browser: no record of a visitor's play, and the robot's celebrations drawn at random (see keptDeck in main.ts).

declare const __WEBSITE__: boolean;
export const WEBSITE = __WEBSITE__;

/**
 * Whether the page is held in the website's front page (&embed), where a room is played in the page itself: a room's
 * links keep it there, and it has no way out to the front page, which is round it. Never outside a page (the tests).
 */
export const EMBEDDED = typeof location !== 'undefined' && new URLSearchParams(location.search).has('embed');
