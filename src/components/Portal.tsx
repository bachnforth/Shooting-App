import { ReactNode } from 'react';

// Only the web app draws over the page (Portal.web.tsx); a native build keeps the phone's own number keyboard.
export const Portal = (_: { children: ReactNode }) => null;
