const JUICES = 'قمر الدين،تمر هندي،سوبيا،خروب،عرقسوس،كركديه،ليمون بالنعناع'.split('،');
const RAM_FROM = new Date(2027, 1, 8),
  RAM_TO = new Date(2027, 2, 9, 23, 59);
function isRam() {
  const r = prefs.ram || 'auto';
  if (r === 'on') return true;
  if (r === 'off') return false;
  const n = new Date();
  return n >= RAM_FROM && n <= RAM_TO;
}
