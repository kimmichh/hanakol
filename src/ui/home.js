const NUDGES = [
  'كام سؤال صغيرين، وأنا أختارلك.',
  'مافيش قرار غلط النهاردة، أي حاجة من إيدك حلوة.',
  'خدي نفس، واختاري على مهلك.',
  'قرار واحد بس، وبعدين الباقي سهل.',
];
function greet() {
  drawScene();
  const h = new Date().getHours(),
    nm = prefs.name ? ' يا شيف ' + prefs.name : ' يا شيف';
  $('#hello').textContent = (isRam() ? 'رمضان كريم' : h < 12 ? 'صباح الفل' : h < 17 ? 'نهارك سعيد' : 'مساء الورد') + nm;
  const n = hist.filter(x => daysAgo(x.d) < 7).length;
  $('#nudge').textContent =
    n >= 5
      ? 'طبختي ' + n.toLocaleString('ar-EG') + ' مرات الأسبوع ده. مطبخك منوّر يا ' + CHEF() + '.'
      : n >= 3
        ? 'طبختي ' + n.toLocaleString('ar-EG') + ' مرات الأسبوع ده، تسلم إيدك.'
        : NUDGES[new Date().getDate() % NUDGES.length];
  const names = ['حد', 'اتنين', 'تلات', 'أربع', 'خميس', 'جمعة', 'سبت'],
    w = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    w.push(
      `<div class="day${i === 0 ? ' today' : ''}${hist.some(x => x.d === k) ? ' on' : ''}">${names[d.getDay()]}<i></i></div>`,
    );
  }
  $('#week').innerHTML = w.join('');
}
