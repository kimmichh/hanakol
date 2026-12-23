// The kitchen album, the last 30 days, the challenge, and the dialog with a dish's photo and note.
let withPhoto = new Set();
const readPhotos = () =>
  photoIds().then(
    ids => {
      withPhoto = new Set(ids);
      if (curTab === 'mine') renderAlbum();
    },
    () => {},
  );
const times = n => (n === 1 ? 'مرة' : n === 2 ? 'مرتين' : AD(n) + (n <= 10 ? ' مرات' : ' مرة'));
const tile = (d, o) =>
  `<button class="tile${o ? '' : ' grey'}" ${o ? 'data-mem' : d.kind === 'sw' ? 'data-opensw' : d.kind === 'dr' ? 'data-opendr' : 'data-open'}="${esc(o || !d.kind ? d.id : d.n)}">${dishArt(d, 'mini')}<span>${esc(d.n)}</span>${o ? `<small>${times(o.n)}${withPhoto.has(d.id) ? ' 📷' : ''}${notes[d.id] ? ' ✎' : ''}</small>` : ''}</button>`;
let albumAll = false;
function renderAlbum() {
  const list = cooked();
  $('#albumN').textContent = list.length
    ? 'طبختوا ' +
      (list.length === 1
        ? 'أكلة واحدة'
        : list.length === 2
          ? 'أكلتين'
          : AD(list.length) + (list.length <= 10 ? ' أكلات' : ' أكلة')) +
      ' لحد دلوقتي. دوسي على أي طبق تحطي صورة أو ملحوظة.'
    : 'كل أكلة تطبخوها طبقها هيتحط هنا.';
  $('#album').innerHTML =
    list.map(o => tile(o.d, o)).join('') +
    (albumAll
      ? untried()
          .map(d => tile(d))
          .join('')
      : '');
  $('#albumAll').textContent = albumAll ? 'اللي طبخناه بس' : 'وريني الباقي';
}
$('#albumAll').addEventListener('click', () => {
  albumAll = !albumAll;
  renderAlbum();
});

// ---- the last 30 days
let recapPic = null;
function renderRecap() {
  const r = recap();
  $('#recapCard').hidden = !r;
  recapPic = null;
  if (!r) return;
  const top = r.top.map(t => ({ d: byId0(t.id), n: t.n }));
  $('#recap').innerHTML =
    `<div class="top3">${top.map(t => `<div>${dishArt(t.d, 'mini')}<span>${esc(t.d.n)}</span><small>${times(t.n)}</small></div>`).join('')}</div><p class="amt">طبختوا ${times(r.meals)}، ${r.kinds === 1 ? 'أكلة واحدة' : r.kinds === 2 ? 'أكلتين مختلفين' : AD(r.kinds) + (r.kinds <= 10 ? ' أكلات مختلفة' : ' أكلة مختلفة')}. تسلم إيدك يا ${esc(CHEF())}.</p>`;
  // made ahead, so that sharing it happens inside the tap
  Promise.all(top.map(t => drawingOf(t.d))).then(pics => {
    if (pics.every(Boolean)) recapPic = recapFile(r, top, pics);
  });
}
function recapFile(r, top, pics) {
  const c = document.createElement('canvas'),
    x = c.getContext('2d'),
    F = 'Tajawal, "Segoe UI", Tahoma, sans-serif';
  c.width = c.height = 1080;
  x.fillStyle = '#f4e6dc';
  x.fillRect(0, 0, 1080, 1080);
  x.fillStyle = '#fffaf6';
  x.fillRect(32, 32, 1016, 1016);
  x.direction = 'rtl';
  x.textAlign = 'center';
  const say = (t, y, size, color, w = 700, at = 540, max = 940) => {
    x.font = `${w} ${size}px ${F}`;
    x.fillStyle = color;
    x.fillText(M(t), at, y, max);
  };
  say('حصاد مطبخنا', 150, 76, '#a85a2a');
  say('آخر ٣٠ يوم', 215, 38, '#75594f', 500);
  top.forEach((t, i) => {
    const at = top.length === 1 ? 540 : top.length === 2 ? 750 - i * 420 : 860 - i * 320;
    x.drawImage(pics[i], at - 150, 320, 300, 225);
    say(t.d.n, 610, 36, '#3b2a27', 700, at, 300);
    say(times(t.n), 660, 32, '#75594f', 500, at, 300);
  });
  say('طبخنا ' + times(r.meals), 810, 58, '#3b2a27');
  say('هناكل ايه انهاردة؟', 980, 32, '#75594f', 500);
  return pngFile(c, 'حصاد-مطبخنا');
}
$('#recapShare').addEventListener('click', () => {
  if (!recapPic) {
    toast('ثانية واحدة والصورة تجهز');
    return;
  }
  if (!sharePicture(recapPic, 'حصاد مطبخنا')) toast('اتحفظت الصورة، ابعتيها لمين ما تحبي');
});

