// Obsidian Prism — Ch23 Prompt Enhancer Lexical Reference Preservation
(function (G) {
  'use strict';
  const isFn = (v) => typeof v === 'function';
  const isStr = (v) => typeof v === 'string';
  const BASE = { format: '', indent: 0, direction: null, version: 1 };
  const SKIP = { linebreak: '\n', tab: '\t', 'ghost-text': '' };
  const txtNode = (text) => ({ detail: 0, format: 0, mode: 'normal', style: '', text, type: 'text', version: 1 });

  const setLexJson = (ed, json, onFocus) => {
    const lex = ed?.__lexicalEditor;
    if (!json || !isFn(lex?.parseEditorState) || !isFn(lex?.setEditorState)) return false;
    onFocus?.(ed);
    try {
      lex.focus?.();
      lex.setEditorState(lex.parseEditorState(json));
      return true;
    } catch { return false; }
  };

  function extractLexicalRefs(ed) {
    const lex = ed?.__lexicalEditor;
    if (!isFn(lex?.getEditorState) || !isFn(lex?.parseEditorState) || !isFn(lex?.setEditorState)) return null;
    let json, raw;
    try {
      json = lex.getEditorState()?.toJSON?.();
      raw = Array.isArray(json?.root?.children) && JSON.stringify(json);
    } catch { return null; }
    if (!raw) return null;
    let pfx = 'ref', seen = false;
    while (raw.includes(`{{${pfx}`)) pfx += 'x';
    const refs = [];
    const flat = (n) => {
      if (!n || typeof n !== 'object') return '';
      if (Array.isArray(n.children)) return n.children.map(flat).join(n.type === 'root' ? '\n' : '');
      if (isStr(n.text)) { if (!seen && n.text.trim()) seen = true; return n.text; }
      if (n.type in SKIP) return SKIP[n.type];
      const token = `{{${pfx}${refs.length + 1}}}`;
      const label = String(n.label || n.name || n.title || n.value || n.command || n.path || n.filePath || n.type || 'item').trim();
      refs.push({ token, label, node: n, leading: !seen });
      seen = true;
      return token;
    };
    const text = flat(json.root);
    return refs.length ? { text, refs, snap: json, pfx } : null;
  }

  function applyLexicalRewrite(ed, text, pack, onFocus) {
    if (!pack?.refs?.length || !isStr(text)) return null;
    if (pack.refs.some((r) => !text.includes(r.token))) return '';
    const lead = pack.refs.find((r) => r.leading);
    const next = lead && text.slice(0, text.indexOf(lead.token)).trim()
      ? `${lead.token} ${text.split(lead.token).join('').trim()}` : text;
    const byTok = new Map(pack.refs.map((r) => [r.token, r])), placed = new Set();
    const re = new RegExp(`(\\{\\{${pack.pfx}\\d+\\}\\})`);
    const children = next.split('\n').map((line) => ({
      type: 'paragraph', ...BASE,
      children: line.split(re).filter(Boolean).map((part) => {
        const ref = byTok.get(part);
        if (!ref) return txtNode(part);
        if (placed.has(part)) return txtNode(ref.label);
        placed.add(part);
        return { ...ref.node };
      }),
    }));
    return setLexJson(ed, { root: { type: 'root', ...BASE, children } }, onFocus) ? true : null;
  }

  const api = G.__agPrismPromptEnhancerRefs = Object.freeze({ setLexJson, extractLexicalRefs, applyLexicalRewrite });
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
