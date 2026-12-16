import {S} from "./hc-save.js";
export const X = (ja, en, zh, ko) => { const a = [ja, en, zh === undefined ? en : zh, ko === undefined ? en : ko]; return a[S.lang] || ja; };
export const nm = (a) => (a && (a[S.lang] || a[0])) || "";
export const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o && o[k] !== undefined) ? o[k] : m);
export const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
