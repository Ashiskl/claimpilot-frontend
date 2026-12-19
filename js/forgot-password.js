(function () {
  hydrateIcons();

  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const container = document.getElementById('fp-wrap');

  let currentStep = 1;
  let targetEmail = '';

  function evaluatePasswordRules(password) {
    return {
      len: password.length >= 8,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      num: /\d/.test(password),
      special: /[^A-Za-z0-9]/.test(password)
    };
  }

  function renderEmailStep() {
    container.innerHTML = [
      '<div class="l-head">',
        '<h2>Forgot password</h2>',
        '<p>Enter your registered email to receive a 6-digit reset code.</p>',
      '</div>',
      '<form class="l-form" id="fp-step1" novalidate>',
        '<div class="field">',
          '<label for="fp-email">Email</label>',
          '<div class="input-icon-wrap">',
            '<input class="input" id="fp-email" type="email" autocomplete="email" placeholder="you@example.com" value="' + targetEmail + '">',
            '<span class="input-status-ic" id="fp-email-ic" aria-hidden="true"></span>',
          '</div>',
          '<div class="field-feedback" id="fp-email-status" aria-live="polite"></div>',
        '</div>',
        '<p class="l-err" id="fp-err" role="alert"></p>',
        '<button class="btn btn-primary l-submit" type="submit">Send reset code</button>',
        '<p class="l-signup"><a href="login.html">Back to login</a></p>',
      '</form>'
    ].join('');

    bindEmailStepEvents();
  }

  function renderResetStep() {
    container.innerHTML = [
      '<div class="l-head">',
        '<h2>Reset password</h2>',
        '<p>Enter the 6-digit code sent to <b>' + targetEmail + '</b>.</p>',
      '</div>',
      '<form class="l-form" id="fp-step2" novalidate>',
        '<div class="field">',
          '<div class="l-field-head">',
            '<label for="fp-otp">Verification code</label>',
            '<button class="link-btn" type="button" id="fp-resend" style="font-size:13px">Resend code</button>',
          '</div>',
          '<input class="input mono" id="fp-otp" inputmode="numeric" maxlength="6" placeholder="6-digit code (e.g. 123456)">',
        '</div>',
        '<div class="field">',
          '<label for="fp-pw">New password</label>',
          '<div class="pw">',
            '<input class="input" id="fp-pw" type="password" autocomplete="new-password" placeholder="Create a strong password">',
            '<button type="button" id="fp-toggle" aria-label="Show password">' + icon('eye') + '</button>',
          '</div>',
          '<div class="pw-rules" id="fp-rules" aria-live="polite">',
            '<span class="pw-rule" data-rule="len"><span class="rule-ic">' + icon('check') + '</span>8+ chars</span>',
            '<span class="pw-rule" data-rule="upper"><span class="rule-ic">' + icon('check') + '</span>A–Z</span>',
            '<span class="pw-rule" data-rule="lower"><span class="rule-ic">' + icon('check') + '</span>a–z</span>',
            '<span class="pw-rule" data-rule="num"><span class="rule-ic">' + icon('check') + '</span>0–9</span>',
            '<span class="pw-rule" data-rule="special"><span class="rule-ic">' + icon('check') + '</span>!@#$</span>',
          '</div>',
        '</div>',
        '<div class="field">',
          '<label for="fp-pw2">Confirm new password</label>',
          '<div class="input-icon-wrap">',
            '<input class="input" id="fp-pw2" type="password" autocomplete="new-password" placeholder="Re-enter new password">',
            '<span class="input-status-ic" id="fp-pw2-ic" aria-hidden="true"></span>',
          '</div>',
        '</div>',
        '<p class="l-err" id="fp-err" role="alert"></p>',
        '<p class="l-ok" id="fp-ok" role="status"></p>',
        '<button class="btn btn-primary l-submit" type="submit">Update password</button>',
        '<p class="l-signup"><button class="link-btn" type="button" id="fp-back">Use a different email</button></p>',
      '</form>'
    ].join('');

    bindResetStepEvents();
  }

  function renderSuccessStep() {
    container.innerHTML = [
      '<div style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:16px">',
        '<span class="ic-tile ok" style="width:60px;height:60px;border-radius:18px">' + icon('checkCircle', 'icon-lg') + '</span>',
        '<div class="l-head">',
          '<h2>Password updated</h2>',
          '<p>Your password has been reset. You can now sign in with your new password.</p>',
        '</div>',
        '<a class="btn btn-primary l-submit" href="login.html" style="width:100%">Back to login</a>',
      '</div>'
    ].join('');
  }

  function renderCurrentStep() {
    if (currentStep === 1) {
      renderEmailStep();
    } else if (currentStep === 2) {
      renderResetStep();
    } else {
      renderSuccessStep();
    }

    hydrateIcons(container);
  }

  function bindEmailStepEvents() {
    const emailInput = document.getElementById('fp-email');
    const emailIcon = document.getElementById('fp-email-ic');
    const emailStatus = document.getElementById('fp-email-status');
    const errorEl = document.getElementById('fp-err');

    let emailTouched = false;

    function validateEmail(forceShowInvalid) {
      const value = emailInput.value.trim();
      const isValid = EMAIL_PATTERN.test(value);
      const showInvalid = !isValid && (forceShowInvalid || (emailTouched && value.length > 0));

      emailInput.classList.toggle('is-valid', isValid);
      emailInput.classList.toggle('is-invalid', showInvalid);

      if (isValid) {
        emailIcon.innerHTML = icon('checkCircle', 'icon-sm');
        emailIcon.className = 'input-status-ic valid';
        emailStatus.className = 'field-feedback';
        emailStatus.textContent = '';
      } else if (showInvalid) {
        emailIcon.innerHTML = icon('alert', 'icon-sm');
        emailIcon.className = 'input-status-ic invalid';
        emailStatus.className = 'field-feedback is-invalid';
        emailStatus.innerHTML = icon('alert', 'icon-sm') + '<span>Enter a valid email address</span>';
      } else {
        emailIcon.innerHTML = '';
        emailIcon.className = 'input-status-ic';
        emailStatus.className = 'field-feedback';
        emailStatus.textContent = '';
      }

      return isValid;
    }

    emailInput.addEventListener('input', function () {
      errorEl.textContent = '';
      validateEmail(false);
    });

    emailInput.addEventListener('blur', function () {
      emailTouched = true;
      validateEmail(false);
    });

    document.getElementById('fp-step1').addEventListener('submit', function (event) {
      event.preventDefault();
      emailTouched = true;

      if (!validateEmail(true)) {
        errorEl.textContent = 'Please enter a valid email address.';
        emailInput.focus();
        return;
      }

      const submitButton = event.target.querySelector('button[type="submit"]');
      errorEl.textContent = '';
      submitButton.disabled = true;

      Auth.forgotPassword(emailInput.value.trim())
        .then(function () {
          targetEmail = emailInput.value.trim();
          currentStep = 2;
          renderCurrentStep();
        })
        .catch(function (error) {
          errorEl.textContent = error.message;
          submitButton.disabled = false;
        });
    });
  }

  function bindResetStepEvents() {
    const otpInput = document.getElementById('fp-otp');
    const passwordInput = document.getElementById('fp-pw');
    const confirmInput = document.getElementById('fp-pw2');
    const confirmIcon = document.getElementById('fp-pw2-ic');
    const errorEl = document.getElementById('fp-err');
    const okMessageEl = document.getElementById('fp-ok');

    const ruleElements = {
      len: container.querySelector('[data-rule="len"]'),
      upper: container.querySelector('[data-rule="upper"]'),
      lower: container.querySelector('[data-rule="lower"]'),
      num: container.querySelector('[data-rule="num"]'),
      special: container.querySelector('[data-rule="special"]')
    };

    document.getElementById('fp-toggle').addEventListener('click', function () {
      const shouldShow = passwordInput.type === 'password';
      passwordInput.type = shouldShow ? 'text' : 'password';
      this.setAttribute('aria-label', shouldShow ? 'Hide password' : 'Show password');
    });

    document.getElementById('fp-resend').addEventListener('click', function () {
      errorEl.textContent = '';
      okMessageEl.textContent = '';
      Auth.forgotPassword(targetEmail)
        .then(function () {
          okMessageEl.textContent = 'A new 6-digit code was sent to ' + targetEmail + '.';
        })
        .catch(function (error) {
          errorEl.textContent = error.message;
        });
    });

    document.getElementById('fp-back').addEventListener('click', function () {
      currentStep = 1;
      renderCurrentStep();
    });

    function validatePassword(forceShowInvalid) {
      const password = passwordInput.value;
      const ruleResults = evaluatePasswordRules(password);
      const allRulesMet = Object.keys(ruleResults).every(function (ruleKey) {
        return ruleResults[ruleKey];
      });
      const showInvalid = !allRulesMet && (forceShowInvalid || password.length > 0);

      Object.keys(ruleResults).forEach(function (ruleKey) {
        const ruleElement = ruleElements[ruleKey];
        if (ruleElement) {
          ruleElement.classList.toggle('met', ruleResults[ruleKey]);
        }
      });

      passwordInput.classList.toggle('is-valid', allRulesMet);
      passwordInput.classList.toggle('is-invalid', showInvalid);

      return allRulesMet;
    }

    function validateConfirm(forceShowInvalid) {
      const confirmValue = confirmInput.value;
      const isMatch = confirmValue.length > 0 && confirmValue === passwordInput.value && validatePassword(false);
      const showInvalid = !isMatch && (forceShowInvalid || confirmValue.length > 0);

      confirmInput.classList.toggle('is-valid', isMatch);
      confirmInput.classList.toggle('is-invalid', showInvalid);

      if (isMatch) {
        confirmIcon.innerHTML = icon('checkCircle', 'icon-sm');
        confirmIcon.className = 'input-status-ic valid';
      } else if (showInvalid) {
        confirmIcon.innerHTML = icon('alert', 'icon-sm');
        confirmIcon.className = 'input-status-ic invalid';
      } else {
        confirmIcon.innerHTML = '';
        confirmIcon.className = 'input-status-ic';
      }

      return isMatch;
    }

    passwordInput.addEventListener('input', function () {
      errorEl.textContent = '';
      validatePassword(false);
      if (confirmInput.value) {
        validateConfirm(false);
      }
    });

    confirmInput.addEventListener('input', function () {
      errorEl.textContent = '';
      validateConfirm(false);
    });

    document.getElementById('fp-step2').addEventListener('submit', function (event) {
      event.preventDefault();
      errorEl.textContent = '';

      if (!/^\d{6}$/.test(otpInput.value.trim())) {
        errorEl.textContent = 'Enter the 6-digit verification code.';
        otpInput.focus();
        return;
      }

      if (!validatePassword(true)) {
        errorEl.textContent = 'Password must meet all requirements.';
        passwordInput.focus();
        return;
      }

      if (!validateConfirm(true)) {
        errorEl.textContent = 'Passwords do not match.';
        confirmInput.focus();
        return;
      }

      const submitButton = event.target.querySelector('button[type="submit"]');
      submitButton.disabled = true;

      Auth.resetPassword(targetEmail, otpInput.value.trim(), passwordInput.value)
        .then(function () {
          currentStep = 3;
          renderCurrentStep();
        })
        .catch(function (error) {
          errorEl.textContent = error.message;
          submitButton.disabled = false;
        });
    });
  }

  renderCurrentStep();
})();
