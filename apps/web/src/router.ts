import { createRouter, type RouterHistory } from '@tanstack/react-router';
import { parseSearch, stringifySearch } from '@/lib/address';
import { routeTree } from './routeTree.gen.ts';

export const makeRouter = (history?: RouterHistory) =>
  createRouter({
    routeTree,
    history,
    trailingSlash: 'always',
    parseSearch,
    stringifySearch,
  });

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof makeRouter>;
  }
}
