import { Platform } from 'react-native';

// Takes away the phone web app's loading screen (pwa/loading-screen.mjs, put into index.html by pwa/finish-build.mjs) once the app
// has its saved data and has drawn its first page, but not before the animation has run to the end (user, 2026-12-12: it was cut off
// part way through). The page's script sets window.cdLoadingEnds, the moment the finished target has been held; then a half-second fade while the target grows slightly, so the home page shows through gently (user, 2026-12-12:
// "a smoother transition").
// Native builds and the plain Expo web preview have no loading screen, so this does nothing there.
export function hideLoadingScreen() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  const screen = document.getElementById('cd-loading');
  if (!screen) return;
  const ends = (window as unknown as { cdLoadingEnds?: number }).cdLoadingEnds ?? 0;
  const wait = Math.max(0, ends - performance.now());
  setTimeout(() => {
    requestAnimationFrame(() => {
      screen.classList.add('cd-done');
      setTimeout(() => screen.remove(), 600); // after the half-second fade (pwa/loading-screen.mjs)
    });
  }, wait);
}
