/* «المزيد من التطبيقات»: كل أداة على عنوانها الحالي، لا على عنوان GitHub القديم */
import test from 'node:test'; import assert from 'node:assert';
await import('../../site/js/more-list.js');
test('عناوين الأدوات', () => { for (const x of [...globalThis.MORE_APPS.apps, ...globalThis.MORE_APPS.accounts]) { const u = new URL(x.url); assert.ok(u.protocol === 'https:' && !u.hostname.endsWith('.github.io'), x.id); } });
