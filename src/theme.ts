// App review S12 (user, 2026-12-12: "Yes"): text sizes 12, 13, 15, 18, 22, 29 only (12 is the smallest); corner rounding 8 (small parts),
// 14 (cards, boxes, buttons) or 999 (pills), dots and circles half their size; UI colors from this list only (drawings keep their own).
// App review I4 (user, 2026-12-12: "Yes proceed, but check your work"): spacing (padding, margin, gap) in steps of 4 only: 4, 8, 12, 16,
// 20, 24, 28, 32 ...; 1-3 px nudges that line things up are kept. A long page title wraps (headerTitleText) instead of running off the page.
// The text in every box you type in: an iPhone zooms the whole page in on a box with text under 16, pushing the right edge off the
// screen (user's photo, 2026-12-23), so these are the one exception to the sizes above.
export const inputTextSize = 16;
export const colors = {
  background: '#101714',
  surface: '#18211D',
  surfaceRaised: '#202B26',
  border: '#304039',
  text: '#F2F5F0',
  muted: '#9EABA4',
  accent: '#E5A94E',
  accentSoft: '#3B3020',
  successSoft: '#1E3529',   // a saved or passed result's tint (app review S12)
  success: '#75C69A',
  danger: '#E3786E',
  white: '#FFFFFF',
};

// Chart-palette blue, orange and aqua (then yellow, magenta, green, violet, red), stepped for a dark surface and
// checked for colorblind separation on the app's card color. Your progress's lines take them in order (divisions in
// division order on each stage); Hit patterns draws the latest run in the first and the runs before it in the second.
export const seriesColors = ['#3987e5', '#d95926', '#199e70', '#c98500', '#d55181', '#0ca30c', '#9085e9', '#e66767'];
