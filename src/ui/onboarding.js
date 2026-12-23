// The first visit: an opening scene, a short tour, the name, then a few favourites.
// Shown once. The tour alone can be replayed from the settings.
const HI_DISHES = [
  // name, where it lands around the pot, in stage units
  ['ملوخية بالفراخ', -31, -2],
  ['كشري', 31, -2],
  ['مكرونة بالبشاميل', -25, -26],
  ['حواوشي', 25, -26],
  ['فراخ بانيه', 0, -37],
  ['شكشوكة', -31, 22],
  ['محشي كرنب', 31, 22],
];
const LOVED =
  'كشري،ملوخية بالفراخ،مكرونة بالبشاميل،محشي كرنب،فراخ بانيه،حواوشي،كفتة مشوية،صينية بطاطس باللحمة،شكشوكة،سمك مشوي وصيادية،كبدة إسكندراني،بيتزا البيت'.split(
    '،',
  );
const TOUR_DISH = BASE.find(d => d.n === 'ملوخية بالفراخ');
const tick = (list, done) =>
  `<ul>${list.map((t, i) => `<li${i < done ? ' class="on"' : ''} style="--i:${i}"><i></i>${t}</li>`).join('')}</ul>`;
const TOUR = [
  [
    'كام سؤال صغيرين',
    'عايزين فطار ولا غدا؟ معاكم وقت قد إيه؟ وفي البيت إيه؟',
    () => ['غدا', 'حوالي ساعة', 'فراخ', 'رز'].map((t, i) => `<span class="pick" style="--i:${i}">${t}</span>`).join(''),
  ],
  [
    'أكلة واحدة على مزاجكم',
    'مش قايمة تحيّر. ولو مش عاجباكم، «لأ، غيرها» بدوسة أو سحبة.',
    () => dishArt(TOUR_DISH) + '<b>ملوخية بالفراخ</b><span class="go">بطبخها دلوقتي</span>',
  ],
  [
    'خطوة بخطوة لحد الطبق',
    'المقادير على عدد أفراد البيت، ومؤقت لكل خطوة محتاجة وقت.',
    () => cookArt(TOUR_DISH, 0.7) + tick(['سلق الفراخ', 'التقلية', 'الملوخية على المرقة'], 2),
  ],
  [
    'والمشتريات جاهزة',
    'خطة الأسبوع بتعمل القايمة لوحدها، وتتبعت على واتساب.',
    () => tick(['فرخة', '٢ كيس ملوخية', 'راس توم', 'كيلو رز'], 3) + '<span class="go wa">ابعتي على واتساب</span>',
  ],
];
let hiReplay = false,
  hiSlide = 0;
