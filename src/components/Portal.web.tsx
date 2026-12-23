import { ReactNode } from 'react';
// @ts-ignore no types for react-dom in this project
import { createPortal } from 'react-dom';

// draws its children over the whole page, sheets included
export const Portal = ({ children }: { children: ReactNode }) => createPortal(children, document.body) as ReactNode;
