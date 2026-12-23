document.addEventListener('click', e => {
  const r = e.target.closest('[data-rate]');
  if (!r || !r.dataset.rid) return;
  const id = r.dataset.rid,
    v = +r.dataset.rate;
  if (rate[id] === v) delete rate[id];
  else rate[id] = v;
  store('rate', rate);
  if (rate[id] != null) countDish('rated-' + ['bad', 'ok', 'good'][rate[id] + 1], id);
  renderLog();
  const msg =
    rate[id] === 1
      ? 'يبقى نعيدها قريب يا ' + esc(CHEF()) + ' 😋'
      : rate[id] === -1
        ? 'ولا يهمك، مش كل أكلة لازم تعجب. مش هقترحها كتير بعد كده.'
        : rate[id] === 0
          ? 'تمام، اتسجلت «عادي».'
          : 'اتشال التقييم.';
  const ra = r.closest('.rate-ask');
  if (ra)
    ra.innerHTML =
      'عجبتكم؟' +
      rateBtns(id) +
      '<p class="hint rmsg">' +
      msg +
      '</p>' +
      (own(id) || r.closest('#fb')
        ? ''
        : `<button class="btn ghost fbbtn" data-fb="${esc(id)}">قوليلنا رأيك في الوصفة</button>`);
  else toast(rate[id] == null ? 'اتشال التقييم' : 'اتسجل');
});
