// Which phone this is, and whether the page opened inside another app's own browser.
// Those browsers cannot install the app, and may keep nothing once they are closed.
const IN_APP = [
  ['تيك توك', /musical_ly|BytedanceWebview|ByteLocale|TikTok|trill_/i],
  ['إنستجرام', /Instagram/i],
  ['ماسنجر', /MessengerForiOS|FB_IAB\/(Orca|MESSENGER)/i],
  ['فيسبوك', /FBAN|FBAV|FB_IAB/i],
  ['سناب شات', /Snapchat/i],
];
// An iPad calls itself a Mac, but a Mac has no touch screen.
function deviceOf(ua, touch = 0) {
  const os =
      /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch > 1) ? 'ios' : /Android/.test(ua) ? 'android' : '',
    app = IN_APP.find(([, re]) => re.test(ua));
  return { os, inApp: app ? app[0] : /Android.*; wv\)/.test(ua) ? 'التطبيق ده' : '' };
}
// Asks Android to open the page in the phone's own browser.
const intentLink = url => {
  const [, scheme, rest] = url.match(/^(https?):\/\/([^?#]+)/);
  return `intent://${rest}#Intent;scheme=${scheme};action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end`;
};
