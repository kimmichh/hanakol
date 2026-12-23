let prefs = load('prefs', { name: '', phone: '' });
prefs.name = typeof prefs.name === 'string' ? prefs.name.trim().slice(0, 20) : '';
if (typeof prefs.phone !== 'string') prefs.phone = String(prefs.phone || '');
if (!(+prefs.ppl > 0 && +prefs.ppl <= 30)) prefs.ppl = 4;
else prefs.ppl = +prefs.ppl;
const CHEF = () => (prefs.name ? 'شيف ' + prefs.name : 'شيف');
const PH = () => {
  let p = String(prefs.phone || '')
    .replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c))
    .replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c))
    .replace(/\D/g, '');
  if (p.startsWith('00')) p = p.slice(2);
  if (/^01[0125]\d{8}$/.test(p)) p = '2' + p;
  else if (/^1[0125]\d{8}$/.test(p)) p = '20' + p;
  return /^[1-9]\d{9,14}$/.test(p) && !/^20(?!1[0125]\d{8}$)/.test(p) ? p : '';
};
function setPrefs(change) {
  prefs = { ...prefs, ...change };
  store('prefs', prefs);
}
