import i18n from 'i18next';
import path from 'path';
import { logger } from '../../utils/logger';
import { z } from 'zod';
import errRu from "../../locales/ru/errors.json"
import errEn from "../../locales/en/errors.json"
import errEs from "../../locales/es/errors.json"

i18n
  .init({
    fallbackLng: 'en',
    fallbackNS: 'common',
    preload: ['en', 'ru', 'es'],
    resources: {
      en: {
        errors: errEn
      },
      ru: {
        errors: errRu
      },
      es: {
        errors: errEs,
      }
    }
  }, (err, t) => {
    if (err) return logger.error(`i18n Something went wrong while loading i18next ${err}`);
    logger.debug('i18n Translator i18next is initialized');
  });

// Zod 4 ships ready locales. Custom issues with `params.i18n` are translated from the `errors` namespace.
const zodLocales: Record<string, ReturnType<typeof z.locales.en>> = {
  en: z.locales.en(),
  ru: z.locales.ru(),
  es: z.locales.es(),
}

z.config({
  customError: (issue) => {
    const key = (issue as { params?: { i18n?: string } }).params?.i18n
    if (issue.code === 'custom' && key) return i18n.t(key, { ns: 'errors' })
    const locale = zodLocales[i18n.language] ?? zodLocales.en
    return locale.localeError(issue)
  },
})

export default i18n;
