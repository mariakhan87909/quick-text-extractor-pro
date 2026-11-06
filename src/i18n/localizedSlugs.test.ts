import { strictEqual } from 'node:assert';
import { localePath, splitPath, legacyLocaleRedirect } from './locales';

strictEqual(localePath('es', '/merge-pdf'), '/es/unir-pdf');
strictEqual(localePath('ru', '/pdf-to-word'), '/ru/pdf-v-word');
strictEqual(localePath('en', '/merge-pdf'), '/merge-pdf');
strictEqual(splitPath('/fr/fusionner-pdf').slug, '/merge-pdf');
strictEqual(legacyLocaleRedirect('/pt/merge-pdf'), '/pt/juntar-pdf');
strictEqual(legacyLocaleRedirect('/pt/juntar-pdf'), null);
console.log('ok');
