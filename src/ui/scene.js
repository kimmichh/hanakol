// The kitchen at the top of the page: a window that follows the clock, something for the season, and the pot's face.
const SKY = {
  morning: ['#bfe3ef', '#fbe3b4', aE(-14, 28, 11, 11, '#f9c440')],
  day: ['#9fd4ec', '#dff1f5', aE(8, 4, 11, 11, '#fbd24e') + aE(-28, 22, 12, 5, '#fff') + aE(-18, 19, 9, 6, '#fff')],
  sunset: ['#f3a56b', '#f9d9a0', aE(-10, 38, 14, 14, '#ee6f3c')],
  night: [
    '#1f2a4a',
    '#3a4672',
    aE(6, 6, 10, 10, '#fbeec1') +
      aE(11, 3, 9, 9, '#263257') +
      aDots(
        [
          [-30, 0],
          [-18, 16],
          [-34, 30],
          [16, 30],
          [-6, 40],
        ],
        '#fbeec1',
        1.4,
      ),
  ],
};
const partOfDay = h => (h < 5 ? 'night' : h < 11 ? 'morning' : h < 16 ? 'day' : h < 19 ? 'sunset' : 'night');
const DECOR = {
  ramadan:
    '<g class="lantern">' +
    aL('M272 -30V-6', '#8a6a3a', 2) +
    aP('M262 4C262 -10 282 -10 282 4z', '#c8923a') +
    aP('M258 4H286L292 44H252z', '#d9553a') +
    aP('M266 4H278L280 44H264z', '#f9c440') +
    aP('M252 44H292L286 54H258z', '#c8923a') +
    aL('M258 4L252 44M286 4L292 44M266 4L264 44M278 4L280 44', '#8a6a3a', 1.6) +
    '</g>',
  eid:
    aE(272, 140, 34, 9, '#cbb6a5') +
    aE(272, 137, 34, 9, '#fffdf9') +
    aMany(
      aE(0, 0, 11, 8, '#e6b978') +
        aDots(
          [
            [-4, -2],
            [2, -4],
            [5, 1],
            [-1, 2],
          ],
          '#fffaf0',
          1.8,
        ),
      [
        [258, 130],
        [284, 130],
        [271, 119],
      ],
    ),
  spring:
    aL('M262 140C256 120 262 104 252 92M270 140C270 116 274 104 272 86M278 140C284 122 280 108 292 94', '#5f9a3e', 5) +
    aE(262, 138, 8, 9, '#fffaf0') +
    aE(279, 138, 8, 9, '#f3e6d3') +
    aE(271, 142, 9, 10, '#fffdf9'),
  summer:
    aP('M240 112H304C302 150 242 150 240 112z', '#4f8f3e') +
    aP('M246 112H298C296 142 248 142 246 112z', '#fbe9e0') +
    aP('M249 112H295C292 137 252 137 249 112z', '#e2483d') +
    aDots(
      [
        [260, 118],
        [272, 124],
        [284, 118],
        [266, 129],
        [279, 130],
      ],
      '#3b2a27',
      1.8,
    ),
  winter:
    aP('M246 106C248 136 258 144 272 144S296 136 298 106z', '#e2b9a4') +
    aE(272, 106, 26, 8, '#fffaf4') +
    aE(272, 107, 22, 6, '#eba93a') +
    '<g class="steam">' +
    '<path d="M262 92c-6-8 6-12 0-22"/><path d="M282 92c-6-8 6-12 0-22"/>' +
    '</g>',
};
const windowArt = ([top, low, inside]) =>
  `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${low}"/></linearGradient></defs>` +
  aR(-52, -24, 84, 86, 10, '#c99a72') +
  `<g>${aR(-46, -18, 72, 74, 5, 'url(#sky)')}${inside}</g>` +
  aL('M-10 -18V56M-46 19H26', '#c99a72', 4) +
  aR(-58, 60, 96, 8, 4, '#b98560');

const EYES =
  aE(108, 112, 5, 6, '#fff') +
  aE(152, 112, 5, 6, '#fff') +
  aE(109, 113, 2.8, 3.6, '#3b1d0c') +
  aE(151, 113, 2.8, 3.6, '#3b1d0c');
const SHUT = aL('M102 112C105 116 111 116 114 112M146 112C149 116 155 116 158 112', '#fff', 3.4);
const GLAD = aL('M102 114C105 107 111 107 114 114M146 114C149 107 155 107 158 114', '#fff', 3.4);
const FACES = {
  calm: `<g class="blink">${EYES}</g>` + aL('M121 124C126 129 134 129 139 124', '#fff', 3.2),
  sleepy: SHUT + aE(130, 126, 4, 3, '#fff'),
  think:
    aE(108, 109, 5, 6, '#fff') +
    aE(152, 109, 5, 6, '#fff') +
    aE(110, 106, 2.8, 3.4, '#3b1d0c') +
    aE(154, 106, 2.8, 3.4, '#3b1d0c') +
    aL('M124 127H137', '#fff', 3.2),
  cooking: `<g class="blink">${EYES}</g>` + aP('M120 122H140C140 134 120 134 120 122z', '#fff'),
  happy:
    GLAD +
    aP('M118 121H142C141 136 119 136 118 121z', '#fff') +
    aE(96, 122, 6, 3.6, '#ffb59a', 'opacity=".7"') +
    aE(164, 122, 6, 3.6, '#ffb59a', 'opacity=".7"'),
};
let sceneNow = '';
function drawScene() {
  const now = new Date(),
    part = partOfDay(now.getHours()),
    season = seasonOf(now),
    mood = cooking ? 'cooking' : part === 'night' && (now.getHours() >= 23 || now.getHours() < 5) ? 'sleepy' : 'calm',
    key = [part, season, mood].join();
  if (key === sceneNow) return;
  sceneNow = key;
  $('#scene').innerHTML = windowArt(SKY[part]) + (DECOR[season] || '');
  $('#face').innerHTML = FACES[mood];
}
// A passing mood, then back to normal.
function potMood(mood, ms) {
  $('#face').innerHTML = FACES[mood];
  setTimeout(() => {
    sceneNow = '';
    drawScene();
  }, ms);
}
