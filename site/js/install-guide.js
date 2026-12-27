/* install-guide.js — أي متصفح هذا، وكيف يثبّت، وهل التطبيق مثبّت. بلا واجهة: كل أداة ترسم نافذتها.
   مولّد من مصدر واحد للأدوات الأربع، لا تعدّله هنا. */
(function (root, make) { var G = make(); if (typeof module === 'object' && module.exports) module.exports = G; else root.InstallGuide = G; })(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    /** المتصفح الذي نحن فيه. ua وعدد نقاط اللمس، وcoarse: المؤشر إصبع (أندرويد بوضع سطح المكتب يقول إنه لينكس) */
    function kind(ua, touch, coarse) {
        ua = String(ua || '');
        var ios = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && touch > 1), v;
        var inside = /FBAN|FBAV|FB_IAB|Instagram|Barcelona|Snapchat|TikTok|musical_ly|Bytedance|Twitter|LinkedInApp|MicroMessenger|\bLine\/|; wv\)/i.test(ua);
        if (ios) {
            // تطبيق يعرض المواقع داخله لا يكتب Safari في اسمه، وتطبيق قوقل يكتب GSA
            if (inside || /GSA\//.test(ua) || !/Safari\//.test(ua)) return 'i-inapp';
            if (!/CriOS|FxiOS|EdgiOS|OPT\/|OPiOS|Ddg\/|DuckDuckGo|Brave/.test(ua)) return 'i-safari';
            v = /OS (\d+)[_.](\d+)/.exec(ua); // قبل 16.4 الإضافة من سفاري وحده
            return v && !/Macintosh/.test(ua) && (+v[1] < 16 || (+v[1] === 16 && +v[2] < 4)) ? 'i-old' : 'i-other';
        }
        if (inside) return 'a-inapp';
        if (/SamsungBrowser/.test(ua)) return 'a-samsung';
        if (/Android/.test(ua) || (/X11; Linux/.test(ua) && coarse)) return /Firefox/.test(ua) ? 'a-firefox' : /EdgA|OPR\/|OPX|YaBrowser|UCBrowser|HuaweiBrowser|MiuiBrowser|VivoBrowser|HeyTap|DuckDuckGo|Ddg\//.test(ua) ? 'a-other' : 'a-chrome';
        if (/Firefox\//.test(ua)) return /Windows/.test(ua) && +(/Firefox\/(\d+)/.exec(ua) || [])[1] >= 143 ? 'd-firefox' : 'd-none';
        if (/Edg\//.test(ua)) return 'd-edge';
        if (/Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome|Chromium/.test(ua)) return +(/Version\/(\d+)/.exec(ua) || [])[1] >= 17 ? 'd-safari' : 'd-oldmac';
        return /OPR\//.test(ua) ? 'd-other' : 'd-chrome';
    }

    /* الكلام بين «» هو المكتوب في المتصفح نفسه. الأسماء من صفحات المساعدة الرسمية (27 ديسمبر 2026)، عدا سامسونج وإيدج وأوبرا */
    var IOS = {
        ar: ['اضغط زر المشاركة: مربع وسهم للأعلى. إن لم تجده فهو في القائمة التي بجانب العنوان', 'انزل واختر «إضافة إلى الشاشة الرئيسية»', 'اضغط «إضافة». وإن ظهر خيار «فتح كتطبيق ويب» فاتركه مشغّلاً'],
        en: ['Tap the Share button: a square with an arrow pointing up. If you don’t see it, it’s in the menu beside the address', 'Scroll down and choose “Add to Home Screen”', 'Tap “Add”. If you see “Open as Web App”, leave it on']
    };
    var GO = { ar: 'أو افتح الرابط في كروم أو إيدج.', en: 'Or open the link in Chrome or Edge.' };
    var S = {
        'a-chrome': { ar: ['اضغط النقاط الثلاث ⋮ بجانب العنوان', 'اختر «التثبيت وإنشاء اختصار»، واسمه في النسخ الأقدم «إضافة إلى الشاشة الرئيسية»', 'اضغط «تثبيت»'], en: ['Tap the three dots ⋮ beside the address', 'Choose “Install and create shortcut”, called “Add to Home screen” in older versions', 'Tap “Install”'] },
        'a-samsung': { ar: ['اضغط علامة التثبيت بجانب العنوان إن ظهرت، أو القائمة ☰ أسفل الشاشة', 'من القائمة اختر «إضافة الصفحة إلى» ثم «الشاشة الرئيسية»', 'اضغط «إضافة» أو «تثبيت»'], en: ['Tap the install icon beside the address if you see it, or the menu ☰ at the bottom', 'In the menu choose “Add page to”, then “Home screen”', 'Tap “Add” or “Install”'] },
        'a-firefox': { ar: ['اضغط النقاط الثلاث ⋮', 'اختر الإضافة إلى الشاشة الرئيسية، وقد تكون تحت «المزيد»', 'اضغط «إضافة»'], en: ['Tap the three dots ⋮', 'Choose “Add app to Home screen”. It may be under “More”', 'Tap “Add”'] },
        'a-other': { ar: ['افتح قائمة المتصفح', 'اختر التثبيت، أو الإضافة إلى الشاشة الرئيسية', 'اضغط «إضافة» أو «تثبيت»'], en: ['Open the browser’s menu', 'Choose install, or add to Home screen', 'Tap “Add” or “Install”'] },
        'a-inapp': { no: 1, ar: ['هذه الصفحة مفتوحة داخل تطبيق آخر، والتثبيت لا يعمل منه', 'اضغط «افتحه في كروم»، وثبّته من هناك', 'إن لم يفتح فانسخ الرابط، والصقه في كروم'], en: ['This page is open inside another app, and installing doesn’t work there', 'Tap “Open in Chrome” and install it from there', 'If nothing opens, copy the link and paste it in Chrome'] },
        'i-safari': { ar: IOS.ar, en: IOS.en, note: { ar: 'لا تجد الإضافة؟ اضغط «تعديل الإجراءات» آخر القائمة وأضفها.', en: 'Can’t find it? Tap “Edit Actions” at the end of the list and add it.' } },
        'i-other': { ar: ['اضغط زر المشاركة بجانب العنوان، أو من قائمة المتصفح', 'اختر «إضافة إلى الشاشة الرئيسية»', 'اضغط «إضافة»'], en: ['Tap the Share button beside the address, or in the browser’s menu', 'Choose “Add to Home Screen”', 'Tap “Add”'], note: { ar: 'لا تجدها هنا؟ افتح الرابط في سفاري.', en: 'Not there? Open the link in Safari.' } },
        'i-inapp': { no: 1, ar: ['هذه الصفحة مفتوحة داخل تطبيق آخر، والتثبيت لا يعمل منه', 'انسخ الرابط من الزر، والصقه في سفاري', 'في سفاري: زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية»'], en: ['This page is open inside another app, and installing doesn’t work there', 'Copy the link with the button and paste it in Safari', 'In Safari: the Share button, then “Add to Home Screen”'] },
        'i-old': { no: 1, ar: ['في إصدار جهازك الإضافة من سفاري وحده', 'انسخ الرابط من الزر، والصقه في سفاري', 'في سفاري: زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية»'], en: ['On your iOS version, only Safari can add it', 'Copy the link with the button and paste it in Safari', 'In Safari: the Share button, then “Add to Home Screen”'] },
        'd-chrome': { ar: ['اضغط «تثبيت» في طرف شريط العنوان', 'إن لم يظهر: النقاط الثلاث ⋮، ثم «بثّ وحفظ ومشاركة»، ثم «تثبيت الصفحة كتطبيق»', 'اضغط «تثبيت»'], en: ['Click “Install” at the end of the address bar', 'If it isn’t there: the three dots ⋮, then “Cast, save, and share”, then “Install page as app”', 'Click “Install”'] },
        'd-edge': { ar: ['اضغط علامة التطبيق في طرف شريط العنوان', 'إن لم تظهر: النقاط الثلاث، ثم المزيد من الأدوات، ثم التطبيقات، ثم تثبيت هذا الموقع كتطبيق', 'اضغط «تثبيت»'], en: ['Click the “App available” icon at the end of the address bar', 'If it isn’t there: the three dots, then “More tools”, “Apps”, “Install this site as an app”', 'Click “Install”'] },
        'd-other': { ar: ['ابحث عن علامة التثبيت في شريط العنوان أو قائمة المتصفح', 'اضغط «تثبيت»'], en: ['Look for the install icon in the address bar or the browser’s menu', 'Click “Install”'], note: GO },
        'd-safari': { ar: ['من قائمة «ملف» أعلى الشاشة اختر «الإضافة إلى شريط الأيقونات»', 'اضغط «إضافة»'], en: ['In the File menu at the top, choose “Add to Dock”', 'Click “Add”'] },
        'd-firefox': { ar: ['اضغط علامة تطبيقات الويب في شريط العنوان', 'يصير الموقع في شريط المهام، ويفتح من هناك'], en: ['Click the web apps button in the address bar', 'The site moves to your taskbar and opens from there'], note: { ar: 'لا تجدها؟ افتح الرابط في كروم أو إيدج.', en: 'Can’t find it? Open the link in Chrome or Edge.' } },
        'd-none': { no: 1, ar: ['فايرفوكس على جهازك لا يثبّت المواقع', 'انسخ الرابط، وافتحه في كروم أو إيدج، وثبّته من هناك'], en: ['Firefox on your computer can’t install sites', 'Copy the link, open it in Chrome or Edge, and install it there'] },
        'd-oldmac': { no: 1, ar: ['سفاري على جهازك أقدم من أن يثبّت المواقع', 'انسخ الرابط، وافتحه في كروم أو إيدج، وثبّته من هناك'], en: ['Safari on your Mac is too old to install sites', 'Copy the link, open it in Chrome or Edge, and install it there'] }
    };
    /** خطوات هذا المتصفح: { steps, note, can, chrome }. can = false: لا يثبّت أصلاً، ويلزمه نسخ الرابط */
    function guide(k, lang) { var x = S[k] || S['d-other'], l = lang === 'en' ? 'en' : 'ar'; return { steps: x[l].slice(), note: x.note ? x.note[l] : '', can: !x.no, chrome: k === 'a-inapp' }; }
    /** سفاري يعطي الأيقونة تخزيناً مستقلاً: المحفوظ في المتصفح لا ينتقل إليها */
    function apart(k) { return /^i-/.test(k); }
    /** نعمل الآن من الأيقونة لا من تبويب */
    function alone(w) { return ['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay'].some(function (m) { return !!w.matchMedia && w.matchMedia('(display-mode: ' + m + ')').matches; }) || w.navigator.standalone === true; }
    /** نفس الصفحة في كروم، من داخل تطبيق آخر على أندرويد. يعمل بضغطة إصبع فقط */
    function chromeLink(url) { var u = new URL(url); return 'intent://' + u.host + u.pathname + u.search + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(u.href) + ';end'; }
    function here(w) { return kind(w.navigator.userAgent, w.navigator.maxTouchPoints || 0, !!w.matchMedia && w.matchMedia('(pointer: coarse)').matches); }
    /**
     * يتابع حال التثبيت ويستدعي change عند كل تغيّر. يُستدعى أول ما يُحمّل الملف، فالحدث يأتي مرة واحدة.
     * now(): التثبيت بضغطة ممكن الآن. run(): يفتح نافذة المتصفح ويرجع 'accepted' أو 'dismissed' أو 'none' (لم تفتح، فاعرض الخطوات).
     */
    function watch(w, change) {
        var nav = w.navigator, s = { kind: here(w), have: false, ask: null };
        s.alone = function () { return alone(w); };
        s.now = function () { return !s.have && (!!s.ask || (typeof nav.install === 'function' && /^d-/.test(s.kind))); };
        s.run = function () {
            var a = s.ask;
            if (a) { s.ask = null; return Promise.resolve().then(function () { return a.prompt(); }).then(function () { return a.userChoice; }).then(function (r) { return end(r && r.outcome === 'accepted' ? 'accepted' : 'dismissed'); }, function () { return end('none'); }); }
            if (s.now()) return Promise.resolve().then(function () { return nav.install(); }).then(function () { return end('accepted'); }, function (e) { return end(e && e.name === 'AbortError' ? 'dismissed' : 'none'); });
            return Promise.resolve('none');
        };
        function end(r) { if (r === 'accepted') s.have = true; tell(); return r; }
        function tell() { if (change) change(s); }
        w.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); s.ask = e; s.have = false; tell(); });
        w.addEventListener('appinstalled', function () { s.ask = null; s.have = true; tell(); });
        // المتصفح لا يخبرنا دائماً أن التطبيق مثبّت. وإن عرض التثبيت فهو غير مثبّت، مهما قالت القائمة
        if (/^https?:$/.test(w.location.protocol) && nav.getInstalledRelatedApps) nav.getInstalledRelatedApps().then(function (l) { if (l.length && !s.ask) { s.have = true; tell(); } }, function () { });
        try { w.matchMedia('(display-mode: standalone)').addEventListener('change', tell); } catch (e) { /* متصفح قديم */ }
        return s;
    }
    return { kind: kind, guide: guide, kinds: Object.keys(S), apart: apart, alone: alone, chromeLink: chromeLink, here: here, watch: watch };
});
