(function () {
  const wipe = () => {
    try {
      const o = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k.startsWith('hnakl.')) o[k.slice(6)] = localStorage.getItem(k);
      }
      localStorage.setItem('hnakl_prev', JSON.stringify(o));
      Object.keys(o).forEach(k => localStorage.removeItem('hnakl.' + k));
    } catch (e) {}
  };
  if (/[?&]reset=1/.test(location.search)) {
    wipe();
    const go = () => location.replace(location.pathname);
    try {
      const r = indexedDB.deleteDatabase('hanakol');
      r.onsuccess = r.onerror = go;
      setTimeout(go, 1500);
    } catch (e) {
      go();
    }
    return;
  }
  window.__boot = 0;
  window.addEventListener('error', () => {
    if (window.__boot || document.getElementById('crash')) return;
    const d = document.createElement('div');
    d.id = 'crash';
    d.setAttribute(
      'style',
      'position:fixed;inset:auto 12px 12px 12px;z-index:99;background:#fffaf6;color:#3b2a27;border:1px solid #c8743f;border-radius:16px;padding:14px;font:16px Tajawal,sans-serif;direction:rtl;line-height:1.6',
    );
    d.innerHTML =
      'حصلت مشكلة في فتح التطبيق. ممكن نبدأ من جديد، وهحتفظ بنسخة من بياناتك القديمة.<br><button style="margin-top:8px;min-height:44px;padding:0 18px;border-radius:12px;border:0;background:#c8743f;color:#fff;font:inherit;font-weight:700">ابدئي من جديد</button>';
    d.querySelector('button').onclick = () => {
      wipe();
      location.reload();
    };
    (document.body || document.documentElement).appendChild(d);
  });
})();