// ---- the challenge
function renderChallenge() {
  const c = challengeNow();
  $('#chal').innerHTML = !c
    ? `<div class="chips">${Object.entries(CHALLENGES)
        .map(([k, o]) => `<button class="chip" data-chal="${k}">${o.name}</button>`)
        .join('')}</div>`
    : c.done.length >= c.goal
      ? `<div class="done">عملتوها يا ${esc(CHEF())}! ${c.name} 🎉</div><div class="row"><button class="btn ghost" data-chal="">تمام</button></div>`
      : `<p class="amt"><b>${c.name}</b><br>${c.hint}</p><div class="dots" role="img" aria-label="خلص ${AD(c.done.length)} من ${AD(c.goal)}">${Array.from(
          { length: c.goal },
          (_, i) => (c.done[i] ? dishArt(byId0(c.done[i]), 'mini') : '<i></i>'),
        ).join(
          '',
        )}</div><p class="hint">الاقتراحات هتميل للي ينفع فيه.</p><div class="row"><button class="btn ghost" data-chal="">كفاية كده</button></div>`;
}
$('#chal').addEventListener('click', e => {
  const b = e.target.closest('[data-chal]');
  if (!b) return;
  setChallenge(b.dataset.chal);
  renderChallenge();
  if (b.dataset.chal) toast('يلا بينا، براحتكم خالص');
});
function renderMemory() {
  renderAlbum();
  renderRecap();
  renderChallenge();
}

// ---- photo and note of one dish
let memId = '';
function openMemory(id) {
  const d = byId0(id);
  if (!d) return;
  memId = id;
  const o = cooked().find(x => x.d.id === id);
  $('#mmT').textContent = d.n;
  $('#mmWhen').textContent = o
    ? 'طبختوها ' +
      times(o.n) +
      '، آخر مرة ' +
      ago(hist.filter(h => h.id === id).sort((a, b) => daysAgo(a.d) - daysAgo(b.d))[0].d)
    : '';
  $('#mmNote').value = notes[id] || '';
  showPhoto(null);
  $('#mem').hidden = false;
  getPhoto(id).then(
    v => memId === id && showPhoto(v),
    () => {},
  );
}
function showPhoto(v) {
  const ok = isPhoto(v);
  $('#mmPic').innerHTML = ok ? `<img src="${v}" alt="صورة ${esc(byId0(memId).n)} من مطبخكم">` : dishArt(byId0(memId));
  $('#mmAdd').textContent = ok ? '📷 غيّري الصورة' : '📷 حطي صورة';
  $('#mmDrop').hidden = !ok;
}
// Shrunk before saving: a phone photo is several MB, this is around 150 KB.
async function shrink(file) {
  const img = new Image(),
    url = URL.createObjectURL(file);
  try {
    img.src = url;
    await img.decode();
    const k = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight)),
      c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.78);
  } finally {
    URL.revokeObjectURL(url);
  }
}
$('#mmAdd').addEventListener('click', () => $('#mmFile').click());
$('#mmFile').addEventListener('change', async e => {
  const f = e.target.files[0],
    id = memId;
  e.target.value = '';
  if (!f) return;
  let v;
  try {
    v = await shrink(f);
  } catch {
    toast('الصورة دي مش بتتفتح، جربي واحدة تانية');
    return;
  }
  try {
    await putPhotos({ [id]: v });
  } catch {
    toast('مفيش مساحة كفاية على الموبايل، والصورة ماتحفظتش');
    return;
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if (memId === id) showPhoto(v);
  toast('اتحفظت الصورة على الموبايل ده');
  readPhotos();
});
$('#mmDrop').addEventListener('click', async e => {
  const b = e.currentTarget;
  if (b._sure !== 1) {
    b._sure = 1;
    b.textContent = 'متأكدة؟ دوسي تاني';
    setTimeout(() => {
      b._sure = 0;
      b.textContent = 'شيلي الصورة';
    }, 4000);
    return;
  }
  await dropPhoto(memId).catch(() => {});
  showPhoto(null);
  readPhotos();
});
$('#mmNote').addEventListener('input', e => setNote(memId, e.target.value));
$('#mmOpen').addEventListener('click', () => {
  $('#mem').hidden = true;
  const d = byId0(memId);
  show('ask');
  if (d.kind === 'sw') showSweet($('#result'), d);
  else if (d.kind === 'dr') showDrink($('#result'), d);
  else openDish(d);
});
$('#mmClose').addEventListener('click', () => {
  $('#mem').hidden = true;
  if (curTab === 'mine') renderAlbum();
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-mem]');
  if (b) openMemory(b.dataset.mem);
});
readPhotos();
