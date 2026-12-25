import { createFileRoute, notFound, Outlet } from '@tanstack/react-router';
import { useEffect } from 'react';
import type { I18n } from '@lingui/core';
import { I18nProvider } from '@lingui/react';
import { isLocale, loadI18n } from '../i18n.ts';
export const Route=createFileRoute('/{-$locale}')({
  loader:async({params})=>{ if(params.locale==='en'||(params.locale&&!isLocale(params.locale))) throw notFound(); return loadI18n((params.locale??'en') as 'en'); },
  component:()=>{const i18n=Route.useLoaderData() as unknown as I18n;useEffect(()=>{document.documentElement.lang=i18n.locale},[i18n]);return <I18nProvider i18n={i18n}><Outlet/></I18nProvider>;},
});
