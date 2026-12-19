(function () {
  hydrateIcons();

  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const form = document.getElementById('login-form');
  const email = document.getElementById('email');
  const password = document.getElementById('password');
  const error = document.getElementById('login-err');
  const passwordToggle = document.getElementById('pw-toggle');

  document.querySelectorAll('[data-role]').forEach(function (button) {
    button.addEventListener('click', function () {
      document.querySelectorAll('[data-role]').forEach(function (item) {
        item.setAttribute('aria-pressed', 'false');
      });
      button.setAttribute('aria-pressed', 'true');
    });
  });

  passwordToggle.addEventListener('click', function () {
    const show = password.type === 'password';
    password.type = show ? 'text' : 'password';
    passwordToggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });

  password.addEventListener('input', function () {
    const value = password.value;
    const rules = {
      len: value.length >= 8,
      upper: /[A-Z]/.test(value),
      lower: /[a-z]/.test(value),
      num: /\d/.test(value),
      special: /[^A-Za-z0-9]/.test(value)
    };
    document.querySelectorAll('[data-rule]').forEach(function (rule) {
      rule.classList.toggle('met', !!rules[rule.dataset.rule]);
    });
  });

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    error.textContent = '';
    const emailValue = email.value.trim();
    const passwordValue = password.value;

    if (!EMAIL_PATTERN.test(emailValue)) {
      error.textContent = 'Enter a valid email address.';
      email.focus();
      return;
    }
    if (passwordValue.length < 8) {
      error.textContent = 'Password must contain at least 8 characters.';
      password.focus();
      return;
    }

    const keepSignedIn = document.getElementById('keep').getAttribute('aria-checked') === 'true';
    try {
      if (window.Auth && window.Auth.login) {
        await window.Auth.login(emailValue, passwordValue, keepSignedIn);
      }
    } catch (authError) {
      if (!String(authError.message || '').includes('Cannot reach')) {
        error.textContent = authError.message;
        return;
      }
    }

    window.location.href = 'dashboard.html';
  });

  document.getElementByById('keep').addEventListener('click', function () {
    const checked = this.getAttribute('aria-checked') === 'true';
    this.setAttribute('aria-checked', String(!checked));
  });
})();
