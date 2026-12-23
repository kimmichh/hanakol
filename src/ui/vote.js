// The house is undecided: three dishes go to the family on WhatsApp, and they answer with a number.
let vote = [];
function showVote(list) {
  const r = $('#result');
  vote = list.map(d => d.id);
  r.hidden = false;
  r.dataset.id = '';
  r.dataset.ctx = '';
  r.innerHTML = `<p class="why">ابعتيهم، والرد برقم</p><h2>العيلة تختار</h2><ul class="list vote">${list
    .map(
      (d, i) =>
        `<li><b>${AD(i + 1)}</b>${dishArt(d, 'mini')}<button class="nm lnk" data-open${d.kind || ''}="${esc(d.kind ? d.n : d.id)}">${esc(d.n)}<span class="sm">${TIME[d.t]}</span></button></li>`,
    )
    .join(
      '',
    )}</ul><a class="wa" href="${waVote(list)}" target="_blank" rel="noopener">ابعتي للعيلة على واتساب</a><div class="row"><button class="btn ghost" id="voteNew">٣ غيرهم</button></div><p class="hint">لما يردوا، دوسي على الأكلة اللي كسبت.</p>`;
}
function newVote() {
  showVote(pickThree(vote));
  flip($('#result'));
}
document.addEventListener('click', e => {
  if (e.target.id === 'vote' || e.target.id === 'voteNew') newVote();
});
