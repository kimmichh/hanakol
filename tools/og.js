// Draws og.jpg, the picture Facebook and WhatsApp show beside the link. Run it after changing the name or the welcome scene.
const path = require('path');
const { chromium } = require('playwright');
const { startServer } = require('../tests/server');

(async () => {
  const site = await startServer(),
    browser = await chromium.launch(),
    page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light' });
  await page.goto(site.url);
  await page.addStyleTag({
    content: `.hi{padding:0;overflow:hidden}.hs.hero{width:1120px;display:grid;grid-template-columns:1fr 590px;align-items:center;column-gap:20px}
      .stage{--w:590px!important;margin:0!important;grid-column:2;grid-row:1}.rays{display:none}.hero h2{display:none}
      .hero .tagline{font-size:68px!important;line-height:1.35;grid-column:1;grid-row:1}.lead,.hero>button,.hero>.links{display:none!important}`,
  });
  await page.emulateMedia({ reducedMotion: 'reduce' }); // nothing caught halfway through a move
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(__dirname, '..', 'og.jpg'), type: 'jpeg', quality: 86 });
  await browser.close();
  await site.stop();
})();
