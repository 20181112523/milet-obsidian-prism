(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const OWNED = 'data-ag-prism-theme-pack-owned';
  const HIDDEN_SVG = 'data-ag-br-orig-icon-hidden';
  const SWAPPED = 'data-ag-br-icon-swapped';
  const BRAND_SWAPPED = 'data-ag-br-brand-swapped';
  const NAV_BTN = 'data-ag-br-nav-btn';
  const KIT_SVG = 'data-ag-br-kit-svg';

  const T = (s) => `[data-testid="${s}"]`;
  const BRAND_SEL = `${T('app-logo-menu-trigger')},${T('app-icon-new-conversation-button')}`;
  const TOGGLE_SEL = `${T('sidebar-toggle')},${T('toggle-sidebar-button')}`;
  const SET_SEL = `${T('settings-button')},${T('open-settings-button')}`;
  const EXCLUDED_HOST_SEL = `${T('app-logo-menu-trigger')},${T('borealis-action-orb')},${T('send-button')},${T('input-cancel-button')},${T('stop-button')},.ag-br-orb-btn,.ag-br-orb-slot,.ag-br-action-orb-slot,.ag-br-orb-wrap,[data-ag-br-native-send-hidden="1"],.ag-pe-ear,.ag-br-qs-popover,[${OWNED}="1"]`;

  // Dual-state SVG dictionary (24x24): [outline shapes, filled soft shapes, filled solid shapes]
  // Each shape: ['p', d] | ['c', cx, cy, r] | ['r', x, y, w, h, rx] | ['l', x1, y1, x2, y2]
  const DUAL_GLYPHS = {
    'prism-gem': [
      [['p', 'M12 2.8C13.1 7.6 16.4 10.9 21.2 12C16.4 13.1 13.1 16.4 12 21.2C10.9 16.4 7.6 13.1 2.8 12C7.6 10.9 10.9 7.6 12 2.8Z'], ['c', 12, 12, 1.5, 1]],
      [['r', 5.2, 5.2, 13.6, 13.6, 3.6, 'rotate(45 12 12)']],
      [['p', 'M12 3.1C13 7.7 16.3 11 20.9 12C16.3 13 13 16.3 12 20.9C11 16.3 7.7 13 3.1 12C7.7 11 11 7.7 12 3.1Z']],
    ],
    'prism-dock': [
      [['r', 3.4, 4.2, 17.2, 15.6, 4.2], ['l', 14.2, 4.4, 14.2, 19.6]],
      [['r', 3.4, 4.2, 17.2, 15.6, 4.2]],
      [['r', 14.2, 4.2, 6.4, 15.6, 2.8]],
    ],
    sidebar: [
      [['r', 3.4, 4.2, 17.2, 15.6, 4.2], ['l', 9.8, 4.4, 9.8, 19.6]],
      [['r', 3.4, 4.2, 17.2, 15.6, 4.2]],
      [['r', 3.4, 4.2, 6.4, 15.6, 2.8]],
    ],
    'new-chat': [
      [['r', 4.2, 4.2, 15.6, 15.6, 4.2], ['l', 12, 8.2, 12, 15.8], ['l', 8.2, 12, 15.8, 12]],
      [['r', 4.2, 4.2, 15.6, 15.6, 4.2]],
      [['l', 12, 8.2, 12, 15.8], ['l', 8.2, 12, 15.8, 12]],
    ],
    copy: [
      [['r', 8.4, 8.4, 11.2, 11.2, 2.8], ['p', 'M5.4 15.2H4.8C3.9 15.2 3.2 14.5 3.2 13.6V5.6C3.2 4.7 3.9 4 4.8 4H12.8C13.7 4 14.4 4.7 14.4 5.6V6.2']],
      [['r', 4, 4, 11, 11, 2.8]],
      [['r', 8.4, 8.4, 11.2, 11.2, 2.8]],
    ],
    'theme-polarity': [
      [['c', 12, 12, 8.2], ['p', 'M12 3.8A8.2 8.2 0 0 1 12 20.2Z']],
      [['c', 12, 12, 8.2]],
      [['p', 'M12 3.8A8.2 8.2 0 0 1 12 20.2Z']],
    ],
    attach: [
      [['p', 'M15.8 7.8L8.8 14.8C7.6 16 7.6 17.9 8.8 19.1C10 20.3 11.9 20.3 13.1 19.1L20.1 12.1C22.1 10.1 22.1 6.9 20.1 4.9C18.1 2.9 14.9 2.9 12.9 4.9L5.9 11.9C4.7 13.1 4.7 15 5.9 16.2']],
      [['c', 12, 12, 8.2]],
      [['p', 'M15.8 7.8L8.8 14.8C7.6 16 7.6 17.9 8.8 19.1C10 20.3 11.9 20.3 13.1 19.1L20.1 12.1', 0, 2.2]],
    ],
    collapse: [
      [['p', 'M4.5 14.5H9.5V19.5M9.2 14.8L4.2 19.8'], ['p', 'M19.5 9.5H14.5V4.5M14.8 9.2L19.8 4.2']],
      [['c', 12, 12, 3.2]],
      [['p', 'M9.8 14.2H4.5V19.5L9.8 14.2Z'], ['p', 'M14.2 9.8H19.5V4.5L14.2 9.8Z']],
    ],
    history: [
      [['p', 'M4.5 12A7.5 7.5 0 1 0 6.8 6.6L4.5 8.8'], ['p', 'M4.5 4.8V8.8H8.5'], ['p', 'M12 8.2V12.2L14.8 13.8']],
      [['c', 12, 12, 7.5]],
      [['p', 'M12 8.2V12.2L14.8 13.8', 0, 2.2]],
    ],
    'arrow-left': [[['l', 19, 12, 5, 12], ['p', 'M11.5 18.5L5 12L11.5 5.5']], [['c', 12, 12, 8.5]], [['l', 18.5, 12, 6, 12], ['p', 'M11.5 18L5.5 12L11.5 6']]],
    'arrow-right': [[['l', 5, 12, 19, 12], ['p', 'M12.5 5.5L19 12L12.5 18.5']], [['c', 12, 12, 8.5]], [['l', 5.5, 12, 18, 12], ['p', 'M12.5 6L18.5 12L12.5 18']]],
    search: [[['c', 10.8, 10.8, 6.4], ['l', 19.6, 19.6, 15.6, 15.6]], [['c', 10.8, 10.8, 6.6]], [['c', 10.8, 10.8, 6.2, 0, 2.2], ['l', 19.6, 19.6, 15.5, 15.5]]],
    bolt: [[['p', 'M13.2 2.8L5.6 13.2H11.6L10.6 21.2L18.4 10.8H12.4L13.2 2.8Z']], [['c', 12, 12, 8.8]], [['p', 'M13.2 2.8L5.6 13.2H11.6L10.6 21.2L18.4 10.8H12.4L13.2 2.8Z']]],
    plugins: [
      [['r', 4, 4, 6.8, 6.8, 2.1], ['r', 13.2, 4, 6.8, 6.8, 2.1], ['r', 4, 13.2, 6.8, 6.8, 2.1], ['r', 13.2, 13.2, 6.8, 6.8, 2.1]],
      [['r', 13.2, 4, 6.8, 6.8, 2.3], ['r', 4, 13.2, 6.8, 6.8, 2.3]],
      [['r', 4, 4, 6.8, 6.8, 2.3], ['r', 13.2, 13.2, 6.8, 6.8, 2.3]],
    ],
    settings: [
      [['c', 12, 12, 3.1], ['p', 'M12 3.4V5.6M12 18.4V20.6M3.4 12H5.6M18.4 12H20.6M5.9 5.9L7.5 7.5M16.5 16.5L18.1 18.1M18.1 5.9L16.5 7.5M7.5 16.5L5.9 18.1']],
      [['c', 12, 12, 7.6]],
      [['c', 12, 12, 3.4], ['p', 'M12 3.2V5.8M12 18.2V20.8M3.2 12H5.8M18.2 12H20.8M5.8 5.8L7.6 7.6M16.4 16.4L18.2 18.2M18.2 5.8L16.4 7.6M7.6 16.4L5.8 18.2', 0, 2.2]],
    ],
    plus: [[['l', 12, 5, 12, 19], ['l', 5, 12, 19, 12]], [['c', 12, 12, 8.8]], [['l', 12, 5.4, 12, 18.6], ['l', 5.4, 12, 18.6, 12]]],
    'more-h': [[['c', 6, 12, 1.5, 1], ['c', 12, 12, 1.5, 1], ['c', 18, 12, 1.5, 1]], [['r', 2.4, 8, 19.2, 8, 4]], [['c', 6.4, 12, 1.7], ['c', 12, 12, 1.7], ['c', 17.6, 12, 1.7]]],
    overview: [
      [['r', 3.6, 4.2, 16.8, 15.6, 4], ['l', 9.2, 9.6, 14.8, 9.6], ['l', 9.2, 14.2, 13.2, 14.2]],
      [['r', 3.4, 4, 17.2, 16, 4.4]],
      [['r', 7.2, 8.2, 9.6, 2.2, 1.1], ['r', 7.2, 13.2, 6.8, 2.2, 1.1]],
    ],
    expand: [
      [['p', 'M14.5 4.5H19.5V9.5M19.2 4.8L13.8 10.2'], ['p', 'M9.5 19.5H4.5V14.5M4.8 19.2L10.2 13.8']],
      [['c', 12, 12, 3.2]],
      [['p', 'M14.2 4.5H19.5V9.8L14.2 4.5Z'], ['p', 'M9.8 19.5H4.5V14.2L9.8 19.5Z']],
    ],
    'ask-bubble': [
      [['p', 'M5 18.2L4.2 19.8L7.4 18.9C8.8 19.6 10.3 20 12 20C16.6 20 20.2 16.5 20.2 12C20.2 7.5 16.6 4 12 4C7.4 4 3.8 7.5 3.8 12C3.8 14.3 4.3 16.4 5 18.2Z'], ['p', 'M9.8 9.6C9.9 8.4 10.9 7.7 12.1 7.7C13.4 7.7 14.3 8.5 14.3 9.7C14.3 10.8 13.4 11.4 12.5 11.9C12.1 12.1 12 12.5 12 13'], ['c', 12, 15.6, 0.95, 1]],
      [['c', 12, 12, 8.2]],
      [['p', 'M9.8 9.6C9.9 8.4 10.9 7.7 12.1 7.7C13.4 7.7 14.3 8.5 14.3 9.7C14.3 10.8 13.4 11.4 12.5 11.9C12.1 12.1 12 12.5 12 13', 0, 2.1], ['c', 12, 15.8, 1.15]],
    ],
    folder: [
      [['p', 'M3.6 7.4C3.6 5.9 4.8 4.8 6.2 4.8H9.4C10.1 4.8 10.7 5.1 11.1 5.6L12.1 6.8H17.8C19.2 6.8 20.4 7.9 20.4 9.4V16.6C20.4 18.1 19.2 19.2 17.8 19.2H6.2C4.8 19.2 3.6 18.1 3.6 16.6V7.4Z']],
      [['p', 'M3.4 7.4C3.4 5.8 4.6 4.6 6.2 4.6H9.5L12.1 6.8H17.8C19.4 6.8 20.6 8 20.6 9.6V16.6C20.6 18.2 19.4 19.4 17.8 19.4H6.2C4.6 19.4 3.4 18.2 3.4 16.6V7.4Z']],
      [['r', 3.4, 9.6, 17.2, 9.8, 2.8]],
    ],
    pin: [
      [['p', 'M14.8 4.2L19.8 9.2L17.4 11.6L15.4 10.8L12.6 13.6L13.4 16.2L11.6 18L8.4 14.8L4.2 19.8L9.2 15.6L6 12.4L7.8 10.6L10.4 11.4L13.2 8.6L12.4 6.6L14.8 4.2Z']],
      [['p', 'M14.8 4.2L19.8 9.2L17.4 11.6L15.4 10.8L12.6 13.6L13.4 16.2L11.6 18L6 12.4L7.8 10.6L10.4 11.4L13.2 8.6L12.4 6.6L14.8 4.2Z']],
      [['l', 8.8, 15.2, 4.4, 19.6], ['p', 'M14.8 4.4L19.6 9.2L16.8 12L12 7.2L14.8 4.4Z']],
    ],
    pencil: [
      [['p', 'M16.2 4.2L19.8 7.8L8.8 18.8L4.4 19.6L5.2 15.2L16.2 4.2Z'], ['l', 13.8, 6.6, 17.4, 10.2]],
      [['p', 'M16.2 4.2L19.8 7.8L8.8 18.8L4.4 19.6L5.2 15.2L16.2 4.2Z']],
      [['p', 'M16.2 4.2L19.8 7.8L17.4 10.2L13.8 6.6L16.2 4.2Z'], ['p', 'M4.4 19.6L5.2 15.2L8.8 18.8L4.4 19.6Z']],
    ],
    trash: [
      [['l', 4.5, 6.6, 19.5, 6.6], ['p', 'M9 6.6V5C9 4.1 9.7 3.5 10.6 3.5H13.4C14.3 3.5 15 4.1 15 5V6.6'], ['p', 'M6.4 6.6L7.3 18.2C7.4 19.4 8.4 20.3 9.6 20.3H14.4C15.6 20.3 16.6 19.4 16.7 18.2L17.6 6.6']],
      [['p', 'M6.4 6.6L7.3 18.2C7.4 19.4 8.4 20.3 9.6 20.3H14.4C15.6 20.3 16.6 19.4 16.7 18.2L17.6 6.6H6.4Z']],
      [['r', 4.2, 5.4, 15.6, 2.2, 1.1], ['l', 10.2, 10.4, 10.2, 16.2], ['l', 13.8, 10.4, 13.8, 16.2]],
    ],
    shield: [
      [['p', 'M12 3.2L19.2 6.2V11.6C19.2 16 16.2 19.4 12 20.8C7.8 19.4 4.8 16 4.8 11.6V6.2L12 3.2Z'], ['p', 'M9.2 12L11.1 13.9L15 10']],
      [['p', 'M12 3.2L19.2 6.2V11.6C19.2 16 16.2 19.4 12 20.8C7.8 19.4 4.8 16 4.8 11.6V6.2L12 3.2Z']],
      [['p', 'M9.2 12L11.1 13.9L15 10', 0, 2.2]],
    ],
    mic: [
      [['r', 8.8, 3.4, 6.4, 10.4, 3.2], ['p', 'M5.6 11.4C5.6 14.9 8.5 17.6 12 17.6C15.5 17.6 18.4 14.9 18.4 11.4'], ['l', 12, 17.6, 12, 20.6], ['l', 9, 20.6, 15, 20.6]],
      [['p', 'M5.6 11.4C5.6 14.9 8.5 17.6 12 17.6C15.5 17.6 18.4 14.9 18.4 11.4', 0, 2.3]],
      [['r', 8.6, 3.2, 6.8, 10.8, 3.4], ['l', 12, 17.4, 12, 20.6], ['l', 9, 20.6, 15, 20.6]],
    ],
    'chevron-down': [[['p', 'M6.5 9.2L12 14.8L17.5 9.2']], [], [['p', 'M6.5 9.2L12 14.8L17.5 9.2', 0, 2.2]]],
    'chevrons-ud': [[['p', 'M7.5 9.2L12 4.8L16.5 9.2'], ['p', 'M7.5 14.8L12 19.2L16.5 14.8']], [], [['p', 'M7.5 9.2L12 4.8L16.5 9.2', 0, 2.1], ['p', 'M7.5 14.8L12 19.2L16.5 14.8', 0, 2.1]]],
    'git-branch': [
      [['c', 7, 6.2, 2.2], ['c', 7, 17.8, 2.2], ['c', 17, 8.2, 2.2], ['l', 7, 8.4, 7, 15.6], ['p', 'M17 10.4C17 13.6 14.5 15.4 10.5 15.4H7']],
      [['p', 'M7 8.4V15.6M17 10.4C17 13.6 14.5 15.4 10.5 15.4H7', 0, 2.2]],
      [['c', 7, 6.2, 2.6], ['c', 7, 17.8, 2.6], ['c', 17, 8.2, 2.6]],
    ],
    'thumb-up': [
      [['p', 'M7.2 10.8V19.2H4.8C4 19.2 3.5 18.6 3.5 17.8V12.2C3.5 11.4 4 10.8 4.8 10.8H7.2Z'], ['p', 'M7.2 11.2L10.6 4.8C11.1 4 12.2 3.8 13 4.3C13.6 4.7 13.9 5.5 13.7 6.3L12.8 9.6H17.8C19.2 9.6 20.2 10.9 19.9 12.3L18.7 17.5C18.5 18.5 17.6 19.2 16.5 19.2H7.2']],
      [['p', 'M7.2 11.2L10.6 4.8C11.1 4 12.2 3.8 13 4.3C13.6 4.7 13.9 5.5 13.7 6.3L12.8 9.6H17.8C19.2 9.6 20.2 10.9 19.9 12.3L18.7 17.5C18.5 18.5 17.6 19.2 16.5 19.2H7.2V11.2Z']],
      [['r', 3.4, 10.6, 4.2, 8.8, 1.5]],
    ],
    'thumb-down': [
      [['p', 'M7.2 13.2V4.8H4.8C4 4.8 3.5 5.4 3.5 6.2V11.8C3.5 12.6 4 13.2 4.8 13.2H7.2Z'], ['p', 'M7.2 12.8L10.6 19.2C11.1 20 12.2 20.2 13 19.7C13.6 19.3 13.9 18.5 13.7 17.7L12.8 14.4H17.8C19.2 14.4 20.2 13.1 19.9 11.7L18.7 6.5C18.5 5.5 17.6 4.8 16.5 4.8H7.2']],
      [['p', 'M7.2 12.8L10.6 19.2C11.1 20 12.2 20.2 13 19.7C13.6 19.3 13.9 18.5 13.7 17.7L12.8 14.4H17.8C19.2 14.4 20.2 13.1 19.9 11.7L18.7 6.5C18.5 5.5 17.6 4.8 16.5 4.8H7.2V12.8Z']],
      [['r', 3.4, 4.6, 4.2, 8.8, 1.5]],
    ],
    check: [[['p', 'M5 12.6L9.8 17.4L19 7.2']], [['c', 12, 12, 8.8]], [['p', 'M5.6 12.6L10 17L18.4 7.8', 0, 2.3]]],
    refresh: [[['p', 'M19.2 12A7.2 7.2 0 1 1 17 6.8'], ['p', 'M17.4 3.8V7.2H14']], [['c', 12, 12, 7.2]], [['p', 'M19.2 12A7.2 7.2 0 1 1 17 6.8', 0, 2.2], ['p', 'M17.4 3.8V7.2H14', 0, 2.2]]],
    diff: [
      [['r', 3.8, 4.2, 16.4, 15.6, 3.4], ['l', 12, 4.2, 12, 19.8], ['l', 6.4, 10, 9.4, 10], ['l', 7.9, 8.5, 7.9, 11.5], ['l', 14.6, 14, 17.6, 14]],
      [['r', 3.8, 4.2, 16.4, 15.6, 3.6]],
      [['l', 12, 4.4, 12, 19.6], ['l', 6.4, 10, 9.4, 10], ['l', 7.9, 8.5, 7.9, 11.5], ['l', 14.6, 14, 17.6, 14]],
    ],
    terminal: [
      [['r', 3.6, 4.4, 16.8, 15.2, 3.6], ['p', 'M7.4 9.6L10.4 12.2L7.4 14.8'], ['l', 12.4, 14.8, 16.4, 14.8]],
      [['r', 3.4, 4.2, 17.2, 15.6, 3.8]],
      [['p', 'M7.4 9.6L10.4 12.2L7.4 14.8', 0, 2.2], ['l', 12.4, 14.8, 16.4, 14.8]],
    ],
    globe: [
      [['c', 12, 12, 8.2], ['p', 'M3.8 12H20.2'], ['p', 'M12 3.8C14.6 6.2 15.8 9 15.8 12C15.8 15 14.6 17.8 12 20.2C9.4 17.8 8.2 15 8.2 12C8.2 9 9.4 6.2 12 3.8Z']],
      [['c', 12, 12, 8.4]],
      [['c', 12, 12, 8.2, 0, 2], ['p', 'M3.8 12H20.2', 0, 2]],
    ],
    layers: [
      [['p', 'M12 4.2L20 8.8L12 13.4L4 8.8L12 4.2Z'], ['p', 'M4.4 13.4L12 17.6L19.6 13.4']],
      [['p', 'M4.4 13.4L12 17.6L19.6 13.4L12 9.4L4.4 13.4Z']],
      [['p', 'M12 4.2L20 8.8L12 13.4L4 8.8L12 4.2Z']],
    ],
    target: [[['c', 12, 12, 8.2], ['c', 12, 12, 4.4], ['c', 12, 12, 1.3, 1]], [['c', 12, 12, 8.2]], [['c', 12, 12, 3.4]]],
    sliders: [
      [['l', 4.5, 7.5, 19.5, 7.5], ['l', 4.5, 16.5, 19.5, 16.5], ['c', 9, 7.5, 2.2], ['c', 15, 16.5, 2.2]],
      [['l', 4.5, 7.5, 19.5, 7.5], ['l', 4.5, 16.5, 19.5, 16.5]],
      [['c', 9, 7.5, 2.8], ['c', 15, 16.5, 2.8]],
    ],
    palette: [
      [['p', 'M12 3.8A8.2 8.2 0 1 0 12 20.2C13.4 20.2 14.3 19.2 14.3 18C14.3 17.3 14 16.8 13.7 16.4C13.4 16 13.2 15.6 13.2 15C13.2 14 14 13.2 15 13.2H16.8C18.8 13.2 20.2 11.7 20.2 9.8C20.2 6.3 16.6 3.8 12 3.8Z'], ['c', 8, 10.2, 1.1, 1], ['c', 11.4, 7.8, 1.1, 1], ['c', 15.2, 9.2, 1.1, 1]],
      [['p', 'M12 3.8A8.2 8.2 0 1 0 12 20.2C13.4 20.2 14.3 19.2 14.3 18C14.3 17.3 14 16.8 13.7 16.4C13.4 16 13.2 15.6 13.2 15C13.2 14 14 13.2 15 13.2H16.8C18.8 13.2 20.2 11.7 20.2 9.8C20.2 6.3 16.6 3.8 12 3.8Z']],
      [['c', 8, 10.2, 1.3], ['c', 11.4, 7.8, 1.3], ['c', 15.2, 9.2, 1.3]],
    ],
    user: [
      [['c', 12, 8.2, 3.6], ['p', 'M5 19.6C5.6 16.2 8.4 14.2 12 14.2C15.6 14.2 18.4 16.2 19 19.6']],
      [['p', 'M5 19.8C5.6 16.2 8.4 14.2 12 14.2C15.6 14.2 18.4 16.2 19 19.8H5Z']],
      [['c', 12, 8.2, 4]],
    ],
    keyboard: [
      [['r', 3.4, 5.8, 17.2, 12.4, 3.2], ['l', 7, 10, 8.5, 10], ['l', 11.2, 10, 12.8, 10], ['l', 15.5, 10, 17, 10], ['l', 8, 14.2, 16, 14.2]],
      [['r', 3.2, 5.6, 17.6, 12.8, 3.4]],
      [['r', 7.6, 13.2, 8.8, 2.2, 1.1]],
    ],
    bell: [
      [['p', 'M18 15.2H6L7.4 13.4V10.2C7.4 7.5 9.4 5.4 12 5.4C14.6 5.4 16.6 7.5 16.6 10.2V13.4L18 15.2Z'], ['p', 'M10 18.4C10.5 19.2 11.2 19.6 12 19.6C12.8 19.6 13.5 19.2 14 18.4']],
      [['p', 'M18.2 15.4H5.8L7.2 13.4V10.2C7.2 7.4 9.3 5.2 12 5.2C14.7 5.2 16.8 7.4 16.8 10.2V13.4L18.2 15.4Z']],
      [['c', 12, 18.6, 1.8]],
    ],
    cpu: [
      [['r', 6.4, 6.4, 11.2, 11.2, 2.8], ['r', 9.6, 9.6, 4.8, 4.8, 1.2], ['l', 9.5, 3.4, 9.5, 6.2], ['l', 14.5, 3.4, 14.5, 6.2], ['l', 9.5, 17.8, 9.5, 20.6], ['l', 14.5, 17.8, 14.5, 20.6], ['l', 3.4, 9.5, 6.2, 9.5], ['l', 3.4, 14.5, 6.2, 14.5], ['l', 17.8, 9.5, 20.6, 9.5], ['l', 17.8, 14.5, 20.6, 14.5]],
      [['r', 6.2, 6.2, 11.6, 11.6, 3]],
      [['r', 9.4, 9.4, 5.2, 5.2, 1.4]],
    ],
    code: [[['p', 'M8.5 7.5L4 12L8.5 16.5'], ['p', 'M15.5 7.5L20 12L15.5 16.5'], ['l', 13.4, 5.8, 10.6, 18.2]], [['c', 12, 12, 8]], [['p', 'M8.5 7.5L4 12L8.5 16.5', 0, 2.2], ['p', 'M15.5 7.5L20 12L15.5 16.5', 0, 2.2]]],
    sparkle: [
      [['p', 'M12 3.4L14.2 9.8L20.6 12L14.2 14.2L12 20.6L9.8 14.2L3.4 12L9.8 9.8L12 3.4Z']],
      [['c', 12, 12, 8.2]],
      [['p', 'M12 3.4L14.2 9.8L20.6 12L14.2 14.2L12 20.6L9.8 14.2L3.4 12L9.8 9.8L12 3.4Z']],
    ],
  };

  // [selector, isMicro, key, size, mode] mode: 0=all, 1=all+NAV_BTN, 2=first-svg-only
  const STATIC_SPECS = [
    [TOGGLE_SEL, 1, 'sidebar', 16, 0],
    [`button[aria-label="后退"],button[aria-label="Back"],${T('nav-back-button')}`, 0, 'arrow-left', 14, 1],
    [`button[aria-label="前进"],button[aria-label="Forward"],${T('nav-forward-button')}`, 0, 'arrow-right', 14, 1],
    [T('sidebar-search-button'), 0, 'search', 14, 0],
    [T('conversation-filter-button'), 0, 'search', 13, 0],
    [T('new-conversation-button'), 1, 'new-chat', 16, 0],
    [T('automations-button'), 0, 'bolt', 15, 0],
    [T('plugins-button'), 0, 'plugins', 15, 0],
    [SET_SEL, 0, 'settings', 15, 0],
    [T('sidebar-add-project-button'), 0, 'plus', 14, 0],
    [T('customize-sidebar-button'), 0, 'more-h', 15, 0],
    // T-03: Swapped right-top icons + full titlebar bar
    [T('toggle-aux-sidebar'), 1, 'prism-dock', 16, 0],
    [T('ag-prism-dock-trigger'), 0, 'prism-gem', 17, 0],
    [T('titlebar-more-actions'), 0, 'more-h', 15, 0],
    [T('toggle-overview-panel'), 0, 'overview', 16, 0],
    ['#ag-prism-theme-toggle', 1, 'theme-polarity', 16, 0],
    [T('side-question-toolbar-button'), 0, 'ask-bubble', 15, 0],
    // Sidebar expanded workspace folder + More + Ch17
    [T('project-header-icon'), 0, 'folder', 14, 0],
    ['.ag-cs-sb-more-btn .ag-cs-sb-more-lead', 0, 'more-h', 14, 0],
    ['.ag-pp-sec-expall', 0, 'chevrons-ud', 13, 0],
    ['.ag-pp-sec-addproj,.ag-prism-part-add-btn', 0, 'plus', 13, 0],
    // Composer bottom bar
    [T('add-context-button'), 1, 'attach', 16, 0],
    [T('permissions-selector-trigger'), 0, 'shield', 14, 2],
    [T('voice-start-button'), 0, 'mic', 15, 0],
    // Overview customize + changed-files review
    [T('overview-panel-customize-trigger'), 0, 'sliders', 14, 0],
    [T('changed-files-card-review'), 0, 'diff', 14, 2],
  ];

  const ga = (n, k) => n?.getAttribute?.(k) ?? null;
  const sa = (n, k, v) => { try { n?.setAttribute?.(k, String(v)); } catch {} };
  const ra = (n, k) => { try { n?.removeAttribute?.(k); } catch {} };
  const qs = (n, s) => { try { return n?.querySelector?.(s) || null; } catch { return null; } };
  const qsa = (n, s) => { try { return n?.querySelectorAll?.(s) || []; } catch { return []; } };
  const cl = (n, s) => { try { return n?.closest?.(s) || null; } catch { return null; } };
  const rm = (n) => { try { n?.remove?.(); } catch {} };
  const dead = (n) => !n || n.isConnected === false;

  function mkSvgEl(doc, tag, attrs) {
    const n = typeof doc.createElementNS === 'function' ? doc.createElementNS(SVG_NS, tag) : doc.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== undefined) sa(n, k, v);
    return n;
  }

  function addPrimitives(doc, svg, list, isFill, isSoft) {
    for (const item of list) {
      const t = item[0];
      const base = isFill
        ? (item[2] && t === 'p' ? { fill: 'none', stroke: 'currentColor', 'stroke-width': item[2], 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }
          : (t === 'l' ? { stroke: 'currentColor', 'stroke-width': 2.1, 'stroke-linecap': 'round' }
            : (item[5] && t === 'c' ? { fill: 'none', stroke: 'currentColor', 'stroke-width': item[5] }
              : { fill: 'currentColor', stroke: 'none' })))
        : (t === 'c' && item[4] ? { fill: 'currentColor', stroke: 'none' } : { class: 'micro-stroke' });
      if (isSoft) base.opacity = '0.28';
      let attrs;
      if (t === 'p') attrs = { ...base, d: item[1] };
      else if (t === 'c') attrs = { ...base, cx: item[1], cy: item[2], r: item[3] };
      else if (t === 'r') attrs = { ...base, x: item[1], y: item[2], width: item[3], height: item[4], rx: item[5], ...(item[6] ? { transform: item[6] } : {}) };
      else attrs = { ...base, x1: item[1], y1: item[2], x2: item[3], y2: item[4] };
      svg.appendChild(mkSvgEl(doc, t === 'p' ? 'path' : t === 'c' ? 'circle' : t === 'r' ? 'rect' : 'line', attrs));
    }
  }

  function buildDualSvg(doc, key, size) {
    const spec = DUAL_GLYPHS[key];
    if (!spec) return null;
    const sz = size || 15;
    const wrap = doc.createElement('span');
    wrap.className = 'v4-micro-dual';
    sa(wrap, 'data-micro-dual', key); sa(wrap, 'aria-hidden', 'true');
    if (wrap.style) { wrap.style.width = `${sz}px`; wrap.style.height = `${sz}px`; }

    const oSvg = mkSvgEl(doc, 'svg', { width: sz, height: sz, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.85, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', class: 'v4-micro-layer is-outline', [KIT_SVG]: '1' });
    addPrimitives(doc, oSvg, spec[0], false, false);

    const fSvg = mkSvgEl(doc, 'svg', { width: sz, height: sz, viewBox: '0 0 24 24', fill: 'none', stroke: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', class: 'v4-micro-layer is-filled', [KIT_SVG]: '1' });
    addPrimitives(doc, fSvg, spec[1], true, true);
    addPrimitives(doc, fSvg, spec[2], true, false);

    wrap.appendChild(oSvg); wrap.appendChild(fSvg);
    return wrap;
  }

  function tagKitSvgs(node) {
    if (!node) return;
    if (String(node.tagName || '').toLowerCase() === 'svg') sa(node, KIT_SVG, '1');
    for (const s of qsa(node, 'svg')) sa(s, KIT_SVG, '1');
  }

  function readBtnSignal(el) {
    const parts = [ga(el, 'data-testid'), ga(el, 'aria-label'), ga(el, 'title'), el?.textContent?.slice?.(0, 40)];
    for (const s of qsa(el, 'svg')) {
      if (ga(s, KIT_SVG) === '1') continue;
      parts.push(ga(s, 'class') || String(s.className || ''));
    }
    return parts.filter(Boolean).join(' ').toLowerCase();
  }

  function classifyActionBtn(btn) {
    const sig = readBtnSignal(btn);
    if (/copied|已复制|lucide-check\b/.test(sig)) return [0, 'check'];
    if (/copy|复制|lucide-copy|lucide-clipboard/.test(sig)) return [1, 'copy'];
    if (/fork|branch|分支|lucide-git-branch|lucide-git-fork/.test(sig)) return [0, 'git-branch'];
    if (/thumbs?-?up|good|upvote|\blike\b|好评|点赞|赞/.test(sig)) return [0, 'thumb-up'];
    if (/thumbs?-?down|bad|downvote|dislike|差评|点踩|踩/.test(sig)) return [0, 'thumb-down'];
    if (/retry|regenerate|重试|重新生成|lucide-refresh|lucide-rotate/.test(sig)) return [0, 'refresh'];
    if (/revert|undo|回退|撤回|lucide-undo|lucide-history/.test(sig)) return [1, 'history'];
    if (/\bpin\b|unpin|置顶|lucide-pin/.test(sig)) return [0, 'pin'];
    if (/rename|edit|重命名|编辑|lucide-pencil|lucide-pen/.test(sig)) return [0, 'pencil'];
    if (/delete|remove|trash|删除|移除|lucide-trash/.test(sig)) return [0, 'trash'];
    if (/more|menu|更多|lucide-ellipsis|lucide-more/.test(sig)) return [0, 'more-h'];
    return null;
  }

  function classifyOverviewRow(row) {
    const sig = readBtnSignal(row);
    if (/review|diff|change|审查|变更/.test(sig)) return 'diff';
    if (/file|explorer|文件/.test(sig)) return 'folder';
    if (/term|shell|终端/.test(sig)) return 'terminal';
    if (/browser|web|浏览器/.test(sig)) return 'globe';
    if (/question|ask|旁路提问|提问/.test(sig)) return 'ask-bubble';
    if (/plugin|mcp|插件/.test(sig)) return 'plugins';
    if (/artifact|产物|工件/.test(sig)) return 'layers';
    if (/goal|task|目标/.test(sig)) return 'target';
    return '';
  }

  function classifySettingsNav(item) {
    const sig = readBtnSignal(item);
    if (/account|账户|帳戶|账号/.test(sig)) return 'user';
    if (/appearance|theme|外观|外觀/.test(sig)) return 'palette';
    if (/general|常规|常規/.test(sig)) return 'sliders';
    if (/application|应用|應用/.test(sig)) return 'plugins';
    if (/shortcut|keybind|快捷键|快捷鍵/.test(sig)) return 'keyboard';
    if (/notif|通知/.test(sig)) return 'bell';
    if (/model|模型/.test(sig)) return 'cpu';
    if (/browser|浏览器|瀏覽器/.test(sig)) return 'globe';
    if (/editor|编辑器|編輯器/.test(sig)) return 'code';
    if (/privacy|security|perm|隐私|安全|权限/.test(sig)) return 'shield';
    if (/plugin|mcp|ext|插件/.test(sig)) return 'plugins';
    if (/agent|swarm|代理/.test(sig)) return 'sparkle';
    if (/voice|audio|语音|語音/.test(sig)) return 'mic';
    if (/billing|plan|usage|quota|配额|账单/.test(sig)) return 'bolt';
    return '';
  }

  function createIconKitController(doc) {
    let destroyed = false, polarity = 'dark', brandSeq = 1;
    const mBrands = new Map(), mIcons = new Map();
    const mNavs = new Set(), hidSvgs = new Set();

    const getKit = () => root.__agPrismBorealisKitEngine || null;
    const canMicro = () => typeof root.DOMParser === 'function' && typeof doc?.importNode === 'function';

    function hideSvg(svg) {
      if (!svg) return;
      if (ga(svg, HIDDEN_SVG) !== '1') sa(svg, HIDDEN_SVG, '1');
      try { svg.style?.setProperty?.('display', 'none', 'important'); svg.style?.setProperty?.('visibility', 'hidden', 'important'); } catch {}
      hidSvgs.add(svg);
    }

    function hideOrigSvgs(host, onlyFirst) {
      if (!host || typeof host.querySelectorAll !== 'function') return null;
      for (const n of qsa(host, '.ag-anim-icon')) rm(n);
      if (host.hasAttribute?.('data-ag-cs-icon-injected')) ra(host, 'data-ag-cs-icon-injected');
      let first = null;
      for (const s of qsa(host, 'svg')) {
        if (ga(s, KIT_SVG) === '1' || cl(s, `.ag-br-kit-icon,.ag-br-settings-caret,.ag-br-mp-trig-icon,[${OWNED}="1"]`)) continue;
        hideSvg(s);
        if (!first) first = s;
        if (onlyFirst) break;
      }
      return first;
    }

    function keepVisible(wrap) {
      if (!wrap) return;
      for (const n of qsa(wrap, '.ag-anim-icon')) rm(n);
      for (const s of qsa(wrap, `[${KIT_SVG}="1"]`)) {
        ra(s, 'data-ag-cs-orig-svg'); ra(s, 'hidden');
        try { s.hidden = false; s.style?.removeProperty?.('display'); } catch {}
      }
    }

    function makeIconNode(isMicro, key, size) {
      const kit = getKit();
      if (isMicro && canMicro() && typeof kit?.createMicroIconDual === 'function') {
        try { const m = kit.createMicroIconDual(key, size || 16); if (m) return m; } catch {}
      }
      if (DUAL_GLYPHS[key]) return buildDualSvg(doc, key, size);
      if (typeof kit?.[key] === 'function') { try { return kit[key](size || 15); } catch {} }
      return null;
    }

    const isExcludedHost = (host) => !host || Boolean(host.hidden) || Boolean(cl(host, EXCLUDED_HOST_SEL));

    function unmountHost(host) {
      const cur = mIcons.get(host);
      if (!cur) return;
      rm(cur.wrap);
      if (cur.mode !== 2) ra(host, SWAPPED);
      mIcons.delete(host);
      for (const s of qsa(host, `[${HIDDEN_SVG}="1"]`)) {
        ra(s, HIDDEN_SVG);
        try { s.style?.removeProperty?.('display'); s.style?.removeProperty?.('visibility'); } catch {}
        hidSvgs.delete(s);
      }
    }

    function mountOnHost(host, isMicro, key, size, mode) {
      if (isExcludedHost(host)) { if (host && mIcons.has(host)) unmountHost(host); return; }
      if (mode === 1) { sa(host, NAV_BTN, '1'); mNavs.add(host); }
      const specKey = `${isMicro}:${key}:${size}`;
      const cur = mIcons.get(host);
      if (cur && cur.wrap.parentNode && cur.specKey === specKey) {
        if (mode !== 2) sa(host, SWAPPED, '1');
        keepVisible(cur.wrap);
        hideOrigSvgs(host, mode === 2);
        return;
      }
      if (cur) { rm(cur.wrap); if (cur.mode !== 2) ra(host, SWAPPED); mIcons.delete(host); }
      if (mode !== 2 && (cl(host.parentElement, `[${SWAPPED}="1"]`) || qs(host, `[${SWAPPED}="1"]`))) return;
      const first = hideOrigSvgs(host, mode === 2);
      if (mode === 2 && !first) return;
      const icon = makeIconNode(isMicro, key, size);
      if (!icon) return;
      tagKitSvgs(icon);
      if (mode !== 2) sa(host, SWAPPED, '1');
      const wrap = doc.createElement('span');
      wrap.className = 'ag-br-kit-icon';
      sa(wrap, OWNED, '1'); sa(wrap, 'aria-hidden', 'true');
      if (wrap.style) { wrap.style.width = `${size}px`; wrap.style.height = `${size}px`; }
      wrap.appendChild(icon);
      const anchor = first && first.parentNode ? first : null;
      if (anchor) anchor.parentNode.insertBefore(wrap, anchor);
      else if (host.firstChild) host.insertBefore(wrap, host.firstChild);
      else host.appendChild(wrap);
      mIcons.set(host, { wrap, specKey, mode });
    }

    function syncModelChevron() {
      for (const trig of qsa(doc, T('model-selector-trigger'))) {
        if (!trig) continue;
        const cur = mIcons.get(trig);
        if (cur && cur.wrap.parentNode === trig) { keepVisible(cur.wrap); continue; }
        if (cur) { rm(cur.wrap); mIcons.delete(trig); }
        const svgs = Array.from(qsa(trig, 'svg')).filter((s) => ga(s, KIT_SVG) !== '1' && !cl(s, `.ag-br-mp-trig-icon,.ag-br-kit-icon,[${OWNED}="1"]`) && ga(s, 'data-ag-br-orig-trig-icon') !== '1');
        const chev = svgs.find((s) => /chevron/i.test(String(ga(s, 'class') || s.className || ''))) || svgs[svgs.length - 1];
        if (!chev || !chev.parentNode) continue;
        const icon = buildDualSvg(doc, 'chevron-down', 12);
        if (!icon) continue;
        hideSvg(chev); tagKitSvgs(icon);
        const wrap = doc.createElement('span'); wrap.className = 'ag-br-kit-icon ag-br-mp-chev';
        sa(wrap, OWNED, '1'); sa(wrap, 'aria-hidden', 'true');
        if (wrap.style) { wrap.style.width = '12px'; wrap.style.height = '12px'; }
        wrap.appendChild(icon);
        chev.parentNode.insertBefore(wrap, chev);
        mIcons.set(trig, { wrap, specKey: '0:chevron-down:12', mode: 2 });
      }
    }

    function syncBrandMarks() {
      const kit = getKit();
      if (!kit || typeof kit.createBorealisBrandMark !== 'function') return;
      for (const [k, v] of Array.from(mBrands.entries())) if (dead(k) || dead(v.wrap)) { rm(v.wrap); mBrands.delete(k); }
      for (const btn of qsa(doc, BRAND_SEL)) {
        if (!btn) continue;
        const cur = mBrands.get(btn);
        if (cur && cur.wrap.parentNode === btn && cur.polarity === polarity) { sa(btn, BRAND_SWAPPED, '1'); keepVisible(cur.wrap); continue; }
        if (cur) { rm(cur.wrap); mBrands.delete(btn); }
        let orig = null;
        for (const s of qsa(btn, 'svg')) if (ga(s, KIT_SVG) !== '1' && !cl(s, '.ag-br-brand-icon')) { orig = s; break; }
        let mark = null; try { mark = kit.createBorealisBrandMark(polarity, 18, `br-sb-${brandSeq++}`); } catch {}
        if (!mark) continue;
        tagKitSvgs(mark); if (orig) hideSvg(orig); sa(btn, BRAND_SWAPPED, '1');
        const wrap = doc.createElement('span'); wrap.className = 'ag-br-kit-icon ag-br-brand-icon';
        sa(wrap, OWNED, '1'); sa(wrap, 'aria-hidden', 'true');
        wrap.appendChild(mark);
        if (orig && orig.parentNode === btn) btn.insertBefore(wrap, orig);
        else if (btn.firstChild) btn.insertBefore(wrap, btn.firstChild);
        else btn.appendChild(wrap);
        mBrands.set(btn, { wrap, polarity });
      }
    }

    function sync(nextPolarity) {
      if (destroyed || !doc?.querySelectorAll) return;
      polarity = nextPolarity === 'light' ? 'light' : 'dark';
      for (const [k, v] of Array.from(mIcons.entries())) {
        if (dead(k) || dead(v.wrap)) { rm(v.wrap); mIcons.delete(k); }
        else if (isExcludedHost(k)) unmountHost(k);
      }
      for (const s of [mNavs, hidSvgs]) for (const el of Array.from(s)) if (dead(el)) s.delete(el);

      syncBrandMarks();

      // Static 6-area specs + T-03 swap
      for (const [sel, isMicro, key, sz, mode] of STATIC_SPECS) {
        for (const raw of qsa(doc, sel)) {
          if (!raw) continue;
          const tag = String(raw.tagName || '').toUpperCase();
          const host = mode === 0 && tag !== 'BUTTON' && tag !== 'A' && tag !== 'SPAN' && qs(raw, 'button') ? qs(raw, 'button') : raw;
          mountOnHost(host, isMicro, key, sz, mode);
        }
      }

      // Dynamic maximize / restore button (T-03)
      for (const btn of qsa(doc, T('toggle-maximize-pane'))) {
        const sig = readBtnSignal(btn);
        const isMax = /restore|unmax|exit|minimize|还原|退出/.test(sig) || ga(btn, 'aria-pressed') === 'true';
        mountOnHost(btn, isMax ? 1 : 0, isMax ? 'collapse' : 'expand', 15, 0);
      }

      // Sidebar hover row actions + Ch17 icon buttons + Message footer 5 buttons + User actions
      for (const btn of qsa(doc, `.agy-row-actions button,.ag-prism-part-icon-btn,${T('cascade-system-message-toolbar')} button,[data-ag-br-msg-footer="1"] button,${T('user-message-actions')} button`)) {
        if (!btn || cl(btn, `[${OWNED}="1"]`)) continue;
        const hit = classifyActionBtn(btn);
        if (!hit) continue;
        const sz = cl(btn, '.agy-row-actions,.ag-prism-part-icon-btn') ? 13 : 15;
        mountOnHost(btn, hit[0], hit[1], sz, 0);
      }

      // Code block copy buttons inside conversation view (both inside pre and code-block header bars)
      for (const btn of qsa(doc, `${T('conversation-view')} :is(pre,.code-block,.agy-code-block) button,${T('conversation-view')} button[data-testid*="copy" i]`)) {
        if (!btn || cl(btn, `[${OWNED}="1"]`)) continue;
        const hit = classifyActionBtn(btn);
        if (hit && (hit[1] === 'copy' || hit[1] === 'check')) mountOnHost(btn, hit[0], hit[1], 14, 0);
      }

      // Model selector trailing chevron only (preserves @ws-craft's .ag-br-mp-trig-icon)
      syncModelChevron();

      // Overview & expanded right-pane navigation rows (Review/Files/Terminal/Browser/Side-Question/Plugins/Artifacts/Goals)
      for (const row of qsa(doc, `:is(${T('overview-panel')},[data-side-panel-body]) [data-testid^="overview-panel-row-"]`)) {
        const key = classifyOverviewRow(row);
        if (key) mountOnHost(row, 0, key, 14, 2);
      }

      // Settings sidebar navigation items
      for (const item of qsa(doc, `[data-testid^="settings-nav-item-"],div[role="dialog"][data-ag-cs-settings-dlg="1"] [data-ag-cs-settings-nav="1"] :is(button,a,[role="tab"]),${T('settings-sidebar')} :is(button,a,[role="tab"])`)) {
        const key = classifySettingsNav(item);
        if (key) mountOnHost(item, 0, key, 15, 2);
      }
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      for (const [k, v] of mBrands.entries()) { ra(k, BRAND_SWAPPED); rm(v.wrap); }
      mBrands.clear();
      for (const [k, v] of mIcons.entries()) { if (v.mode !== 2) ra(k, SWAPPED); rm(v.wrap); }
      mIcons.clear();
      for (const el of mNavs) ra(el, NAV_BTN);
      mNavs.clear();
      for (const svg of hidSvgs) {
        ra(svg, HIDDEN_SVG);
        try { svg?.style?.removeProperty?.('display'); svg?.style?.removeProperty?.('visibility'); } catch {}
      }
      hidSvgs.clear();
    }

    return {
      sync,
      setSuspended() {},
      destroy,
      getDebugState: () => ({
        polarity,
        mountedBrandCount: mBrands.size,
        mountedIconCount: mIcons.size,
        hiddenNativeSvgCount: hidSvgs.size,
      }),
    };
  }

  mods.createIconKitController = createIconKitController;
})(typeof window !== 'undefined' ? window : globalThis);
