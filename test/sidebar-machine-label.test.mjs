import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { createSettingsMiniDom } from './helpers/mini-dom.mjs';

const require = createRequire(import.meta.url);
const sbMach = require('../src/runtime/sidebar-machine-label.js');
const { validateConfigEntry, DEFAULT_CONFIG } = require('../src/config/schema.cjs');

function buildFixtureDom() {
  const { doc: document, win: window } = createSettingsMiniDom();

  const makeHeader = ({ label, locId, projIcon, suffixTestId = 'project-header-machine', suffixText }) => {
    const btn = document.createElement('button');
    btn.setAttribute('data-testid', 'project-header');
    btn.setAttribute('data-project-label', label);
    if (locId) btn.setAttribute('data-location-id', locId);
    if (projIcon) btn.setAttribute('data-project-icon', projIcon);
    const wrap = document.createElement('span');
    wrap.setAttribute('data-testid', 'project-header-label');
    const nameEl = document.createElement('span');
    nameEl.setAttribute('data-testid', 'project-header-name');
    nameEl.textContent = label;
    const sufEl = document.createElement('span');
    sufEl.setAttribute('data-testid', suffixTestId);
    sufEl.textContent = suffixText;
    wrap.appendChild(nameEl);
    wrap.appendChild(sufEl);
    btn.appendChild(wrap);
    document.body.appendChild(btn);
    return { btn, nameEl, sufEl };
  };

  const makeConvRow = (subtext, parts) => {
    const row = document.createElement('div');
    row.setAttribute('data-testid', 'conversation-row-sidebar');
    row.setAttribute('data-subtext', subtext);
    const subWrap = document.createElement('span');
    subWrap.className = 'text-muted-foreground select-none';
    const partEls = parts.map((txt) => {
      const sp = document.createElement('span');
      sp.className = 'flex-1 min-w-0 truncate';
      sp.textContent = txt;
      subWrap.appendChild(sp);
      return sp;
    });
    row.appendChild(subWrap);
    document.body.appendChild(row);
    return { row, subWrap, partEls };
  };

  const localHdr = makeHeader({ label: 'milet-obsidian-prism', locId: 'local', projIcon: 'folder', suffixText: ' · This computer' });
  const cloudHdr = makeHeader({ label: 'cloud-workspace', locId: 'cloud', projIcon: 'cloud', suffixText: ' · Remote' });
  const sshHdr = makeHeader({ label: 'prod-api', locId: 'ssh:prod-1', projIcon: 'remote_control', suffixText: ' · prod-1' });
  const offHdr = makeHeader({ label: 'desktop-glowing-sol', projIcon: 'remote_control', suffixTestId: 'project-header-offline', suffixText: ' · Offline' });

  const convLocalOnly = makeConvRow('本机', ['本机']);
  const convLocalTail = makeConvRow('my-app / This computer', ['my-app', 'This computer']);
  const convRemote = makeConvRow('my-app / prod-1', ['my-app', 'prod-1']);

  return { document, window, localHdr, cloudHdr, sshHdr, offHdr, convLocalOnly, convLocalTail, convRemote };
}

test('sidebarMachineLabel config schema accepts full/icon/hide and defaults to full', () => {
  assert.equal(DEFAULT_CONFIG.sidebarMachineLabel, 'full');
  assert.equal(validateConfigEntry('sidebarMachineLabel', 'full'), true);
  assert.equal(validateConfigEntry('sidebarMachineLabel', 'icon'), true);
  assert.equal(validateConfigEntry('sidebarMachineLabel', 'hide'), true);
  assert.equal(validateConfigEntry('sidebarMachineLabel', 'invalid'), false);
});

test('sidebarMachineLabel full mode injects 0 style and leaves DOM untouched', () => {
  const fx = buildFixtureDom();
  const ctl = sbMach.createSidebarMachineLabelController({ win: fx.window, doc: fx.document, sidebarMachineLabel: 'full' });
  assert.equal(ctl.getMode(), 'full');
  assert.equal(ctl.isMounted(), false);
  assert.equal(fx.document.getElementById(sbMach.STYLE_ID), null);
  assert.equal(fx.localHdr.sufEl.getAttribute('data-ag-sb-mach-kind'), null);
  ctl.destroy();
});

