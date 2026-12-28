/* Better Minds visit counter: totals only. No cookies, no storage, no visitor IDs, no third parties. */
(function () {
  if (navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  if (!/(^|\.)bettermindsfl\.com$/.test(location.hostname)) return;
  var page = location.pathname.replace(/index\.html$/, '').replace(/\.html$/, '').replace(/^\/+|\/+$/g, '').replace(/\//g, '-') || 'home';

  function source() {
    var utm = (new URLSearchParams(location.search).get('utm_source') || '').toLowerCase();
    var host = '';
    try { host = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
    if (!utm && host === location.hostname) return 'internal';
    var t = utm || host;
    if (!t) return 'direct';
    if (/chatgpt|openai|perplexity|claude|gemini|copilot/.test(t)) return 'ai';
    if (/mailchimp|list-manage|mailchi\.mp|newsletter/.test(t)) return 'newsletter';
    if (/google/.test(t)) return 'google';
    if (/bing/.test(t)) return 'bing';
    if (/instagram|^ig$/.test(t)) return 'instagram';
    if (/facebook|^fb$|fb\.com/.test(t)) return 'facebook';
    if (/linkedin|lnkd/.test(t)) return 'linkedin';
    if (/tiktok/.test(t)) return 'tiktok';
    if (/psychologytoday|tebra|zocdoc|webmd|vitals|healthgrades|therapyden|headway|theventapp/.test(t)) return 'directory';
    return 'other';
  }
  var src = source();
  function send(e) {
    try { navigator.sendBeacon('/api/count', JSON.stringify({ p: page, e: e, s: src })); } catch (x) {}
  }

  send('view');
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href],[data-book]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (a.hasAttribute('data-book')) send('book_open');
    // Most "Book" links open the on-page pop-up; only the option inside it leaves for Headway.
    else if (/care\.headway\.co/.test(h)) send(a.classList.contains('book-opt') ? 'book' : 'book_open');
    else if (/^(tel|sms):/.test(h)) send('call');
    else if (/^mailto:/.test(h)) send('email');
    else if (/\/guides\/.*\.pdf/.test(h)) send('guide');
  }, true);
  document.addEventListener('submit', function (ev) {
    if (/list-manage\.com/.test(ev.target.action || '')) send('newsletter');
  }, true);
})();