function hiStep(n) {
  $$('#hi .hs').forEach((s, i) => (s.hidden = i !== n));
  $('#hi').scrollTop = 0;
  if (n === 1) tour(0);
  if (n === 3) drawLoved();
  const h = n === 2 ? $('#naIn') : $$('#hi .hs')[n].querySelector('h2');
  h.focus({ preventScroll: true });
}
function hiOpen(n) {
  document.documentElement.classList.add('hi-on');
  if (n === 0) drawHero();
  $('#hi').hidden = false;
  hiStep(n);
}
function hiClose() {
  $('#hi').hidden = true;
  document.documentElement.classList.remove('hi-on');
}
function drawHero() {
  const pot = $('.pot').cloneNode(true);
  pot.querySelector('#scene').remove();
  pot.querySelector('#face').innerHTML = FACES.happy;
  pot.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
  pot.setAttribute('viewBox', '20 8 220 164');
  pot.setAttribute('class', 'hpot');
  $('#hiStage').innerHTML =
    '<div class="rays"></div>' +
    HI_DISHES.map(
      ([n, x, y], i) =>
        `<div class="fly" style="--x:${x};--y:${y};--i:${i}"><div class="bob">${dishArt(
          BASE.find(d => d.n === n),
          'mini',
        )}</div></div>`,
    ).join('');
  $('#hiStage').appendChild(pot);
}
function tour(i) {
  hiSlide = i;
  const [title, text, scene] = TOUR[i];
  $('#trT').textContent = title;
  $('#trP').textContent = text;
  $('#trScene').innerHTML = `<div class="shot">${scene()}</div>`;
  $('#trDots').innerHTML = TOUR.map((_, k) => `<i${k === i ? ' class="on"' : ''}></i>`).join('');
  $('#trN').textContent = `${AD(i + 1)} من ${AD(TOUR.length)}`;
  $('#trBack').hidden = i === 0;
  $('#trNext').textContent = i < TOUR.length - 1 ? 'اللي بعده' : hiReplay ? 'تمام' : 'فهمت، يلا';
  $('#trSkip').textContent = hiReplay ? 'قفل' : 'تخطي الشرح';
}
const tourEnd = () => (hiReplay ? hiClose() : hiStep(2));
function drawLoved() {
  $('#hiName').textContent = prefs.name ? 'أهلًا يا ' + CHEF() : 'أهلًا وسهلًا';
  $('#hiFav').innerHTML = LOVED.map(byName)
    .filter(Boolean)
    .map(
      d =>
        `<button class="tile" data-love="${esc(d.id)}" aria-pressed="false">${dishArt(d, 'mini')}<span>${esc(d.n)}</span></button>`,
    )
    .join('');
}
function hiStart() {
  if (DEVICE.inApp && !$('#hi')._told) {
    $('#hi')._told = true;
    $('#inApp').hidden = false;
  } else hiStep(1);
}
// The name or a skip is what marks the visit as no longer the first.
function naDone(n) {
  prefs.sex = $('#naSex .chip[aria-pressed=true]').dataset.sx === 'm' ? 'm' : 'f';
  $('#sSex').value = prefs.sex;
  if (n) {
    prefs.name = n;
    $('#sName').value = n;
  } else prefs.skipName = true;
  startMasc();
  store('prefs', prefs);
  greet();
}
$('#hiGo').addEventListener('click', hiStart);
$('#hiSkip').addEventListener('click', () => {
  naDone('');
  hiClose();
});
$('#trNext').addEventListener('click', () => {
  if (hiSlide === TOUR.length - 1) tourEnd();
  else tour(hiSlide + 1);
});
$('#trBack').addEventListener('click', () => {
  tour(hiSlide - 1);
  if (!hiSlide) $('#trNext').focus();
});
$('#trSkip').addEventListener('click', tourEnd);
$('#naSex').addEventListener('click', e => {
  const b = e.target.closest('[data-sx]');
  if (!b) return;
  e.stopPropagation();
  $$('#naSex .chip').forEach(c => c.setAttribute('aria-pressed', c === b));
});
$('#naOk').addEventListener('click', () => {
  const n = $('#naIn').value.trim();
  if (!n) {
    $('#naIn').focus();
    return;
  }
  naDone(n);
  hiStep(3);
});
$('#naIn').addEventListener('keydown', e => {
  if (e.key === 'Enter') $('#naOk').click();
});
$('#naSkip').addEventListener('click', () => {
  naDone($('#naIn').value.trim().slice(0, 20));
  hiStep(3);
});
$('#naBk').addEventListener('click', () => $('#bkFile').click());
$('#hiFav').addEventListener('click', e => {
  const b = e.target.closest('[data-love]');
  if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
});
$('#hiPpl').addEventListener('click', e => {
  const b = e.target.closest('[data-n]');
  if (!b) return;
  e.stopPropagation();
  $$('#hiPpl .chip').forEach(c => c.setAttribute('aria-pressed', c === b));
});
$('#hiDone').addEventListener('click', () => {
  addFavourites($$('#hiFav [aria-pressed=true]').map(b => b.dataset.love));
  const ppl = +$('#hiPpl .chip[aria-pressed=true]').dataset.n;
  setPrefs({ ppl });
  $('#sPpl').value = ppl;
  renderMine();
  hiClose();
  burst(innerWidth / 2, innerHeight / 2, 40, true);
  toast('المطبخ مطبخك يا ' + CHEF());
});
$('#tourAgain').addEventListener('click', () => {
  hiReplay = true;
  hiOpen(1);
});
if (!prefs.name && !prefs.skipName) hiOpen(0);
else if (DEVICE.inApp) $('#inApp').hidden = false;