test('sidebarMachineLabel icon mode classifies all 4 states and sets clean tooltips', () => {
  const fx = buildFixtureDom();
  const ctl = sbMach.createSidebarMachineLabelController({ win: fx.window, doc: fx.document, sidebarMachineLabel: 'icon' });
  assert.equal(ctl.isMounted(), true);
  assert.equal(fx.document.documentElement.getAttribute('data-ag-cs-sidebar-machine'), 'icon');
  assert.equal(fx.localHdr.sufEl.getAttribute('data-ag-sb-mach-kind'), 'local');
  assert.equal(fx.localHdr.sufEl.getAttribute('title'), 'This computer');
  assert.equal(fx.cloudHdr.sufEl.getAttribute('data-ag-sb-mach-kind'), 'cloud');
  assert.equal(fx.cloudHdr.sufEl.getAttribute('title'), 'Remote');
  assert.equal(fx.sshHdr.sufEl.getAttribute('data-ag-sb-mach-kind'), 'ssh');
  assert.equal(fx.sshHdr.sufEl.getAttribute('title'), 'prod-1');
  assert.equal(fx.offHdr.sufEl.getAttribute('data-ag-sb-mach-kind'), 'offline');
  assert.equal(fx.offHdr.sufEl.getAttribute('title'), 'Offline');

  // Switch back to full cleans everything
  ctl.sync({ sidebarMachineLabel: 'full' });
  assert.equal(ctl.isMounted(), false);
  assert.equal(fx.localHdr.sufEl.getAttribute('data-ag-sb-mach-kind'), null);
  assert.equal(fx.localHdr.sufEl.getAttribute('title'), null);
  ctl.destroy();
});

test('sidebarMachineLabel hide mode hides local machine only and keeps Remote/SSH/Offline', () => {
  const fx = buildFixtureDom();
  const ctl = sbMach.createSidebarMachineLabelController({ win: fx.window, doc: fx.document, sidebarMachineLabel: 'hide' });
  assert.equal(ctl.isMounted(), true);
  assert.equal(fx.document.documentElement.getAttribute('data-ag-cs-sidebar-machine'), 'hide');

  // Project headers: local hidden, others preserved
  assert.equal(fx.localHdr.btn.getAttribute('data-ag-sb-mach-local'), '1');
  assert.equal(fx.cloudHdr.btn.getAttribute('data-ag-sb-mach-local'), null);
  assert.equal(fx.sshHdr.btn.getAttribute('data-ag-sb-mach-local'), null);
  assert.equal(fx.offHdr.btn.getAttribute('data-ag-sb-mach-local'), null);

  // Conversation rows: local-only & local-tail hidden, remote preserved
  assert.equal(fx.convLocalOnly.row.getAttribute('data-ag-sb-sub-local'), 'only');
  assert.equal(fx.convLocalOnly.subWrap.getAttribute('data-ag-sb-sub-hide'), '1');
  assert.equal(fx.convLocalTail.row.getAttribute('data-ag-sb-sub-local'), 'tail');
  assert.equal(fx.convLocalTail.partEls[0].getAttribute('data-ag-sb-sub-hide'), null);
  assert.equal(fx.convLocalTail.partEls[1].getAttribute('data-ag-sb-sub-hide'), '1');
  assert.equal(fx.convRemote.row.getAttribute('data-ag-sb-sub-local'), null);

  // Destroy cleans all attributes and style
  ctl.destroy();
  assert.equal(ctl.isMounted(), false);
  assert.equal(fx.localHdr.btn.getAttribute('data-ag-sb-mach-local'), null);
  assert.equal(fx.convLocalOnly.row.getAttribute('data-ag-sb-sub-local'), null);
  assert.equal(fx.convLocalOnly.subWrap.getAttribute('data-ag-sb-sub-hide'), null);
});
