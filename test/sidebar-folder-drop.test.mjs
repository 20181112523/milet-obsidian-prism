import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { createSettingsMiniDom } from './helpers/mini-dom.mjs';

const require = createRequire(import.meta.url);
const sbDrop = require('../src/runtime/sidebar-folder-drop.js');
const { validateConfigEntry, DEFAULT_CONFIG } = require('../src/config/schema.cjs');

test('sidebarFolderDrop config schema defaults to on and validates on/off', () => {
  assert.equal(DEFAULT_CONFIG.sidebarFolderDrop, 'on');
  assert.equal(validateConfigEntry('sidebarFolderDrop', 'on'), true);
  assert.equal(validateConfigEntry('sidebarFolderDrop', 'off'), true);
  assert.equal(validateConfigEntry('sidebarFolderDrop', 'nope'), false);
});

test('localPathToFileUri and normalizeFolderUri handle Windows, UNC, and POSIX paths', () => {
  assert.equal(sbDrop.localPathToFileUri('C:\\Dev\\WorkSpace\\demo'), 'file:///c%3A/Dev/WorkSpace/demo');
  assert.equal(sbDrop.localPathToFileUri('C:/Dev/WorkSpace/My App/'), 'file:///c%3A/Dev/WorkSpace/My%20App');
  assert.equal(sbDrop.localPathToFileUri('\\\\filesrv\\share\\proj'), 'file://filesrv/share/proj');
  assert.equal(sbDrop.localPathToFileUri('/Users/alice/repo'), 'file:///Users/alice/repo');
  assert.equal(sbDrop.normalizeFolderUri('file:///C:/Dev/WorkSpace/demo/'), 'file:///c%3A/Dev/WorkSpace/demo');
  assert.equal(sbDrop.localPathToFileUri(''), '');
});

test('uniqueProjectName disambiguates colliding names with parent segments or suffix', () => {
  const existing = [{ project: { name: 'demo' } }, { project: { name: 'a/demo' } }];
  assert.equal(sbDrop.uniqueProjectName('file:///c%3A/b/demo', existing), 'b/demo');
  assert.equal(sbDrop.uniqueProjectName('file:///c%3A/a/demo', existing), 'demo (2)');
  assert.equal(sbDrop.uniqueProjectName('file:///c%3A/fresh', existing), 'fresh');
});

test('createProjectsFromDroppedEntries creates git/plain projects, restores archived, skips files', async () => {
  const createdCalls = [];
  const updatedCalls = [];
  const navCalls = [];
  const archivedProj = {
    id: 'arch-1',
    name: 'old-app',
    archived: true,
    backendType: 0,
    projectResources: { resources: [{ type: { case: 'folderUri', value: 'file:///c%3A/Dev/old-app' } }] },
  };
  const pms = {
    lsClient: {
      statUri: async ({ uri }) => ({ fileType: uri.endsWith('readme.md') ? 1 : 2 }),
    },
    projectsStateProvider: { getState: () => [{ project: archivedProj }] },
    resolveFolder: async (uri) => ({ type: uri.endsWith('git-repo') ? 1 : 0, uri }),
    getRepoInfos: async () => [{ branches: [{ name: 'dev' }, { name: 'main' }] }],
    createProject: async (proj) => { createdCalls.push(proj); },
    updateProject: async (proj) => { updatedCalls.push(proj); },
    addPlaceholderProject: () => {},
  };
  const router = { navigate: async (args) => { navCalls.push(args); } };

  const res = await sbDrop.createProjectsFromDroppedEntries(
    [
      { path: 'C:\\Dev\\readme.md', entryIsFile: true },
      { path: 'C:\\Dev\\old-app', entryIsDir: true },
      { path: 'C:\\Dev\\git-repo', entryIsDir: true },
      { path: 'C:\\Dev\\plain-dir', entryIsDir: true },
    ],
    { pms, router }
  );

  assert.equal(res.skippedFiles, 1);
  assert.equal(res.existing.length, 1);
  assert.equal(res.existing[0].id, 'arch-1');
  assert.equal(updatedCalls.length, 1);
  assert.equal(updatedCalls[0].archived, false);
  assert.equal(res.created.length, 2);
  assert.equal(createdCalls.length, 2);
  assert.equal(createdCalls[0].projectResources.$typeName, 'exa.project_pb.Resources');
  assert.equal(createdCalls[0].settings.$typeName, 'exa.project_pb.ProjectSettings');
  assert.deepEqual(createdCalls[0].settings.securityPlugins, {});
  assert.equal(createdCalls[0].settings.artifactReviewMode, 0);
  assert.equal(createdCalls[0].settings.enablePermissionedGithub, false);
  assert.equal(createdCalls[0].settings.permissionPreset, 0);
  assert.equal(createdCalls[0].projectResources.resources[0].type.case, 'gitFolder');
  assert.equal(createdCalls[0].projectResources.resources[0].type.value.defaultBranch, 'main');
  assert.equal(createdCalls[1].projectResources.$typeName, 'exa.project_pb.Resources');
  assert.deepEqual(createdCalls[1].settings.securityPlugins, {});
  assert.equal(createdCalls[1].projectResources.resources[0].type.case, 'folderUri');
  assert.equal(navCalls.length, 1);
});

test('createSidebarFolderDropController binds when on and cleanly unbinds when off/destroyed', () => {
  const { doc } = createSettingsMiniDom();
  const listeners = new Map();
  doc.addEventListener = (type, fn) => { listeners.set(type, fn); };
  doc.removeEventListener = (type) => { listeners.delete(type); };
  const win = { document: doc, addEventListener: () => {}, removeEventListener: () => {} };
  const ctl = sbDrop.createSidebarFolderDropController({ win, doc, sidebarFolderDrop: 'on', getPathForFile: (f) => f?.path || '' });
  assert.equal(ctl.isEnabled(), true);
  assert.equal(ctl.isBound(), true);
  assert.equal(listeners.has('drop'), true);
  ctl.sync({ sidebarFolderDrop: 'off' });
  assert.equal(ctl.isEnabled(), false);
  assert.equal(ctl.isBound(), false);
  ctl.sync({ sidebarFolderDrop: 'on' });
  assert.equal(ctl.isBound(), true);
  ctl.destroy();
  assert.equal(ctl.isBound(), false);
});
