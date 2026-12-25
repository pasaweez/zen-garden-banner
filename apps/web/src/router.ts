import { createRouter, type RouterHistory } from '@tanstack/react-router';
import { routeTree } from './routeTree.gen.ts';
export const makeRouter=(history?:RouterHistory)=>createRouter({routeTree,history,trailingSlash:'always'});
declare module '@tanstack/react-router'{interface Register{router:ReturnType<typeof makeRouter>}}
