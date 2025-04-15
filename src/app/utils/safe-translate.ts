export function safeTranslate(translate: TranslateService) {
  if (typeof window !== 'undefined') {
    translate.addLangs(['en', 'hi']);
    translate.setDefaultLang('en');
    translate.use('en');
  }
}