let KL = null;
function kitList() {
  if (KL) return KL;
  const cnt = {},
    it0 = {};
  dishes.concat(EXTRA()).forEach(d => {
    let a;
    try {
      a = shopItems([d]);
    } catch (e) {
      a = [];
    }
    a.forEach(it => {
      if (/^(بشر|قشر|دهن) /.test(it.n)) return;
      if (
        it.bas ||
        (/ أو |مسلوق|مفتت|مقطع|مشوي|محمر|مهروس|متبل|مفروم ناعم|مقشر ومنظف/.test(it.n) && !/^(جمبري)/.test(it.n))
      )
        return;
      cnt[it.key] = (cnt[it.key] || 0) + (d.kind ? 0.3 : 1);
      it0[it.key] = it;
    });
  });
  const lab = n => {
    let x = n
        .replace(/\s*\([^)]*\)/g, '')
        .replace(/\s+[٠-٩\d]+\s*(جم|مل|كيلو)$/, '')
        .trim(),
      y;
    do {
      y = x;
      x = x.replace(/\s+(لتر|كبيرة|صغيرة|كبير|صغير|مجروش|مطحون|مطحونة|عود|خام|ناضجة|ناضج|طازة|طازج|صحيح)$/, '').trim();
    } while (x !== y);
    return x;
  };
  KL = {};
  SORD.split('').forEach(c => {
    const G = {};
    Object.values(it0)
      .filter(it => it.c === c)
      .forEach(it => {
        const l = lab(it.n);
        if (!G[l]) G[l] = { ...it, n: l, keys: [], w: 0 };
        G[l].keys.push(it.key);
        G[l].w += cnt[it.key];
      });
    KL[c] = Object.values(G).sort((a, b) => b.w - a.w || a.n.localeCompare(b.n, 'ar'));
  });
  return KL;
}
const KST = SORD.split('');
function kitTagOf(it) {
  const n = it.n,
    c = it.c;
  if (it.t) return it.t;
  if (c === 'v') return it.k === 'herb' ? null : 'خضار';
  if (c === 'g') {
    if (/^رز/.test(n)) return 'رز';
    if (/^(مكرونة|اسباجتي|إسباجتي|لسان عصفور)/.test(n)) return 'مكرونة';
    if (/^(فول|عدس|حمص|فاصوليا بيضا|لوبيا)/.test(n)) return 'بقول';
    return null;
  }
  if (c === 'd') {
    if (/^بيض/.test(n)) return 'بيض';
    if (/^(جبن|جبنة)/.test(n)) return 'جبن';
    return null;
  }
  if (c !== 'm' && c !== 'z') return null;
  if (/(^| )(فراخ|صدور|أوراك|وراك)( |$)/.test(n)) return 'فراخ';
  if (/مفروم/.test(n)) return 'مفروم';
  if (/^(بط|بطة|حمام|أرانب|ارانب|أرنب|وز|وزة)( |$)/.test(n)) return 'طيور';
  if (/^(سمك|بلطي|بوري|جمبري|تونة|سبيط|كاليماري|فيليه|ماكريل|سردين|بطارخ)/.test(n)) return 'سمك';
  if (/^(لحم|لحمة|كندوز|موزة|كبد|كوارع|ممبار|بفتيك|ستيك|كفتة)/.test(n)) return 'لحمة';
  return null;
}
// Saves a finished inventory. `sel` holds the keys marked as available.
function applyInventory(sel) {
  const L = kitList(),
    all = KST.flatMap(c => L[c]),
    T = today(),
    fresh = [],
    tags = new Set();
  const stOn = {},
    stSeen = {};
  all.forEach(it => {
    const on = sel.includes(it.key),
      st = stOf(it);
    if (st) {
      stSeen[st.k] = 1;
      if (on) stOn[st.k] = 1;
    }
    if (on) {
      it.keys.forEach(K => {
        if (it.c === 'g' || it.c === 's') {
          if (!inv.have.includes(K)) inv.have.push(K);
          inv.at[K] = T;
        } else fresh.push(K);
      });
      const tg = kitTagOf(it);
      if (tg) tags.add(tg === 'مفروم' ? 'لحمة' : tg);
    } else {
      inv.have = inv.have.filter(x => !it.keys.includes(x));
      it.keys.forEach(K => delete inv.at[K]);
    }
  });
  STAP.forEach(st => {
    if (stOn[st.k]) {
      if (pantry.lv[st.k] == null || pantry.lv[st.k] < st.low) pantry.lv[st.k] = st.full;
    } else if (stSeen[st.k] && pantry.lv[st.k] != null && pantry.lv[st.k] >= st.low) pantry.lv[st.k] = 0;
  });
  const oldT = kit.tags || [];
  kit = { at: T, keys: fresh, tags: [...tags], draft: null };
  store('kit', kit);
  saveInv();
  savePantry();
  wkHave = [...new Set(wkHave.filter(t => !oldT.includes(t)).concat(kit.tags.filter(t => TAGS.some(x => x[0] === t))))];
  store('wkhave', wkHave);
}
// Fills "what's at home" from a recent inventory. Returns whether it did.
function prefillHave(force) {
  if (!kit.at || daysAgo(kit.at) >= 7) return false;
  if (!force && (ans.have || []).length) return false;
  if (ans.meal === 'sw' || ans.meal === 'dr') return false;
  ans.have = kit.tags.filter(t => TAGS.some(x => x[0] === t));
  return true;
}
