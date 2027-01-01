// The Ramadan tab. It is an option: off until the user turns it on from the welcome page, the card or the settings.
const dateAr = d => d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
const dayName = d => WD[(d.getDay() + 1) % 7];
const isoDay = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
let ramOpen = null; // the day whose table is unfolded

function ramTab(on) {
  setPrefs({ ramTab: on, noRam: true });
  $('.tab[data-t=ramadan]').hidden = !on;
  $('nav').classList.toggle('six', on);
  $('#sRamTab').value = on ? 'on' : 'off';
  $('#hiRam').setAttribute('aria-pressed', on);
  $('#ramCard').hidden = true;
  if (!on && curTab === 'ramadan') show('ask');
}
function renderRam() {
  const left = ramLeft(),
    first = firstFast(),
    soon = inRamadan(new Date());
  $('#ramMode').innerHTML = Object.entries(RAM_MODES)
    .map(([v, t]) => `<button class="chip" data-rmode="${v}" aria-pressed="${ram.mode === v}">${t}</button>`)
    .join('');
  const from = left.length ? dayAt(ram.start, left[0]) : soon ? new Date() : first;
  $('#ramFrom').value = isoDay(from);
  $('#ramFrom').min = isoDay(new Date());
  $('#ramWhen').textContent = soon
    ? 'سحور كل يوم هو اللي قبل فجره.'
    : `أول رمضان المتوقع ${dayName(first)} ${dateAr(first)}، والرؤية ممكن تفرق يوم. لو غيّرتي اليوم، الأكلات بتتنقل معاه.`;
  $('#ramNew').textContent = !left.length ? 'اعمليلي سفرة ٧ أيام' : 'كمّليها لـ ٧ أيام';
  $('#ramNew').hidden = left.length >= RAM_DAYS;
  $('#ramAll').hidden = !left.length;
  if (!left.includes(ramOpen)) ramOpen = left[0];
  $('#ramDays').innerHTML = left.map(ramDayHTML).join('');
  renderRamShop();
  renderPrep();
}
function ramDayHTML(i) {
  const day = ram.days[i],
    date = dayAt(ram.start, i),
    main = ramDish(day.m),
    ahead = ramAhead(day),
    at = ramStart(day);
  const row = ([k, label]) => {
    const d = ramDish(day[k]);
    if (!d)
      return `<li><span class="fx"><b>${label}</b><button class="lnk" data-rre="${i},${k}">+ ${k === 'w' ? 'ضيفي حلو' : 'اختاريلي'}</button></span></li>`;
    const name = d.id.startsWith('x:') ? esc(d.n) : `<button class="lnk" data-ropen="${i},${k}">${esc(d.n)}</button>`;
    return `<li>${dishArt(d, 'mini')}<span class="fx"><b>${label}</b>${name}</span><button class="x sm2" data-rre="${i},${k}" aria-label="غيّري ${label} يوم ${dayName(date)}">↻</button></li>`;
  };
  return `<details class="card rday" data-rday="${i}"${i === ramOpen ? ' open' : ''}><summary>${main && !day.st ? dishArt(main, 'mini') : ''}<span><b>${dayName(date)} <small>${daysAgo(key(date)) === 0 ? 'النهاردة' : dateAr(date)}</small></b>${day.st ? RAM_AWAY[day.st] : main ? esc(main.n) : ''}</span></summary>
  <ul class="list feast">${RAM_ROWS.filter(([k]) => k === 'h' || !day.st)
    .map(row)
    .join('')}</ul>
  ${at ? `<p class="amt"><b>ادخلي المطبخ</b> حوالي الساعة ${at}</p>` : ''}
  ${ahead.length ? `<p class="amt"><b>محتاج تحضير بدري أو من الليلة اللي قبلها:</b> ${ahead.map(esc).join('، ')}</p>` : ''}
  <label class="f" for="rst${i}">يوم ${dayName(date)}</label><select id="rst${i}" data-rst="${i}">${Object.entries(
    RAM_AWAY,
  )
    .map(([v, t]) => `<option value="${v}"${v === day.st ? ' selected' : ''}>${t}</option>`)
    .join('')}</select></details>`;
}
function renderRamShop() {
  const items = ramItems(),
    need = items.filter(it => !ramHas(it)),
    had = items.filter(ramHas);
  $('#ramShopCard').hidden = !items.length;
  if (!items.length) return;
  const groups = SORD.split('')
    .map(c => [c, need.filter(it => it.c === c).sort((a, b) => a.n.localeCompare(b.n, 'ar'))])
    .filter(g => g[1].length);
  const chips = (list, on) =>
    `<div class="chips shop">${list.map(it => `<button class="chip sh" data-rgot="${esc(it.key)}" data-on="${on}">${esc(sLabel(it))}</button>`).join('')}</div>`;
  $$('[data-rshop]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.rshop === ram.shop));
  $('#ramPpl').textContent = need.length
    ? 'محتاجين ' + AD(need.length) + ' حاجة، محسوبة على ' + NP(prefs.ppl || 4)
    : 'كل اللي محتاجاه عندك';
  $('#ramShop').innerHTML =
    groups.map(([c, a]) => `<h3>${SCAT[c]}</h3>${chips(a, 1)}`).join('') +
    (need.length ? '<p class="hint">دوسي على أي حاجة عندك، وهتتشال من القايمة.</p>' : '') +
    (had.length
      ? `<details class="have"><summary>مش محسوبين عشان عندك (${AD(had.length)})</summary>${chips(had, '')}<p class="hint">لو حاجة منهم خلصت، دوسي عليها وهترجع للقايمة.</p></details>`
      : '');
  $('#ramWa').hidden = !need.length;
  $('#ramWa').href =
    'https://wa.me/' +
    PH() +
    '?text=' +
    encodeURIComponent(
      'مشتريات رمضان:\n' +
        groups.map(([c, a]) => '\n' + SCAT[c] + ':\n' + a.map(it => '- ' + sLabel(it)).join('\n')).join('\n'),
    );
}
function renderPrep() {
  const open = $('#ramPrep details[open]'),
    was = open && open.dataset.prep,
    done = n => ram.prep.includes(n),
    lacks = RAM_STOCK.filter(n => !done(n)),
    freeze = RAM_FREEZE.filter(([n]) => ramNamed(n)),
    frozen = freeze.filter(([n]) => done(n)).length;
  $('#ramPrep').innerHTML =
    `<p class="q" role="heading" aria-level="2">قبل رمضان<small>اللي يتجهز بدري بيريّحك وإنتي صايمة. اعملي اللي يناسبك بس.</small></p>
  <details data-prep="a"${was === 'a' ? ' open' : ''}><summary>خزين البيت (${AD(RAM_STOCK.length - lacks.length)} من ${AD(RAM_STOCK.length)})</summary><p class="hint">دوسي على اللي عندك.</p>
  <div class="chips shop">${RAM_STOCK.map(n => `<button class="chip sh" data-rprep="${esc(n)}" aria-pressed="${done(n)}">${esc(n)}</button>`).join('')}</div>
  ${lacks.length ? `<a class="wa list" target="_blank" rel="noopener" href="https://wa.me/${PH()}?text=${encodeURIComponent('خزين رمضان:\n' + lacks.map(n => '- ' + n).join('\n'))}">ابعتي الناقص على واتساب (${AD(lacks.length)})</a>` : ''}</details>
  <details data-prep="b"${was === 'b' ? ' open' : ''}><summary>يتجهز ويدخل الفريزر (${AD(frozen)} من ${AD(freeze.length)})</summary>
  <ul class="list">${freeze
    .map(
      ([n, keep, how]) =>
        `<li class="prep"><button class="cstep" data-rprep="${esc(n)}" aria-pressed="${done(n)}"><span class="bx">${done(n) ? CHECK : ''}</span><span><b>${esc(n)}</b><small>لحد ${keep} · ${esc(how)}</small></span></button><button class="lnk" data-rrec="${esc(ramNamed(n).id)}" aria-label="طريقة ${esc(n)}">الطريقة</button></li>`,
    )
    .join('')}</ul>
  <p class="hint">اكتبي التاريخ على كل كيس. فكّي اللحوم في التلاجة مش على الرخامة، واللي فك بره ماترجعيهوش الفريزر. المدد دي عشان الطعم يفضل حلو.</p></details>`;
}
function openRamDish(d, label) {
  const b = $('#ramDish');
  b.hidden = false;
  b.dataset.id = d.id;
  b.dataset.lbl = label;
  b.innerHTML = boxHTML(b, d);
  b.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
}
$('#v-ramadan').addEventListener('click', e => {
  const at = name => e.target.closest(`[data-${name}]`);
  let b;
  if ((b = at('rmode'))) {
    setRam({ mode: b.dataset.rmode });
    renderRam();
    if (ramLeft().length) toast('هيمشي على أي تغيير أو خطة جديدة');
  } else if ((b = at('rre'))) {
    const [i, k] = b.dataset.rre.split(',');
    ramSwap(+i, k);
    renderRam();
    const again = $(`[data-rre="${i},${k}"]`);
    if (again) again.focus({ preventScroll: true });
  } else if ((b = at('ropen'))) {
    const [i, k] = b.dataset.ropen.split(',');
    const d = ramDish(ram.days[i][k]);
    if (d) openRamDish(d, (k === 'h' ? 'سحور ' : 'فطار ') + dayName(dayAt(ram.start, +i)));
  } else if ((b = at('rrec'))) openRamDish(ramDish(b.dataset.rrec), 'تجهيز رمضان');
  else if ((b = at('rgot'))) {
    ramGot(b.dataset.rgot, !!b.dataset.on);
    renderRamShop();
    renderPantry();
  } else if ((b = at('rshop'))) {
    setRam({ shop: +b.dataset.rshop });
    renderRamShop();
  } else if ((b = at('rprep'))) {
    togglePrep(b.dataset.rprep);
    renderPrep();
  }
});
$('#ramDays').addEventListener(
  'toggle',
  e => {
    if (e.target.open) ramOpen = +e.target.dataset.rday;
  },
  true,
);
$('#ramDays').addEventListener('change', e => {
  if (!e.target.dataset.rst) return;
  ramAway(+e.target.dataset.rst, e.target.value);
  renderRam();
});
const pickedStart = () => {
  const v = $('#ramFrom').value;
  return v && v >= isoDay(new Date()) ? key(dayAt(v, 0)) : today();
};
$('#ramFrom').addEventListener('change', () => {
  if (!ramLeft().length) return;
  // the days already over do not come back
  setRam({ days: ramLeft().map(i => ram.days[i]), start: pickedStart() });
  renderRam();
  toast('نقلنا السفرة لليوم ده');
});
$('#ramNew').addEventListener('click', () => {
  ramLeft().length ? moreRam() : newRam(pickedStart());
  ramOpen = null;
  renderRam();
  burstAt($('#ramNew'), 30, true);
  toast('سفرة رمضان جاهزة');
});
$('#ramAll').addEventListener('click', e => {
  const b = e.currentTarget;
  if (b._sure !== 1) {
    b._sure = 1;
    b.textContent = 'هتتمسح؟ دوسي تاني';
    setTimeout(() => {
      b._sure = 0;
      b.textContent = 'خطة جديدة خالص';
    }, 4000);
    return;
  }
  b._sure = 0;
  b.textContent = 'خطة جديدة خالص';
  newRam(pickedStart());
  ramOpen = null;
  $('#ramDish').hidden = true;
  renderRam();
  toast('سفرة رمضان جاهزة');
});
$('#ramMg').value = ram.maghrib;
$('#ramMg').addEventListener('change', e => {
  setRam({ maghrib: e.target.value });
  renderRam();
  toast('اتحفظ');
});
$('#ramYes').addEventListener('click', () => {
  ramTab(true);
  show('ramadan');
});
$('#ramNo').addEventListener('click', () => {
  setPrefs({ noRam: true });
  $('#ramCard').hidden = true;
});
if (prefs.ramTab) ramTab(true);
// People who came before the option existed are asked once.
$('#ramCard').hidden = !!prefs.noRam || stats.days.length < 2;
