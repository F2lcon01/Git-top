/* متصفح الاختبار. المكتبة من dev/node_modules أو من مجلد في TOOLS. المتصفح من CHROME، وإلا المرفق مع @sparticuz/chromium (لينكس فقط). */
import { createRequire } from 'node:module'; import path from 'node:path';
const from = process.env.TOOLS || import.meta.dirname; const need = createRequire(path.join(from, 'x.js')), { chromium } = need('playwright-core');
export const browser = async () => chromium.launch({ executablePath: process.env.CHROME || await (await import(need.resolve('@sparticuz/chromium'))).default.executablePath(), args: ['--no-sandbox', '--disable-gpu', '--disable-software-rasterizer'], headless: true });
export const tool = (n) => need.resolve(n);
