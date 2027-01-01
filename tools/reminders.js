// مطبخنا الصغير: بينزّل قايمة المشتريات في الريمايندرز.
// افتحه من هنا عشان تختار الليستة أو تغيّرها.
const KEY = 'matbakhna.list';

async function say(title, message) {
  const a = new Alert();
  a.title = title;
  a.message = message;
  a.addAction('تمام');
  await a.present();
}

async function pickList() {
  const lists = (await Calendar.forReminders()).filter(c => c.allowsContentModifications);
  const a = new Alert();
  a.title = 'تنزل في أنهي ليستة؟';
  lists.forEach(c => a.addAction(c.title));
  a.addCancelAction('إلغاء');
  const i = await a.presentSheet();
  if (i < 0) return null;
  Keychain.set(KEY, lists[i].identifier);
  return lists[i];
}

async function savedList() {
  if (!Keychain.contains(KEY)) return null;
  const id = Keychain.get(KEY);
  return (await Calendar.forReminders()).find(c => c.identifier === id) || null;
}

async function main() {
  const text = (args.queryParameters || {}).text || '';
  if (!text.trim()) {
    const list = await pickList();
    if (list) await say('اتحفظت', 'القايمة هتنزل في «' + list.title + '».');
    return;
  }
  const list = (await savedList()) || (await pickList());
  if (!list) return;
  let section = '',
    count = 0;
  for (const line of text
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)) {
    if (line.startsWith('#')) {
      section = line.slice(1).trim();
      continue;
    }
    const r = new Reminder();
    r.title = line;
    r.notes = section;
    r.calendar = list;
    r.save();
    count++;
  }
  await say('نزلوا في «' + list.title + '»', 'عدد الحاجات: ' + count);
}

try {
  await main();
} catch (e) {
  await say('حصلت مشكلة', String(e));
}
Script.complete();
