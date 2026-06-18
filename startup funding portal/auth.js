const API = 'http://127.0.0.1:5000';
const getToken = () => localStorage.getItem('ib_token');
const setToken = (t) => localStorage.setItem('ib_token', t);

/* ── theme ── */
(function() {
  const saved = localStorage.getItem('ib_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  document.addEventListener('DOMContentLoaded', function() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    const apply = function(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      btn.innerHTML = theme === 'dark' ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
      localStorage.setItem('ib_theme', theme);
    };
    apply(localStorage.getItem('ib_theme') || 'dark');
    btn.addEventListener('click', function() {
      apply(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  });
})();

/* ── role selectors ── */
const ROLE_LABELS  = { admin: 'Admin', startup: 'Startup Owner', investor: 'Investor' };
const ROLE_CLASSES = { admin: 'role-admin', startup: 'role-startup', investor: 'role-investor' };

function setupRoleSelector(selectorId, hiddenInputId, bannerId, labelId, onSwitch) {
  const selector = document.getElementById(selectorId);
  if (!selector) return;
  selector.querySelectorAll('.role-pill').forEach(function(btn) {
    btn.addEventListener('click', function() {
      selector.querySelectorAll('.role-pill').forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      const role = btn.dataset.role;
      document.getElementById(hiddenInputId).value = role;
      const banner = document.getElementById(bannerId);
      banner.className = 'role-banner ' + ROLE_CLASSES[role];
      document.getElementById(labelId).textContent = ROLE_LABELS[role];
      if (onSwitch) onSwitch(role);
    });
  });
}

setupRoleSelector('login-role-selector', 'login-role', 'role-banner', 'role-label', function(role) {
  document.querySelectorAll('.role-info-card').forEach(function(c) { c.classList.remove('active'); });
  const card = document.getElementById('info-' + role);
  if (card) card.classList.add('active');
});

setupRoleSelector('signup-role-selector', 'signup-role', 'su-role-banner', 'su-role-label', function(role) {
  const isStartup = role === 'startup';
  document.getElementById('startup-fields').style.display  = isStartup ? '' : 'none';
  document.getElementById('investor-fields').style.display = isStartup ? 'none' : '';
  const ls = document.getElementById('left-startup');
  const li = document.getElementById('left-investor');
  if (ls) ls.style.display = isStartup ? '' : 'none';
  if (li) li.style.display = isStartup ? 'none' : '';
});

/* ── file drop zones ── */
(function setupFileZones() {
  const zones = [
    { zoneId: 'pitch-deck-zone',      inputId: 'pitch-deck',      chosenId: 'pitch-deck-chosen',      errorId: 'pitch-deck-error' },
    { zoneId: 'business-plan-zone',   inputId: 'business-plan',   chosenId: 'business-plan-chosen',   errorId: 'business-plan-error' },
    { zoneId: 'proof-of-funds-zone',  inputId: 'proof-of-funds',  chosenId: 'proof-of-funds-chosen',  errorId: 'proof-of-funds-error' },
    { zoneId: 'id-document-zone',     inputId: 'id-document',     chosenId: 'id-document-chosen',     errorId: 'id-document-error' },
  ];
  const MAX_MB = 5;
  const MAX_BYTES = MAX_MB * 1024 * 1024;

  zones.forEach(function(z) {
    const zone   = document.getElementById(z.zoneId);
    const input  = document.getElementById(z.inputId);
    const chosen = document.getElementById(z.chosenId);
    if (!zone || !input || !chosen) return;

    function applyFile(file) {
      if (!file) return;
      if (file.size > MAX_BYTES) {
        showErr(z.errorId, 'File must be under 5 MB.');
        input.value = '';
        zone.classList.remove('has-file');
        chosen.style.display = 'none';
        return;
      }
      clearErr(z.errorId);
      zone.classList.add('has-file');
      chosen.innerHTML = '<i class="fas fa-check-circle"></i> ' + file.name;
      chosen.style.display = 'flex';
    }

    input.addEventListener('change', function() {
      applyFile(input.files[0] || null);
    });

    zone.addEventListener('dragover', function(e) {
      e.preventDefault();
      zone.classList.add('drag-over');
    });
    zone.addEventListener('dragleave', function() {
      zone.classList.remove('drag-over');
    });
    zone.addEventListener('drop', function(e) {
      e.preventDefault();
      zone.classList.remove('drag-over');
      const file = e.dataTransfer.files[0];
      if (file) {
        // Create a DataTransfer to assign to input
        try {
          const dt = new DataTransfer();
          dt.items.add(file);
          input.files = dt.files;
        } catch(ex) { /* Safari fallback — file won't be in input.files */ }
        applyFile(file);
      }
    });
  });
})();

/* ── password visibility ── */
document.querySelectorAll('.toggle-pw').forEach(function(btn) {
  btn.addEventListener('click', function() {
    const input = btn.closest('.input-wrap').querySelector('input');
    const icon  = btn.querySelector('i');
    const hide  = input.type === 'password';
    input.type  = hide ? 'text' : 'password';
    icon.className = hide ? 'fas fa-eye-slash' : 'fas fa-eye';
  });
});

/* ── password strength ── */
const pwInput = document.getElementById('su-password');
if (pwInput) {
  pwInput.addEventListener('input', function() {
    const v = pwInput.value;
    let score = 0;
    if (v.length >= 8)           score++;
    if (/[A-Z]/.test(v))         score++;
    if (/[0-9]/.test(v))         score++;
    if (/[^A-Za-z0-9]/.test(v))  score++;
    const levels = [
      { pct: '0%',   color: 'transparent', text: 'Enter a password' },
      { pct: '25%',  color: '#ef4444',     text: 'Weak'   },
      { pct: '50%',  color: '#f59e0b',     text: 'Fair'   },
      { pct: '75%',  color: '#3b82f6',     text: 'Good'   },
      { pct: '100%', color: '#10b981',     text: 'Strong' },
    ];
    const lvl   = v.length === 0 ? levels[0] : levels[score];
    const fill  = document.getElementById('strength-fill');
    const label = document.getElementById('strength-label');
    if (fill)  { fill.style.width = lvl.pct; fill.style.background = lvl.color; }
    if (label) { label.textContent = lvl.text; label.style.color = lvl.color === 'transparent' ? 'var(--text3)' : lvl.color; }
  });
}

/* ════════════════════════════════════════
   VALIDATION ENGINE
════════════════════════════════════════ */
const V = {
  name:           { re: /^[A-Za-z][A-Za-z ]{1,49}$/, msg: 'Only letters allowed, 2-50 characters.' },
  email:          { re: /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/, msg: 'Enter a valid email (e.g. user@example.com).' },
  passwordLogin:  { fn: function(v) { return v.length >= 6; },      msg: 'Password must be at least 6 characters.' },
  passwordStrong: {
    fn: function(v) {
      return v.length >= 8 && /[A-Z]/.test(v) && /[a-z]/.test(v) && /[0-9]/.test(v) && /[^A-Za-z0-9]/.test(v);
    },
    msg: 'Min 8 chars with uppercase, lowercase, number & special character.'
  },
  phone:   { re: /^[0-9]{10}$/, msg: 'Phone number must be exactly 10 digits.' },
  company: {
    fn: function(v) { return v.trim().length >= 2 && v.trim().length <= 100; },
    msg: 'Company name must be 2-100 characters.'
  }
};

function runValidator(rule, value) {
  const r = V[rule];
  if (!r) return true;
  if (r.re) return r.re.test(value.trim());
  if (r.fn) return r.fn(value);
  return true;
}

function showErr(id, msg) { const e = document.getElementById(id); if (e) { e.textContent = msg; e.style.display = 'block'; } }
function clearErr(id)     { const e = document.getElementById(id); if (e) { e.textContent = '';  e.style.display = 'none';  } }
function setInputState(input, state) {
  if (!input) return;
  input.classList.remove('input-error', 'input-success');
  if (state) input.classList.add(state);
}
function vField(input, rule, errorId) {
  if (!input) return true;
  const ok = runValidator(rule, input.value);
  if (!ok) { showErr(errorId, V[rule].msg); setInputState(input, 'input-error'); }
  else     { clearErr(errorId);             setInputState(input, 'input-success'); }
  return ok;
}

/* -- enforce letters-only on name inputs -- */
function enforceLettersOnly(input) {
  // beforeinput fires BEFORE the character is inserted — most reliable
  input.addEventListener('beforeinput', function(e) {
    if (e.data && /[^A-Za-z ]/.test(e.data)) {
      e.preventDefault();
    }
  });
  // input event as fallback — strips anything that slipped through
  input.addEventListener('input', function() {
    var sel = this.selectionStart;
    var clean = this.value.replace(/[^A-Za-z ]/g, '');
    if (this.value !== clean) {
      this.value = clean;
      this.setSelectionRange(sel, sel);
    }
  });
  // keydown for older browsers
  input.addEventListener('keydown', function(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (['Backspace','Delete','Tab','Enter','ArrowLeft','ArrowRight',
         'ArrowUp','ArrowDown','Home','End','Shift','CapsLock'].includes(e.key)) return;
    if (!/^[A-Za-z ]$/.test(e.key)) e.preventDefault();
  });
  // paste — strip non-letters
  input.addEventListener('paste', function(e) {
    e.preventDefault();
    var text  = (e.clipboardData || window.clipboardData).getData('text/plain');
    var clean = text.replace(/[^A-Za-z ]/g, '');
    var s = this.selectionStart; var en = this.selectionEnd;
    this.value = this.value.slice(0, s) + clean + this.value.slice(en);
    this.setSelectionRange(s + clean.length, s + clean.length);
  });
  // drop — strip non-letters from drag-drop
  input.addEventListener('drop', function(e) {
    e.preventDefault();
    var text  = e.dataTransfer.getData('text/plain');
    var clean = text.replace(/[^A-Za-z ]/g, '');
    this.value = clean;
  });
}

/* -- enforce digits-only on phone -- */
function enforcePhoneInput(input) {
  input.addEventListener('beforeinput', function(e) {
    if (e.data && /[^0-9]/.test(e.data)) { e.preventDefault(); return; }
    if (e.data && this.value.replace(/[^0-9]/g,'').length >= 10) e.preventDefault();
  });
  input.addEventListener('input', function() {
    var clean = this.value.replace(/[^0-9]/g, '').slice(0, 10);
    if (this.value !== clean) this.value = clean;
  });
  input.addEventListener('keydown', function(e) {
    if (e.ctrlKey || e.metaKey) return;
    if (['Backspace','Delete','Tab','ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    if (!/^[0-9]$/.test(e.key)) e.preventDefault();
  });
  input.addEventListener('paste', function(e) {
    e.preventDefault();
    var text  = (e.clipboardData || window.clipboardData).getData('text/plain');
    var clean = text.replace(/[^0-9]/g, '').slice(0, 10);
    this.value = clean;
  });
}

/* ── real-time wiring ── */
function wireField(input, rule, errorId) {
  if (!input) return;
  input.addEventListener('blur',  function() { vField(input, rule, errorId); });
  input.addEventListener('input', function() {
    if (input.classList.contains('input-error')) vField(input, rule, errorId);
  });
}

// login
const _le = document.getElementById('email');
const _lp = document.getElementById('password');
if (_le) {
  _le.addEventListener('keydown', function(e) { if (e.key === ' ') e.preventDefault(); });
  _le.addEventListener('input',   function() { this.value = this.value.replace(/\s/g, ''); });
  wireField(_le, 'email', 'email-error');
}
wireField(_lp, 'passwordLogin', 'password-error');

// signup
const _sfn = document.getElementById('first-name');
const _sln = document.getElementById('last-name');
const _sem = document.getElementById('su-email');
const _sco = document.getElementById('company');
const _sph = document.getElementById('phone');
const _spw = document.getElementById('su-password');
const _scf = document.getElementById('confirm-password');

if (_sfn) { enforceLettersOnly(_sfn); wireField(_sfn, 'name', 'first-name-error'); }
if (_sln) { enforceLettersOnly(_sln); wireField(_sln, 'name', 'last-name-error');  }
if (_sem) {
  _sem.addEventListener('keydown', function(e) { if (e.key === ' ') e.preventDefault(); });
  _sem.addEventListener('input',   function() { this.value = this.value.replace(/\s/g, ''); });
  wireField(_sem, 'email', 'su-email-error');
}
if (_sco) { wireField(_sco, 'company', 'company-error'); }
if (_sph) {
  enforcePhoneInput(_sph);
  _sph.addEventListener('blur', function() { if (_sph.value.trim()) vField(_sph, 'phone', 'phone-error'); });
}
if (_spw) { wireField(_spw, 'passwordStrong', 'su-password-error'); }
if (_scf) {
  _scf.addEventListener('blur', function() {
    if (!_scf.value) { showErr('confirm-password-error', 'Please confirm your password.'); setInputState(_scf, 'input-error'); }
    else if (_scf.value !== (_spw ? _spw.value : '')) { showErr('confirm-password-error', 'Passwords do not match.'); setInputState(_scf, 'input-error'); }
    else { clearErr('confirm-password-error'); setInputState(_scf, 'input-success'); }
  });
  _scf.addEventListener('input', function() {
    if (_scf.classList.contains('input-error')) {
      if (_scf.value === (_spw ? _spw.value : '')) { clearErr('confirm-password-error'); setInputState(_scf, 'input-success'); }
    }
  });
}

/* ════════════════════════════════════════
   HELPERS
════════════════════════════════════════ */
function showApiError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = '<i class="fas fa-exclamation-circle"></i> ' + msg;
  el.style.display = 'flex';
}
function hideApiError(id) { const el = document.getElementById(id); if (el) el.style.display = 'none'; }
function showToast(msg, type) {
  type = type || 'success';
  const existing = document.querySelector('.auth-toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'auth-toast';
  toast.style.background = type === 'success' ? 'var(--green)' : 'var(--red)';
  toast.innerHTML = '<i class="fas fa-' + (type === 'success' ? 'check-circle' : 'exclamation-circle') + '"></i> ' + msg;
  document.body.appendChild(toast);
  requestAnimationFrame(function() { toast.classList.add('show'); });
  setTimeout(function() { toast.classList.remove('show'); setTimeout(function() { toast.remove(); }, 400); }, 3500);
}
function setBtnLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.querySelector('.btn-text').style.display  = loading ? 'none' : '';
  btn.querySelector('.btn-loader').style.display = loading ? '' : 'none';
  btn.disabled = loading;
}

/* ════════════════════════════════════════
   LOGIN FORM
════════════════════════════════════════ */
const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    hideApiError('api-error');
    let valid = true;
    if (!vField(_le, 'email',         'email-error'))    valid = false;
    if (!vField(_lp, 'passwordLogin', 'password-error')) valid = false;
    if (!valid) return;

    setBtnLoading('login-btn', true);
    try {
      const res  = await fetch(API + '/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email:    _le.value.trim().toLowerCase(),
          password: _lp.value,
          role:     document.getElementById('login-role').value
        })
      });
      const data = await res.json();
      if (!res.ok) { showApiError('api-error', data.error || 'Login failed.'); return; }
      setToken(data.token);
      showToast('Welcome back, ' + data.name + '!');
      const redirects = { admin: 'dashboard_admin.html', startup: 'dashboard_startup.html', investor: 'dashboard_investor.html' };
      setTimeout(function() { window.location.href = redirects[data.role] || 'index.html'; }, 1200);
    } catch(err) {
      showApiError('api-error', 'Cannot connect to server. Make sure Flask is running.');
    } finally {
      setBtnLoading('login-btn', false);
    }
  });
}

