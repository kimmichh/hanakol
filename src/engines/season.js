const JUICES = 'قمر الدين،تمر هندي،سوبيا،خروب،عرقسوس،كركديه،ليمون بالنعناع'.split('،');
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
