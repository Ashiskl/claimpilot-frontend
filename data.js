(function () {
  const STORAGE_KEY = 'claimpilot_ui_v1';
  const STORAGE_SECTIONS = [
    'user',
    'policies',
    'vehicles',
    'nominees',
    'kyc',
    'bank',
    'prefs',
    'sessions',
    'claims',
    'notifications'
  ];

  const INITIAL_DATA = {
    user: {
      firstName: 'Rahul',
      lastName: 'Singh',
      customerId: 'CP-CUS-204871',
      email: 'rahul.singh@example.com',
      phone: '+91 98220 41210',
      altPhone: '',
      dob: '1994-06-18',
      gender: 'Male',
      marital: 'Married',
      occupation: 'Software Engineer',
      address1: 'Flat 304, Sai Residency, Baner Road',
      address2: 'Near Balewadi Phata',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411045',
      memberSince: '2022-03-14',
      language: 'English',
      kycStatus: 'Verified',
      lastLogin: 'Today, 09:42 · Chrome on Windows · Pune'
    },

    policies: [
      {
        id: 'POL-PAC-9920194',
        type: 'motor',
        name: 'Private Car Comprehensive',
        variant: 'Zero Depreciation + Engine Protect',
        asset: 'Hyundai Creta SX 1.5',
        reg: 'MH12 CD 4567',
        cover: 980000,
        coverLabel: 'IDV',
        premium: 18450,
        start: '2026-03-15',
        end: '2027-03-14',
        ncb: 35,
        status: 'Active',
        addons: ['Zero Depreciation', 'Engine Protect', 'Roadside Assistance', 'Consumables Cover']
      },
      {
        id: 'POL-TW-3310425',
        type: 'bike',
        name: 'Two-Wheeler Comprehensive',
        variant: 'Standard + RSA',
        asset: 'Honda Activa 6G',
        reg: 'MH12 XY 8890',
        cover: 62000,
        coverLabel: 'IDV',
        premium: 2310,
        start: '2025-12-18',
        end: '2026-12-17',
        ncb: 20,
        status: 'Renewal due',
        addons: ['Roadside Assistance']
      }
    ],

    vehicles: [
      {
        make: 'Hyundai',
        model: 'Creta SX 1.5 Petrol',
        year: 2023,
        reg: 'MH12 CD 4567',
        fuel: 'Petrol',
        chassis: 'MALC381CLPM••••12',
        engine: 'G4FL••••88',
        policy: 'POL-PAC-9920194',
        puc: '2027-01-09'
      },
      {
        make: 'Honda',
        model: 'Activa 6G',
        year: 2021,
        reg: 'MH12 XY 8890',
        fuel: 'Petrol',
        chassis: 'ME4JF91••••4471',
        engine: 'JF91E••••20',
        policy: 'POL-TW-3310425',
        puc: '2026-12-02'
      }
    ],

    nominees: [
      {
        name: 'Priya Singh',
        relation: 'Spouse',
        dob: '1996-02-11',
        share: 100,
        policy: 'All motor policies'
      }
    ],

    kyc: [
      { doc: 'Aadhaar', number: 'XXXX XXXX 4821', status: 'Verified', on: '2022-03-14' },
      { doc: 'PAN', number: 'ABXPS••••K', status: 'Verified', on: '2022-03-14' },
      { doc: 'Driving Licence', number: 'MH12 2023••••678', status: 'Verified', on: '2026-03-15' },
      { doc: 'RC — MH12 CD 4567', number: 'Valid till 2038', status: 'Verified', on: '2026-03-15' },
      { doc: 'RC — MH12 XY 8890', number: 'Valid till 2036', status: 'Re-upload needed', on: '2025-12-18' }
    ],

    bank: {
      holder: 'Rahul Singh',
      bank: 'HDFC Bank',
      account: 'XXXXXXXX7721',
      ifsc: 'HDFC0001234',
      branch: 'Baner, Pune',
      upi: 'rahul.singh@okhdfcbank',
      verified: true
    },

    prefs: {
      email: true,
      sms: true,
      whatsapp: true,
      push: false,
      renewal: true,
      promo: false,
      twoFactor: true
    },

    sessions: [
      { device: 'Chrome on Windows', where: 'Pune, MH', when: 'Active now', current: true, kind: 'monitor' },
      { device: 'Claim Pilot app · Android', where: 'Pune, MH', when: '2 days ago', current: false, kind: 'smartphone' },
      { device: 'Safari on iPad', where: 'Mumbai, MH', when: '19 Nov 2026', current: false, kind: 'monitor' }
    ],

    claims: [
      {
        id: 'CLM-2026-0155',
        policy: 'POL-PAC-9920194',
        vehicle: 'Hyundai Creta',
        reg: 'MH12 CD 4567',
        date: '2026-11-26',
        type: 'Side impact collision',
        location: 'Wakad, Pune',
        estimate: 64900,
        payout: null,
        status: 'flagged',
        stage: 2,
        note: 'Estimate above ₹50,000 — a licensed surveyor will inspect the vehicle before approval.',
        parts: [
          ['Right front door — replace', 28400],
          ['ORVM assembly — replace', 9800],
          ['Right fender — repair & paint', 14200],
          ['Labour & alignment', 12500]
        ],
        docs: [
          ['Registration certificate', 'ok'],
          ['Driving licence', 'ok'],
          ['Policy validity', 'ok'],
          ['Claim form', 'ok'],
          ['FIR / police report', 'warn']
        ],
        fraud: 12,
        survey: 'Survey slot: 2 Dec 2026, 11:00 · Hinjewadi garage',
        trail: [
          ['2026-11-26 18:20', 'Claim filed online with 4 photos'],
          ['2026-11-26 18:21', 'Documents auto-verified'],
          ['2026-11-26 18:24', 'Damage assessed by AI — ₹64,900'],
          ['2026-11-27 10:05', 'Sent for surveyor inspection (above ₹50k)']
        ]
      },
      {
        id: 'CLM-2026-0151',
        policy: 'POL-PAC-9920194',
        vehicle: 'Hyundai Creta',
        reg: 'MH12 CD 4567',
        date: '2026-11-21',
        type: 'Windshield crack',
        location: 'Baner, Pune',
        estimate: 22400,
        payout: null,
        status: 'review',
        stage: 2,
        note: 'An adjuster is checking the windshield invoice against the network-garage rate.',
        parts: [
          ['Front windshield — replace', 17600],
          ['Rain sensor recalibration', 2300],
          ['Labour', 2500]
        ],
        docs: [
          ['Registration certificate', 'ok'],
          ['Driving licence', 'ok'],
          ['Policy validity', 'ok'],
          ['Claim form', 'ok']
        ],
        fraud: 4,
        survey: 'No physical survey needed',
        trail: [
          ['2026-11-21 09:12', 'Claim filed online with 3 photos'],
          ['2026-11-21 09:13', 'Documents auto-verified'],
          ['2026-11-21 09:15', 'Damage assessed by AI — ₹22,400'],
          ['2026-11-22 12:40', 'Adjuster review started']
        ]
      },
      {
        id: 'CLM-2026-0142',
        policy: 'POL-PAC-9920194',
        vehicle: 'Hyundai Creta',
        reg: 'MH12 CD 4567',
        date: '2026-11-12',
        type: 'Front bumper & fender',
        location: 'Aundh, Pune',
        estimate: 38600,
        payout: 34200,
        status: 'approved',
        stage: 4,
        note: 'Settled to HDFC Bank ••7721 on 15 Nov 2026 (₹1,000 compulsory deductible + consumables adjusted).',
        parts: [
          ['Front bumper — replace', 16800],
          ['Left fender — repair & paint', 11400],
          ['Fog lamp — replace', 4200],
          ['Labour', 6200]
        ],
        docs: [
          ['Registration certificate', 'ok'],
          ['Driving licence', 'ok'],
          ['Policy validity', 'ok'],
          ['Claim form', 'ok']
        ],
        fraud: 3,
        survey: 'Auto-approved · no survey needed',
        trail: [
          ['2026-11-12 17:02', 'Claim filed online with 4 photos'],
          ['2026-11-12 17:03', 'Documents auto-verified'],
          ['2026-11-12 17:06', 'Damage assessed by AI — ₹38,600'],
          ['2026-11-13 11:20', 'Approved for ₹34,200'],
          ['2026-11-15 14:05', 'Paid to bank account ••7721']
        ]
      },
      {
        id: 'CLM-2026-0139',
        policy: 'POL-TW-3310425',
        vehicle: 'Honda Activa',
        reg: 'MH12 XY 8890',
        date: '2026-10-28',
        type: 'Rear panel scratch',
        location: 'Kothrud, Pune',
        estimate: 6800,
        payout: 6100,
        status: 'approved',
        stage: 4,
        note: 'Settled to HDFC Bank ••7721 on 30 Oct 2026.',
        parts: [
          ['Rear side panel — repaint', 4600],
          ['Tail-lamp cover', 1100],
          ['Labour', 1100]
        ],
        docs: [
          ['Registration certificate', 'ok'],
          ['Driving licence', 'ok'],
          ['Policy validity', 'ok'],
          ['Claim form', 'ok']
        ],
        fraud: 2,
        survey: 'Auto-approved · no survey needed',
        trail: [
          ['2026-10-28 08:40', 'Claim filed online with 2 photos'],
          ['2026-10-28 08:44', 'Approved for ₹6,100'],
          ['2026-10-30 10:15', 'Paid to bank account ••7721']
        ]
      },
      {
        id: 'CLM-2026-0118',
        policy: 'POL-TW-3310425',
        vehicle: 'Honda Activa',
        reg: 'MH12 XY 8890',
        date: '2026-09-03',
        type: 'Headlamp damage',
        location: 'Shivajinagar, Pune',
        estimate: 4250,
        payout: 3900,
        status: 'approved',
        stage: 4,
        note: 'Settled to HDFC Bank ••7721 on 5 Sep 2026.',
        parts: [
          ['Headlamp assembly — replace', 3450],
          ['Labour', 800]
        ],
        docs: [
          ['Registration certificate', 'ok'],
          ['Driving licence', 'ok'],
          ['Policy validity', 'ok'],
          ['Claim form', 'ok']
        ],
        fraud: 1,
        survey: 'Auto-approved · no survey needed',
        trail: [
          ['2026-09-03 19:30', 'Claim filed online with 2 photos'],
          ['2026-09-03 19:33', 'Approved for ₹3,900'],
          ['2026-09-05 11:00', 'Paid to bank account ••7721']
        ]
      },
      {
        id: 'CLM-2026-0097',
        policy: 'POL-PAC-9920194',
        vehicle: 'Hyundai Creta',
        reg: 'MH12 CD 4567',
        date: '2026-07-19',
        type: 'Underbody damage (flooded road)',
        location: 'Hadapsar, Pune',
        estimate: 48200,
        payout: 0,
        status: 'rejected',
        stage: 3,
        note: 'Engine hydrostatic lock is excluded without the Engine Protect add-on, which was added at the next renewal.',
        parts: [
          ['Engine overhaul', 41500],
          ['Underbody shield', 3600],
          ['Labour', 3100]
        ],
        docs: [
          ['Registration certificate', 'ok'],
          ['Driving licence', 'ok'],
          ['Policy validity', 'ok'],
          ['Add-on coverage', 'bad']
        ],
        fraud: 6,
        survey: 'Surveyed on 22 Jul 2026',
        trail: [
          ['2026-07-19 21:10', 'Claim filed online with 4 photos'],
          ['2026-07-20 10:00', 'Sent for surveyor inspection'],
          ['2026-07-22 15:30', 'Surveyor report submitted'],
          ['2026-07-24 12:00', 'Claim not payable — exclusion applies']
        ]
      }
    ],

    notifications: [
      {
        icon: 'shieldAlert',
        tone: 'warn',
        title: 'Survey scheduled for CLM-2026-0155',
        text: '2 Dec, 11:00 at Hinjewadi garage',
        time: '2h ago',
        unread: true
      },
      {
        icon: 'clock',
        tone: 'info',
        title: 'CLM-2026-0151 is with an adjuster',
        text: 'Usually decided within 48 hours',
        time: 'Yesterday',
        unread: true
      },
      {
        icon: 'refresh',
        tone: 'bad',
        title: 'Two-wheeler policy renews soon',
        text: 'POL-TW-3310425 expires 17 Dec 2026',
        time: '2 days ago',
        unread: true
      },
      {
        icon: 'wallet',
        tone: 'ok',
        title: '₹34,200 paid for CLM-2026-0142',
        text: 'Credited to HDFC Bank ••7721',
        time: '15 Nov',
        unread: false
      }
    ]
  };

  function cloneInitialData() {
    return JSON.parse(JSON.stringify(INITIAL_DATA));
  }

  function loadDatabase() {
    try {
      const storedRaw = localStorage.getItem(STORAGE_KEY);
      if (storedRaw) {
        const parsedData = JSON.parse(storedRaw);
        const merged = Object.assign(cloneInitialData(), parsedData);
        if (Array.isArray(merged.policies)) {
          merged.policies = merged.policies.filter(function (policy) {
            return policy.type !== 'health' && policy.id !== 'POL-HLT-5521807';
          });
        }
        return merged;
      }
    } catch (error) {
      return cloneInitialData();
    }

    return cloneInitialData();
  }

  const DB = loadDatabase();

  DB.save = function () {
    try {
      const snapshot = {};
      STORAGE_SECTIONS.forEach(function (sectionKey) {
        snapshot[sectionKey] = DB[sectionKey];
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch (error) {
      return;
    }
  };

  DB.reset = function () {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      return;
    }
    location.reload();
  };

  DB.inr = function (amount) {
    return '₹' + Number(amount || 0).toLocaleString('en-IN');
  };

  DB.fmtDate = function (isoDate) {
    const suffix = isoDate.length === 10 ? 'T00:00:00' : '';
    const date = new Date(isoDate + suffix);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  DB.daysUntil = function (isoDate) {
    const targetMs = new Date(isoDate + 'T00:00:00').getTime();
    const diffMs = targetMs - Date.now();
    return Math.ceil(diffMs / 86400000);
  };

  DB.fullName = function () {
    return DB.user.firstName + ' ' + DB.user.lastName;
  };

  DB.initials = function () {
    const firstInitial = DB.user.firstName[0] || '';
    const lastInitial = DB.user.lastName[0] || '';
    return firstInitial + lastInitial;
  };

  DB.statusMeta = {
    approved: { label: 'Approved & paid', pill: 'pill-ok', icon: 'checkCircle', tile: 'ok' },
    review: { label: 'Under review', pill: 'pill-warn', icon: 'clock', tile: 'warn' },
    flagged: { label: 'Survey required', pill: 'pill-info', icon: 'shieldAlert', tile: '' },
    rejected: { label: 'Not payable', pill: 'pill-bad', icon: 'xCircle', tile: 'bad' },
    processing: { label: 'Processing', pill: 'pill-info', icon: 'refresh', tile: '' }
  };

  DB.esc = function (value) {
    const escapeMap = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };

    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return escapeMap[char];
    });
  };

  window.DB = DB;
})();
