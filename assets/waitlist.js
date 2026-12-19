/* Lunar Party Games email list page script. Talks only to the `waitlist` function. No cookies, no analytics,
   no storage. The confirm and unsubscribe secrets arrive in the #fragment and are sent with a POST only after
   a button press, so link scanners that open links change nothing. */
(function () {
  'use strict';

  // ---- Settings -------------------------------------------------------------------------------------------------
  // FUNCTION_URL: the one line to change at go-live. Keep exactly one uncommented FUNCTION_URL line.
  var FUNCTION_URL = 'https://relxnmnibftwxubmbhgu.supabase.co/functions/v1/waitlist';
  var TURNSTILE_SITEKEY = '0x4AAAAAAGJZ4gFROPfwfRcQ';
  var TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileLoad';

  // Places offered on the form. The server makes the final decision.
  var US = [['AK','Alaska'],['AZ','Arizona'],['CA','California'],['CO','Colorado'],['DE','Delaware'],['HI','Hawaii'],
    ['ID','Idaho'],['IA','Iowa'],['KS','Kansas'],['LA','Louisiana'],['NE','Nebraska',19],['NV','Nevada'],
    ['NC','North Carolina'],['ND','North Dakota'],['PA','Pennsylvania'],['RI','Rhode Island'],['TX','Texas'],['WI','Wisconsin']];
  var CA = [['AB','Alberta'],['BC','British Columbia',19],['MB','Manitoba'],['NB','New Brunswick',19],
    ['NL','Newfoundland and Labrador',19],['NT','Northwest Territories',19],['NS','Nova Scotia',19],['NU','Nunavut',19],
    ['ON','Ontario'],['PE','Prince Edward Island'],['SK','Saskatchewan'],['YT','Yukon',19]];
  var COUNTRIES = [['US','United States'],['CA','Canada'],['GB','United Kingdom'],['IE','Ireland'],['CH','Switzerland']];

  var MESSAGES = {
    check_email: 'Almost there! Check your inbox for an email from Lunar Party Games and tap the link inside. Don’t see it after a few minutes? Look in your Junk, Spam or Promotions folder. Still nothing, or signed up before? Write to support@silkmoonmedia.com.',
    blocked: 'Sorry, Lunar Party Games won’t be available where you are at launch, so we can’t add you to the list.',
    invalid: 'Please check your email address, pick your country (and state or province), and tick the age box.',
    captcha: 'The security check didn’t go through. Please try again.',
    rate: 'Too many sign-ups from your network just now. Please try again in an hour.',
    retry: 'Something went wrong on our side. Please try again in a few minutes.',
    closed: 'Sign-ups are closed right now.',
    confirmed: 'You’re on the list! We’ll email you when Lunar Party Games launches where you live, and send you news after that.',
    link_expired: 'That link has expired. Please sign up again to get a fresh one.',
    link_invalid: 'That link has already been used or isn’t valid. If you already confirmed, you’re all set.',
    unsub_invalid: 'That unsubscribe link isn’t valid. Please use the link in your most recent email from us.',
    unsubscribed: 'You’re unsubscribed and your email address has been removed from our list.'
  };

  function $(id) { return document.getElementById(id); }
  function known(s) { return typeof s === 'string' && Object.prototype.hasOwnProperty.call(MESSAGES, s); }
  function stateOf(r) { return r && known(r.state) ? r.state : 'retry'; }
  function show(el, text, bad) { el.textContent = text; el.className = 'msg' + (bad ? ' bad' : ''); }
  function fragment() {
    var out = {}; var h = (location.hash || '').replace(/^#/, '');
    h.split('&').forEach(function (kv) {
      var i = kv.indexOf('=');
      if (i > 0) { try { out[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); } catch (e) { /* malformed: ignore */ } }
    });
    return out;
  }
  function dropFragment() { try { history.replaceState(null, '', location.pathname); } catch (e) { /* ignore */ } }
  function call(body) {
    return fetch(FUNCTION_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return { ok: false, state: 'retry' }; }); })
      .catch(function () { return { ok: false, state: 'retry' }; });
  }
  function opt(sel, value, label) { var o = document.createElement('option'); o.value = value; o.textContent = label; sel.appendChild(o); }

  // ---- Sign-up page -----------------------------------------------------------------------------------------------
  function signupPage() {
    var form = $('wl-form'), country = $('wl-country'), sub = $('wl-sub'), subWrap = $('wl-sub-wrap'),
      subLabel = $('wl-sub-label'), ageText = $('wl-age-text'), msg = $('wl-msg'), btn = $('wl-submit'), ts = $('wl-ts');
    var captchaToken = '';

    opt(country, '', 'Choose…');
    COUNTRIES.forEach(function (c) { opt(country, c[0], c[1]); });
    opt(country, 'OTHER', 'Somewhere else');

    function minAge() {
      var list = country.value === 'US' ? US : country.value === 'CA' ? CA : null;
      if (!list) return 18;
      for (var i = 0; i < list.length; i++) if (list[i][0] === sub.value) return list[i][2] || 18;
      return 18;
    }
    function refresh() {
      var c = country.value, list = c === 'US' ? US : c === 'CA' ? CA : null;
      if (list) {
        subLabel.textContent = c === 'US' ? 'State' : 'Province or territory';
        sub.innerHTML = ''; opt(sub, '', 'Choose…');
        list.forEach(function (s) { opt(sub, s[0], s[1]); });
        opt(sub, 'OTHER', c === 'US' ? 'Another state' : 'Another province or territory');
        subWrap.classList.remove('hidden'); sub.required = true;
      } else { subWrap.classList.add('hidden'); sub.required = false; sub.value = ''; }
      ageText.textContent = minAge();
      show(msg, '');
    }
    country.addEventListener('change', refresh);
    sub.addEventListener('change', function () { ageText.textContent = minAge(); show(msg, ''); });

    // Turnstile loads only when someone starts the form (first focus, input or press inside it), then renders
    // once. Works in either order: if api.js is already there it renders now, otherwise api.js calls
    // onTurnstileLoad when ready. A failed script load can be retried by the next interaction.
    var rendered = false, loading = false;
    function renderTurnstile() {
      if (rendered || !window.turnstile || typeof window.turnstile.render !== 'function') return;
      rendered = true;
      var narrow = ts && typeof ts.clientWidth === 'number' && ts.clientWidth > 0 && ts.clientWidth < 300;
      window.turnstile.render('#wl-ts', {
        sitekey: TURNSTILE_SITEKEY, theme: 'dark', action: 'waitlist', size: narrow ? 'compact' : 'normal',
        callback: function (t) { captchaToken = t; },
        'expired-callback': function () { captchaToken = ''; },
        'error-callback': function () { captchaToken = ''; }
      });
    }
    window.onTurnstileLoad = renderTurnstile;
    function startTurnstile() {
      if (rendered) return;
      if (window.turnstile) { renderTurnstile(); return; }
      if (loading) return;
      loading = true;
      var s = document.createElement('script');
      s.src = TURNSTILE_SRC; s.async = true; s.defer = true;
      s.onerror = function () { loading = false; };
      document.head.appendChild(s);
    }
    ['focusin', 'input', 'pointerdown', 'change'].forEach(function (t) { form.addEventListener(t, startTurnstile); });

    var params = new URLSearchParams(location.search);
    var source = (params.get('utm_source') || params.get('s') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32).toLowerCase();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      startTurnstile();
      if (country.value === 'OTHER' || sub.value === 'OTHER') { show(msg, MESSAGES.blocked, true); return; }
      if (!form.reportValidity()) return;
      if (!captchaToken) { show(msg, MESSAGES.captcha, true); return; }
      btn.disabled = true; show(msg, 'Sending…');
      call({ action: 'signup', email: $('wl-email').value, country: country.value, subdivision: sub.value,
             source: source, age: $('wl-age').checked, captcha: captchaToken })
        .then(function (r) {
          var s = stateOf(r);
          if (s === 'check_email') {
            show(msg, ''); form.classList.add('hidden');
            var done = $('wl-done'); done.classList.remove('hidden'); done.textContent = MESSAGES[s];
            if (typeof done.focus === 'function') done.focus();
          } else { show(msg, MESSAGES[s], true); btn.disabled = false; captchaToken = ''; if (window.turnstile && rendered) window.turnstile.reset('#wl-ts'); }
        });
    });
    refresh();
  }

  // ---- Confirm page: nothing is sent until the button is pressed -------------------------------------------------
  function confirmPage() {
    var msg = $('wl-msg'), btn = $('wl-confirm'), f = fragment();
    if (!btn || !f.t) { dropFragment(); if (btn) btn.classList.add('hidden'); show(msg, MESSAGES.link_invalid, true); return; }
    btn.addEventListener('click', function () {
      dropFragment();   // keep the token in the address bar until the press, so a reload before it still works
      btn.disabled = true; show(msg, 'Confirming…');
      call({ action: 'confirm', t: f.t }).then(function (r) {
        var s = stateOf(r);
        show(msg, MESSAGES[s], s !== 'confirmed');
        if (s === 'retry') btn.disabled = false; else btn.classList.add('hidden');
      });
    });
  }

  // ---- Unsubscribe page: nothing is sent until the button is pressed ---------------------------------------------
  function unsubscribePage() {
    var msg = $('wl-msg'), btn = $('wl-unsub'), f = fragment();
    if (!f.u || !f.s) { dropFragment(); btn.classList.add('hidden'); show(msg, MESSAGES.unsub_invalid, true); return; }
    btn.addEventListener('click', function () {
      dropFragment();
      btn.disabled = true; show(msg, 'Removing…');
      call({ action: 'unsubscribe', u: f.u, s: f.s }).then(function (r) {
        var s = stateOf(r);
        if (s === 'link_invalid') s = 'unsub_invalid';
        show(msg, MESSAGES[s], s !== 'unsubscribed');
        if (s === 'unsubscribed' || s === 'unsub_invalid') btn.classList.add('hidden'); else btn.disabled = false;
      });
    });
  }

  var page = document.body.getAttribute('data-page');
  if (page === 'signup') signupPage();
  else if (page === 'confirm') confirmPage();
  else if (page === 'unsubscribe') unsubscribePage();
})();
