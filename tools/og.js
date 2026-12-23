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
    content: `.hi{padding:0;overflow:hidden}.hs.hero{width:1120px;display:grid;grid-template-columns:1fr 600px;align-items:center;column-gap:20px;grid-template-rows:290px 290px}
      .stage{--u:6.4px!important;grid-column:2;grid-row:1/3}.hero>*:not(.stage){grid-column:1}.hero h2{font-size:78px!important;align-self:end}
      .hero .tagline{font-size:40px;grid-row:2;align-self:start;margin-top:12px}.hero h2{grid-row:1}.lead,.hero>button,.hero>.links{display:none!important}`,
  });
  await page.waitForTimeout(3500);
  await page.screenshot({ path: path.join(__dirname, '..', 'og.jpg'), type: 'jpeg', quality: 86 });
  await browser.close();
  await site.stop();
})();
