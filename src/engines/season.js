const JUICES = 'قمر الدين،تمر هندي،سوبيا،خروب،كركديه،ليمون بالنعناع'.split('،');
// Gentle on a fasting stomach: filling, not salty, fried or spicy.
const SUHOOR =
  'فول بالزيت والليمون،فول بالطحينة،بيض مسلوق وسلطة،عجة بالبقدونس،أومليت بالجبنة والخضار،بيض بالطماطم،بيض بالبطاطس،شكشوكة،جبنة قريش بالخيار والنعناع،زبادي بالفاكهة والعسل،شوفان باللبن والموز،بليلة باللبن،حمص بالطحينة'.split(
    '،',
  );
// Ramadan by the phone's Umm al-Qura calendar, for any year. A 29-day month gets one more day, because the
// sighting in Egypt can differ. The user can always force the mode on or off.
const HIJRI = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { month: 'numeric', day: 'numeric' });
function hijri(date) {
  const part = t => +(HIJRI.formatToParts(date).find(p => p.type === t) || {}).value;
  return { month: part('month'), day: part('day') };
}
function inRamadan(date) {
  if (HIJRI.resolvedOptions().calendar !== 'islamic-umalqura') return false;
  if (hijri(date).month === 9) return true;
  const before = new Date(date);
  before.setDate(before.getDate() - 1);
  const h = hijri(before);
  return h.month === 9 && h.day === 29;
}
function isRam() {
  const r = prefs.ram || 'auto';
  if (r === 'on') return true;
  if (r === 'off') return false;
  return inRamadan(new Date());
}

// Coptic Easter Sunday (Julian computus, 13 days behind until 2099); Sham el-Nessim is the day after.
function shamElNessim(year) {
  const d = ((year % 19) * 19 + 15) % 30,
    e = (2 * (year % 4) + 4 * (year % 7) - d + 34) % 7,
    n = d + e + 114;
  return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1 + 13 + 1);
}
// What the kitchen is decorated for: 'ramadan', 'eid', 'spring' (Sham el-Nessim week), 'summer', 'winter' or ''.
function seasonOf(date) {
  if (isRam()) return 'ramadan';
  if (HIJRI.resolvedOptions().calendar === 'islamic-umalqura') {
    const { month, day } = hijri(date);
    if ((month === 10 && day <= 3) || (month === 12 && day >= 10 && day <= 13)) return 'eid';
  }
  const away = Math.round((shamElNessim(date.getFullYear()) - date) / 864e5);
  if (away >= -1 && away <= 5) return 'spring';
  const m = date.getMonth();
  return m >= 5 && m <= 8 ? 'summer' : m === 11 || m <= 1 ? 'winter' : '';
}
