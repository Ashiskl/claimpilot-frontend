(function () {
  const escapeHtml = DB.esc;
  const formatInr = DB.inr;
  const formatDate = DB.fmtDate;
  const user = DB.user;

  const INDIAN_STATES = [
    'Andhra Pradesh',
    'Delhi',
    'Goa',
    'Gujarat',
    'Karnataka',
    'Kerala',
    'Madhya Pradesh',
    'Maharashtra',
    'Punjab',
    'Rajasthan',
    'Tamil Nadu',
    'Telangana',
    'Uttar Pradesh',
    'West Bengal'
  ];

  const PROFILE_TABS = [
    ['personal', 'Personal details', 'user'],
    ['policies', 'Policies', 'shieldCheck'],
    ['vehicles', 'Vehicles', 'car'],
    ['nominees', 'Nominee', 'users'],
    ['kyc', 'KYC & documents', 'idCard'],
    ['bank', 'Bank & payouts', 'bank'],
    ['security', 'Login & security', 'lock'],
    ['notifications', 'Notifications', 'bell']
  ];

  let isEditingPersonal = false;

  function queryOne(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function queryAll(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  function renderProfileHero() {
    const activePolicies = DB.policies.filter(function (policy) {
      return policy.status === 'Active' || policy.status === 'Renewal due';
    });

    const totalCover = DB.policies.reduce(function (sum, policy) {
      return sum + policy.cover;
    }, 0);

    const motorPolicy = DB.policies.find(function (policy) {
      return policy.type === 'motor';
    });

    const avatarStyle = user.photo
      ? ' style="background-image:url(' + user.photo + ')"'
      : '';

    const avatarContent = user.photo ? '' : escapeHtml(DB.initials());

    queryOne('#p-hero').innerHTML = [
      '<span class="ring-deco" aria-hidden="true" style="right:-200px;top:-220px;width:560px;height:560px;border:1px solid rgba(255,255,255,.07)"></span>',
      '<span class="ring-deco" aria-hidden="true" style="right:-100px;top:-120px;width:360px;height:360px;border:1px solid rgba(94,200,245,.16)"></span>',
      '<div class="p-id">',
        '<div class="p-avatar">',
          '<span class="avatar"' + avatarStyle + '>' + avatarContent + '</span>',
          '<label title="Change photo">',
            icon('camera', 'icon-sm'),
            '<span class="sr-only">Change profile photo</span>',
            '<input type="file" accept="image/*" id="photo-input">',
          '</label>',
        '</div>',
        '<div class="p-name" style="min-width:0">',
          '<h2>' + escapeHtml(DB.fullName()) + '</h2>',
          '<div class="p-pills">',
            '<span class="pill pill-dark">KYC ' + escapeHtml(user.kycStatus) + '</span>',
            '<span class="pill pill-dark plain">' + icon('star', 'icon-sm') + 'Member since ' + new Date(user.memberSince).getFullYear() + '</span>',
            '<button class="copy-btn" type="button" id="copy-id">' + icon('copy', 'icon-sm') + '<span class="mono">' + escapeHtml(user.customerId) + '</span></button>',
          '</div>',
          '<div class="p-contact">',
            '<span>' + icon('mail', 'icon-sm') + escapeHtml(user.email) + '</span>',
            '<span>' + icon('phone', 'icon-sm') + escapeHtml(user.phone) + '</span>',
            '<span>' + icon('mapPin', 'icon-sm') + escapeHtml(user.city) + ', ' + escapeHtml(user.state) + '</span>',
          '</div>',
        '</div>',
      '</div>',
      '<dl class="p-stats">',
        '<div class="glass"><dt>Active policies</dt><dd>' + activePolicies.length + '</dd></div>',
        '<div class="glass"><dt>Total cover</dt><dd>' + formatInr(totalCover) + '</dd></div>',
        '<div class="glass"><dt>Claims filed</dt><dd>' + DB.claims.length + '</dd></div>',
        '<div class="glass"><dt>No-claim bonus</dt><dd>' + (motorPolicy ? motorPolicy.ncb : 0) + '%</dd></div>',
      '</dl>'
    ].join('');
  }

  function getCurrentTabId() {
    const hash = location.hash.replace('#', '');
    const isKnownTab = PROFILE_TABS.some(function (tab) {
      return tab[0] === hash;
    });
    return isKnownTab ? hash : 'personal';
  }

  function syncEditActionBar() {
    const editBar = queryOne('#edit-bar');
    if (editBar) {
      editBar.hidden = !(isEditingPersonal && getCurrentTabId() === 'personal');
    }
  }

  function buildFormField(key, label, value, options) {
    const settings = options || {};
    const isEditable = isEditingPersonal && !settings.locked;
    let controlHtml = '';

    if (settings.options) {
      const disabledAttr = isEditable ? '' : ' disabled';
      const selectOptions = settings.options.map(function (optionText) {
        const selectedAttr = optionText === value ? ' selected' : '';
        return '<option' + selectedAttr + '>' + escapeHtml(optionText) + '</option>';
      }).join('');

      controlHtml = '<select class="select" id="f-' + key + '" data-key="' + key + '"' + disabledAttr + '>' + selectOptions + '</select>';
    } else {
      const readonlyAttr = isEditable ? '' : ' readonly';
      const placeholderAttr = settings.ph ? ' placeholder="' + settings.ph + '"' : '';
      const autocompleteAttr = settings.auto ? ' autocomplete="' + settings.auto + '"' : '';
      const inputType = settings.type || 'text';

      controlHtml = '<input class="input" id="f-' + key + '" data-key="' + key + '" type="' + inputType + '" value="' + escapeHtml(value) + '"' + readonlyAttr + placeholderAttr + autocompleteAttr + '>';
    }

    if (settings.verified) {
      controlHtml = '<div class="input-wrap">' + controlHtml + '<span class="verified">' + icon('badge', 'icon-sm') + 'Verified</span></div>';
    }

    const fullWidthClass = settings.full ? ' full' : '';
    const hintHtml = settings.hint ? '<span class="hint">' + settings.hint + '</span>' : '';

    return [
      '<div class="field' + fullWidthClass + '">',
        '<label for="f-' + key + '">' + label + '</label>',
        controlHtml,
        hintHtml,
        '<span class="msg" id="m-' + key + '"></span>',
      '</div>'
    ].join('');
  }

  function renderPersonalDetailsPanel() {
    const headerButton = isEditingPersonal
      ? '<span class="pill pill-info plain">Editing</span>'
      : '<button class="btn btn-ghost btn-sm" type="button" id="start-edit">' + icon('edit', 'icon-sm') + 'Edit details</button>';

    return [
      '<div class="sec">',
        '<div class="sec-head"><div><h3>Basic information</h3><p>As it appears on your KYC documents</p></div>' + headerButton + '</div>',
        '<div class="form-grid">',
          buildFormField('firstName', 'First name', user.firstName, { auto: 'given-name', locked: true, hint: 'Name changes need a KYC update — contact support' }),
          buildFormField('lastName', 'Last name', user.lastName, { auto: 'family-name', locked: true }),
          buildFormField('dob', 'Date of birth', user.dob, { type: 'date', locked: true }),
          buildFormField('gender', 'Gender', user.gender, { options: ['Male', 'Female', 'Other', 'Prefer not to say'] }),
          buildFormField('marital', 'Marital status', user.marital, { options: ['Single', 'Married', 'Divorced', 'Widowed'] }),
          buildFormField('occupation', 'Occupation', user.occupation),
        '</div>',
      '</div>',

      '<div class="sec">',
        '<div class="sec-head"><div><h3>Contact</h3><p>We send claim updates and OTPs here</p></div></div>',
        '<div class="form-grid">',
          buildFormField('email', 'Email address', user.email, { type: 'email', auto: 'email', verified: !isEditingPersonal }),
          buildFormField('phone', 'Mobile number', user.phone, { type: 'tel', auto: 'tel', verified: !isEditingPersonal }),
          buildFormField('altPhone', 'Alternate number', user.altPhone, { type: 'tel', ph: 'Add a family member\'s number' }),
          buildFormField('language', 'Preferred language', user.language, { options: ['English', 'हिन्दी', 'मराठी', 'ಕನ್ನಡ', 'தமிழ்', 'తెలుగు'] }),
        '</div>',
      '</div>',

      '<div class="sec">',
        '<div class="sec-head"><div><h3>Communication address</h3><p>Used for policy documents and surveyor visits</p></div></div>',
        '<div class="form-grid">',
          buildFormField('address1', 'Address line 1', user.address1, { full: true, auto: 'address-line1' }),
          buildFormField('address2', 'Address line 2', user.address2, { full: true, auto: 'address-line2' }),
          buildFormField('city', 'City', user.city, { auto: 'address-level2' }),
          buildFormField('state', 'State', user.state, { options: INDIAN_STATES }),
          buildFormField('pincode', 'PIN code', user.pincode, { auto: 'postal-code' }),
        '</div>',
      '</div>'
    ].join('');
  }

  function renderPoliciesPanel() {
    const policyIcons = { motor: 'car', bike: 'bike', health: 'heart' };

    const policyCardsHtml = DB.policies.map(function (policy) {
      const daysLeft = DB.daysUntil(policy.end);
      const totalDays = (new Date(policy.end) - new Date(policy.start)) / 86400000;
      const elapsedPercent = Math.min(100, Math.max(0, 100 - (daysLeft / totalDays) * 100));
      const isRenewalDue = daysLeft <= 30;

      const statusPill = isRenewalDue
        ? '<span class="pill pill-warn">Renew in ' + daysLeft + ' days</span>'
        : '<span class="pill pill-ok">Active</span>';

      const progressBarStyle = 'width:' + elapsedPercent.toFixed(1) + '%' +
        (isRenewalDue ? ';background:linear-gradient(90deg,#F2B33D,#E0574C)' : '');

      const secondaryActionHtml = policy.type !== 'health'
        ? '<a class="btn btn-ghost btn-sm" href="file-claim.html">' + icon('filePlus', 'icon-sm') + 'File a claim</a>'
        : '<button class="btn btn-ghost btn-sm" type="button" data-toast="Cashless hospital list sent to ' + escapeHtml(user.email) + '">' + icon('heart', 'icon-sm') + 'Network hospitals</button>';

      return [
        '<article class="pc">',
          '<div class="pc-top">',
            '<span class="ic-tile' + (policy.type === 'health' ? ' ok' : '') + '">' + icon(policyIcons[policy.type]) + '</span>',
            '<div class="meta"><b>' + escapeHtml(policy.name) + '</b><span>' + escapeHtml(policy.variant) + ' · <span class="mono">' + escapeHtml(policy.id) + '</span></span></div>',
            statusPill,
          '</div>',
          '<div class="pc-body">',
            '<dl class="kv">',
              '<div><dt>Insured</dt><dd>' + escapeHtml(policy.asset) + '</dd></div>',
              '<div><dt>' + escapeHtml(policy.coverLabel) + '</dt><dd>' + formatInr(policy.cover) + '</dd></div>',
              '<div><dt>Annual premium</dt><dd>' + formatInr(policy.premium) + '</dd></div>',
              '<div><dt>' + (policy.type === 'health' ? 'Members' : 'No-claim bonus') + '</dt><dd>' + (policy.type === 'health' ? '3' : policy.ncb + '%') + '</dd></div>',
            '</dl>',
            '<div class="validity">',
              '<div class="row"><span>' + formatDate(policy.start) + '</span><span>' + (daysLeft > 0 ? daysLeft + ' days left' : 'Expired') + '</span><span>' + formatDate(policy.end) + '</span></div>',
              '<div class="progress"><span style="' + progressBarStyle + '"></span></div>',
            '</div>',
            '<div class="chips">',
              policy.addons.map(function (addon) {
                return '<span class="chip">' + icon('check', 'icon-sm') + escapeHtml(addon) + '</span>';
              }).join(''),
            '</div>',
            '<div class="pc-actions">',
              isRenewalDue ? '<button class="btn btn-primary btn-sm" type="button" data-toast="Renewal quote for ' + policy.id + ' sent to ' + escapeHtml(user.email) + '">' + icon('refresh', 'icon-sm') + 'Renew for ' + formatInr(policy.premium) + '</button>' : '',
              '<button class="btn btn-ghost btn-sm" type="button" data-schedule="' + policy.id + '">' + icon('download', 'icon-sm') + 'Policy schedule</button>',
              secondaryActionHtml,
            '</div>',
          '</div>',
        '</article>'
      ].join('');
    }).join('');

    return [
      '<div class="sec-head">',
        '<div><h3>Your policies</h3><p>' + DB.policies.length + ' policies linked to ' + escapeHtml(user.customerId) + '</p></div>',
        '<button class="btn btn-ghost btn-sm" type="button" data-toast="Link an existing policy: enter the policy number on the next screen">' + icon('plus', 'icon-sm') + 'Link a policy</button>',
      '</div>',
      policyCardsHtml
    ].join('');
  }

  function renderVehiclesPanel() {
    const vehicleCardsHtml = DB.vehicles.map(function (vehicle) {
      const isTwoWheeler = /activa|bike|scooter|splendor|pulsar/i.test(vehicle.model);
      const pucText = vehicle.puc ? formatDate(vehicle.puc) : '—';

      return [
        '<article class="pc">',
          '<div class="pc-top">',
            '<span class="ic-tile">' + icon(isTwoWheeler ? 'bike' : 'car') + '</span>',
            '<div class="meta"><b>' + escapeHtml(vehicle.make) + ' ' + escapeHtml(vehicle.model) + '</b><span class="mono">' + escapeHtml(vehicle.reg) + '</span></div>',
            vehicle.policy ? '<span class="pill pill-ok">Insured</span>' : '<span class="pill pill-warn">Not insured</span>',
          '</div>',
          '<div class="pc-body">',
            '<dl class="kv">',
              '<div><dt>Year</dt><dd>' + escapeHtml(vehicle.year) + '</dd></div>',
              '<div><dt>Fuel</dt><dd>' + escapeHtml(vehicle.fuel || '—') + '</dd></div>',
              '<div><dt>Chassis no.</dt><dd class="mono">' + escapeHtml(vehicle.chassis || '—') + '</dd></div>',
              '<div><dt>Engine no.</dt><dd class="mono">' + escapeHtml(vehicle.engine || '—') + '</dd></div>',
              '<div><dt>Policy</dt><dd class="mono">' + escapeHtml(vehicle.policy || '—') + '</dd></div>',
              '<div><dt>PUC valid till</dt><dd>' + pucText + '</dd></div>',
            '</dl>',
            vehicle.policy ? '' : '<div class="pc-actions"><button class="btn btn-primary btn-sm" type="button" data-toast="Insurance quote for ' + escapeHtml(vehicle.reg) + ' will be emailed to you">' + icon('shield', 'icon-sm') + 'Get insurance quote</button></div>',
          '</div>',
        '</article>'
      ].join('');
    }).join('');

    return [
      '<div class="sec-head">',
        '<div><h3>Registered vehicles</h3><p>Vehicles covered under your motor policies</p></div>',
        '<button class="btn btn-ghost btn-sm" type="button" id="add-veh">' + icon('plus', 'icon-sm') + 'Add vehicle</button>',
      '</div>',
      '<form class="inline-form" id="veh-form" hidden novalidate>',
        '<div class="form-grid">',
          '<div class="field"><label for="v-make">Make</label><input class="input" id="v-make" required placeholder="e.g. Maruti Suzuki"></div>',
          '<div class="field"><label for="v-model">Model &amp; variant</label><input class="input" id="v-model" required placeholder="e.g. Baleno Zeta"></div>',
          '<div class="field"><label for="v-year">Year of registration</label><input class="input" id="v-year" type="number" min="1990" max="' + new Date().getFullYear() + '" required></div>',
          '<div class="field"><label for="v-reg">Registration number</label><input class="input" id="v-reg" required placeholder="MH12 AB 1234" style="text-transform:uppercase"></div>',
        '</div>',
        '<p class="hint" id="v-err" role="alert" style="color:var(--bad)"></p>',
        '<div class="row" style="justify-content:flex-end"><button class="btn btn-ghost btn-sm" type="button" id="veh-cancel">Cancel</button><button class="btn btn-primary btn-sm" type="submit">Save vehicle</button></div>',
      '</form>',
      vehicleCardsHtml
    ].join('');
  }

  function renderNomineesPanel() {
    const allocatedShare = DB.nominees.reduce(function (sum, nominee) {
      return sum + Number(nominee.share);
    }, 0);

    const remainingShare = 100 - allocatedShare;
    const addDisabledAttr = allocatedShare >= 100
      ? ' disabled title="100% already allocated — reduce a share first"'
      : '';

    const nomineeRowsHtml = DB.nominees.map(function (nominee, index) {
      const initials = nominee.name.split(' ').map(function (word) {
        return word[0];
      }).join('').slice(0, 2);

      return [
        '<div class="list-row">',
          '<span class="avatar" style="width:44px;height:44px;font-size:15px">' + escapeHtml(initials) + '</span>',
          '<div class="meta"><b>' + escapeHtml(nominee.name) + '</b><span>' + escapeHtml(nominee.relation) + ' · Born ' + formatDate(nominee.dob) + ' · ' + escapeHtml(nominee.policy) + '</span></div>',
          '<span class="pill pill-info plain">' + nominee.share + '% share</span>',
          '<button class="icon-btn" type="button" data-del-nom="' + index + '" aria-label="Remove ' + escapeHtml(nominee.name) + '">' + icon('trash', 'icon-sm') + '</button>',
        '</div>'
      ].join('');
    }).join('');

    return [
      '<div class="sec-head">',
        '<div><h3>Nominees</h3><p>Who receives claim amounts if something happens to you · ' + allocatedShare + '% allocated</p></div>',
        '<button class="btn btn-ghost btn-sm" type="button" id="add-nom"' + addDisabledAttr + '>' + icon('plus', 'icon-sm') + 'Add nominee</button>',
      '</div>',
      '<form class="inline-form" id="nom-form" hidden novalidate>',
        '<div class="form-grid">',
          '<div class="field"><label for="n-name">Full name</label><input class="input" id="n-name" required></div>',
          '<div class="field"><label for="n-rel">Relationship</label><select class="select" id="n-rel"><option>Spouse</option><option>Son</option><option>Daughter</option><option>Father</option><option>Mother</option><option>Sibling</option></select></div>',
          '<div class="field"><label for="n-dob">Date of birth</label><input class="input" id="n-dob" type="date" required></div>',
          '<div class="field"><label for="n-share">Share (%)</label><input class="input" id="n-share" type="number" min="1" max="' + remainingShare + '" value="' + remainingShare + '" required></div>',
        '</div>',
        '<p class="hint" id="n-err" role="alert" style="color:var(--bad)"></p>',
        '<div class="row" style="justify-content:flex-end"><button class="btn btn-ghost btn-sm" type="button" id="nom-cancel">Cancel</button><button class="btn btn-primary btn-sm" type="submit">Save nominee</button></div>',
      '</form>',
      '<div class="stack">' + nomineeRowsHtml + '</div>',
      '<div class="note" style="display:flex;gap:10px;padding:14px 16px;border-radius:14px;background:var(--info-bg);border:1px solid var(--info-line);color:#173E9E;font-size:13px">' + icon('help', 'icon-sm') + '<span>If a nominee is under 18, add an appointee from the policy document page. Shares across nominees must total 100%.</span></div>'
    ].join('');
  }

  function renderKycPanel() {
    const kycRowsHtml = DB.kyc.map(function (docItem, index) {
      const isVerified = docItem.status === 'Verified';
      const actionHtml = isVerified
        ? '<span class="pill pill-ok">Verified</span><button class="btn btn-ghost btn-sm" type="button" data-toast="' + escapeHtml(docItem.doc) + ' downloaded (masked copy)">' + icon('download', 'icon-sm') + 'Download</button>'
        : '<span class="pill pill-warn">' + escapeHtml(docItem.status) + '</span><label class="btn btn-primary btn-sm" style="position:relative">' + icon('upload', 'icon-sm') + 'Upload<input type="file" accept="image/*,.pdf" data-kyc="' + index + '" style="position:absolute;inset:0;opacity:0;cursor:pointer" aria-label="Upload ' + escapeHtml(docItem.doc) + '"></label>';

      return [
        '<div class="list-row">',
          '<span class="ic-tile ' + (isVerified ? 'ok' : 'warn') + '">' + icon(isVerified ? 'fileCheck' : 'alert') + '</span>',
          '<div class="meta"><b>' + escapeHtml(docItem.doc) + '</b><span class="mono">' + escapeHtml(docItem.number) + '</span> <span>· ' + (isVerified ? 'Verified on ' : 'Uploaded ') + formatDate(docItem.on) + '</span></div>',
          actionHtml,
        '</div>'
      ].join('');
    }).join('');

    return [
      '<div class="sec-head"><div><h3>KYC &amp; documents</h3><p>Verified once, reused for every claim and renewal</p></div><span class="pill pill-ok">CKYC linked</span></div>',
      '<div class="stack">' + kycRowsHtml + '</div>',
      '<p class="hint">' + icon('lock', 'icon-sm') + ' Identity numbers are masked. Full copies are only shared with the surveyor handling an active claim.</p>'
    ].join('');
  }

  function renderBankPanel() {
    const bank = DB.bank;
    const verificationPill = bank.verified
      ? '<span class="pill pill-ok">Verified by penny drop</span>'
      : '<span class="pill pill-warn">Verification pending</span>';

    const recentPayoutsHtml = DB.claims
      .filter(function (claim) {
        return claim.payout;
      })
      .map(function (claim) {
        const lastDate = claim.trail[claim.trail.length - 1][0].slice(0, 10);
        return [
          '<div class="list-row">',
            '<span class="ic-tile ok">' + icon('wallet') + '</span>',
            '<div class="meta"><b>' + formatInr(claim.payout) + ' · ' + escapeHtml(claim.id) + '</b><span>' + escapeHtml(claim.vehicle) + ' · ' + escapeHtml(claim.type) + '</span></div>',
            '<span class="muted" style="font-size:12.5px">' + formatDate(lastDate) + '</span>',
          '</div>'
        ].join('');
      })
      .join('');

    return [
      '<div class="sec">',
        '<div class="sec-head"><div><h3>Payout account</h3><p>Approved claim amounts are paid here by NEFT/IMPS</p></div>' + verificationPill + '</div>',
        '<div class="bank-card">',
          '<div class="row"><b style="font-family:var(--display);font-size:18px;font-weight:500">' + escapeHtml(bank.bank) + '</b>' + icon('bank') + '</div>',
          '<div class="num">' + escapeHtml(bank.account.replace(/(.{4})/g, '$1 ').trim()) + '</div>',
          '<div class="row">',
            '<div><small>Account holder</small><b>' + escapeHtml(bank.holder) + '</b></div>',
            '<div><small>IFSC</small><b class="mono">' + escapeHtml(bank.ifsc) + '</b></div>',
            '<div><small>Branch</small><b>' + escapeHtml(bank.branch) + '</b></div>',
          '</div>',
        '</div>',
        '<div class="list-row"><span class="ic-tile">' + icon('zap') + '</span><div class="meta"><b>UPI for instant payouts</b><span class="mono">' + escapeHtml(bank.upi) + '</span></div><span class="pill pill-ok">Linked</span></div>',
      '</div>',

      '<div class="sec">',
        '<div class="sec-head"><div><h3>Change payout account</h3><p>The account must be in the policyholder\'s name</p></div><button class="btn btn-ghost btn-sm" type="button" id="bank-toggle">' + icon('edit', 'icon-sm') + 'Change account</button></div>',
        '<form class="inline-form" id="bank-form" hidden novalidate>',
          '<div class="form-grid">',
            '<div class="field"><label for="b-holder">Account holder name</label><input class="input" id="b-holder" value="' + escapeHtml(DB.fullName()) + '" required></div>',
            '<div class="field"><label for="b-bank">Bank name</label><input class="input" id="b-bank" required placeholder="e.g. State Bank of India"></div>',
            '<div class="field"><label for="b-acc">Account number</label><input class="input" id="b-acc" inputmode="numeric" autocomplete="off" required></div>',
            '<div class="field"><label for="b-acc2">Re-enter account number</label><input class="input" id="b-acc2" inputmode="numeric" autocomplete="off" required></div>',
            '<div class="field"><label for="b-ifsc">IFSC code</label><input class="input" id="b-ifsc" required placeholder="ABCD0123456" style="text-transform:uppercase"></div>',
            '<div class="field"><label for="b-branch">Branch</label><input class="input" id="b-branch" placeholder="Optional"></div>',
          '</div>',
          '<p class="hint" id="b-err" role="alert" style="color:var(--bad)"></p>',
          '<div class="row" style="justify-content:flex-end"><button class="btn btn-ghost btn-sm" type="button" id="bank-cancel">Cancel</button><button class="btn btn-primary btn-sm" type="submit">Verify &amp; save</button></div>',
        '</form>',
      '</div>',

      '<div class="sec">',
        '<div class="sec-head"><div><h3>Recent payouts</h3></div></div>',
        recentPayoutsHtml,
      '</div>'
    ].join('');
  }

  function renderSecurityPanel() {
    const prefs = DB.prefs;

    const sessionsHtml = DB.sessions.map(function (session, index) {
      const actionHtml = session.current
        ? '<span class="pill pill-ok">This device</span>'
        : '<button class="btn btn-ghost btn-sm" type="button" data-end-session="' + index + '">Sign out</button>';

      return [
        '<div class="list-row">',
          '<span class="ic-tile">' + icon(session.kind) + '</span>',
          '<div class="meta"><b>' + escapeHtml(session.device) + '</b><span>' + escapeHtml(session.where) + ' · ' + escapeHtml(session.when) + '</span></div>',
          actionHtml,
        '</div>'
      ].join('');
    }).join('');

    return [
      '<div class="sec">',
        '<div class="sec-head"><div><h3>Change password</h3><p>Last changed 4 months ago</p></div></div>',
        '<form class="form-grid" id="pw-form" novalidate>',
          '<div class="field full"><label for="pw-cur">Current password</label><input class="input" id="pw-cur" type="password" autocomplete="current-password" required></div>',
          '<div class="field"><label for="pw-new">New password</label><input class="input" id="pw-new" type="password" autocomplete="new-password" required><div class="strength" aria-hidden="true"><i></i><i></i><i></i><i></i></div><span class="hint" id="pw-hint">At least 8 characters with a number and a symbol</span></div>',
          '<div class="field"><label for="pw-new2">Confirm new password</label><input class="input" id="pw-new2" type="password" autocomplete="new-password" required></div>',
          '<div class="full row" style="justify-content:space-between;flex-wrap:wrap"><p class="hint" id="pw-err" role="alert" style="color:var(--bad)"></p><button class="btn btn-primary" type="submit">' + icon('key', 'icon-sm') + 'Update password</button></div>',
        '</form>',
      '</div>',

      '<div class="sec">',
        '<div class="pref">',
          '<span class="ic-tile">' + icon('shieldCheck') + '</span>',
          '<div class="meta"><b id="lbl-2fa">Two-step verification</b><span>Ask for an OTP on ' + escapeHtml(user.phone) + ' when signing in on a new device</span></div>',
          '<button class="switch" type="button" role="switch" aria-checked="' + prefs.twoFactor + '" aria-labelledby="lbl-2fa" data-pref="twoFactor"></button>',
        '</div>',
      '</div>',

      '<div class="sec">',
        '<div class="sec-head"><div><h3>Where you\'re signed in</h3><p>' + escapeHtml(user.lastLogin) + '</p></div><button class="btn btn-ghost btn-sm" type="button" id="signout-all">Sign out other devices</button></div>',
        '<div class="stack" id="sessions">' + sessionsHtml + '</div>',
      '</div>',

      '<div class="sec">',
        '<div class="sec-head">',
          '<div><h3>Close account</h3><p>Active policies stay valid until expiry. Open claims must be settled first.</p></div>',
          '<button class="btn btn-danger btn-sm" type="button" data-toast="Our team will call you to confirm the account closure request">Request closure</button>',
        '</div>',
      '</div>'
    ].join('');
  }

  function renderNotificationsPanel() {
    const prefs = DB.prefs;

    function buildPreferenceRow(prefKey, iconName, title, subtitle) {
      return [
        '<div class="pref">',
          '<span class="ic-tile">' + icon(iconName) + '</span>',
          '<div class="meta"><b id="lbl-' + prefKey + '">' + title + '</b><span>' + subtitle + '</span></div>',
          '<button class="switch" type="button" role="switch" aria-checked="' + !!prefs[prefKey] + '" aria-labelledby="lbl-' + prefKey + '" data-pref="' + prefKey + '"></button>',
        '</div>'
      ].join('');
    }

    return [
      '<div class="sec">',
        '<div class="sec-head"><div><h3>Channels</h3><p>How we reach you about claims and policies</p></div></div>',
        buildPreferenceRow('email', 'mail', 'Email', escapeHtml(user.email)),
        buildPreferenceRow('sms', 'message', 'SMS', escapeHtml(user.phone)),
        buildPreferenceRow('whatsapp', 'smartphone', 'WhatsApp', 'Claim status and documents on WhatsApp'),
        buildPreferenceRow('push', 'bell', 'App notifications', 'On the Claim Pilot mobile app'),
      '</div>',
      '<div class="sec">',
        '<div class="sec-head"><div><h3>What to send</h3><p>Claim status updates are always sent</p></div></div>',
        buildPreferenceRow('renewal', 'refresh', 'Renewal reminders', '30, 15 and 3 days before a policy expires'),
        buildPreferenceRow('promo', 'gift', 'Offers & new products', 'Occasional add-on and discount offers'),
      '</div>'
    ].join('');
  }

  const PANEL_RENDERERS = {
    personal: renderPersonalDetailsPanel,
    policies: renderPoliciesPanel,
    vehicles: renderVehiclesPanel,
    nominees: renderNomineesPanel,
    kyc: renderKycPanel,
    bank: renderBankPanel,
    security: renderSecurityPanel,
    notifications: renderNotificationsPanel
  };

  function renderTabs() {
    const currentTab = getCurrentTabId();

    queryOne('#tabs').innerHTML = PROFILE_TABS.map(function (tab) {
      const isSelected = tab[0] === currentTab;
      const tabIndex = isSelected ? 0 : -1;
      return '<button type="button" role="tab" id="tab-' + tab[0] + '" aria-controls="panel-' + tab[0] + '" aria-selected="' + isSelected + '" tabindex="' + tabIndex + '" data-tab="' + tab[0] + '">' + icon(tab[2], 'icon-sm') + tab[1] + '</button>';
    }).join('');

    const panelsHtml = PROFILE_TABS.map(function (tab) {
      const hiddenAttr = tab[0] === currentTab ? '' : ' hidden';
      return '<div class="panel" role="tabpanel" id="panel-' + tab[0] + '" aria-labelledby="tab-' + tab[0] + '"' + hiddenAttr + '>' + PANEL_RENDERERS[tab[0]]() + '</div>';
    }).join('');

    const editBarHtml = '<div class="edit-bar" id="edit-bar" hidden><button class="btn btn-ghost" type="button" id="cancel-edit">Cancel</button><button class="btn btn-primary" type="button" id="save-edit">' + icon('check', 'icon-sm') + 'Save changes</button></div>';

    queryOne('#panels').innerHTML = panelsHtml + editBarHtml;
    syncEditActionBar();
  }

  function selectTab(tabId) {
    if (location.hash !== '#' + tabId) {
      history.replaceState(null, '', '#' + tabId);
    }
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }

  function renderProfileStrength() {
    const checklist = [
      ['Verify KYC', user.kycStatus === 'Verified', '#kyc'],
      ['Add contact details', !!(user.email && user.phone), '#personal'],
      ['Add an alternate number', !!user.altPhone, '#personal'],
      ['Add a nominee', DB.nominees.length > 0, '#nominees'],
      ['Link a payout account', !!DB.bank.verified, '#bank'],
      ['Upload all vehicle RCs', DB.kyc.every(function (doc) { return doc.status === 'Verified'; }), '#kyc'],
      ['Turn on two-step verification', !!DB.prefs.twoFactor, '#security'],
      ['Add a profile photo', !!user.photo, '#photo']
    ];

    const completedCount = checklist.filter(function (item) {
      return item[1];
    }).length;
    const percentage = Math.round((completedCount / checklist.length) * 100);
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    const strokeOffset = circumference * (1 - percentage / 100);

    queryOne('#ring').innerHTML = [
      '<svg viewBox="0 0 132 132" aria-hidden="true">',
        '<defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1D305E"/><stop offset="1" stop-color="#5EC8F5"/></linearGradient></defs>',
        '<circle cx="66" cy="66" r="' + radius + '" fill="none" stroke="#E2E8F0" stroke-width="12"/>',
        '<circle cx="66" cy="66" r="' + radius + '" fill="none" stroke="url(#rg)" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + circumference + '" stroke-dashoffset="' + strokeOffset + '" style="transition:stroke-dashoffset .8s ease"/>',
      '</svg>',
      '<div class="v"><b>' + percentage + '%</b><span>' + completedCount + ' of ' + checklist.length + ' done</span></div>'
    ].join('');

    queryOne('#todo').innerHTML = checklist.map(function (item) {
      const checkHtml = '<span class="ck ' + (item[1] ? 'ok' : 'no') + '">' + icon(item[1] ? 'check' : 'plus', 'icon-sm') + '</span>' + item[0];
      const itemClass = item[1] ? 'done' : '';
      const controlHtml = item[2] === '#photo'
        ? '<button type="button" data-photo-pick>' + checkHtml + '</button>'
        : '<a href="' + item[2] + '">' + checkHtml + '</a>';

      return '<li class="' + itemClass + '">' + controlHtml + '</li>';
    }).join('');
  }

  function normalizeIndianMobile(rawValue) {
    let digits = rawValue.replace(/[\s-]/g, '');

    if (digits.indexOf('+91') === 0) {
      digits = digits.slice(3);
    } else if (digits.indexOf('91') === 0 && digits.length > 10) {
      digits = digits.slice(2);
    } else if (digits.indexOf('0') === 0 && digits.length > 10) {
      digits = digits.slice(1);
    }

    return digits;
  }

  function validateIndianMobile(rawValue) {
    const digits = normalizeIndianMobile(rawValue);

    if (!/^\d{10}$/.test(digits)) {
      return 'Enter a valid 10-digit Indian mobile number';
    }
    if (!/^[6-9]/.test(digits)) {
      return 'Mobile number must start with 6, 7, 8, or 9';
    }
    if (/^(\d)\1{9}$/.test(digits)) {
      return 'Repeated digits are not allowed';
    }
    if ('0123456789'.indexOf(digits) !== -1 || '9876543210'.indexOf(digits) !== -1) {
      return 'Sequential digits are not allowed';
    }

    return '';
  }

  function savePersonalDetails() {
    const formValues = {};
    queryAll('#panel-personal [data-key]').forEach(function (input) {
      formValues[input.dataset.key] = input.value.trim();
    });

    const validationErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValues.email)) {
      validationErrors.email = 'Enter a valid email address';
    }

    const phoneError = validateIndianMobile(formValues.phone);
    if (phoneError) {
      validationErrors.phone = phoneError;
    }

    if (formValues.altPhone) {
      const altPhoneError = validateIndianMobile(formValues.altPhone);
      if (altPhoneError) {
        validationErrors.altPhone = altPhoneError;
      } else if (normalizeIndianMobile(formValues.altPhone) === normalizeIndianMobile(formValues.phone)) {
        validationErrors.altPhone = 'Alternate number must differ from primary mobile';
      }
    }
    if (!/^[1-9]\d{5}$/.test(formValues.pincode)) {
      validationErrors.pincode = 'PIN code must be 6 digits';
    }
    if (!formValues.address1) {
      validationErrors.address1 = 'Address is required';
    }
    if (!formValues.city) {
      validationErrors.city = 'City is required';
    }

    queryAll('#panel-personal .field').forEach(function (field) {
      field.classList.remove('err');
    });
    queryAll('#panel-personal .msg').forEach(function (msg) {
      msg.textContent = '';
    });

    const errorKeys = Object.keys(validationErrors);
    if (errorKeys.length) {
      errorKeys.forEach(function (key) {
        const msgEl = queryOne('#m-' + key);
        if (msgEl) {
          msgEl.textContent = validationErrors[key];
          msgEl.parentElement.classList.add('err');
        }
      });

      const firstInvalidInput = queryOne('#f-' + errorKeys[0]);
      if (firstInvalidInput) {
        firstInvalidInput.focus();
      }
      return;
    }

    const contactChanged = formValues.email !== user.email || formValues.phone !== user.phone;

    Object.keys(formValues).forEach(function (key) {
      if (!['firstName', 'lastName', 'dob'].includes(key)) {
        user[key] = formValues[key];
      }
    });

    DB.save();
    isEditingPersonal = false;
    renderAll();

    toast(
      contactChanged ? 'Saved — we sent an OTP to confirm your new contact details' : 'Profile details saved',
      'checkCircle'
    );
  }

  function calculatePasswordStrength(password) {
    let score = 0;
    if (password.length >= 8) score++;
    if (/\d/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password) && password.length >= 12) score++;
    return score;
  }

  function updatePasswordStrengthMeter(password) {
    const score = calculatePasswordStrength(password);
    const barColor = ['#E2E8F0', '#E0574C', '#F2B33D', '#1D305E', '#0F7A55'][score];
    const hintLabels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];

    queryAll('.strength i').forEach(function (bar, index) {
      bar.style.background = index < score ? barColor : '#E2E8F0';
    });

    const hintEl = queryOne('#pw-hint');
    if (hintEl) {
      hintEl.textContent = password
        ? hintLabels[score] + ' password'
        : 'At least 8 characters with a number and a symbol';
    }
  }

  function downloadPolicySchedule(policyId) {
    const policy = DB.policies.find(function (item) {
      return item.id === policyId;
    });
    if (!policy) return;

    const lines = [
      'CLAIM PILOT — POLICY SCHEDULE',
      '',
      'Policy: ' + policy.id,
      'Plan: ' + policy.name + ' (' + policy.variant + ')',
      'Insured: ' + DB.fullName() + ' · ' + user.customerId,
      'Covers: ' + policy.asset + (policy.reg ? ' · ' + policy.reg : ''),
      policy.coverLabel + ': ' + formatInr(policy.cover),
      'Premium: ' + formatInr(policy.premium),
      'Period: ' + formatDate(policy.start) + ' to ' + formatDate(policy.end),
      'Add-ons: ' + policy.addons.join(', ')
    ];

    const downloadLink = document.createElement('a');
    downloadLink.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }));
    downloadLink.download = policy.id + '-schedule.txt';
    downloadLink.click();

    toast('Policy schedule downloaded', 'download');
  }

  function handleVehicleSubmit() {
    const make = queryOne('#v-make').value.trim();
    const model = queryOne('#v-model').value.trim();
    const year = +queryOne('#v-year').value;
    const reg = queryOne('#v-reg').value.trim().toUpperCase();

    if (!make || !model || !year || !reg) {
      queryOne('#v-err').textContent = 'Fill in all four fields.';
      return;
    }

    if (!/^[A-Z]{2}\s?\d{1,2}\s?[A-Z]{0,3}\s?\d{4}$/.test(reg)) {
      queryOne('#v-err').textContent = 'Registration should look like MH12 AB 1234.';
      return;
    }

    DB.vehicles.push({
      make: make,
      model: model,
      year: year,
      reg: reg,
      fuel: '',
      chassis: '',
      engine: '',
      policy: '',
      puc: ''
    });

    DB.save();
    renderAll();
    toast(make + ' ' + model + ' added', 'car');
  }

  function handleNomineeSubmit() {
    const name = queryOne('#n-name').value.trim();
    const dob = queryOne('#n-dob').value;
    const share = +queryOne('#n-share').value;

    const remainingShare = 100 - DB.nominees.reduce(function (sum, nominee) {
      return sum + Number(nominee.share);
    }, 0);

    if (!name || !dob) {
      queryOne('#n-err').textContent = 'Add the nominee\'s name and date of birth.';
      return;
    }

    if (!(share >= 1 && share <= remainingShare)) {
      queryOne('#n-err').textContent = 'Share must be between 1% and ' + remainingShare + '%.';
      return;
    }

    DB.nominees.push({
      name: name,
      relation: queryOne('#n-rel').value,
      dob: dob,
      share: share,
      policy: 'All motor policies'
    });

    DB.save();
    renderAll();
    toast(name + ' added as nominee', 'users');
  }

  function handleBankSubmit() {
    const holder = queryOne('#b-holder').value.trim();
    const bankName = queryOne('#b-bank').value.trim();
    const account = queryOne('#b-acc').value.replace(/\s/g, '');
    const accountConfirm = queryOne('#b-acc2').value.replace(/\s/g, '');
    const ifsc = queryOne('#b-ifsc').value.trim().toUpperCase();

    if (!holder || !bankName) {
      queryOne('#b-err').textContent = 'Add the account holder and bank name.';
      return;
    }

    if (!/^\d{9,18}$/.test(account)) {
      queryOne('#b-err').textContent = 'Account number should be 9 to 18 digits.';
      return;
    }

    if (account !== accountConfirm) {
      queryOne('#b-err').textContent = 'The two account numbers don\'t match.';
      return;
    }

    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)) {
      queryOne('#b-err').textContent = 'IFSC should be 11 characters, like HDFC0001234.';
      return;
    }

    DB.bank = {
      holder: holder,
      bank: bankName,
      account: 'X'.repeat(account.length - 4) + account.slice(-4),
      ifsc: ifsc,
      branch: queryOne('#b-branch').value.trim() || '—',
      upi: DB.bank.upi,
      verified: false
    };

    DB.save();
    renderAll();
    toast('We\'re verifying the new account with a ₹1 deposit', 'bank');
  }

  function handlePasswordSubmit(form) {
    const currentPassword = queryOne('#pw-cur').value;
    const newPassword = queryOne('#pw-new').value;
    const confirmPassword = queryOne('#pw-new2').value;

    if (!currentPassword) {
      queryOne('#pw-err').textContent = 'Enter your current password.';
      return;
    }

    if (calculatePasswordStrength(newPassword) < 3) {
      queryOne('#pw-err').textContent = 'Choose a stronger password.';
      return;
    }

    if (newPassword !== confirmPassword) {
      queryOne('#pw-err').textContent = 'New passwords don\'t match.';
      return;
    }

    form.reset();
    updatePasswordStrengthMeter('');
    queryOne('#pw-err').textContent = '';
    toast('Password updated — other devices will need to sign in again', 'key');
  }

  function bindProfileEvents() {
    document.addEventListener('click', function (event) {
      const target = event.target.closest('button, a');
      if (!target) return;

      if (target.dataset.tab) {
        selectTab(target.dataset.tab);
        return;
      }

      if (target.id === 'start-edit') {
        isEditingPersonal = true;
        renderTabs();
        hydrateIcons();

        const firstEditable = queryOne('#panel-personal input:not([readonly]), #panel-personal select:not([disabled])');
        if (firstEditable) firstEditable.focus();
        return;
      }

      if (target.id === 'cancel-edit') {
        isEditingPersonal = false;
        renderTabs();
        return;
      }

      if (target.id === 'save-edit') {
        savePersonalDetails();
        return;
      }

      if (target.id === 'copy-id') {
        const notifyCopied = function () {
          toast('Customer ID copied', 'copy');
        };
        if (navigator.clipboard) {
          navigator.clipboard.writeText(user.customerId).then(notifyCopied, notifyCopied);
        } else {
          notifyCopied();
        }
        return;
      }

      if (target.dataset.toast) {
        toast(target.dataset.toast, 'checkCircle');
        return;
      }

      if (target.dataset.schedule) {
        downloadPolicySchedule(target.dataset.schedule);
        return;
      }

      if (target.hasAttribute('data-photo-pick')) {
        queryOne('#photo-input').click();
        return;
      }

      if (target.dataset.pref) {
        const prefKey = target.dataset.pref;
        DB.prefs[prefKey] = !DB.prefs[prefKey];
        DB.save();

        target.setAttribute('aria-checked', String(DB.prefs[prefKey]));
        renderProfileStrength();
        hydrateIcons();

        const labelEl = queryOne('#' + target.getAttribute('aria-labelledby'));
        const labelText = labelEl ? labelEl.textContent : prefKey;
        toast((DB.prefs[prefKey] ? 'Turned on: ' : 'Turned off: ') + labelText, 'bell');
        return;
      }

      if (target.dataset.endSession) {
        DB.sessions.splice(+target.dataset.endSession, 1);
        DB.save();
        renderTabs();
        hydrateIcons();
        toast('Device signed out', 'logout');
        return;
      }

      if (target.id === 'signout-all') {
        DB.sessions = DB.sessions.filter(function (session) {
          return session.current;
        });
        DB.save();
        renderTabs();
        hydrateIcons();
        toast('Signed out of all other devices', 'logout');
        return;
      }

      if (target.id === 'add-veh') {
        queryOne('#veh-form').hidden = false;
        queryOne('#v-make').focus();
        return;
      }

      if (target.id === 'veh-cancel') {
        queryOne('#veh-form').hidden = true;
        return;
      }

      if (target.id === 'add-nom') {
        queryOne('#nom-form').hidden = false;
        queryOne('#n-name').focus();
        return;
      }

      if (target.id === 'nom-cancel') {
        queryOne('#nom-form').hidden = true;
        return;
      }

      if (target.dataset.delNom) {
        const removed = DB.nominees.splice(+target.dataset.delNom, 1)[0];
        DB.save();
        renderAll();
        toast(removed.name + ' removed as nominee', 'trash');
        return;
      }

      if (target.id === 'bank-toggle') {
        const bankForm = queryOne('#bank-form');
        bankForm.hidden = !bankForm.hidden;
        if (!bankForm.hidden) {
          queryOne('#b-bank').focus();
        }
        return;
      }

      if (target.id === 'bank-cancel') {
        queryOne('#bank-form').hidden = true;
      }
    });

    document.addEventListener('submit', function (event) {
      event.preventDefault();
      const form = event.target;

      if (form.id === 'veh-form') handleVehicleSubmit();
      else if (form.id === 'nom-form') handleNomineeSubmit();
      else if (form.id === 'bank-form') handleBankSubmit();
      else if (form.id === 'pw-form') handlePasswordSubmit(form);
    });

    document.addEventListener('input', function (event) {
      if (event.target.id === 'pw-new') {
        updatePasswordStrengthMeter(event.target.value);
      }
    });

    document.addEventListener('change', function (event) {
      const input = event.target;

      if (input.id === 'photo-input' && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function () {
          const image = new Image();
          image.onload = function () {
            const canvas = document.createElement('canvas');
            canvas.width = 240;
            canvas.height = 240;

            const squareSize = Math.min(image.width, image.height);
            const offsetX = (image.width - squareSize) / 2;
            const offsetY = (image.height - squareSize) / 2;

            canvas.getContext('2d').drawImage(image, offsetX, offsetY, squareSize, squareSize, 0, 0, 240, 240);
            user.photo = canvas.toDataURL('image/jpeg', 0.85);
            DB.save();
            renderAll();
            toast('Profile photo updated', 'camera');
          };
          image.src = reader.result;
        };
        reader.readAsDataURL(input.files[0]);
      }

      if (input.dataset.kyc && input.files[0]) {
        const docItem = DB.kyc[+input.dataset.kyc];
        docItem.status = 'Verified';
        docItem.on = new Date().toISOString().slice(0, 10);
        DB.save();
        renderAll();
        toast(docItem.doc + ' uploaded and verified', 'fileCheck');
      }
    });

    queryOne('#tabs').addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;

      const tabIds = PROFILE_TABS.map(function (tab) {
        return tab[0];
      });
      const step = event.key === 'ArrowRight' ? 1 : -1;
      const nextIndex = (tabIds.indexOf(getCurrentTabId()) + step + tabIds.length) % tabIds.length;

      selectTab(tabIds[nextIndex]);
      setTimeout(function () {
        queryOne('#tab-' + tabIds[nextIndex]).focus();
      }, 0);
    });

    queryOne('#export-data').addEventListener('click', function () {
      const exportPayload = {
        user: Object.assign({}, user, { photo: user.photo ? '[image]' : '' }),
        policies: DB.policies,
        vehicles: DB.vehicles,
        nominees: DB.nominees,
        kyc: DB.kyc,
        bank: DB.bank,
        claims: DB.claims,
        preferences: DB.prefs
      };

      const downloadLink = document.createElement('a');
      downloadLink.href = URL.createObjectURL(
        new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' })
      );
      downloadLink.download = 'claimpilot-' + user.customerId + '.json';
      downloadLink.click();

      toast('Your data export has been downloaded', 'download');
    });

    window.addEventListener('hashchange', function () {
      const currentTab = getCurrentTabId();

      queryAll('#tabs [role=tab]').forEach(function (button) {
        const isSelected = button.dataset.tab === currentTab;
        button.setAttribute('aria-selected', isSelected);
        button.tabIndex = isSelected ? 0 : -1;
      });

      queryAll('#panels .panel').forEach(function (panel) {
        panel.hidden = panel.id !== 'panel-' + currentTab;
      });

      syncEditActionBar();
    });
  }

  function renderAll() {
    renderProfileHero();
    renderTabs();
    renderProfileStrength();
    hydrateIcons();
  }

  bindProfileEvents();
  renderAll();
})();
