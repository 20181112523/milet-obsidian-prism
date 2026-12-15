(function (root) {
  'use strict';
  if (!root || !root.location) return;
  const params = new URLSearchParams(root.location.search);
  const themeId = params.get('themeId') || '';
  const preset = params.get('borealisHomePreset') || '';
  const query = {};
  if (/^[a-z0-9][a-z0-9-]{0,63}$/.test(themeId)) query.themeId = themeId;
  if (['terracotta', 'porcelain', 'lilac_mint', 'deep_night'].includes(preset)) {
    query.borealisHomePreset = preset;
  }
  root.__agPrismReplicaThemeQuery = Object.freeze(query);
})(typeof window !== 'undefined' ? window : globalThis);
