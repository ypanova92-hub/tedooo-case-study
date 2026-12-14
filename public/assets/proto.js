/* Clickable prototype: iframe screens inside an iPhone frame, synced with scenario nav and one-line captions. */
(function () {
  var SCREENS = {
    Main:           ['01',  'Grid',                 'Group deals sit in the normal catalog, with both prices on the card.'],
    Product:        ['02',  'Product page',         'The group price leads, always labelled “each, in a group of 4”. Scroll down.'],
    ProductSticky:  ['02a', 'Product, scrolled',    'A sticky bar keeps “Start a group” one tap away while reading.'],
    HowItWorks:     ['02b', 'How it works',         'A bottom sheet answers the money questions before anyone commits.'],
    Invite:         ['03',  'Invite friends',       'External channels first: the goal is new users from outside Tedooo.'],
    Forming:        ['04',  'Group forming · 3 of 4','“Just 1 more” and a progress bar make the last invite feel close.'],
    Complete:       ['05',  'Group complete',       'One action left, checkout. The $10 price is held for 24 hours.'],
    MoreMenu:       ['06',  'Group options',        'Rare and destructive actions live one level down, under ⋯.'],
    LeaveGroup:     ['07',  'Leave group',          'It says exactly who is affected; the safe option is the filled button.'],
    LeftGroup:      ['08',  'After leaving',        'No dead end: back on the product, with a 5-second Undo.'],
    Expired:        ['09',  'Time ran out',         '“No one was charged” comes first, then a restart with the same friends.'],
    InviteeLanding: ['10',  'Web landing',          'Opens from WhatsApp without the app; the friend who invited comes first.'],
    SignUp:         ['11',  'Sign up',              'One-tap sign-up over the group, so the reason to sign up stays visible.'],
    YoureIn:        ['12',  'You’re in',            'The same progress card Anna sees, plus a soft ask for the last spot.'],
    GroupFull:      ['13',  'Group full',           'A late friend isn’t turned away: they can start their own group.'],
    Push:           ['14',  'Push notification',    'The friend’s name comes first, then item, price, spots and time.'],
    InAppInvite:    ['15',  'Invite in the app',    'Join or Not now. Declining is silent, so saying no isn’t awkward.']
  };
  var FLOWS = [
    { id: 'anna',  who: 'Anna',  title: 'Starts a group',         start: 'Main',           steps: ['Main', 'Product', 'ProductSticky', 'HowItWorks', 'Invite', 'Forming', 'Complete'] },
    { id: 'edge',  who: 'Anna',  title: 'Leaves or runs out of time', start: 'Forming',   steps: ['MoreMenu', 'LeaveGroup', 'LeftGroup', 'Expired'] },
    { id: 'kate',  who: 'Kate',  title: 'New to Tedooo, gets a link', start: 'InviteeLanding', steps: ['InviteeLanding', 'SignUp', 'YoureIn', 'GroupFull'] },
    { id: 'mia',   who: 'Mia',   title: 'Already on Tedooo, gets a push', start: 'Push',  steps: ['Push', 'InAppInvite', 'YoureIn'] }
  ];
  var ENDS = {
    Complete: 'End of the happy path. Checkout is outside the brief.',
    Expired: 'Try “Restart with Mia & Kate”, or pick another scenario.'
  };

  var root = document.querySelector('[data-proto]');
  if (!root) return;
  var frame = root.querySelector('iframe');
  var nav = root.querySelector('[data-proto-nav]');
  var cap = {
    num: root.querySelector('[data-cap-num]'),
    title: root.querySelector('[data-cap-title]'),
    text: root.querySelector('[data-cap-text]'),
    tip: root.querySelector('[data-cap-tip]')
  };
  var flow = FLOWS[0], current = null, history = [];

  function src(name) { return 'screens/' + name + '.html'; }
  function go(name, opts) {
    opts = opts || {};
    if (opts.flow) flow = opts.flow;
    if (opts.reset) history = [];
    frame.src = src(name);
  }

  // Scenario + screen list
  if (nav) {
    nav.innerHTML = FLOWS.map(function (f) {
      return '<div class="flow" data-flow="' + f.id + '">' +
        '<button class="flow-head" data-start="' + f.id + '"><span class="who">' + f.who + '</span><span class="what">' + f.title + '</span></button>' +
        '<ol>' + f.steps.map(function (s) {
          return '<li><button data-jump="' + s + '" data-in="' + f.id + '"><span class="n">' + SCREENS[s][0] + '</span>' + SCREENS[s][1] + '</button></li>';
        }).join('') + '</ol></div>';
    }).join('');
    nav.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var f = FLOWS.filter(function (x) { return x.id === (b.dataset.start || b.dataset.in); })[0];
      if (b.dataset.start) go(f.start, { flow: f, reset: true });
      else if (b.dataset.jump === 'ProductSticky') { go('Product', { flow: f }); pendingScroll = true; }
      else go(b.dataset.jump, { flow: f });
    });
  }
  var pendingScroll = false;

  var sel = root.querySelector('[data-proto-select]');
  if (sel) {
    sel.innerHTML = FLOWS.map(function (f) { return '<option value="' + f.id + '">' + f.who + ': ' + f.title + '</option>'; }).join('');
    sel.addEventListener('change', function () {
      var f = FLOWS.filter(function (x) { return x.id === sel.value; })[0];
      go(f.start, { flow: f, reset: true });
    });
  }

  root.querySelectorAll('[data-restart]').forEach(function (b) {
    b.addEventListener('click', function () { go(flow.start, { reset: true }); });
  });
  root.querySelectorAll('[data-back]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (history.length < 2) return;
      history.pop(); var prev = history.pop(); go(prev);
    });
  });

  function show(name) {
    current = name;
    var m = SCREENS[name] || ['', name, ''];
    // Keep the active scenario if the screen belongs to it; otherwise switch to the scenario that owns it.
    if (flow.steps.indexOf(name) < 0 && !(flow.id === 'edge' && name === 'Forming')) {
      var owner = FLOWS.filter(function (f) { return f.steps.indexOf(name) >= 0; })[0];
      if (owner) flow = owner;
    }
    if (cap.num) cap.num.textContent = m[0];
    if (cap.title) cap.title.textContent = m[1];
    if (cap.text) cap.text.textContent = m[2];
    if (cap.tip) cap.tip.textContent = ENDS[name] || (flow.id === 'edge' && name === 'Forming' ? 'Tap ⋯ at the top right to see the other paths.' : 'Tap anywhere to see what’s clickable.');
    if (nav) {
      nav.querySelectorAll('.flow').forEach(function (el) { el.classList.toggle('active', el.dataset.flow === flow.id); });
      nav.querySelectorAll('[data-jump]').forEach(function (el) { el.classList.toggle('current', el.dataset.jump === name && el.dataset.in === flow.id); });
    }
    if (sel) sel.value = flow.id;
    root.querySelectorAll('[data-back]').forEach(function (b) { b.disabled = history.length < 2; });
  }

  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || d.src !== 'tedooo-proto') return;
    if (d.type === 'load') {
      if (history[history.length - 1] !== d.screen) history.push(d.screen);
      show(d.screen);
      if (pendingScroll && d.screen === 'Product') {
        pendingScroll = false;
        frame.contentWindow.scrollTo({ top: 1100, behavior: 'instant' });
      }
    } else if (d.type === 'state') {
      if (current === 'Product' || current === 'ProductSticky') show(d.state);
    } else if (d.type === 'miss') {
      root.classList.remove('nudge'); void root.offsetWidth; root.classList.add('nudge');
    }
  });

  // Fit the phone to the viewport height on desktop.
  var phone = root.querySelector('[data-phone]');
  function fit() {
    if (!phone) return;
    var base = 844 + 2 * 14, avail = window.innerHeight - 190;
    var s = Math.max(0.62, Math.min(1, avail / base));
    phone.style.setProperty('--s', s.toFixed(3));
  }
  window.addEventListener('resize', fit); fit();

  // Full-screen mode (prototype.html): scale the 390-wide screen to the device width.
  if (root.hasAttribute('data-fullscreen')) {
    var fs = function () {
      var w = Math.min(window.innerWidth, 480), s = w / 390;
      frame.style.transform = 'scale(' + s + ')';
      frame.style.width = '390px';
      frame.style.height = (window.innerHeight - root.querySelector('.fs-bar').offsetHeight) / s + 'px';
    };
    window.addEventListener('resize', fs); fs();
  }

  var startName = (location.hash || '').slice(1);
  var f0 = FLOWS.filter(function (f) { return f.id === startName; })[0];
  if (f0) flow = f0;
  go(flow.start, { reset: true });
})();
