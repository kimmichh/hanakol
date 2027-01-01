function renderStats() {
  const wk = stats.days.filter(s => daysAgo(s) < 7).length,
    ar = x => (x || 0).toLocaleString('ar-EG');
  $('#stats').innerHTML =
    `<li><span class="nm">أيام فتح التطبيق الأسبوع ده</span><b>${ar(wk)}</b></li><li><span class="nm">«بطبخها دلوقتي»</span><b>${ar(stats.ok)}</b></li><li><span class="nm">«لأ، غيرها»</span><b>${ar(stats.chg)}</b></li><li><span class="nm">لفّات العجلة</span><b>${ar(stats.spin)}</b></li><li><span class="nm">منيوهات العزومة</span><b>${ar(stats.feast)}</b></li>`;
}
$('#sName').value = prefs.name || '';
$('#sSex').value = prefs.sex === 'm' ? 'm' : 'f';
$('#sRam').value = prefs.ram || 'auto';
$('#sRamTab').value = prefs.ramTab ? 'on' : 'off';
$('#sPpl').value = prefs.ppl;
$('#sPhone').value = prefs.phone || '';
function applyTheme() {
  const t = prefs.theme === 'light' || prefs.theme === 'dark' ? prefs.theme : '';
  if (t) document.documentElement.dataset.theme = t;
  else delete document.documentElement.dataset.theme;
  const ms = document.querySelectorAll('meta[name=theme-color]');
  ms.forEach((m, i) => (m.content = t ? (t === 'dark' ? '#1d1716' : '#f4e6dc') : i ? '#1d1716' : '#f4e6dc'));
}
$('#sTheme').value = prefs.theme || 'auto';
applyTheme();
$('#sMotion').value = prefs.motion === 'off' ? 'off' : 'auto';
function saveSettings(e) {
  const id = e.target.id,
    sx0 = prefs.sex === 'm' ? 'm' : 'f',
    sx = $('#sSex').value;
  if (id === 'sPhone') {
    const raw = $('#sPhone').value.trim(),
      old = prefs.phone;
    prefs.phone = raw;
    if (raw && !PH()) {
      prefs.phone = old;
      toast('الرقم ده مش مظبوط. اكتبيه كده: 01012345678');
      return;
    }
  }
  setPrefs({
    sex: sx,
    skipName: true,
    name: $('#sName').value.trim().slice(0, 20),
    ppl: +$('#sPpl').value || 4,
    ram: $('#sRam').value,
    theme: $('#sTheme').value,
    motion: $('#sMotion').value,
  });
  if (id === 'sRamTab') ramTab($('#sRamTab').value === 'on');
  applyRam();
  applyTheme();
  applyMotion();
  if (sx !== sx0) {
    save();
    location.reload();
    return;
  }
  greet();
  if (curTab === 'week' && week) renderWeek();
  toast('اتحفظ');
}
['#sName', '#sPhone', '#sPpl', '#sRam', '#sRamTab', '#sSex', '#sTheme', '#sMotion'].forEach(x =>
  $(x).addEventListener('change', saveSettings),
);