/* ════════════════════════════════════════
   SIGNUP FORM
════════════════════════════════════════ */
const signupForm = document.getElementById('signup-form');
if (signupForm) {
  signupForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    hideApiError('su-api-error');
    let valid = true;
    const role = document.getElementById('signup-role').value;

    if (!vField(_sfn, 'name',           'first-name-error'))   valid = false;
    if (!vField(_sln, 'name',           'last-name-error'))    valid = false;
    if (!vField(_sem, 'email',          'su-email-error'))     valid = false;
    if (!vField(_spw, 'passwordStrong', 'su-password-error'))  valid = false;

    // confirm password
    if (!_scf.value) {
      showErr('confirm-password-error', 'Please confirm your password.');
      setInputState(_scf, 'input-error'); valid = false;
    } else if (_scf.value !== _spw.value) {
      showErr('confirm-password-error', 'Passwords do not match.');
      setInputState(_scf, 'input-error'); valid = false;
    } else {
      clearErr('confirm-password-error'); setInputState(_scf, 'input-success');
    }

    // phone (optional)
    if (_sph && _sph.value.trim() && !runValidator('phone', _sph.value)) {
      showErr('phone-error', V.phone.msg); valid = false;
    }

    // startup-specific
    if (role === 'startup') {
      const co = document.getElementById('company');
      if (!co || !co.value.trim()) {
        showErr('company-error', 'Startup name is required.');
        if (co) setInputState(co, 'input-error'); valid = false;
      } else if (!runValidator('company', co.value)) {
        showErr('company-error', V.company.msg);
        setInputState(co, 'input-error'); valid = false;
      } else { clearErr('company-error'); setInputState(co, 'input-success'); }
    }

    // terms
    const terms = document.getElementById('terms');
    if (!terms || !terms.checked) {
      showErr('terms-error', 'You must accept the Terms of Service to continue.');
      valid = false;
    } else { clearErr('terms-error'); }

    if (!valid) return;

    // Build FormData so files can be included alongside text fields
    const fd = new FormData();
    fd.append('first_name', _sfn.value.trim());
    fd.append('last_name',  _sln.value.trim());
    fd.append('email',      _sem.value.trim().toLowerCase());
    fd.append('password',   _spw.value);
    fd.append('role',       role);
    fd.append('phone',      _sph ? _sph.value.trim() : '');

    if (role === 'startup') {
      fd.append('company_name',  document.getElementById('company').value.trim());
      fd.append('industry',      document.getElementById('industry').value);
      fd.append('funding_stage', document.getElementById('funding-stage').value);
      var pitchFile = document.getElementById('pitch-deck');
      var planFile  = document.getElementById('business-plan');
      if (pitchFile && pitchFile.files[0]) fd.append('pitch_deck',    pitchFile.files[0]);
      if (planFile  && planFile.files[0])  fd.append('business_plan', planFile.files[0]);
    } else {
      fd.append('firm_name',        document.getElementById('firm').value.trim());
      fd.append('investor_type',    document.getElementById('inv-type').value);
      fd.append('investment_focus', document.getElementById('inv-focus').value);
      var fundsFile = document.getElementById('proof-of-funds');
      var idFile    = document.getElementById('id-document');
      if (fundsFile && fundsFile.files[0]) fd.append('proof_of_funds', fundsFile.files[0]);
      if (idFile    && idFile.files[0])    fd.append('id_document',    idFile.files[0]);
    }

    setBtnLoading('signup-btn', true);
    try {
      // No Content-Type header — browser sets multipart/form-data with boundary automatically
      const res  = await fetch(API + '/register', {
        method: 'POST',
        body: fd
      });
      const data = await res.json();
      if (!res.ok) { showApiError('su-api-error', data.error || 'Registration failed.'); return; }
      showToast('Account created! Redirecting to login...');
      setTimeout(function() { window.location.href = 'login.html'; }, 1800);
    } catch(err) {
      showApiError('su-api-error', 'Cannot connect to server. Make sure Flask is running.');
    } finally {
      setBtnLoading('signup-btn', false);
    }
  });
}





