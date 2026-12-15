(() => {
  const CODE = '6565';          // demo code — replace with a real server check
  const RESEND_SECONDS = 30;
  const VERIFY_MS = 1500;

  const $ = id => document.getElementById(id);
  const app = $('app');
  const inputs = [...document.querySelectorAll('#otp input')];
  const stars = [...document.querySelectorAll('#pdots svg')];
  const copy = {
    idle:      ['Enter verification code', 'Enter the 4-digit demo code.<br>It’ll auto-verify once entered.', 'Enter code'],
    typing:    ['Enter verification code', 'Enter the 4-digit demo code.<br>It’ll auto-verify once entered.', 'Enter code'],
    verifying: ['Verifying code…', 'Hold on, checking your code.<br>This only takes a moment.', 'Verifying…'],
    success:   ['Verified!', 'Your phone number has been<br>verified successfully.', 'Verified ✓'],
    error:     ['Incorrect code', 'That code didn’t match.<br>Please try again.', 'Try again'],
  };

  let state = 'idle', timer = null, left = 0, toastT = null;

  function setState(s) {
    state = s;
    app.dataset.state = s === 'typing' ? 'idle' : s;
    const [t, sub, btn] = copy[s];
    $('title').textContent = t;
    $('sub').innerHTML = sub;
    $('pbtnText').textContent = btn;
  }

  const value = () => inputs.map(i => i.value).join('');
  function syncStars() {
    const n = value().length;
    stars.forEach((s, i) => s.classList.toggle('on', i < n));
    inputs.forEach(i => i.classList.toggle('filled', !!i.value));
  }

  function verify() {
    setState('verifying');
    inputs.forEach(i => { i.disabled = true; });
    setTimeout(() => {
      if (value() === CODE) {
        setState('success');
        clearInterval(timer);
        $('resend').disabled = true;
        $('resend').innerHTML = 'Code verified';
        if (navigator.vibrate) navigator.vibrate(30);
      } else {
        setState('error');
        if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
        setTimeout(reset, 1300);
      }
    }, VERIFY_MS);
  }

  function reset() {
    inputs.forEach(i => { i.disabled = false; i.value = ''; });
    syncStars();
    setState('idle');
    inputs[0].focus();
  }

  /* ── input behaviour ── */
  inputs.forEach((el, idx) => {
    el.addEventListener('input', () => {
      el.value = el.value.replace(/\D/g, '').slice(-1);
      syncStars();
      if (el.value && idx < inputs.length - 1) inputs[idx + 1].focus();
      if (state === 'idle') setState('typing');
      if (value().length === inputs.length) verify();
    });
    el.addEventListener('keydown', e => {
      if (e.key === 'Backspace' && !el.value && idx > 0) { inputs[idx - 1].value = ''; inputs[idx - 1].focus(); syncStars(); e.preventDefault(); }
      else if (e.key === 'ArrowLeft' && idx > 0) { inputs[idx - 1].focus(); e.preventDefault(); }
      else if (e.key === 'ArrowRight' && idx < inputs.length - 1) { inputs[idx + 1].focus(); e.preventDefault(); }
    });
    el.addEventListener('focus', () => el.select());
    el.addEventListener('paste', e => {
      e.preventDefault();
      const digits = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, inputs.length);
      if (!digits) return;
      [...digits].forEach((d, k) => { inputs[k].value = d; });
      syncStars();
      inputs[Math.min(digits.length, inputs.length - 1)].focus();
      if (digits.length === inputs.length) verify();
    });
  });

  /* ── resend timer ── */
  function startTimer() {
    clearInterval(timer);
    left = RESEND_SECONDS;
    const btn = $('resend');
    btn.disabled = true;
    const tick = () => {
      if (left <= 0) { clearInterval(timer); btn.disabled = false; btn.textContent = 'Resend'; return; }
      btn.innerHTML = `Resend in <span id="timer">0:${String(left).padStart(2, '0')}</span>`;
      left--;
    };
    tick(); timer = setInterval(tick, 1000);
  }

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
  }

  $('resend').addEventListener('click', () => {
    if (state === 'verifying') return;
    reset(); startTimer();
    toast(`New code sent — demo code is ${CODE}`);
  });

  $('fill').addEventListener('click', () => {
    if (state === 'verifying' || state === 'success') return;
    reset();
    [...CODE].forEach((d, k) => setTimeout(() => {
      inputs[k].value = d; syncStars();
      if (k < 3) inputs[k + 1].focus(); else verify();
    }, k * 140));
  });

  setState('idle');
  startTimer();
})();
