import { setupI18n } from '@lingui/core';
export const LOCALES=['en','th','ja'] as const; export type Locale=typeof LOCALES[number];
export const isLocale=(v?:string):v is Locale=>LOCALES.includes(v as Locale);
export async function loadI18n(locale:Locale){const {messages}=await import(`./locales/${locale}.po`);return setupI18n({locale,messages:{[locale]:messages}});}
