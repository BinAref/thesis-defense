export const VERSION = '12';
export const DEFAULT_LOCALE = 'ar';
export const DEFAULT_THEME = 'system';
export const LOCALES = {
  ar: { direction: 'rtl', content: 'ar' },
  en: { direction: 'ltr', content: 'ar' }
};
export const THEMES = ['system','light','dark','sand'];
export const SECTION_IDS = ["summary","research","results","review","evidence","calculations","preparation","theory","comparison","yemen","roadmap","maps","enrichment","statistics"];
export const CONTENT_SETS = {
  ar: { direction: 'rtl', sections: SECTION_IDS, questionFiles: 11 }
};
export const HOME_TILES = [
  ['summary','book','concept'], ['library','layers','theory'],
  ['evidence','scale','rule'], ['statistics','chart','number'],
  ['results','check','concept'], ['questions','chat','theory'],
  ['maps','map','rule'], ['enrichment','bolt','muted'],
  ['presentation','presentation','number']
];
export const LIBRARY_ROUTES = ['theory','comparison','yemen','roadmap','research','calculations','review','critical'];
export const NAV_ROUTES = [
  ['home','home','route.home'], ['library','book','nav.study'],
  ['quiz','quiz','nav.quiz'], ['files','download','nav.files']
];
export const ROUTE_IDS = ['home','library','questions','critical','quiz','presentation','committee','rehearsal','files',...SECTION_IDS];
export const SECTION_TONES = {
  theory:'theory', comparison:'theory', evidence:'rule', statistics:'number',
  calculations:'number', enrichment:'muted', research:'muted', preparation:'concept'
};
export const CATEGORY_TONES = {fiqh:'rule',critical:'warning',statistics:'number',calculations:'number',technology:'theory',method:'theory',research:'muted'};
export const STORAGE = {locale:'td.locale',theme:'td.theme',progress:'td.progress',positions:'td.positions'};
export const CHUNK_LIMIT = 440;
export const APP_ICON = 'assets/icons/app.svg';
export const CACHE_PREFIX = 'thesis-defense-';

export const CACHE_NAME = CACHE_PREFIX + 'v' + VERSION;
