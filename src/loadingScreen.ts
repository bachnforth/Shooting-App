import { Platform } from 'react-native';

// Takes away the phone web app's loading screen (pwa/loading-screen.mjs, put into index.html by pwa/finish-build.mjs) once the app
// has its saved data and has drawn its first page. A short fade, and no minimum time: the screen never makes anyone wait.
// Native builds and the plain Expo web preview have no loading screen, so this does nothing there.
export function hideLoadingScreen() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  const screen = document.getElementById('cd-loading');
  if (!screen) return;
  requestAnimationFrame(() => {
    screen.classList.add('cd-done');
    setTimeout(() => screen.remove(), 250);
  });
}
