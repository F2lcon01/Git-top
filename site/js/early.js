/* قبل أول رسم: المظهر المختار، وهل هي أول زيارة. */
try { var o = JSON.parse(localStorage.getItem('rasid.v1')) || {}, e = document.documentElement; if (o.theme === 'dark' || o.theme === 'light') e.dataset.theme = o.theme; if (o.last) e.classList.add('back'); } catch (x) { /* تخزين ممنوع */ }
