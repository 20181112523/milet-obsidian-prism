(function (root) {
'use strict';
if (!root) return;
const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});
const SVG_NS = 'http://www.w3.org/2000/svg', OWNED = 'data-ag-prism-theme-pack-owned', HIDDEN_SVG = 'data-ag-br-orig-icon-hidden';
const SWAPPED = 'data-ag-br-icon-swapped', LEAD_SWAPPED = 'data-ag-br-icon-lead', BRAND_SWAPPED = 'data-ag-br-brand-swapped', NAV_BTN = 'data-ag-br-nav-btn';
const KIT_SVG = 'data-ag-br-kit-svg', ICON_WRAP = 'data-ag-br-icon-wrap', AL = 'aria-label', TTL = 'title', TID = 'data-testid';
const NSH = 'data-ag-br-native-send-hidden', SAV = 'data-ag-br-settings-avatar';
const T = (s) => `[data-testid="${s}"]`, Ts = (...a) => a.map(T).join(',');
const BRAND_SEL = Ts('app-logo-menu-trigger', 'app-icon-new-conversation-button');
const TOGGLE_SEL = Ts('sidebar-toggle', 'toggle-sidebar-button'), SET_SEL = Ts('settings-button', 'open-settings-button'), AUX_SB_EXCL = '[data-side-panel-body],[data-testid="aux-pane-split"],[data-testid="overview-panel"]';
const EXCLUDED_HOST_SEL = `${Ts('app-logo-menu-trigger', 'borealis-action-orb', 'send-button', 'input-cancel-button', 'stop-button')},.ag-br-orb-btn,.ag-br-orb-slot,.ag-br-action-orb-slot,.ag-br-orb-wrap,[${NSH}="1"],[${SAV}="1"],[data-ag-br-settings-profile="1"],.ag-br-acc-hero,.ag-pe-ear,.ag-br-qs-popover,[${OWNED}="1"]`;
const p = 'p', c = 'c', r = 'r', l = 'l';
const REST_PLATE_OV = { sidebar: [['r', 4.2, 5.2, 5, 13.6, 2.2]], 'folder-arrow': [0], filter: [0], bolt: [0], sparkle: [0], 'prism-gem': [0], 'ask-bubble': [0], copy: [0], mic: [0], 'git-branch': [0, 1, 2], sliders: [1, 2], share: [0, 1, 2], settings: [['c', 12, 12, 6]] };
const ENGINE_PLATE_TF = { sidebar: 'translate(12 12) scale(0.84) translate(-12 -12)', 'prism-dock': 'translate(12 12) scale(0.84) translate(-12 -12)', 'new-chat': 'translate(10.5 11.4) scale(0.76) translate(-10.5 -11.4)', 'theme-polarity': 'translate(12 12) scale(0.76) translate(-12 -12)', copy: 'translate(9.5 9.5) scale(0.82) translate(-9.5 -9.5)' };
const DUAL_GLYPHS = JSON.parse("{\"prism-gem\":[[[\"p\",\"M12 2.8C13.1 7.6 16.4 10.9 21.2 12C16.4 13.1 13.1 16.4 12 21.2C10.9 16.4 7.6 13.1 2.8 12C7.6 10.9 10.9 7.6 12 2.8Z\"],[\"c\",12,12,1.5,1]],[[\"r\",5.2,5.2,13.6,13.6,3.6,\"rotate(45 12 12)\"]],[0]],\"prism-dock\":[[[\"r\",3.4,4.2,17.2,15.6,4.2],[\"l\",14.2,4.4,14.2,19.6]],[0],[[\"r\",14.2,4.2,6.4,15.6,2.8]]],\"sidebar\":[[[\"r\",3.8,4.8,16.4,14.4,3.6],[\"l\",9.6,5,9.6,19]],[0],[[\"r\",3.8,4.8,5.8,14.4,2.8]]],\"new-chat\":[[[\"r\",4.2,4.2,15.6,15.6,4.2],[\"p\",\"M12 8.2V15.8M8.2 12H15.8\"]],[0],[[1,2.1]]],\"copy\":[[[\"r\",8.4,8.4,11.2,11.2,2.8],[\"p\",\"M5.4 15.2H4.8C3.9 15.2 3.2 14.5 3.2 13.6V5.6C3.2 4.7 3.9 4 4.8 4H12.8C13.7 4 14.4 4.7 14.4 5.6V6.2\"]],[[\"r\",4,4,11,11,2.8]],[0]],\"theme-polarity\":[[[\"c\",12,12,8.2],[\"p\",\"M12 3.8A8.2 8.2 0 0 1 12 20.2Z\"]],[0],[1]],\"attach\":[[[\"p\",\"M15.8 7.8L8.8 14.8C7.6 16 7.6 17.9 8.8 19.1C10 20.3 11.9 20.3 13.1 19.1L20.1 12.1C22.1 10.1 22.1 6.9 20.1 4.9C18.1 2.9 14.9 2.9 12.9 4.9L5.9 11.9C4.7 13.1 4.7 15 5.9 16.2\"]],[[\"c\",12,12,8.2]],[[\"p\",\"M15.8 7.8L8.8 14.8C7.6 16 7.6 17.9 8.8 19.1C10 20.3 11.9 20.3 13.1 19.1L20.1 12.1\",2.2]]],\"collapse\":[[[\"p\",\"M4.5 14.5H9.5V19.5M9.2 14.8L4.2 19.8\"],[\"p\",\"M19.5 9.5H14.5V4.5M14.8 9.2L19.8 4.2\"]],[[\"c\",12,12,3.2]],[[\"p\",\"M9.8 14.2H4.5V19.5L9.8 14.2Z\"],[\"p\",\"M14.2 9.8H19.5V4.5L14.2 9.8Z\"]]],\"history\":[[[\"p\",\"M4.5 12A7.5 7.5 0 1 0 6.8 6.6L4.5 8.8\"],[\"p\",\"M4.5 4.8V8.8H8.5\"],[\"p\",\"M12 8.2V12.2L14.8 13.8\"]],[[\"c\",12,12,7.5]],[[2,2.2]]],\"arrow-left\":[[[\"l\",19,12,5,12],[\"p\",\"M11.5 18.5L5 12L11.5 5.5\"]],[[\"c\",12,12,8.5]],[[\"l\",18.5,12,6,12],[\"p\",\"M11.5 18L5.5 12L11.5 6\",2.1]]],\"arrow-right\":[[[\"l\",5,12,19,12],[\"p\",\"M12.5 5.5L19 12L12.5 18.5\"]],[[\"c\",12,12,8.5]],[[\"l\",5.5,12,18,12],[\"p\",\"M12.5 6L18.5 12L12.5 18\",2.1]]],\"search\":[[[\"c\",10.8,10.8,6.4],[\"l\",19.6,19.6,15.6,15.6]],[[\"c\",10.8,10.8,6.6]],[[\"c\",10.8,10.8,6.2,0,2.2],[\"l\",19.6,19.6,15.5,15.5]]],\"filter\":[[[\"p\",\"M4.2 5.6H19.8L14 12.6V18.4L10 16.4V12.6L4.2 5.6Z\"]],[[\"c\",12,12,8.6]],[0]],\"bolt\":[[[\"p\",\"M13.2 2.8L5.6 13.2H11.6L10.6 21.2L18.4 10.8H12.4L13.2 2.8Z\"]],[[\"c\",12,12,8.8]],[0]],\"plugins\":[[[\"r\",4,4,6.8,6.8,2.1],[\"r\",13.2,4,6.8,6.8,2.1],[\"r\",4,13.2,6.8,6.8,2.1],[\"r\",13.2,13.2,6.8,6.8,2.1]],[1,2],[0,3]],\"app-grid\":[[[\"r\",3.8,3.8,7.2,7.2,2.4],[\"r\",13,3.8,7.2,7.2,3.6],[\"r\",3.8,13,7.2,7.2,2.4],[\"r\",13,13,7.2,7.2,2.4]],[0,2,3],[[\"c\",16.6,7.4,3.6]]],\"settings\":[[[\"c\",12,12,3.1],[\"p\",\"M12 3.4V5.6M12 18.4V20.6M3.4 12H5.6M18.4 12H20.6M5.9 5.9L7.5 7.5M16.5 16.5L18.1 18.1M18.1 5.9L16.5 7.5M7.5 16.5L5.9 18.1\"]],[[\"c\",12,12,7.6]],[[\"c\",12,12,3.4],[1,2.2]]],\"plus\":[[[\"p\",\"M12 5V19M5 12H19\"]],[[\"c\",12,12,8.8]],[[\"p\",\"M12 5.4V18.6M5.4 12H18.6\",2.1]]],\"more-h\":[[[\"c\",6,12,1.5,1],[\"c\",12,12,1.5,1],[\"c\",18,12,1.5,1]],[[\"r\",2.4,8,19.2,8,4]],[[\"c\",6.4,12,1.7],[\"c\",12,12,1.7],[\"c\",17.6,12,1.7]]],\"overview\":[[[\"r\",3.6,4.2,16.8,15.6,4],[\"p\",\"M9.2 9.6H14.8M9.2 14.2H13.2\"]],[0],[[\"r\",7.2,8.2,9.6,2.2,1.1],[\"r\",7.2,13.2,6.8,2.2,1.1]]],\"expand\":[[[\"p\",\"M14.5 4.5H19.5V9.5M19.2 4.8L13.8 10.2\"],[\"p\",\"M9.5 19.5H4.5V14.5M4.8 19.2L10.2 13.8\"]],[[\"c\",12,12,3.2]],[[\"p\",\"M14.2 4.5H19.5V9.8L14.2 4.5Z\"],[\"p\",\"M9.8 19.5H4.5V14.2L9.8 19.5Z\"]]],\"ask-bubble\":[[[\"p\",\"M5 18.2L4.2 19.8L7.4 18.9C8.8 19.6 10.3 20 12 20C16.6 20 20.2 16.5 20.2 12C20.2 7.5 16.6 4 12 4C7.4 4 3.8 7.5 3.8 12C3.8 14.3 4.3 16.4 5 18.2Z\"],[\"p\",\"M9.8 9.6C9.9 8.4 10.9 7.7 12.1 7.7C13.4 7.7 14.3 8.5 14.3 9.7C14.3 10.8 13.4 11.4 12.5 11.9C12.1 12.1 12 12.5 12 13\"],[\"c\",12,15.6,0.95,1]],[[\"c\",12,12,8.2]],[[1,2.1],[\"c\",12,15.8,1.15]]],\"message-square\":[[[\"p\",\"M4.2 6.8C4.2 5.2 5.4 4 7 4H17C18.6 4 19.8 5.2 19.8 6.8V14.4C19.8 16 18.6 17.2 17 17.2H9.4L5.2 20.2V17.2H7C5.4 17.2 4.2 16 4.2 14.4V6.8Z\"],[\"p\",\"M8 9.2H16M8 12.8H13.2\"]],[0],[[\"r\",7.6,8.2,8.8,2,1],[\"r\",7.6,11.8,6,2,1]]],\"feedback\":[[[\"p\",\"M4.2 6.8C4.2 5.2 5.4 4 7 4H17C18.6 4 19.8 5.2 19.8 6.8V14.4C19.8 16 18.6 17.2 17 17.2H9.4L5.2 20.2V17.2H7C5.4 17.2 4.2 16 4.2 14.4V6.8Z\"],[\"p\",\"M12 7.4L12.9 9.5L15 10.4L12.9 11.3L12 13.4L11.1 11.3L9 10.4L11.1 9.5L12 7.4Z\"]],[0],[[\"p\",\"M12 7L13 9.4L15.4 10.4L13 11.4L12 13.8L11 11.4L8.6 10.4L11 9.4L12 7Z\"]]],\"folder\":[[[\"p\",\"M3.6 7.4C3.6 5.9 4.8 4.8 6.2 4.8H9.4C10.1 4.8 10.7 5.1 11.1 5.6L12.1 6.8H17.8C19.2 6.8 20.4 7.9 20.4 9.4V16.6C20.4 18.1 19.2 19.2 17.8 19.2H6.2C4.8 19.2 3.6 18.1 3.6 16.6V7.4Z\"]],[0],[[\"r\",3.4,9.6,17.2,9.8,2.8]]],\"folder-arrow\":[[[\"p\",\"M3.6 7.4C3.6 5.9 4.8 4.8 6.2 4.8H9.4C10.1 4.8 10.7 5.1 11.1 5.6L12.1 6.8H17.8C19.2 6.8 20.4 7.9 20.4 9.4V16.6C20.4 18.1 19.2 19.2 17.8 19.2H6.2C4.8 19.2 3.6 18.1 3.6 16.6V7.4Z\"]],[[\"c\",12,12,8.6]],[[\"p\",\"M9.5 6.8L15 12L9.5 17.2\",2.3]]],\"chevron-right\":[[[\"p\",\"M9.2 6.5L14.8 12L9.2 17.5\"]],[[\"c\",12,12,8.2]],[[0,2.3]]],\"chevron-down\":[[[\"p\",\"M6.5 9.2L12 14.8L17.5 9.2\"]],[],[[0,2.2]]],\"chevrons-ud\":[[[\"p\",\"M7.5 9.2L12 4.8L16.5 9.2\"],[\"p\",\"M7.5 14.8L12 19.2L16.5 14.8\"]],[],[[0,2.1],[1,2.1]]],\"pin\":[[[\"p\",\"M14.8 4.2L19.8 9.2L17.4 11.6L15.4 10.8L12.6 13.6L13.4 16.2L11.6 18L8.4 14.8L4.2 19.8L9.2 15.6L6 12.4L7.8 10.6L10.4 11.4L13.2 8.6L12.4 6.6L14.8 4.2Z\"]],[[\"p\",\"M14.8 4.2L19.8 9.2L17.4 11.6L15.4 10.8L12.6 13.6L13.4 16.2L11.6 18L6 12.4L7.8 10.6L10.4 11.4L13.2 8.6L12.4 6.6L14.8 4.2Z\"]],[[\"l\",8.8,15.2,4.4,19.6],[\"p\",\"M14.8 4.4L19.6 9.2L16.8 12L12 7.2L14.8 4.4Z\"]]],\"pencil\":[[[\"p\",\"M16.2 4.2L19.8 7.8L8.8 18.8L4.4 19.6L5.2 15.2L16.2 4.2Z\"],[\"l\",13.8,6.6,17.4,10.2]],[0],[[\"p\",\"M16.2 4.2L19.8 7.8L17.4 10.2L13.8 6.6L16.2 4.2Z\"],[\"p\",\"M4.4 19.6L5.2 15.2L8.8 18.8L4.4 19.6Z\"]]],\"trash\":[[[\"l\",4.5,6.6,19.5,6.6],[\"p\",\"M9 6.6V5C9 4.1 9.7 3.5 10.6 3.5H13.4C14.3 3.5 15 4.1 15 5V6.6\"],[\"p\",\"M6.4 6.6L7.3 18.2C7.4 19.4 8.4 20.3 9.6 20.3H14.4C15.6 20.3 16.6 19.4 16.7 18.2L17.6 6.6\"]],[2],[[\"r\",4.2,5.4,15.6,2.2,1.1],[\"l\",10.2,10.4,10.2,16.2],[\"l\",13.8,10.4,13.8,16.2]]],\"shield\":[[[\"p\",\"M12 3.2L19.2 6.2V11.6C19.2 16 16.2 19.4 12 20.8C7.8 19.4 4.8 16 4.8 11.6V6.2L12 3.2Z\"],[\"p\",\"M9.2 12L11.1 13.9L15 10\"]],[0],[[1,2.2]]],\"mic\":[[[\"r\",8.8,3.4,6.4,10.4,3.2],[\"p\",\"M5.6 11.4C5.6 14.9 8.5 17.6 12 17.6C15.5 17.6 18.4 14.9 18.4 11.4\"],[\"l\",12,17.6,12,20.6],[\"l\",9,20.6,15,20.6]],[[1,2.3]],[[\"r\",8.6,3.2,6.8,10.8,3.4],2,3]],\"git-branch\":[[[\"c\",7,6.2,2.2],[\"c\",7,17.8,2.2],[\"c\",17,8.2,2.2],[\"l\",7,8.4,7,15.6],[\"p\",\"M17 10.4C17 13.6 14.5 15.4 10.5 15.4H7\"]],[[\"p\",\"M7 8.4V15.6M17 10.4C17 13.6 14.5 15.4 10.5 15.4H7\",2.2]],[[\"c\",7,6.2,2.6],[\"c\",7,17.8,2.6],[\"c\",17,8.2,2.6]]],\"thumb-up\":[[[\"p\",\"M7.2 10.8V19.2H4.8C4 19.2 3.5 18.6 3.5 17.8V12.2C3.5 11.4 4 10.8 4.8 10.8H7.2Z\"],[\"p\",\"M7.2 11.2L10.6 4.8C11.1 4 12.2 3.8 13 4.3C13.6 4.7 13.9 5.5 13.7 6.3L12.8 9.6H17.8C19.2 9.6 20.2 10.9 19.9 12.3L18.7 17.5C18.5 18.5 17.6 19.2 16.5 19.2H7.2\"]],[1],[[\"r\",3.4,10.6,4.2,8.8,1.5]]],\"thumb-down\":[[[\"p\",\"M7.2 13.2V4.8H4.8C4 4.8 3.5 5.4 3.5 6.2V11.8C3.5 12.6 4 13.2 4.8 13.2H7.2Z\"],[\"p\",\"M7.2 12.8L10.6 19.2C11.1 20 12.2 20.2 13 19.7C13.6 19.3 13.9 18.5 13.7 17.7L12.8 14.4H17.8C19.2 14.4 20.2 13.1 19.9 11.7L18.7 6.5C18.5 5.5 17.6 4.8 16.5 4.8H7.2\"]],[1],[[\"r\",3.4,4.6,4.2,8.8,1.5]]],\"check\":[[[\"p\",\"M5 12.6L9.8 17.4L19 7.2\"]],[[\"c\",12,12,8.8]],[[\"p\",\"M5.6 12.6L10 17L18.4 7.8\",2.3]]],\"check-circle\":[[[\"c\",12,12,8.4],[\"p\",\"M8.4 12.3L10.8 14.7L15.8 9.5\"]],[[\"c\",12,12,8.6]],[[1,2.3]]],\"refresh\":[[[\"p\",\"M19.2 12A7.2 7.2 0 1 1 17 6.8\"],[\"p\",\"M17.4 3.8V7.2H14\"]],[[\"c\",12,12,7.2]],[[0,2.2],[1,2.2]]],\"diff\":[[[\"r\",3.8,4.2,16.4,15.6,3.4],[\"p\",\"M12 4.2V19.8M6.4 10H9.4M7.9 8.5V11.5M14.6 14H17.6\"]],[0],[[1,2.1]]],\"terminal\":[[[\"r\",3.6,4.4,16.8,15.2,3.6],[\"p\",\"M7.4 9.6L10.4 12.2L7.4 14.8\"],[\"l\",12.4,14.8,16.4,14.8]],[0],[[1,2.2],2]],\"env-box\":[[[\"p\",\"M12 3.4L19.4 7.6V16.4L12 20.6L4.6 16.4V7.6L12 3.4Z\"],[\"p\",\"M4.8 7.8L12 12L19.2 7.8M12 12V20.4\"]],[0],[[\"p\",\"M12 3.4L19.4 7.6L12 11.8L4.6 7.6L12 3.4Z\"]]],\"globe\":[[[\"c\",12,12,8.2],[\"p\",\"M3.8 12H20.2M12 3.8C14.6 6.2 15.8 9 15.8 12C15.8 15 14.6 17.8 12 20.2C9.4 17.8 8.2 15 8.2 12C8.2 9 9.4 6.2 12 3.8Z\"]],[[\"c\",12,12,8.4]],[[\"c\",12,12,8.2,0,2],[\"p\",\"M3.8 12H20.2\",2]]],\"layers\":[[[\"p\",\"M12 4.2L20 8.8L12 13.4L4 8.8L12 4.2Z\"],[\"p\",\"M4.4 13.4L12 17.6L19.6 13.4\"]],[[\"p\",\"M4.4 13.4L12 17.6L19.6 13.4L12 9.4L4.4 13.4Z\"]],[0]],\"target\":[[[\"c\",12,12,8.2],[\"c\",12,12,4.4],[\"c\",12,12,1.3,1]],[0],[[\"c\",12,12,3.4]]],\"sliders\":[[[\"p\",\"M4.5 7.5H19.5M4.5 16.5H19.5\"],[\"c\",9,7.5,2.2],[\"c\",15,16.5,2.2]],[[0,2.1]],[[\"c\",9,7.5,2.8],[\"c\",15,16.5,2.8]]],\"palette\":[[[\"p\",\"M12 3.8A8.2 8.2 0 1 0 12 20.2C13.4 20.2 14.3 19.2 14.3 18C14.3 17.3 14 16.8 13.7 16.4C13.4 16 13.2 15.6 13.2 15C13.2 14 14 13.2 15 13.2H16.8C18.8 13.2 20.2 11.7 20.2 9.8C20.2 6.3 16.6 3.8 12 3.8Z\"],[\"c\",8,10.2,1.1,1],[\"c\",11.4,7.8,1.1,1],[\"c\",15.2,9.2,1.1,1]],[0],[[\"c\",8,10.2,1.3],[\"c\",11.4,7.8,1.3],[\"c\",15.2,9.2,1.3]]],\"user\":[[[\"c\",12,8.2,3.6],[\"p\",\"M5 19.6C5.6 16.2 8.4 14.2 12 14.2C15.6 14.2 18.4 16.2 19 19.6\"]],[[\"p\",\"M5 19.8C5.6 16.2 8.4 14.2 12 14.2C15.6 14.2 18.4 16.2 19 19.8H5Z\"]],[[\"c\",12,8.2,4]]],\"keyboard\":[[[\"r\",3.4,5.8,17.2,12.4,3.2],[\"p\",\"M7 10H8.5M11.2 10H12.8M15.5 10H17M8 14.2H16\"]],[0],[[\"r\",7.6,13.2,8.8,2.2,1.1]]],\"bell\":[[[\"p\",\"M18 15.2H6L7.4 13.4V10.2C7.4 7.5 9.4 5.4 12 5.4C14.6 5.4 16.6 7.5 16.6 10.2V13.4L18 15.2Z\"],[\"p\",\"M10 18.4C10.5 19.2 11.2 19.6 12 19.6C12.8 19.6 13.5 19.2 14 18.4\"]],[0],[[\"c\",12,18.6,1.8]]],\"cpu\":[[[\"r\",6.4,6.4,11.2,11.2,2.8],[\"r\",9.6,9.6,4.8,4.8,1.2],[\"p\",\"M9.5 3.4V6.2M14.5 3.4V6.2M9.5 17.8V20.6M14.5 17.8V20.6M3.4 9.5H6.2M3.4 14.5H6.2M17.8 9.5H20.6M17.8 14.5H20.6\"]],[0],[1]],\"code\":[[[\"p\",\"M8.5 7.5L4 12L8.5 16.5M15.5 7.5L20 12L15.5 16.5\"],[\"l\",13.4,5.8,10.6,18.2]],[[\"c\",12,12,8]],[[0,2.2]]],\"sparkle\":[[[\"p\",\"M12 3.4L14.2 9.8L20.6 12L14.2 14.2L12 20.6L9.8 14.2L3.4 12L9.8 9.8L12 3.4Z\"]],[[\"c\",12,12,8.2]],[0]],\"help-circle\":[[[\"c\",12,12,8.4],[\"p\",\"M9.6 9.4C9.8 8.2 10.8 7.4 12.1 7.4C13.5 7.4 14.5 8.3 14.5 9.6C14.5 10.7 13.6 11.3 12.6 11.8C12.2 12 12 12.4 12 13\"],[\"c\",12,16,1,1]],[[\"c\",12,12,8.6]],[[1,2.1],[\"c\",12,16.1,1.2]]],\"close-x\":[[[\"p\",\"M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5\"]],[[\"c\",12,12,8.6]],[[\"p\",\"M7 7L17 17M17 7L7 17\",2.1]]],\"external-link\":[[[\"p\",\"M14 4.8H19.2V10M11 13L19 5\"],[\"p\",\"M18.4 14V17.4C18.4 18.6 17.4 19.6 16.2 19.6H6.6C5.4 19.6 4.4 18.6 4.4 17.4V7.8C4.4 6.6 5.4 5.6 6.6 5.6H10\"]],[[\"r\",4.4,5.6,14,14,3.2]],[[0,2.2]]],\"eye\":[[[\"p\",\"M2.8 12C4.8 8.2 8.1 6.2 12 6.2C15.9 6.2 19.2 8.2 21.2 12C19.2 15.8 15.9 17.8 12 17.8C8.1 17.8 4.8 15.8 2.8 12Z\"],[\"c\",12,12,2.8]],[0],[[\"c\",12,12,3.2]]],\"log-out\":[[[\"p\",\"M10 4.6H6.8C5.4 4.6 4.4 5.6 4.4 7V17C4.4 18.4 5.4 19.4 6.8 19.4H10\"],[\"p\",\"M10 12H19.4M15.6 8.2L19.4 12L15.6 15.8\"]],[[\"r\",4.4,4.6,8.6,14.8,3]],[[1,2.2]]],\"file-text\":[[[\"p\",\"M6.2 4H13.8L18.4 8.6V17.6C18.4 19 17.3 20 15.9 20H6.2C4.9 20 3.8 19 3.8 17.6V6.4C3.8 5 4.9 4 6.2 4Z\"],[\"p\",\"M8 12.2H14.4M8 15.8H12.6\"]],[0],[[\"r\",7.4,11.2,7.6,2,1],[\"r\",7.4,14.8,5.6,2,1]]],\"clock\":[[[\"c\",12,12,8.4],[\"p\",\"M12 7.6V12.2L15.4 14.2\"]],[[\"c\",12,12,8.6]],[[1,2.2]]],\"workspace-box\":[[[\"r\",3.6,7,16.8,12.4,3.4],[\"p\",\"M8.8 7V5.4C8.8 4.4 9.6 3.8 10.6 3.8H13.4C14.4 3.8 15.2 4.4 15.2 5.4V7\"],[\"l\",3.8,12.2,20.2,12.2]],[0],[[\"r\",9.6,10.8,4.8,2.8,1.2]]],\"pin-off\":[[[\"p\",\"M14.2 4.6L19.4 9.8L16.2 12.6L16.8 15.6H12.4\"],[\"p\",\"M8.8 8.8L7.2 15.6H10.4\"],[\"l\",12,15.6,12,20.2],[\"l\",4.4,4.4,19.6,19.6]],[[\"p\",\"M8.8 8.8L14.2 4.6L19.4 9.8L16.2 12.6L16.8 15.6H7.2Z\"]],[[0,2],[1,2],2,3]],\"mail-unread\":[[[\"p\",\"M19.8 10.6V16.6C19.8 18 18.7 19.2 17.2 19.2H6.8C5.3 19.2 4.2 18 4.2 16.6V7.6C4.2 6.2 5.3 5 6.8 5H13.4\"],[\"p\",\"M4.8 7.4L12 12.4L15.4 10\"],[\"c\",18.2,6,2.4]],[0],[[0,2],[1,2],2]],\"split-pane\":[[[\"r\",3.8,4.8,16.4,14.4,3.2],[\"l\",12,5,12,19]],[0],[1,[\"r\",5.8,7.2,4.4,9.6,1.4],[\"r\",13.8,7.2,4.4,9.6,1.4]]],\"archive\":[[[\"r\",3.6,4.6,16.8,4,1.6],[\"p\",\"M5.2 8.6V17C5.2 18.4 6.3 19.4 7.7 19.4H16.3C17.7 19.4 18.8 18.4 18.8 17V8.6\"],[\"l\",9.6,12.8,14.4,12.8]],[1],[0,2]],\"stop-circle\":[[[\"c\",12,12,8.4],[\"r\",9.2,9.2,5.6,5.6,1.4]],[0],[1]],\"download\":[[[\"p\",\"M4.6 14.8V17C4.6 18.3 5.7 19.4 7 19.4H17C18.3 19.4 19.4 18.3 19.4 17V14.8\"],[\"p\",\"M12 4.4V14.6M8.2 11L12 14.8L15.8 11\"]],[[\"r\",5.4,14.6,13.2,4.4,2]],[[0,2],[1,2.2]]],\"share\":[[[\"c\",17.2,6,2.4],[\"c\",6.8,12,2.4],[\"c\",17.2,18,2.4],[\"l\",8.9,10.8,15.1,7.2],[\"l\",8.9,13.2,15.1,16.8]],[[\"r\",4.4,9.6,4.8,4.8,2.4]],[0,1,2,3,4]],\"folder-pin\":[[[\"p\",\"M3.8 7C3.8 5.6 4.9 4.6 6.3 4.6H9.8L11.6 6.8H17.7C19.1 6.8 20.2 7.8 20.2 9.2V16.8C20.2 18.2 19.1 19.2 17.7 19.2H6.3C4.9 19.2 3.8 18.2 3.8 16.8V7Z\"],[\"p\",\"M12 10L14.2 12.2L12.6 13.8L12.9 16H11.1L11.4 13.8L9.8 12.2Z\"]],[0],[[0,2],1]],\"folder-plus\":[[[\"p\",\"M3.6 7.4C3.6 5.9 4.8 4.8 6.2 4.8H9.4C10.1 4.8 10.7 5.1 11.1 5.6L12.1 6.8H17.8C19.2 6.8 20.4 7.9 20.4 9.4V16.6C20.4 18.1 19.2 19.2 17.8 19.2H6.2C4.8 19.2 3.6 18.1 3.6 16.6V7.4Z\"],[\"p\",\"M12 10.4V15.6M9.4 13H14.6\"]],[0],[[0,2],[1,2.2]]],\"arrow-up\":[[[\"l\",12,19,12,5],[\"p\",\"M5.5 11.5L12 5L18.5 11.5\"]],[[\"c\",12,12,8.5]],[[\"l\",12,18.5,12,6],[\"p\",\"M6 11.5L12 5.5L18 11.5\",2.1]]],\"arrow-down\":[[[\"l\",12,5,12,19],[\"p\",\"M18.5 12.5L12 19L5.5 12.5\"]],[[\"c\",12,12,8.5]],[[\"l\",12,5.5,12,18],[\"p\",\"M18 12.5L12 18.5L6 12.5\",2.1]]]}");
const STATIC_SPECS = JSON.parse('[[":sidebar-toggle,:toggle-sidebar-button",0,"sidebar",18],["button[aria-label=\\"后退\\"],button[aria-label=\\"Back\\"],:nav-back-button",0,"arrow-left",16,1],["button[aria-label=\\"前进\\"],button[aria-label=\\"Forward\\"],:nav-forward-button",0,"arrow-right",16,1],[":sidebar-search-button",0,"search",17],[":conversation-filter-button",0,"filter",16],[":new-conversation-button",1,"new-chat",18],[":automations-button",0,"bolt",18],[":plugins-button",0,"plugins",18],[":settings-button,:open-settings-button",0,"settings",18],[":sidebar-add-project-button",0,"plus",17],[":customize-sidebar-button",0,"more-h",18],[":toggle-aux-sidebar",1,"prism-dock",18],[":ag-prism-dock-trigger",0,"prism-gem",19],[":titlebar-more-actions",0,"more-h",18],[":toggle-overview-panel",0,"overview",18],["#ag-prism-theme-toggle",1,"theme-polarity",18],[":side-question-toolbar-button",0,"ask-bubble",18],[":project-header-icon,.ag-prism-part-proj-icon",0,"folder-arrow",17],[".ag-cs-sb-more-btn .ag-cs-sb-more-lead",0,"more-h",18],[".ag-pp-sec-expall",0,"chevrons-ud",16],[".ag-pp-sec-addproj",0,"plus",16],[".ag-prism-part-add-btn",0,"folder-plus",16],[":add-context-button",1,"attach",18],[":permissions-selector-trigger",0,"shield",16,2],[":voice-start-button",0,"mic",16],[":overview-panel-customize-trigger",0,"sliders",16],[":changed-files-card-review",0,"diff",16,2],["button[data-testid$=\\"-reveal\\"]",0,"folder",16,2]]').map((s) => [s[0].replace(/:([a-z0-9-]+)/g, (_, k) => (k === 'not' ? ':not' : T(k))), ...s.slice(1)]);
const STATIC_COMBINED_SEL = STATIC_SPECS.map((s) => s[0]).join(',');
const isFn = (v) => typeof v === 'function', ok = (fn) => { try { return fn(); } catch { return null; } };
const ga = (n, k) => n?.getAttribute?.(k) ?? null, g1 = (n, k) => ga(n, k) === '1', chN = (n) => (n?.children ? n.children.length : -1);
const sa = (n, k, v) => ok(() => n?.setAttribute?.(k, String(v))), ra = (n, k) => ok(() => n?.removeAttribute?.(k));
const qs = (n, s) => ok(() => n?.querySelector?.(s)) || null, qsa = (n, s) => ok(() => n?.querySelectorAll?.(s)) || [];
const cl = (n, s) => ok(() => n?.closest?.(s)) || null, rm = (n) => ok(() => n?.remove?.()), dead = (n) => !n || n.isConnected === false;
const sp = (n, k, v, pr) => ok(() => (v == null ? n?.style?.removeProperty?.(k) : n?.style?.setProperty?.(k, v, pr)));
const queryScope = (scope, sel) => {
if (!scope || !sel) return [];
const out = [...qsa(scope, sel)];
if (scope.nodeType === 1 && ok(() => scope.matches?.(sel))) out.unshift(scope);
return out;
};
const mkSvgEl = (doc, tag, attrs) => {
const n = isFn(doc.createElementNS) ? doc.createElementNS(SVG_NS, tag) : doc.createElement(tag);
for (const [k, v] of Object.entries(attrs)) if (v !== undefined) sa(n, k, v);
return n;
};
function addPrimitives(doc, svg, list, isFill, isSoft, ref) {
for (const raw of list) {
const item = typeof raw === 'number' ? ref[raw] : (typeof raw[0] === 'number' ? [ref[raw[0]][0], ref[raw[0]][1], raw[1]] : raw);
if (!item) continue;
const t = item[0], sw = t === p ? item[2] : (t === c ? item[5] : 0);
const base = isFill
? (sw && (t === p || t === c) ? { fill: 'none', stroke: 'currentColor', 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }
: (t === l ? { stroke: 'currentColor', 'stroke-width': 2.1, 'stroke-linecap': 'round' } : { fill: 'currentColor', stroke: 'none' }))
: (t === c && item[4] ? { fill: 'currentColor', stroke: 'none' } : { class: 'micro-stroke' });
if (isSoft) { base.opacity = '0.28'; base.class = 'micro-soft'; }
const attrs = t === p ? { ...base, d: item[1] }
: t === c ? { ...base, cx: item[1], cy: item[2], r: item[3] }
: t === r ? { ...base, x: item[1], y: item[2], width: item[3], height: item[4], rx: item[5], ...(item[6] ? { transform: item[6] } : {}) }
: { ...base, x1: item[1], y1: item[2], x2: item[3], y2: item[4] };
svg.appendChild(mkSvgEl(doc, t === p ? 'path' : t === c ? 'circle' : t === r ? 'rect' : 'line', attrs));
}
}
function addRestPlate(doc, oSvg, key, spec) {
const list = REST_PLATE_OV[key] || spec[1];
if (!list || !list.length) return;
const g = mkSvgEl(doc, 'g', { class: 'v4-micro-plate', opacity: '0.22' });
let cnt = 0;
for (const raw of list) {
const item = typeof raw === 'number' ? spec[0][raw] : (typeof raw[0] === 'number' ? null : raw);
if (!item) continue;
const t = item[0], sw = t === p ? item[2] : (t === c ? item[5] : 0);
if (sw || t === l) continue;
let attrs = null;
if (t === p) attrs = { fill: 'currentColor', stroke: 'none', d: item[1] };
else if (t === c) {
const rad = item[3] > 5 ? +(item[3] - 1.45).toFixed(2) : (item[3] > 2.6 ? +(item[3] - 0.35).toFixed(2) : +Math.max(1.15, item[3] - 0.5).toFixed(2));
attrs = { fill: 'currentColor', stroke: 'none', cx: item[1], cy: item[2], r: rad };
} else if (t === r) {
const d = Math.min(1.2, item[3] * 0.16, item[4] * 0.16);
attrs = { fill: 'currentColor', stroke: 'none', x: +(item[1] + d).toFixed(2), y: +(item[2] + d).toFixed(2), width: +(item[3] - 2 * d).toFixed(2), height: +(item[4] - 2 * d).toFixed(2), rx: +Math.max(0.8, (item[5] || 0) - d * 0.65).toFixed(2), ...(item[6] ? { transform: item[6] } : {}) };
}
if (attrs) { g.appendChild(mkSvgEl(doc, t === p ? 'path' : t === c ? 'circle' : 'rect', attrs)); cnt += 1; }
}
if (cnt) oSvg.appendChild(g);
}
function buildDualSvg(doc, key, size) {
const spec = DUAL_GLYPHS[key]; if (!spec) return null;
const sz = size || 15, wrap = doc.createElement('span');
wrap.className = 'v4-micro-dual'; sa(wrap, 'data-micro-dual', key); sa(wrap, 'aria-hidden', 'true');
if (wrap.style) { wrap.style.width = `${sz}px`; wrap.style.height = `${sz}px`; }
const mkL = (cls, st, sw) => mkSvgEl(doc, 'svg', { width: sz, height: sz, viewBox: '0 0 24 24', fill: 'none', stroke: st, ...(sw ? { 'stroke-width': sw } : {}), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', class: `v4-micro-layer ${cls}`, [KIT_SVG]: '1' });
const oSvg = mkL('is-outline', 'currentColor', 1.75), fSvg = mkL('is-filled', 'none');
addRestPlate(doc, oSvg, key, spec);
addPrimitives(doc, oSvg, spec[0], false, false, spec[0]);
addPrimitives(doc, fSvg, spec[1], true, true, spec[0]);
addPrimitives(doc, fSvg, spec[2], true, false, spec[0]);
wrap.appendChild(oSvg); wrap.appendChild(fSvg);
return wrap;
}
const tagKitSvgs = (n) => { if (!n) return; if (String(n.tagName || '').toLowerCase() === 'svg') sa(n, KIT_SVG, '1'); for (const s of qsa(n, 'svg')) sa(s, KIT_SVG, '1'); };
const readBtnSignal = (el) => {
const parts = [ga(el, TID), ga(el, AL), ga(el, TTL), el?.textContent?.slice?.(0, 48)];
for (const s of qsa(el, 'svg')) if (!g1(s, KIT_SVG)) parts.push(ga(s, 'class') || String(s.className || ''));
return parts.filter(Boolean).join(' ').toLowerCase();
};
const matchTab = (el, tab) => { const s = readBtnSignal(el); for (const x of tab) if (x[0].test(s)) return x[1]; return null; };
const mkRx = (str, tup) => str.split(';').map((s) => {
const i = s.lastIndexOf('|'), k = s.slice(i + 1);
return [new RegExp(s.slice(0, i), 'i'), tup ? [Number(k[0]), k.slice(2)] : k];
});
const ACT_TAB = mkRx('copied|已复制|lucide-check\\b|0:check;copy|复制|lucide-copy|lucide-clipboard|1:copy;fork|branch|分支|派生|lucide-git-branch|lucide-git-fork|0:git-branch;split|分屏|拆分|lucide-columns|lucide-panel-left|0:split-pane;unpin|取消置顶|lucide-pin-off|0:pin-off;pin.*(?:project|workspace|folder)|置顶.*(?:项目|工作区)|0:folder-pin;\\bpin\\b|置顶|lucide-pin|0:pin;mark.*(?:unread|read)|unread|\\b已读\\b|\\b未读\\b|0:mail-unread;unarchive|取消归档|restore|还原|0:history;archive|归档|封存|lucide-archive|0:archive;\\bstop\\b|interrupt|abort|停止|终止|取消运行|lucide-square|lucide-octagon|0:stop-circle;download|export|下载|导出|lucide-download|0:download;share|分享|lucide-share|0:share;thumbs?-?up|good|upvote|\\blike\\b|好评|点赞|赞|0:thumb-up;thumbs?-?down|bad|downvote|dislike|差评|点踩|踩|0:thumb-down;retry|regenerate|重试|重新生成|lucide-refresh|lucide-rotate|0:refresh;revert|undo|回退|撤回|lucide-undo|lucide-history|1:history;rename|edit|重命名|编辑|lucide-pencil|lucide-pen|0:pencil;delete|remove|trash|删除|移除|lucide-trash|0:trash;more|menu|更多|lucide-ellipsis|lucide-more|0:more-h', 1);
const MENU_TAB = [...ACT_TAB, ...mkRx('reveal|explorer|finder|file.?manager|文件资源管理器|资源管理器|访达|在.*中显示|打开.*文件夹|0:folder;btw|追问|旁路|0:ask-bubble;new.*(?:partition|group|section|folder)|新建分区|创建分区|0:folder-plus;move.*up|上移|0:arrow-up;move.*down|下移|0:arrow-down;move.*to|移至|移动到|0:folder;open.*(?:new|window|tab)|新窗口|新标签|0:expand;setting|pref|设置|配置|偏好|0:settings;close|关闭|0:close-x', 1)];
const OV_TAB = mkRx('review|diff|change|审查|变更|diff;file|explorer|文件|folder;term|shell|终端|terminal;browser|web|浏览器|globe;question|ask|旁路提问|提问|ask-bubble;plugin|mcp|插件|plugins;artifact|产物|工件|layers;goal|task|目标|target');
const NAV_TAB = mkRx('account|profile|账户|帳戶|账号|帳號|user;appearance|theme|外观|外觀|主题|palette;general|常规|常規|通用|sliders;application|\\bapp\\b|应用|應用|app-grid;shortcut|keybind|hotkey|快捷键|快捷鍵|keyboard;notif|通知|bell;model|模型|cpu;env|environment|runtime|环境|環境|env-box;browser|浏览器|瀏覽器|globe;project|workspace|项目|項目|工作区|workspace-box;conversation|chat|session|会话|會話|对话|message-square;feedback|反馈|反饋|bug|report|feedback;editor|编辑器|編輯器|code;privacy|security|perm|隐私|安全|权限|shield;plugin|mcp|ext|插件|plugins;agent|swarm|代理|sparkle;voice|audio|语音|語音|mic;billing|plan|usage|quota|配额|账单|订阅|bolt;help|about|support|帮助|关于|help-circle');
const NAV_SCREENS = Object.freeze({ general: 'sliders', projects: 'workspace-box', agents: 'sparkle', environments: 'env-box', agentaccess: 'shield', app: 'app-grid', appearance: 'palette', shortcuts: 'keyboard', notifications: 'bell', models: 'cpu', credentials: 'shield', customizations: 'sliders', browser: 'globe', developer: 'code', running: 'bolt', 'jetski chat': 'message-square', 'provide feedback': 'feedback', conversations: 'message-square', account: 'user', permissions: 'shield', 'project general': 'sliders', 'project folders': 'folder', 'project agent': 'sparkle', plugins: 'plugins', voice: 'mic', billing: 'bolt', about: 'help-circle' });
function createIconKitController(doc) {
let destroyed = false, polarity = 'dark', brandSeq = 1;
const mBrands = new Map(), mIcons = new Map(), mNavs = new Set(), hidSvgs = new Set();
const getKit = () => root.__agPrismBorealisKitEngine || null;
const canMicro = () => isFn(root.DOMParser) && isFn(doc?.importNode);
const isExcludedHost = (h) => !h || !!h.hidden || !!cl(h, EXCLUDED_HOST_SEL);
const markWrap = (h, w) => { for (let x = w?.parentElement; x && x !== h; x = x.parentElement) if (!String(x.textContent || '').trim()) sa(x, ICON_WRAP, '1'); };
const mkWrap = (cls, sz, kid) => {
const w = doc.createElement('span'); w.className = cls; sa(w, OWNED, '1'); sa(w, 'aria-hidden', 'true');
if (sz && w.style) { w.style.width = `${sz}px`; w.style.height = `${sz}px`; }
w.appendChild(kid); return w;
};
const hideSvg = (svg) => { if (!svg) return; if (!g1(svg, HIDDEN_SVG)) sa(svg, HIDDEN_SVG, '1'); sp(svg, 'display', 'none', 'important'); sp(svg, 'visibility', 'hidden', 'important'); hidSvgs.add(svg); };
const hideOrigSvgs = (host, onlyFirst) => {
if (!isFn(host?.querySelectorAll)) return null;
for (const n of qsa(host, '.ag-anim-icon')) rm(n);
if (host.hasAttribute?.('data-ag-cs-icon-injected')) ra(host, 'data-ag-cs-icon-injected');
let first = null;
for (const s of qsa(host, 'svg')) {
if (g1(s, KIT_SVG) || cl(s, `.ag-br-kit-icon,.ag-br-settings-caret,.ag-br-mp-trig-icon,[${OWNED}="1"]`)) continue;
hideSvg(s); if (!first) first = s; if (onlyFirst) break;
}
return first;
};
const keepVisible = (wrap) => {
if (!wrap) return;
for (const n of qsa(wrap, '.ag-anim-icon')) rm(n);
for (const s of qsa(wrap, `[${KIT_SVG}="1"]`)) { ra(s, 'data-ag-cs-orig-svg'); ra(s, 'hidden'); ok(() => { s.hidden = false; sp(s, 'display', null); }); }
};
const hydrateMicroPlate = (node, key) => {
const oSvg = qs(node, '.v4-micro-layer.is-outline'), fSoft = qs(node, '.v4-micro-layer.is-filled .micro-soft');
if (!oSvg || !fSoft || qs(oSvg, '.v4-micro-plate') || !isFn(fSoft.cloneNode)) return node;
const g = ok(() => fSoft.cloneNode(true)); if (!g) return node;
sa(g, 'class', 'v4-micro-plate'); sa(g, 'opacity', '0.22');
if (ENGINE_PLATE_TF[key]) sa(g, 'transform', ENGINE_PLATE_TF[key]);
if (key === 'attach') for (const st of qsa(g, '[stroke-width]')) sa(st, 'stroke-width', '3.5');
if (oSvg.firstChild) oSvg.insertBefore(g, oSvg.firstChild); else oSvg.appendChild(g);
return node;
};
const makeIconNode = (isMicro, key, size) => {
const kit = getKit();
if (isMicro && canMicro() && isFn(kit?.createMicroIconDual)) { const m = ok(() => kit.createMicroIconDual(key, size || 16)); if (m) return hydrateMicroPlate(m, key); }
if (DUAL_GLYPHS[key]) return buildDualSvg(doc, key, size);
return isFn(kit?.[key]) ? ok(() => kit[key](size || 15)) : null;
};
const unmountHost = (host) => {
const cur = mIcons.get(host); if (!cur) return;
rm(cur.wrap);
ra(host, cur.mode < 2 ? SWAPPED : LEAD_SWAPPED);
mIcons.delete(host);
for (const w of qsa(host, `[${ICON_WRAP}="1"]`)) ra(w, ICON_WRAP);
for (const s of qsa(host, `[${HIDDEN_SVG}="1"]`)) { ra(s, HIDDEN_SVG); sp(s, 'display', null); sp(s, 'visibility', null); hidSvgs.delete(s); }
};
const syncProj = (host) => {
const btn = cl(host, `${T('project-header')},.ag-prism-part-proj-btn`); if (!btn) return;
const val = ga(btn, 'aria-expanded') === 'true' || ga(btn, 'data-state') === 'open' ? '1' : '0';
if (ga(host, 'data-ag-br-proj-open') !== val) sa(host, 'data-ag-br-proj-open', val);
};
const mountOnHost = (host, isMicro, key, size, mode, lbl) => {
mode = mode || 0;
if (isExcludedHost(host)) { if (host && mIcons.has(host)) unmountHost(host); return; }
if (mode === 1 && !g1(host, NAV_BTN)) { sa(host, NAV_BTN, '1'); mNavs.add(host); }
const specKey = `${isMicro}:${key}:${size}`, cur = mIcons.get(host), cLen = chN(host);
if (cur && cur.wrap.parentNode && cur.specKey === specKey) {
if (key === 'folder-arrow') syncProj(host);
if (cur.wrap.parentElement && cur.wrap.parentElement !== host && !g1(cur.wrap.parentElement, ICON_WRAP)) markWrap(host, cur.wrap);
if (cLen >= 0 && cur.childCount === cLen && (!cur.origSvg || cur.origSvg.isConnected !== false)) { cur.lbl = lbl; cur.parent = host.parentElement; return; }
if (mode < 2) sa(host, SWAPPED, '1');
keepVisible(cur.wrap);
const hOrig = hideOrigSvgs(host, mode >= 2);
if (hOrig) cur.origSvg = hOrig;
markWrap(host, cur.wrap); cur.childCount = chN(host); cur.lbl = lbl; cur.parent = host.parentElement;
return;
}
if (cur) unmountHost(host);
if (mode < 2 && (cl(host.parentElement, `[${SWAPPED}="1"]`) || qs(host, `[${SWAPPED}="1"]`))) return;
const first = hideOrigSvgs(host, mode >= 2);
if (mode === 2 && !first) return;
const icon = makeIconNode(isMicro, key, size); if (!icon) return;
tagKitSvgs(icon);
sa(host, mode < 2 ? SWAPPED : LEAD_SWAPPED, '1');
if (key === 'folder-arrow') syncProj(host);
const wrap = mkWrap(mode === 3 ? 'ag-br-kit-icon ag-br-kit-lead' : 'ag-br-kit-icon', size, icon);
if (first?.parentNode) first.parentNode.insertBefore(wrap, first);
else if (host.firstChild) host.insertBefore(wrap, host.firstChild);
else host.appendChild(wrap);
markWrap(host, wrap);
mIcons.set(host, { wrap, specKey, mode, childCount: chN(host), origSvg: first || null, parent: host.parentElement, isProj: key === 'folder-arrow', lbl });
};
const syncModelChevron = (scope) => {
ok(() => mods.syncModelTriggerIcons?.());
for (const trig of queryScope(scope, T('model-selector-trigger'))) {
if (!trig) continue;
const cur = mIcons.get(trig), cLen = chN(trig);
if (cur && cur.wrap.parentNode === trig) { if (cLen >= 0 && cur.childCount === cLen) continue; keepVisible(cur.wrap); cur.childCount = cLen; continue; }
if (cur) unmountHost(trig);
const svgs = [...qsa(trig, 'svg')].filter((s) => !g1(s, KIT_SVG) && !cl(s, `.ag-br-mp-trig-icon,.ag-br-kit-icon,[${OWNED}="1"]`) && !g1(s, 'data-ag-br-orig-trig-icon'));
const chev = svgs.find((s) => /chevron/i.test(String(ga(s, 'class') || s.className || ''))) || svgs[svgs.length - 1];
if (!chev?.parentNode) continue;
const icon = buildDualSvg(doc, 'chevron-down', 13); if (!icon) continue;
hideSvg(chev); tagKitSvgs(icon);
const wrap = mkWrap('ag-br-kit-icon ag-br-mp-chev', 13, icon);
chev.parentNode.insertBefore(wrap, chev);
mIcons.set(trig, { wrap, specKey: '0:chevron-down:13', mode: 2, childCount: chN(trig) });
}
};
const syncBrandMarks = (scope) => {
const kit = getKit(); if (!isFn(kit?.createBorealisBrandMark)) return;
for (const [k, v] of [...mBrands]) if (dead(k) || dead(v.wrap)) { rm(v.wrap); mBrands.delete(k); }
for (const btn of queryScope(scope, BRAND_SEL)) {
if (!btn) continue;
const cur = mBrands.get(btn);
if (cur && cur.wrap.parentNode === btn && cur.polarity === polarity) { sa(btn, BRAND_SWAPPED, '1'); continue; }
if (cur) { rm(cur.wrap); mBrands.delete(btn); }
let orig = null;
for (const s of qsa(btn, 'svg')) if (!g1(s, KIT_SVG) && !cl(s, '.ag-br-brand-icon')) { orig = s; break; }
const mark = ok(() => kit.createBorealisBrandMark(polarity, 20, `br-sb-${brandSeq++}`));
if (!mark) continue;
tagKitSvgs(mark); if (orig) hideSvg(orig); sa(btn, BRAND_SWAPPED, '1');
const wrap = mkWrap('ag-br-kit-icon ag-br-brand-icon', 0, mark);
if (orig?.parentNode === btn) btn.insertBefore(wrap, orig);
else if (btn.firstChild) btn.insertBefore(wrap, btn.firstChild);
else btn.appendChild(wrap);
mBrands.set(btn, { wrap, polarity });
}
};
const isFresh = (host, lbl) => {
const cur = mIcons.get(host); if (!cur || !cur.wrap.parentNode) return false;
const cLen = chN(host);
return cLen >= 0 && cur.childCount === cLen && (!cur.origSvg || cur.origSvg.isConnected !== false) && (lbl === undefined || cur.lbl === lbl) && !host.hidden && cur.parent === host.parentElement && !g1(host, NSH) && !g1(host, SAV);
};
const sync = (np, scopeRoot) => {
if (destroyed || !doc?.querySelectorAll) return;
polarity = np === 'light' ? 'light' : 'dark';
const scope = isFn(scopeRoot?.querySelectorAll) ? scopeRoot : doc;
const inSc = (sel) => (scope === doc ? qsa(doc, sel) : (scope.nodeType === 1 && (ok(() => scope.matches?.(sel)) || cl(scope, sel)) ? [scope] : qsa(scope, sel)));
if (scope === doc) {
for (const [k, v] of [...mIcons]) {
if (dead(k) || dead(v.wrap)) { rm(v.wrap); mIcons.delete(k); }
else if ((k.hidden || k.parentElement !== v.parent || g1(k, NSH) || g1(k, SAV)) && isExcludedHost(k)) unmountHost(k);
}
for (const s of [mNavs, hidSvgs]) for (const el of [...s]) if (dead(el)) s.delete(el);
}
syncBrandMarks(scope);
for (const raw of queryScope(scope, STATIC_COMBINED_SEL)) {
if (!raw) continue;
if (isFresh(raw)) { if (mIcons.get(raw).isProj) syncProj(raw); continue; }
for (const spec of STATIC_SPECS) {
if (!ok(() => raw.matches?.(spec[0]))) continue;
const tag = String(raw.tagName || '').toUpperCase();
const host = !(spec[4] || 0) && tag !== 'BUTTON' && tag !== 'A' && tag !== 'SPAN' && qs(raw, 'button') ? qs(raw, 'button') : raw;
if (spec[2] === 'sidebar' && cl(host, AUX_SB_EXCL)) { if (mIcons.has(host)) unmountHost(host); break; }
if (host !== raw && isFresh(host)) break;
mountOnHost(host, spec[1], spec[2], spec[3], spec[4]);
break;
}
}
const bLbl = (b, ex) => `${ga(b, AL) || ''}|${ga(b, TTL) || ''}|${ga(b, ex) || ''}`;
for (const btn of queryScope(scope, T('toggle-maximize-pane'))) {
const lbl = bLbl(btn, 'aria-pressed'); if (isFresh(btn, lbl)) continue;
const isMax = /restore|unmax|exit|minimize|还原|退出/.test(readBtnSignal(btn)) || ga(btn, 'aria-pressed') === 'true';
mountOnHost(btn, isMax ? 1 : 0, isMax ? 'collapse' : 'expand', 18, 0, lbl);
}
for (const btn of queryScope(scope, `.agy-row-actions button,.ag-prism-part-icon-btn,${T('conversation-kebab')},${T('project-header-actions')} button,${T('conversation-row-sidebar')} button,.ag-prism-part-conv-row button,${T('cascade-system-message-toolbar')} button,[data-ag-br-msg-footer="1"] button,${T('user-message-actions')} button`)) {
if (!btn) continue;
const lbl = bLbl(btn, TID); if (isFresh(btn, lbl) || cl(btn, `[${OWNED}="1"]`)) continue;
const inRow = cl(btn, `${T('conversation-row-sidebar')},.ag-prism-part-conv-row,${T('project-header-container')}`) && !cl(btn, `.agy-row-actions,.ag-prism-part-icon-btn,${T('project-header-actions')},${T('conversation-kebab')}`);
if (inRow && (String(btn.textContent || '').trim() || /project-header-icon|collapse|expand|chevron/i.test(lbl))) continue;
const hit = matchTab(btn, ACT_TAB);
if (hit) mountOnHost(btn, hit[0], hit[1], 16, 0, lbl);
}
for (const osSvg of queryScope(scope, 'button svg[viewBox="0 0 252 252"],button svg[viewBox="0 0 512 512"]')) {
if (!osSvg || g1(osSvg, KIT_SVG) || g1(osSvg, HIDDEN_SVG)) continue;
const btn = cl(osSvg, 'button');
if (!btn || isFresh(btn) || !qs(osSvg, '[id*="explorer"],[id*="finder"]')) continue;
mountOnHost(btn, 0, 'folder', 16, 2);
}
for (const item of queryScope(scope, '[role="menu"] [role="menuitem"],[data-base-ui-portal] [role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"],[data-testid*="context-menu"] [role="menuitem"],.ag-cs-ctx-menu>button,.ag-prism-part-popup-item')) {
if (!item || cl(item, `[${OWNED}="1"],[data-ag-ext-plugin="1"],[data-ag-part-submenu="1"],.ag-prism-part-menu-item`)) continue;
const lbl = `${bLbl(item, TID)}|${String(item.textContent || '').trim().slice(0, 48)}`;
if (isFresh(item, lbl)) continue;
const svgs = [...qsa(item, 'svg')].filter((s) => !g1(s, KIT_SVG) && !cl(s, `.ag-br-kit-icon,.ag-br-settings-caret,.ag-br-mp-trig-icon,[${OWNED}="1"]`));
const isCst = ok(() => item.matches?.('.ag-cs-ctx-menu>button,.ag-prism-part-popup-item'));
if (!svgs.length && !isCst) continue;
if (svgs.length === 1) {
const sc = String(ga(svgs[0], 'class') || svgs[0].className || '');
if (/chevron/i.test(sc) || (ga(svgs[0], 'width') === '14' && item.lastElementChild === svgs[0])) continue;
}
const hit = matchTab(item, MENU_TAB);
if (hit) mountOnHost(item, hit[0], hit[1], 18, svgs.length ? 2 : 3, lbl);
}
for (const cvEl of inSc(T('conversation-view'))) {
for (const btn of queryScope(cvEl, 'pre button,.code-block button,.agy-code-block button,button[data-testid*="copy" i]')) {
if (!btn) continue;
const lbl = bLbl(btn, TID); if (isFresh(btn, lbl) || cl(btn, `[${OWNED}="1"]`)) continue;
const hit = matchTab(btn, ACT_TAB);
if (hit && (hit[1] === 'copy' || hit[1] === 'check')) mountOnHost(btn, hit[0], hit[1], 16, 0, lbl);
}
}
syncModelChevron(scope);
for (const ov of inSc(`${T('overview-panel')},[data-side-panel-body]`)) {
for (const row of queryScope(ov, '[data-testid^="overview-panel-row-"]')) {
if (!row || isFresh(row)) continue;
const key = matchTab(row, OV_TAB);
if (key) mountOnHost(row, 0, key, 17, 2);
}
}
const sNav = 'div[role="dialog"][data-ag-cs-settings-dlg="1"] [data-ag-cs-settings-nav="1"]', sSide = T('settings-sidebar');
if (qs(scope, `div[role="dialog"][data-ag-cs-settings-dlg="1"],${sSide},[data-testid^="settings-nav-item-"]`)) {
for (const item of queryScope(scope, `[data-testid^="settings-nav-item-"],${sNav} button,${sNav} a,${sNav} [role="tab"],${sSide} button`)) {
if (!item || qs(item, 'img,[data-ag-br-settings-profile="1"]')) { if (item && mIcons.has(item)) unmountHost(item); continue; }
const tid = String(ga(item, TID) || ''), inPrismNav = Boolean(cl(item, sNav));
let key = null;
if (tid.startsWith('settings-nav-item-')) {
const raw = tid.slice(18).trim().toLowerCase(), grp = item.parentElement?.parentElement;
const underH2 = Boolean(cl(item, sSide) && grp?.previousElementSibling && qs(grp.previousElementSibling, 'h2'));
key = (!underH2 || raw === 'conversations') ? (NAV_SCREENS[raw] || null) : null;
} else if (inPrismNav) key = matchTab(item, NAV_TAB);
else if (ok(() => item.matches?.(STATIC_COMBINED_SEL))) continue;
if (!key) { if (mIcons.has(item)) unmountHost(item); continue; }
if (!isFresh(item)) mountOnHost(item, 0, key, 19, 3);
}
}
};
const destroy = () => {
if (destroyed) return;
destroyed = true;
for (const [k, v] of mBrands) { ra(k, BRAND_SWAPPED); rm(v.wrap); }
mBrands.clear();
for (const k of [...mIcons.keys()]) unmountHost(k);
for (const el of mNavs) ra(el, NAV_BTN);
mNavs.clear();
for (const svg of hidSvgs) { ra(svg, HIDDEN_SVG); sp(svg, 'display', null); sp(svg, 'visibility', null); }
hidSvgs.clear();
};
return {
sync, setSuspended() {}, destroy,
getDebugState: () => ({ polarity, sculpturalDual: true, glyphCount: Object.keys(DUAL_GLYPHS).length, mountedBrandCount: mBrands.size, mountedIconCount: mIcons.size, hiddenNativeSvgCount: hidSvgs.size }),
};
}
mods.createIconKitController = createIconKitController;
})(typeof window !== 'undefined' ? window : globalThis);
