(function () {
  const icons = {
    logo: '<path d="M12 2l7 3v6c0 5-3 8-7 10-4-2-7-5-7-10V5l7-3z"/><path d="M8 11l2.5 2.5L16 8"/>',
    shield: '<path d="M12 2l7 3v6c0 5-3 8-7 10-4-2-7-5-7-10V5l7-3z"/><path d="M9 12l2 2 4-5"/>',
    bell: '<path d="M18 8a6 6 0 00-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
    message: '<path d="M21 15a4 4 0 01-4 4H8l-5 3V7a4 4 0 014-4h10a4 4 0 014 4z"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/>',
    smartphone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="M8 12l2.5 2.5L16 9"/>',
    xCircle: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>'
  };

  window.icon = function (name, className) {
    const markup = icons[name] || icons.shield;
    return '<svg class="icon ' + (className || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + markup + '</svg>';
  };

  window.hydrateIcons = function (root) {
    (root || document).querySelectorAll('[data-icon]').forEach(function (element) {
      element.outerHTML = icon(element.getAttribute('data-icon'), element.className);
    });
  };
})();
