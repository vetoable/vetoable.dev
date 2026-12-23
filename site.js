/* Vetoable site: small helpers. No third-party code is loaded unless site-config.js sets a token. */
(function(){
  'use strict';
  var C = window.VETOABLE_SITE || {};
  function isSet(v){ return typeof v === 'string' && v.trim() !== '' && !/^\[.*\]$/.test(v.trim()); }

  /* Event hook. Cloudflare Web Analytics counts page views only and has no custom events,
     so this does nothing today. If the counter is ever switched to a tool with events,
     call its function here. Elements carry data-event names:
     copy-install, repo-link, pro-form-submit. */
  function track(name){ /* intentionally empty */ }
  document.addEventListener('click', function(e){
    var el = e.target.closest && e.target.closest('[data-event]');
    if (el && el.tagName !== 'FORM') track(el.getAttribute('data-event'));
  });

  /* Cookie-less page-view counter (Cloudflare Web Analytics), off until a token is set.
     Not loaded when the browser sends Do Not Track. */
  if (isSet(C.analyticsToken) && navigator.doNotTrack !== '1') {
    var a = document.createElement('script');
    a.defer = true;
    a.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    a.setAttribute('data-cf-beacon', JSON.stringify({ token: C.analyticsToken.trim() }));
    document.head.appendChild(a);
  }

  /* Small-screen menu */
  document.querySelectorAll('.mnav').forEach(function(d){
    var s = d.querySelector('summary');
    d.addEventListener('toggle', function(){ s.textContent = d.open ? 'Close' : 'Menu'; });
    d.querySelectorAll('.panel a').forEach(function(a){ a.addEventListener('click', function(){ d.open = false; }); });
  });

  /* Copy button */
  document.querySelectorAll('[data-copy]').forEach(function(btn){
    var status = document.getElementById(btn.getAttribute('aria-describedby'));
    var label = btn.textContent;
    btn.addEventListener('click', function(){
      var src = document.getElementById(btn.getAttribute('data-copy'));
      var text = src.textContent.trim();
      function done(ok){
        btn.textContent = ok ? 'Copied' : 'Press Ctrl+C to copy';
        if (status) status.textContent = ok ? 'Copied' : 'Copy failed: select the text and copy it';
        if (!ok) { var r = document.createRange(); r.selectNodeContents(src); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
        setTimeout(function(){ btn.textContent = label; }, 2200);
      }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function(){ done(true); }, function(){ done(false); });
      else done(false);
    });
  });

  /* Pro form */
  var form = document.getElementById('pro-form');
  var fallback = document.getElementById('form-fallback');
  if (fallback && isSet(C.formEndpoint)) fallback.hidden = true; /* the note about the email app is only true without an endpoint */
  if (form) {
    var out = document.getElementById('form-status');
    var btn = form.querySelector('button[type=submit]');
    function say(msg, bad){ out.textContent = msg; out.className = 'form-status' + (bad ? ' bad' : ' ok'); out.hidden = false; }
    function summary(fd){
      var needs = fd.getAll('need');
      return [
        'Email: ' + fd.get('email'),
        'My app is built on: ' + (fd.get('platform') || '(not answered)'),
        'What I need most: ' + (needs.length ? needs.join('; ') : '(not answered)'),
        'Anything else: ' + (fd.get('notes') || '(nothing)')
      ].join('\n');
    }
    function openMail(fd){
      var body = 'Please tell me when Vetoable Pro is ready.\n\n' + summary(fd) + '\n';
      location.href = 'mailto:hello@vetoable.dev?subject=' + encodeURIComponent('Vetoable Pro: tell me when it is ready') + '&body=' + encodeURIComponent(body);
      say('Your email app should open with the message filled in. Press send there. If nothing opens, write to hello@vetoable.dev and copy these lines in:\n\n' + summary(fd), false);
    }
    form.addEventListener('submit', function(e){
      e.preventDefault();
      if (!form.reportValidity()) return;
      track('pro-form-submit');
      var fd = new FormData(form);
      if (fd.get('website')) { say('Thank you. We will write when Pro is ready.', false); form.reset(); return; } /* honeypot */
      if (!isSet(C.formEndpoint)) { openMail(fd); return; }
      btn.disabled = true; btn.textContent = 'Sending…';
      fetch(C.formEndpoint.trim(), { method: 'POST', body: fd, headers: { 'Accept': 'application/json' } })
        .then(function(r){ if (!r.ok) throw new Error(r.status); say('Thank you. We will write when Pro is ready.', false); form.reset(); })
        .catch(function(){ say('Sending did not work. Please use your email app instead: we will open it for you.', true); setTimeout(function(){ openMail(fd); }, 1200); })
        .then(function(){ btn.disabled = false; btn.textContent = 'Tell me when Pro is ready'; });
    });
  }
})();
