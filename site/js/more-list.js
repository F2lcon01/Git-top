/* more-list.js — «المزيد من التطبيقات» وحسابات التواصل. مولّد من قائمة واحدة لكل الأدوات، لا تعدّله وحده.
   صورة كل أداة: site/img/more/<id>.webp (112×112). ونفس القائمة في الأدوات الأخرى، وكل أداة لا تذكر نفسها. */
(typeof window !== 'undefined' ? window : globalThis).MORE_APPS = {
  apps: [
    { id: 'taqwim', name: 'تقويم يمناك', en: 'Yumnak Calendar', say: 'هجري وميلادي، مواعيد وصلاة وأذكار', sayEn: 'Hijri and Gregorian dates, prayer times, adhkar', url: 'https://sa-cal.netlify.app/', img: 'img/more/taqwim.webp' },
    { id: 'dawam', name: 'دوام AI', en: 'Dawam AI', say: 'جدول ورديتك وإجازاتك لسنة كاملة', sayEn: 'Your shifts and days off for the whole year', url: 'https://dawamai.netlify.app/', img: 'img/more/dawam.webp' },
    { id: 'hifz', name: 'بلا حفظ', en: 'Bila Hifz', say: 'راسل أي رقم في واتساب بدون ما تحفظه', sayEn: 'Message any WhatsApp number without saving it', url: 'https://f2lcon01.github.io/Generate-WhatsApp-link/', img: 'img/more/hifz.webp' },
    { id: 'neon', name: 'حاسبة النيون', en: 'Neon Calculator', say: 'حاسبة وأدوات للضريبة والخصم والعملات', sayEn: 'Calculator with VAT, discount and currency tools', url: 'https://f2lcon01.github.io/Percentage/', img: 'img/more/neon.webp' },
  ],
  accounts: [
    { id: 'site', name: 'موقع 01Blob', en: '01Blob website', handle: '01blob.netlify.app', url: 'https://01blob.netlify.app/', d: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM3.7 12h16.6M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5s1.2-6.1 3.6-8.5z' },
    { id: 'x', name: 'إكس', en: 'X', handle: '@01Blob', url: 'https://x.com/01Blob', d: 'M4 5.5h16v10.5h-9l-4.5 3.5v-3.5H4zM8 9.3h8M8 12.3h5' },
    { id: 'tiktok', name: 'تيك توك', en: 'TikTok', handle: '@01blob', url: 'https://www.tiktok.com/@01blob', d: 'M7 3.5h10a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5zM10.3 9v6l4.7-3z' },
    { id: 'instagram', name: 'إنستقرام', en: 'Instagram', handle: '@01blob', url: 'https://www.instagram.com/01blob/', d: 'M3.5 5.5h17v13h-17zM3.5 16l4.7-4.7 4 4 2.8-2.8 5.5 5.5M15.5 9.2h.01' },
    { id: 'discord', name: 'ديسكورد', en: 'Discord', handle: '01Blob', url: 'https://discord.gg/JZs6wgag7D', d: 'M3.5 4.5h11.5v8H9l-3 2.6v-2.6H3.5zM18 8.5h2.5v8H18v2.6l-3-2.6h-4.5' },
    { id: 'kick', name: 'كيك', en: 'Kick', handle: '01blob', url: 'https://kick.com/01blob', d: 'M12 12h.01M8.8 15.2a4.5 4.5 0 0 1 0-6.4M15.2 8.8a4.5 4.5 0 0 1 0 6.4M6 18a8.5 8.5 0 0 1 0-12M18 6a8.5 8.5 0 0 1 0 12' },
  ],
};
