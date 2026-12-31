const KEY_STORAGE = "hdf_api_key";
const root = document.getElementById("root");

const TRACKS = ["financial_accounting", "audit_assurance", "tax", "financial_analysis", "managerial_accounting"];
const TASK_TYPES = ["sft", "preference", "eval"];
const ROLES = ["admin", "ops", "reviewer", "expert", "client"];
const FIRM_ROLES = ["owner", "admin", "member"];
const CONTENT_TEMPLATES = {
  sft: { response: "", citations: [] },
  preference: { chosen: "", rejected: "", rejection_rationale: "", citations: [] },
  eval: { answer: "", grading_notes: "", citations: [] },
};
const MIN_MAIN_TEXT = 200;

let me = null;
let crumbs = [];
let reviewCount = null;
const tabState = {};

// ------------------------------------------------------------------ icons

const ICONS = {
  overview: ["r:3,3,7,9,1", "r:14,3,7,5,1", "r:14,12,7,9,1", "r:3,16,7,5,1"],
  firms: ["M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z", "M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2", "M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2", "M10 6h4", "M10 10h4", "M10 14h4", "M10 18h4"],
  experts: ["M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", "c:9,7,4", "M22 21v-2a4 4 0 0 0-3-3.87", "M16 3.13a4 4 0 0 1 0 7.75"],
  projects: ["M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z", "M8 10v4", "M12 10v2", "M16 10v6"],
  review: ["M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z", "m9 12 2 2 4-4"],
  tasks: ["r:8,2,8,4,1", "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2", "M12 11h4", "M12 16h4", "M8 11h.01", "M8 16h.01"],
  users: ["M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z", "c:16.5,7.5,.5"],
  search: ["c:11,11,8", "m21 21-4.3-4.3"],
  plus: ["M5 12h14", "M12 5v14"],
  menu: ["M4 6h16", "M4 12h16", "M4 18h16"],
  moon: ["M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z"],
  sun: ["c:12,12,4", "M12 2v2", "M12 20v2", "m4.9 4.9 1.4 1.4", "m17.7 17.7 1.4 1.4", "M2 12h2", "M20 12h2", "m4.9 19.1 1.4-1.4", "m17.7 6.3 1.4-1.4"],
  logout: ["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", "m16 17 5-5-5-5", "M21 12H9"],
  x: ["M18 6 6 18", "m6 6 12 12"],
  check: ["M20 6 9 17l-5-5"],
  alert: ["c:12,12,10", "M12 8v4", "M12 16h.01"],
  chevron: ["m9 18 6-6-6-6"],
  arrow: ["M5 12h14", "m12 5 7 7-7 7"],
  board: ["M6 5v11", "M12 5v6", "M18 5v14"],
  list: ["M3 12h.01", "M3 18h.01", "M3 6h.01", "M8 12h13", "M8 18h13", "M8 6h13"],
  star: ["M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"],
  send: ["m22 2-7 20-4-9-9-4Z", "M22 2 11 13"],
  receipt: ["M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z", "M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8", "M12 17.5v-11"],
};

const SVG_NS = "http://www.w3.org/2000/svg";
function icon(name) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  for (const part of ICONS[name] || []) {
    let node;
    if (part.startsWith("c:")) {
      const [cx, cy, r] = part.slice(2).split(",");
      node = document.createElementNS(SVG_NS, "circle");
      Object.entries({ cx, cy, r }).forEach(([k, v]) => node.setAttribute(k, v));
    } else if (part.startsWith("r:")) {
      const [x, y, width, height, rx] = part.slice(2).split(",");
      node = document.createElementNS(SVG_NS, "rect");
      Object.entries({ x, y, width, height, rx }).forEach(([k, v]) => node.setAttribute(k, v));
    } else {
      node = document.createElementNS(SVG_NS, "path");
      node.setAttribute("d", part);
    }
    svg.append(node);
  }
  return svg;
}

// ------------------------------------------------------------------ helpers

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
    else if (k === "class") node.className = v;
    else if (k === "style") node.style.cssText = v;
    else if (v === true) node.setAttribute(k, "");
    else node.setAttribute(k, String(v));
  }
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

async function api(method, path, body) {
  const headers = { Accept: "application/json" };
  const key = sessionStorage.getItem(KEY_STORAGE);
  if (key) headers.Authorization = `Bearer ${key}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const res = await fetch(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    if (data && typeof data === "object" && data.detail) {
      msg = Array.isArray(data.detail)
        ? data.detail.map((d) => `${(d.loc || []).slice(1).join(".")}: ${d.msg}`).join("; ")
        : String(data.detail);
    }
    if (res.status === 401 && path !== "/me") { signOut(); }
    throw new ApiError(res.status, msg);
  }
  return data;
}

function toast(message, kind = "") {
  const host = document.getElementById("toasts");
  const node = el("div", { class: `toast ${kind}` }, icon(kind === "bad" ? "alert" : "check"), el("span", {}, message));
  host.append(node);
  setTimeout(() => node.remove(), 3800);
}

const label = (s) => String(s ?? "").replaceAll("_", " ").replace(/^\w/, (c) => c.toUpperCase());
const shortId = (id) => (id ? String(id).slice(0, 8) : "—");
const parseDate = (d) => new Date(typeof d === "string" && !/[zZ]|[+-]\d\d:?\d\d$/.test(d) ? `${d}Z` : d);
const fmtDate = (d) => (d ? parseDate(d).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "—");
const fmtDay = (d) => (d ? parseDate(d).toLocaleDateString(undefined, { dateStyle: "medium" }) : "—");
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
function ago(d) {
  if (!d) return "—";
  const secs = (Date.now() - parseDate(d).getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
  for (const [unit, size] of [["year", 31536000], ["month", 2592000], ["day", 86400], ["hour", 3600], ["minute", 60]]) {
    if (Math.abs(secs) >= size) return rtf.format(-Math.round(secs / size), unit);
  }
  return "just now";
}
function money(cents, currency = "usd") {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: currency.toUpperCase() }).format((cents || 0) / 100);
  } catch { return `${((cents || 0) / 100).toFixed(2)} ${currency}`; }
}
const initials = (name) => String(name || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("");
const avatar = (name, size = "") => el("span", { class: `avatar ${size}`, title: name, "aria-hidden": "true" }, initials(name));

const STATUS_TONE = {
  approved: "ok", qualified: "ok", paid: "ok", completed: "ok", pass: "ok", released: "ok",
  assigned: "info", submitted: "info", auto_qc_pending: "info",
  human_review: "warn", needs_revision: "warn", pending: "warn", issued_external: "warn", revise: "warn", pending_approval: "warn",
  open: "neutral", draft: "neutral",
  rejected: "bad", auto_check_failed: "bad", suspended: "bad", fail: "bad", void: "bad",
};
const badge = (status, text) => el("span", { class: `badge ${STATUS_TONE[status] || "neutral"}` }, text || label(status));
const toneBadge = (tone, text) => el("span", { class: `badge ${tone}` }, text);
const chip = (text, cls = "") => el("span", { class: `chip ${cls}` }, text);
const idCell = (id) => el("span", { class: "id", title: id }, shortId(id));

function empty(title, hint) {
  return el("div", { class: "empty" }, el("strong", {}, title), hint ? el("span", { class: "small" }, hint) : null);
}

function table(columns, rows, emptyTitle = "Nothing here yet", emptyHint) {
  if (!rows || rows.length === 0) return empty(emptyTitle, emptyHint);
  return el("div", { class: "table-wrap" },
    el("table", {},
      el("thead", {}, el("tr", {}, columns.map((c) => el("th", { scope: "col", class: c.num ? "num" : "" }, c.label)))),
      el("tbody", {}, rows.map((r) => el("tr", {}, columns.map((c) => el("td", { class: [c.num && "num", c.truncate && "truncate"].filter(Boolean).join(" ") }, c.render(r))))))));
}

function card(title, ...children) {
  const head = title === null ? null
    : el("div", { class: "card-head" }, typeof title === "string" ? el("h2", {}, title) : title);
  return el("section", { class: "card", "aria-label": typeof title === "string" ? title : undefined }, head, ...children);
}

function flushCard(title, actions, ...children) {
  return el("section", { class: "card flush", "aria-label": title },
    el("div", { class: "card-head" }, el("h2", {}, title), actions || null),
    ...children);
}

function cardHead(title, sub, actions) {
  return el("div", { class: "card-head" },
    el("div", {}, el("h2", {}, title), sub ? el("p", { class: "card-sub" }, sub) : null),
    actions || null);
}

function stat(lbl, value, sub, tone = "") {
  return el("div", { class: "stat" },
    el("span", { class: "label" }, lbl),
    el("span", { class: `value ${tone}` }, value),
    sub ? el("span", { class: "sub" }, sub) : null);
}

function progressBar(done, total, labelText) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return el("div", { class: "progress", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": pct, "aria-label": labelText || `${pct}% complete` },
    el("span", { style: `width:${pct}%` }));
}

function kv(rows) {
  return el("dl", { class: "kv" }, rows.map(([k, v]) => el("div", {}, el("dt", {}, k), el("dd", {}, v))));
}

function pageHead(title, subtitle, { actions, chips } = {}) {
  return el("header", { class: "page-head" },
    el("div", { class: "page-head-text" },
      chips && chips.length ? el("div", { class: "chips" }, chips) : null,
      el("h1", { class: "text-balance" }, title),
      subtitle ? el("p", {}, subtitle) : null),
    actions && actions.length ? el("div", { class: "actions" }, actions) : null);
}

function tabs(defs) {
  const visible = defs.filter(Boolean);
  const key = location.hash;
  let active = visible.some((d) => d.id === tabState[key]) ? tabState[key] : visible[0].id;
  const buttons = [];
  const panels = [];
  const select = (id) => {
    active = id;
    tabState[key] = id;
    buttons.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.id === id)));
    buttons.forEach((b) => b.setAttribute("tabindex", b.dataset.id === id ? "0" : "-1"));
    panels.forEach((p) => { p.hidden = p.dataset.id !== id; });
  };
  visible.forEach((d, i) => {
    const btn = el("button", { type: "button", role: "tab", id: `tab-${d.id}`, "aria-controls": `panel-${d.id}`, "data-id": d.id, onclick: () => select(d.id) },
      d.label, d.count !== undefined ? el("span", { class: "count" }, d.count) : null);
    btn.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const next = visible[(i + (e.key === "ArrowRight" ? 1 : visible.length - 1)) % visible.length];
      select(next.id);
      buttons.find((b) => b.dataset.id === next.id).focus();
    });
    buttons.push(btn);
    panels.push(el("div", { class: "tab-panel", role: "tabpanel", id: `panel-${d.id}`, "aria-labelledby": `tab-${d.id}`, "data-id": d.id }, d.render()));
  });
  const node = el("div", { class: "stack" }, el("div", { class: "tabs", role: "tablist" }, buttons), panels);
  select(active);
  return node;
}

let fieldSeq = 0;
/**
 * Builds a form from field specs. Types: text, email, number, password, date,
 * textarea, json, select, checkbox, radio. onSubmit receives parsed values.
 */
function form({ fields, submitLabel = "Save", onSubmit, resetOnSuccess = true, submitIcon }) {
  const errorBox = el("p", { class: "error", role: "alert" });
  const inputs = {};
  const fieldNodes = fields.map((f) => {
    const id = `f${++fieldSeq}`;
    let input;
    if (f.type === "select") {
      input = el("select", { id, name: f.name, required: f.required },
        f.placeholder ? el("option", { value: "" }, f.placeholder) : null,
        (f.options || []).map((o) => {
          const opt = typeof o === "object" ? o : { value: o, label: label(o) };
          return el("option", { value: opt.value, selected: opt.value === f.value }, opt.label);
        }));
    } else if (f.type === "radio") {
      const group = el("div", { class: "verdicts", role: "radiogroup", "aria-labelledby": `${id}-label` },
        f.options.map((o, i) => el("label", {}, el("input", { type: "radio", name: `${id}-r`, value: o.value, required: f.required && i === 0, checked: o.value === f.value }), o.label)));
      inputs[f.name] = { input: group, spec: f };
      return el("div", { class: "field full" }, el("span", { id: `${id}-label`, class: "field-label" }, f.label), group);
    } else if (f.type === "textarea" || f.type === "json") {
      input = el("textarea", { id, name: f.name, required: f.required, rows: f.rows || 5, placeholder: f.placeholder, class: f.type === "json" ? "code" : undefined, spellcheck: f.type === "json" ? "false" : undefined });
      input.value = f.type === "json" && f.value !== undefined ? JSON.stringify(f.value, null, 2) : (f.value ?? "");
    } else if (f.type === "checkbox") {
      input = el("input", { id, name: f.name, type: "checkbox", checked: f.value });
    } else {
      input = el("input", { id, name: f.name, type: f.type || "text", required: f.required, min: f.min, max: f.max, step: f.step, placeholder: f.placeholder, autocomplete: f.autocomplete || "off" });
      if (f.value !== undefined) input.value = f.value;
    }
    inputs[f.name] = { input, spec: f };
    const cls = ["field", f.type === "checkbox" && "check", (f.full || f.type === "textarea" || f.type === "json") && "full"].filter(Boolean).join(" ");
    if (f.type === "checkbox") return el("div", { class: cls }, input, el("label", { for: id }, f.label));
    let counter = null;
    if (f.counter) {
      counter = el("span", { class: "hint counter", "aria-live": "polite" });
      const update = () => {
        const n = input.value.trim().length;
        counter.textContent = n >= f.counter ? `${n} characters` : `${n} / ${f.counter} characters minimum`;
        counter.classList.toggle("ok", n >= f.counter);
      };
      input.addEventListener("input", update);
      update();
    }
    return el("div", { class: cls }, el("label", { for: id }, f.label), input, f.hint ? el("span", { class: "hint" }, f.hint) : null, counter);
  });
  const button = el("button", { type: "submit" }, submitIcon ? icon(submitIcon) : null, submitLabel);
  const node = el("form", {}, el("div", { class: "fields" }, fieldNodes), errorBox, el("div", { class: "actions end" }, button));
  node.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorBox.textContent = "";
    const values = {};
    try {
      for (const [name, { input, spec }] of Object.entries(inputs)) {
        if (spec.type === "checkbox") values[name] = input.checked;
        else if (spec.type === "radio") values[name] = input.querySelector("input:checked")?.value;
        else if (spec.type === "number") values[name] = input.value === "" ? undefined : Number(input.value);
        else if (spec.type === "json") {
          const raw = input.value.trim();
          try { values[name] = raw ? JSON.parse(raw) : undefined; } catch { throw new Error(`${spec.label} is not valid JSON`); }
        } else values[name] = input.value.trim() === "" ? undefined : input.value.trim();
      }
      button.disabled = true;
      await onSubmit(values);
      if (resetOnSuccess && node.isConnected) node.reset();
    } catch (err) {
      errorBox.textContent = err.message || String(err);
    } finally {
      button.disabled = false;
    }
  });
  return node;
}

function secretReveal(title, key, onContinue) {
  const copy = el("button", { type: "button", class: "secondary small", onclick: async () => {
    try { await navigator.clipboard.writeText(key); toast("API key copied"); } catch { toast("Copy failed — select the key manually", "bad"); }
  } }, "Copy key");
  return el("div", { class: "secret" },
    el("h3", {}, title),
    el("p", { class: "muted small" }, "Store this key now. It is shown once and cannot be retrieved later."),
    el("code", {}, key),
    el("div", { class: "actions" }, copy, onContinue ? el("button", { type: "button", class: "small", onclick: onContinue }, "Done") : null));
}

// ------------------------------------------------------------------ dialogs

function openDialog(title, build, className = "") {
  const dlg = el("dialog", { class: className, "aria-labelledby": `dlg-${++fieldSeq}` });
  const titleId = dlg.getAttribute("aria-labelledby");
  const close = () => dlg.close();
  dlg.addEventListener("close", () => dlg.remove());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
  const body = el("div", { class: "dialog-body" });
  dlg.append(
    el("div", { class: "dialog-head" },
      el("h2", { id: titleId }, title),
      el("button", { type: "button", class: "ghost icon-only", "aria-label": "Close", onclick: close }, icon("x"))),
    body);
  body.append(...[build({ close, body })].flat().filter(Boolean));
  document.body.append(dlg);
  dlg.showModal();
  return close;
}

/** A button that opens a dialog containing a form. Return true from onSubmit to keep it open. */
function formButton(text, { title, intro, fields, submitLabel, onSubmit, iconName = "plus", variant = "" }) {
  return el("button", { type: "button", class: variant, onclick: () => openDialog(title || text, (ctx) => [
    intro ? el("p", {}, intro) : null,
    form({ fields, submitLabel: submitLabel || text, onSubmit: async (v) => {
      const keepOpen = await onSubmit(v, ctx);
      if (!keepOpen) ctx.close();
    } }),
  ]) }, iconName ? icon(iconName) : null, text);
}

const isInternal = () => me && (me.role === "admin" || me.role === "ops");
const isAdmin = () => me && me.role === "admin";
const canReview = () => me && ["admin", "ops", "reviewer"].includes(me.role);
const canManageFirm = (firmId) => isInternal() || (me.role === "client" && me.firm_id === firmId && ["owner", "admin"].includes(me.firm_role));

// ------------------------------------------------------------------ auth

function signOut() {
  sessionStorage.removeItem(KEY_STORAGE);
  me = null;
  paletteCache = null;
  location.hash = "";
  renderSignIn();
}

async function signIn(key) {
  sessionStorage.setItem(KEY_STORAGE, key);
  try {
    me = await api("GET", "/me");
  } catch (err) {
    sessionStorage.removeItem(KEY_STORAGE);
    throw err.status === 401 ? new Error("That API key is invalid or has been revoked.") : err;
  }
  if (!location.hash || location.hash === "#/") location.hash = defaultRoute();
  route();
}

const GATES = [
  ["Deterministic checks", "Schema, length and citation validators"],
  ["Autonomous QC", "Rubric scoring by an LLM judge"],
  ["Human review", "Sampled and escalated submissions"],
  ["Gold calibration", "Blind honeypot tasks score every expert"],
  ["Dual-control release", "A second person approves every export"],
];

async function renderSignIn() {
  root.className = "";
  root.replaceChildren(el("main", { id: "main", class: "auth" }, el("p", { class: "loading", role: "status" }, "Loading…")));
  let status = { bootstrapped: true };
  try { status = await api("GET", "/bootstrap/status"); } catch { /* fall through to sign-in */ }

  const inner = el("div", { class: "auth-inner" },
    el("header", {},
      el("h1", { class: "auth-title" },
        el("img", { src: "/app/logo.svg", alt: "", width: "36", height: "36", class: "logo" }),
        "Human Data Factory"),
      el("p", {}, "Sign in with the API key issued to your account.")));

  inner.append(card(null, form({
    submitLabel: "Sign in",
    submitIcon: "arrow",
    resetOnSuccess: false,
    fields: [{ name: "key", label: "API key", type: "password", required: true, placeholder: "hdf_…", autocomplete: "current-password", full: true }],
    onSubmit: ({ key }) => signIn(key),
  })));

  if (!status.bootstrapped) {
    const slot = el("div", {});
    slot.append(form({
      submitLabel: "Create admin",
      fields: [
        { name: "name", label: "Your name", required: true },
        { name: "email", label: "Email", type: "email", required: true },
      ],
      onSubmit: async (v) => {
        const res = await api("POST", "/bootstrap", v);
        slot.replaceChildren(secretReveal("Admin account created", res.api_key, () => signIn(res.api_key)));
      },
    }));
    inner.append(card(cardHead("First-time setup", "No users exist yet. Create the first admin account."), slot));
  }

  inner.append(el("p", { class: "muted small" }, el("a", { href: "/docs" }, "API documentation"), " · ", el("a", { href: "/" }, "About")));

  const aside = el("aside", { class: "auth-aside", "aria-label": "Quality pipeline" },
    el("h2", {}, "Expert-written finance data, released only after it clears every gate."),
    el("p", {}, "Run dataset projects end to end: assign vetted accountants, route their work through layered QC, and ship audit-ready exports with billing reconciled."),
    el("ol", { class: "auth-gates" }, GATES.map(([name, desc], i) =>
      el("li", {}, el("span", { class: "gate-dot" }, i + 1), el("div", {}, el("strong", {}, name), el("span", {}, desc))))));

  root.replaceChildren(el("main", { id: "main", class: "auth" }, el("div", { class: "auth-panel" }, inner), aside));
}

// ------------------------------------------------------------------ navigation

function navGroups() {
  const groups = [];
  const work = [];
  if (isInternal()) work.push(["#/overview", "Overview", "overview"]);
  if (me.role === "client") work.push([`#/firms/${me.firm_id}`, "My firm", "firms"]);
  if (isInternal() || me.role === "client") work.push(["#/projects", "Projects", "projects"]);
  if (["admin", "ops", "expert"].includes(me.role)) work.push(["#/my-tasks", "My tasks", "tasks"]);
  if (work.length) groups.push(["Workspace", work]);
  if (canReview()) groups.push(["Quality", [["#/review", "Review queue", "review", reviewCount]]]);
  if (isInternal()) groups.push(["Network", [["#/firms", "Firms", "firms"], ["#/experts", "Experts", "experts"]]]);
  if (isAdmin()) groups.push(["Admin", [["#/users", "Users & keys", "users"]]]);
  return groups;
}
const navItems = () => navGroups().flatMap(([, items]) => items);

function defaultRoute() {
  if (isInternal()) return "#/overview";
  if (me.role === "client") return `#/firms/${me.firm_id}`;
  if (me.role === "reviewer") return "#/review";
  return "#/my-tasks";
}

const THEME_KEY = "hdf-theme";
const THEME_GROUND = { light: "#eef2ee", dark: "#0c1411" };
const systemLight = matchMedia("(prefers-color-scheme: light)");
const currentTheme = () => document.documentElement.dataset.theme || (systemLight.matches ? "light" : "dark");

function paintThemeToggle(btn) {
  const theme = currentTheme();
  btn.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
  btn.title = btn.getAttribute("aria-label");
  btn.replaceChildren(icon(theme === "dark" ? "sun" : "moon"));
}

function themeToggle() {
  const btn = el("button", { type: "button", class: "ghost icon-only theme-toggle", onclick: () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", THEME_GROUND[next]));
    paintThemeToggle(btn);
  } });
  paintThemeToggle(btn);
  return btn;
}

systemLight.addEventListener("change", () => document.querySelectorAll(".theme-toggle").forEach(paintThemeToggle));

const sectionOf = (href) => href.split("/").slice(0, 2).join("/");

function layout(content) {
  const hash = location.hash || defaultRoute();
  const current = navItems().find(([href]) => href === hash)?.[0]
    || navItems().find(([href]) => sectionOf(href) === sectionOf(hash) && href.split("/").length === 2)?.[0]
    || navItems().find(([href]) => sectionOf(href) === sectionOf(hash))?.[0];
  root.className = "shell";

  const nav = el("nav", { class: "nav", "aria-label": "Primary" },
    navGroups().map(([title, items]) => el("div", { class: "nav-group" },
      el("span", { class: "nav-title" }, title),
      items.map(([href, text, ic, count]) => el("a", { href, "aria-current": href === current ? "page" : undefined, onclick: () => root.classList.remove("nav-open") },
        icon(ic), text, count ? el("span", { class: "count", "aria-label": `${count} waiting` }, count) : null)))));

  const sidebar = el("aside", { class: "sidebar", id: "sidebar" },
    el("a", { class: "brand", href: `#${defaultRoute().slice(1)}` },
      el("img", { src: "/app/logo.svg", alt: "", width: "30", height: "30", class: "logo" }),
      el("span", { class: "brand-text" }, el("strong", {}, "Human Data Factory"), el("span", {}, "Finance & accounting"))),
    nav,
    el("div", { class: "whoami" },
      avatar(me.name),
      el("div", { class: "whoami-text" }, el("strong", {}, me.name), el("span", {}, label(me.firm_role ? `${me.role} · ${me.firm_role}` : me.role))),
      el("button", { type: "button", class: "ghost icon-only", "aria-label": "Sign out", title: "Sign out", onclick: signOut }, icon("logout"))));

  const trail = crumbs.length ? crumbs : [[null, navItems().find(([href]) => href === current)?.[1] || ""]];
  const topbar = el("div", { class: "topbar" },
    el("button", { type: "button", class: "ghost icon-only menu-button", "aria-label": "Open navigation", "aria-controls": "sidebar", onclick: (e) => { e.stopPropagation(); root.classList.toggle("nav-open"); } }, icon("menu")),
    el("nav", { class: "crumbs", "aria-label": "Breadcrumb" },
      trail.map(([href, text], i) => [
        i > 0 ? icon("chevron") : null,
        href ? el("a", { href }, text) : el("span", { "aria-current": "page" }, text),
      ])),
    el("button", { type: "button", class: "search-trigger", onclick: openPalette, "aria-label": "Search and jump to" },
      icon("search"), el("span", { class: "label-text" }, "Search or jump to…"), el("kbd", {}, /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K")),
    themeToggle());

  const main = el("main", { id: "main", tabindex: "-1" }, content);
  root.replaceChildren(sidebar, el("div", { class: "workspace" }, topbar, main));
}

root.addEventListener("click", (e) => {
  if (root.classList.contains("nav-open") && !e.target.closest("#sidebar")) root.classList.remove("nav-open");
});

const routes = [
  [/^#\/overview$/, viewOverview],
  [/^#\/firms$/, viewFirms],
  [/^#\/firms\/([^/]+)$/, viewFirm],
  [/^#\/experts$/, viewExperts],
  [/^#\/projects$/, viewProjects],
  [/^#\/projects\/([^/]+)$/, viewProject],
  [/^#\/review$/, viewReviewQueue],
  [/^#\/review\/([^/]+)$/, viewSubmission],
  [/^#\/my-tasks$/, viewMyTasks],
  [/^#\/my-tasks\/([^/]+)$/, viewMyTask],
  [/^#\/users$/, viewUsers],
];

let routeSeq = 0;
async function route() {
  if (!me) return renderSignIn();
  const hash = location.hash || defaultRoute();
  const match = routes.map(([re, fn]) => [hash.match(re), fn]).find(([m]) => m);
  const seq = ++routeSeq;
  crumbs = [];
  if (!root.classList.contains("shell")) layout(el("p", { class: "loading", role: "status" }, "Loading…"));
  const countPromise = canReview() ? api("GET", "/review-queue").then((q) => q.length).catch(() => reviewCount) : Promise.resolve(null);
  let content;
  try {
    content = match ? await match[1](...match[0].slice(1)) : empty("Page not found", "Use the navigation to find what you need.");
  } catch (err) {
    content = card("Something went wrong", el("p", { class: "error" }, err.message));
  }
  reviewCount = await countPromise;
  if (seq !== routeSeq) return;
  layout(content);
  document.getElementById("main")?.focus({ preventScroll: true });
}

const refresh = () => { paletteCache = null; return route(); };

// ------------------------------------------------------------------ command palette

let paletteCache = null;
async function paletteItems() {
  if (paletteCache) return paletteCache;
  const items = navItems().map(([href, text, ic]) => ({ href, title: text, kind: "Page", ic }));
  const [projects, firms] = await Promise.all([
    isInternal() || me.role === "client" ? api("GET", "/projects").catch(() => []) : [],
    isInternal() ? api("GET", "/firms").catch(() => []) : [],
  ]);
  projects.forEach((p) => items.push({ href: `#/projects/${p.id}`, title: p.name, kind: `${p.task_type.toUpperCase()} project`, ic: "projects" }));
  firms.forEach((f) => items.push({ href: `#/firms/${f.id}`, title: f.name, kind: "Firm", ic: "firms" }));
  paletteCache = items;
  return items;
}

function openPalette() {
  if (!me || document.querySelector("dialog.palette")) return;
  const input = el("input", { type: "search", placeholder: "Search pages, projects and firms…", "aria-label": "Search", role: "combobox", "aria-expanded": "true", "aria-controls": "palette-results", autocomplete: "off" });
  const results = el("ul", { class: "palette-results", id: "palette-results", role: "listbox" });
  let items = [];
  let shown = [];
  let selected = 0;
  let close;
  const go = (item) => { close(); location.hash = item.href; };
  const render = () => {
    const q = input.value.trim().toLowerCase();
    shown = items.filter((i) => !q || i.title.toLowerCase().includes(q) || i.kind.toLowerCase().includes(q)).slice(0, 30);
    selected = Math.min(selected, Math.max(shown.length - 1, 0));
    results.replaceChildren(...(shown.length ? shown.map((item, i) => el("li", {
      role: "option", id: `pal-${i}`, "aria-selected": String(i === selected),
      onclick: () => go(item), onmousemove: () => { if (selected !== i) { selected = i; render(); } },
    }, icon(item.ic), el("span", { class: "title" }, item.title), el("span", { class: "kind" }, item.kind)))
      : [el("li", { class: "palette-empty", role: "presentation" }, "No matches")]));
    input.setAttribute("aria-activedescendant", shown.length ? `pal-${selected}` : "");
    results.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  };
  input.addEventListener("input", () => { selected = 0; render(); });
  input.addEventListener("keydown", (e) => {
    if (e.nativeEvent?.isComposing || e.isComposing || e.keyCode === 229) return;
    if (e.key === "ArrowDown") { e.preventDefault(); selected = Math.min(selected + 1, shown.length - 1); render(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); selected = Math.max(selected - 1, 0); render(); }
    else if (e.key === "Enter" && shown[selected]) { e.preventDefault(); go(shown[selected]); }
  });
  close = openDialog("Jump to", () => [el("div", { class: "palette-input" }, icon("search"), input), results], "palette");
  document.querySelector("dialog.palette .dialog-head").classList.add("sr-only");
  document.querySelector("dialog.palette .dialog-body").style.cssText = "padding:0;gap:0";
  input.focus();
  results.replaceChildren(el("li", { class: "palette-empty", role: "presentation" }, "Loading…"));
  paletteItems().then((list) => { items = list; render(); });
}

document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPalette(); }
});

// ------------------------------------------------------------------ shared data

async function projectProgress(projects) {
  const results = await Promise.allSettled(projects.map((p) => api("GET", `/projects/${p.id}/tasks`)));
  const out = {};
  projects.forEach((p, i) => {
    const tasks = results[i].status === "fulfilled" ? results[i].value : [];
    const assignees = new Map();
    tasks.forEach((t) => { if (t.assigned_expert) assignees.set(t.assigned_expert.id, t.assigned_expert.name); });
    out[p.id] = {
      total: tasks.length,
      completed: tasks.filter((t) => t.status === "completed").length,
      assigned: tasks.filter((t) => t.status === "assigned").length,
      open: tasks.filter((t) => t.status === "open").length,
      assignees: [...assignees.values()],
    };
  });
  return out;
}

function avatarStack(names, max = 4) {
  if (!names.length) return el("span", { class: "muted small" }, "No one assigned");
  return el("span", { class: "avatar-stack", "aria-label": names.join(", ") },
    names.slice(0, max).map((n) => avatar(n, "sm")),
    names.length > max ? el("span", { class: "avatar sm" }, `+${names.length - max}`) : null);
}

// ------------------------------------------------------------------ views: overview

const PIPELINE = [
  ["submitted", "Submitted"],
  ["auto_qc_pending", "Autonomous QC"],
  ["human_review", "Human review"],
  ["needs_revision", "Revision"],
  ["approved", "Approved"],
];

function pipeline(byStatus) {
  const count = (s) => byStatus[s] || 0;
  const peak = Math.max(1, ...PIPELINE.map(([s]) => count(s)));
  return el("div", { class: "pipeline" },
    el("div", { class: "pipeline-track" },
      PIPELINE.map(([status, name], i) => {
        const n = count(status);
        const cls = status === "approved" && n ? "done" : n ? "active" : "";
        return el("div", { class: `gate ${cls}` },
          el("div", { class: "gate-well", "aria-hidden": "true" },
            el("span", { class: "gate-bar", style: `--h:${Math.round((n / peak) * 100)}%;--i:${i}` })),
          el("span", { class: "gate-count" }, n),
          el("span", { class: "gate-name" }, status === "approved" && n ? icon("check") : null, name));
      })),
    el("div", { class: "pipeline-exits" },
      el("span", {}, "Failed deterministic checks ", el("strong", {}, count("auto_check_failed"))),
      el("span", {}, "Rejected ", el("strong", {}, count("rejected")))));
}

function billingSplit(t) {
  const parts = [
    ["Paid", t.paid_cents, "var(--primary)"],
    ["Outstanding", t.outstanding_cents, "var(--warn)"],
    ["Not invoiced", t.metered_uninvoiced_cents, "var(--muted)"],
  ];
  const total = parts.reduce((sum, [, v]) => sum + (v || 0), 0);
  return el("div", { class: "stack" },
    el("div", { class: "split-bar", role: "img", "aria-label": parts.map(([n, v]) => `${n} ${money(v || 0)}`).join(", ") },
      total ? parts.filter(([, v]) => v > 0).map(([, v, c]) => el("span", { style: `flex:${v};background:${c}` })) : null),
    el("div", { class: "split-legend" }, parts.map(([n, , c]) => el("span", {}, el("i", { style: `background:${c}` }), n))));
}

async function viewOverview() {
  const [m, auditState, recon, projects, experts] = await Promise.all([
    api("GET", "/metrics"),
    api("GET", "/audit/verify"),
    api("GET", "/billing/reconciliation"),
    api("GET", "/projects"),
    api("GET", "/experts"),
  ]);
  const recent = projects.slice(-6).reverse();
  const progress = await projectProgress(recent);
  const t = recon.totals;
  const qualified = experts.filter((e) => e.status === "qualified").length;

  return [
    pageHead(`Good to see you, ${me.name.split(" ")[0]}`, "Pipeline health, active projects and billing position across every firm.", {
      actions: [el("a", { class: "button secondary", href: "#/review" }, icon("review"), "Review queue"), el("a", { class: "button", href: "#/projects" }, icon("projects"), "Projects")],
    }),
    el("div", { class: "stats" },
      stat("Submissions", m.total_submissions, "All time"),
      stat("Approval rate", m.approval_rate === null ? "—" : `${Math.round(m.approval_rate * 100)}%`, "Approved ÷ decided"),
      stat("Review backlog", m.human_review_backlog, "Awaiting a human reviewer", m.human_review_backlog > 0 ? "" : "ok"),
      stat("Uninvoiced usage", money(m.uninvoiced_usage_cents), "Metered, not yet billed")),
    el("div", { class: "row" },
      el("section", { class: "card wide", "aria-label": "QC pipeline" },
        cardHead("QC pipeline", "Where every submission sits right now."),
        pipeline(m.submissions_by_status || {})),
      card(cardHead("Controls", `QC model ${m.qc_model}`),
        kv([
          ["Audit chain", auditState.intact ? toneBadge("ok", `Intact · ${auditState.events} events`) : toneBadge("bad", "Broken")],
          ["Billing reconciliation", recon.all_clean ? toneBadge("ok", "Clean") : toneBadge("bad", "Exceptions")],
          ["Qualified experts", `${qualified} of ${experts.length}`],
        ]))),
    el("div", { class: "row" },
      el("section", { class: "card flush wide", "aria-label": "Recent projects" },
        el("div", { class: "card-head" }, el("h2", {}, "Recent projects"), el("a", { href: "#/projects", class: "small" }, "View all")),
        recent.length ? el("div", { class: "list" }, recent.map((p) => {
          const pr = progress[p.id];
          return el("a", { class: "list-item", href: `#/projects/${p.id}` },
            el("div", { class: "list-item-main" },
              el("p", {}, p.name),
              el("span", { class: "small" }, `${label(p.track)} · ${p.task_type.toUpperCase()} · ${pr.completed}/${pr.total} tasks complete`),
              progressBar(pr.completed, pr.total, `${p.name} progress`)),
            avatarStack(pr.assignees, 3));
        })) : empty("No projects yet", "Create a firm, then a project to start collecting data.")),
      card(cardHead("Billing", "Across all firms"), billingSplit(t), kv([
        ["Metered", money(t.metered_cents)],
        ["Metered, not invoiced", money(t.metered_uninvoiced_cents)],
        ["Invoiced", money(t.invoiced_cents)],
        ["Paid", money(t.paid_cents)],
        ["Outstanding", money(t.outstanding_cents)],
      ]))),
  ];
}

// ------------------------------------------------------------------ views: firms

async function viewFirms() {
  const firms = await api("GET", "/firms");
  const actions = isAdmin() ? [formButton("Add firm", {
    title: "Add a firm",
    intro: "Client organizations buy datasets and are billed for metered usage.",
    fields: [
      { name: "name", label: "Firm name", required: true, full: true },
      { name: "billing_email", label: "Billing email", type: "email", required: true },
      { name: "billing_mode", label: "Billing mode", type: "select", options: ["external", "stripe"], value: "external" },
      { name: "currency", label: "Currency", value: "usd" },
      { name: "external_reference", label: "PO / AP reference", hint: "Optional" },
    ],
    onSubmit: async (v) => { await api("POST", "/firms", v); toast("Firm created"); refresh(); },
  })] : [];
  return [
    pageHead("Firms", "Client organizations that buy datasets and are billed for usage.", { actions }),
    flushCard(plural(firms.length, "firm"), null, table([
      { label: "Name", render: (f) => el("a", { href: `#/firms/${f.id}`, class: "person" }, avatar(f.name), el("span", { class: "person-text" }, f.name, el("span", {}, f.billing_email))) },
      { label: "Billing mode", render: (f) => chip(label(f.billing_mode)) },
      { label: "Currency", render: (f) => f.currency.toUpperCase() },
      { label: "Reference", render: (f) => f.external_reference || el("span", { class: "muted" }, "—") },
    ], firms, "No firms yet", isAdmin() ? "Add your first client firm to get started." : undefined)),
  ];
}

async function viewFirm(firmId) {
  const manage = canManageFirm(firmId);
  const [firm, summary, invoices, usage, recon, members] = await Promise.all([
    api("GET", `/firms/${firmId}`),
    api("GET", `/firms/${firmId}/billing`),
    api("GET", `/firms/${firmId}/invoices`),
    api("GET", `/firms/${firmId}/usage`),
    api("GET", `/firms/${firmId}/reconciliation`),
    manage ? api("GET", `/firms/${firmId}/members`).catch(() => null) : Promise.resolve(null),
  ]);
  const cur = firm.currency;
  if (isInternal()) crumbs = [["#/firms", "Firms"], [null, firm.name]];

  const invoiceActions = (inv) => {
    const actions = [];
    if (inv.hosted_invoice_url) actions.push(el("a", { href: inv.hosted_invoice_url, target: "_blank", rel: "noopener noreferrer", class: "small" }, "View"));
    if (inv.mode === "stripe" && inv.status === "open") {
      actions.push(el("button", { type: "button", class: "small", onclick: async (e) => {
        e.currentTarget.disabled = true;
        const btn = e.currentTarget;
        try {
          const here = location.href;
          const res = await api("POST", `/invoices/${inv.id}/checkout`, { success_url: here, cancel_url: here });
          window.open(res.checkout_url, "_blank", "noopener");
        } catch (err) { toast(err.message, "bad"); } finally { btn.disabled = false; }
      } }, "Pay"));
    }
    if (isInternal() && inv.mode === "external" && inv.status === "issued_external") {
      actions.push(formButton("Record payment", {
        variant: "small secondary", iconName: null,
        intro: `Mark invoice ${inv.number || shortId(inv.id)} as paid.`,
        fields: [{ name: "reference", label: "Payment reference", required: true, placeholder: "Wire or check number", full: true }],
        onSubmit: async (v) => { await api("POST", `/invoices/${inv.id}/external-payment`, v); toast("Payment recorded"); refresh(); },
      }));
    }
    return actions.length ? el("div", { class: "actions" }, actions) : el("span", { class: "muted" }, "—");
  };

  const headActions = [];
  if (isInternal()) {
    const today = new Date().toISOString().slice(0, 10);
    headActions.push(formButton("Generate invoice", {
      variant: "secondary", iconName: "receipt",
      intro: "Bills all uninvoiced metered usage inside the period.",
      fields: [
        { name: "period_start", label: "Period start", type: "date", required: true, value: `${today.slice(0, 8)}01` },
        { name: "period_end", label: "Period end", type: "date", required: true, value: today },
      ],
      onSubmit: async (v) => {
        await api("POST", `/firms/${firmId}/invoices`, {
          period_start: new Date(`${v.period_start}T00:00:00Z`).toISOString(),
          period_end: new Date(`${v.period_end}T23:59:59Z`).toISOString(),
        });
        toast("Invoice generated");
        refresh();
      },
    }));
  }
  if (isAdmin()) {
    headActions.push(formButton("Set rate card", {
      iconName: null,
      intro: "Replaces the active unit price for this task type.",
      fields: [
        { name: "task_type", label: "Task type", type: "select", options: TASK_TYPES, required: true },
        { name: "unit_price", label: `Unit price (${cur.toUpperCase()})`, type: "number", min: 0.01, step: 0.01, required: true },
      ],
      onSubmit: async (v) => {
        await api("POST", `/firms/${firmId}/rate-cards`, { task_type: v.task_type, unit_price_cents: Math.round(v.unit_price * 100) });
        toast("Rate card saved");
      },
    }));
  }

  return [
    pageHead(firm.name, `${label(firm.billing_mode)} billing · ${firm.billing_email}`, { actions: headActions, chips: [chip(cur.toUpperCase()), firm.external_reference ? chip(`Ref ${firm.external_reference}`) : null] }),
    el("div", { class: "stats" },
      stat("Uninvoiced usage", money(summary.uninvoiced.amount_cents, cur)),
      stat("Outstanding", money(summary.outstanding_cents, cur)),
      stat("Invoices", invoices.length),
      stat("Reconciliation", recon.clean ? "Clean" : "Exceptions", null, recon.clean ? "ok" : "bad")),
    tabs([
      { id: "invoices", label: "Invoices", count: invoices.length, render: () => flushCard("Invoices", null, table([
        { label: "Number", render: (i) => i.number || idCell(i.id) },
        { label: "Status", render: (i) => badge(i.status) },
        { label: "Period", render: (i) => `${fmtDay(i.period_start)} – ${fmtDay(i.period_end)}` },
        { label: "Amount", num: true, render: (i) => money(i.subtotal_cents, i.currency) },
        { label: "Paid", render: (i) => fmtDay(i.paid_at) },
        { label: "", render: invoiceActions },
      ], invoices, "No invoices yet", "Invoices are generated from metered usage.")) },
      { id: "usage", label: "Usage", count: usage.length, render: () => flushCard("Metered usage", null, table([
        { label: "Date", render: (u) => fmtDate(u.created_at) },
        { label: "Kind", render: (u) => label(u.kind) },
        { label: "Task", render: (u) => idCell(u.task_id) },
        { label: "Qty", num: true, render: (u) => u.quantity },
        { label: "Unit", num: true, render: (u) => money(u.unit_price_cents, u.currency) },
        { label: "Amount", num: true, render: (u) => money(u.amount_cents, u.currency) },
        { label: "Invoiced", render: (u) => (u.invoice_id ? badge("approved", "Invoiced") : badge("pending", "Pending")) },
      ], usage, "No metered usage yet", "Usage is recorded when submissions are approved.")) },
      members ? { id: "members", label: "Members", count: members.length, render: () => firmMembers(firmId, members) } : null,
    ]),
  ];
}

function firmMembers(firmId, members) {
  const invite = formButton("Invite member", {
    intro: "Creates a client user in this firm and issues their API key.",
    fields: [
      { name: "name", label: "Name", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "firm_role", label: "Firm role", type: "select", options: FIRM_ROLES, value: "member", hint: "Members only see projects they are granted." },
    ],
    onSubmit: async (v, { body }) => {
      const res = await api("POST", `/firms/${firmId}/members`, v);
      body.replaceChildren(secretReveal(`Key for ${v.name}`, res.api_key, () => { body.closest("dialog").close(); refresh(); }));
      return true;
    },
  });
  return flushCard(plural(members.length, "member"), invite, table([
    { label: "Name", render: (m) => el("div", { class: "person" }, avatar(m.name), el("div", { class: "person-text" }, m.name, el("span", {}, m.email))) },
    { label: "Role", render: (m) => {
      if (m.user_id === me.id) return chip(label(m.firm_role));
      const select = el("select", { "aria-label": `Role for ${m.name}` }, FIRM_ROLES.map((r) => el("option", { value: r, selected: r === m.firm_role }, label(r))));
      select.addEventListener("change", async () => {
        try { await api("PATCH", `/firms/${firmId}/members/${m.user_id}`, { firm_role: select.value }); toast("Role updated"); }
        catch (err) { toast(err.message, "bad"); select.value = m.firm_role; }
      });
      return select;
    } },
    { label: "Status", render: (m) => (m.active ? badge("approved", "Active") : badge("rejected", "Revoked")) },
    { label: "", render: (m) => (m.user_id === me.id ? "" : el("button", { type: "button", class: "small danger", onclick: async () => {
      if (!confirm(`Remove ${m.name} from this firm?`)) return;
      try { await api("DELETE", `/firms/${firmId}/members/${m.user_id}`); toast("Member removed"); refresh(); } catch (err) { toast(err.message, "bad"); }
    } }, "Remove")) },
  ], members, "No members yet"));
}

// ------------------------------------------------------------------ views: experts

async function viewExperts() {
  const experts = await api("GET", "/experts");
  const expertOptions = experts.map((e) => ({ value: e.id, label: `${e.name} (${e.email})` }));
  const counts = experts.reduce((acc, e) => ({ ...acc, [e.status]: (acc[e.status] || 0) + 1 }), {});

  const search = el("input", { type: "search", placeholder: "Search by name, email or credential", "aria-label": "Search experts" });
  const statusFilter = el("select", { "aria-label": "Filter by status" },
    el("option", { value: "" }, "All statuses"),
    Object.keys(counts).map((s) => el("option", { value: s }, `${label(s)} (${counts[s]})`)));
  const tableSlot = el("div", {});
  const columns = [
    { label: "Expert", render: (e) => el("div", { class: "person" }, avatar(e.name), el("div", { class: "person-text" }, e.name, el("span", {}, e.email))) },
    { label: "Status", render: (e) => badge(e.status) },
    { label: "Credentials", render: (e) => ((e.credentials || []).length ? el("div", { class: "chips" }, e.credentials.map((c) => chip(c))) : el("span", { class: "muted" }, "—")) },
    { label: "Role", render: (e) => (e.is_reviewer ? chip("Reviewer") : el("span", { class: "muted" }, "Contributor")) },
    { label: "Quality", num: true, render: (e) => {
      const q = Math.max(0, Math.min(1, e.quality_score ?? 0));
      return el("div", { class: "meter" }, el("span", {}, q.toFixed(2)), progressBar(q * 100, 100, `Quality ${q.toFixed(2)}`));
    } },
    { label: "Approved", num: true, render: (e) => e.approved_count },
    { label: "Gold pass / fail", num: true, render: (e) => `${e.gold_pass_count} / ${e.gold_fail_count}` },
    { label: "Sampling", num: true, render: (e) => `${Math.round(e.human_review_sampling_rate * 100)}%` },
  ];
  const renderTable = () => {
    const q = search.value.trim().toLowerCase();
    const rows = experts.filter((e) => (!statusFilter.value || e.status === statusFilter.value)
      && (!q || [e.name, e.email, ...(e.credentials || [])].join(" ").toLowerCase().includes(q)));
    tableSlot.replaceChildren(table(columns, rows, experts.length ? "No experts match" : "No experts yet", experts.length ? "Try a different search or filter." : "Add an expert to start building your network."));
  };
  search.addEventListener("input", renderTable);
  statusFilter.addEventListener("change", renderTable);
  renderTable();

  return [
    pageHead("Experts", "Vetted contributors and reviewers. Experts must pass a track exam (85+) before they can be assigned work.", { actions: [
      experts.length ? formButton("Record exam", {
        variant: "secondary", iconName: null,
        fields: [
          { name: "expert_id", label: "Expert", type: "select", options: expertOptions, required: true, placeholder: "Select an expert", full: true },
          { name: "track", label: "Track", type: "select", options: TRACKS, required: true },
          { name: "exam_score", label: "Score (0–100)", type: "number", min: 0, max: 100, step: 0.1, required: true },
        ],
        onSubmit: async (v) => {
          const res = await api("POST", `/experts/${v.expert_id}/exams`, { track: v.track, exam_score: v.exam_score });
          toast(res.passed ? "Passed — expert qualified for this track" : "Recorded — below pass mark");
          refresh();
        },
      }) : null,
      formButton("Add expert", {
        fields: [
          { name: "name", label: "Name", required: true },
          { name: "email", label: "Email", type: "email", required: true },
          { name: "credentials", label: "Credentials", hint: "Comma separated, e.g. CPA, CFA", full: true },
          { name: "is_reviewer", label: "Can act as reviewer", type: "checkbox" },
        ],
        onSubmit: async (v) => {
          const credentials = (v.credentials || "").split(",").map((s) => s.trim()).filter(Boolean);
          await api("POST", "/experts", { name: v.name, email: v.email, credentials, is_reviewer: v.is_reviewer });
          toast("Expert created");
          refresh();
        },
      }),
    ].filter(Boolean) }),
    el("div", { class: "stats" },
      stat("Experts", experts.length),
      stat("Qualified", counts.qualified || 0, "Eligible for assignments", "ok"),
      stat("Reviewers", experts.filter((e) => e.is_reviewer).length),
      stat("Suspended", counts.suspended || 0, null, counts.suspended ? "bad" : "")),
    el("div", { class: "toolbar" }, el("div", { class: "search" }, icon("search"), search), statusFilter),
    el("section", { class: "card flush", "aria-label": "Experts" }, tableSlot),
  ];
}

// ------------------------------------------------------------------ views: projects

async function viewProjects() {
  const [projects, firms] = await Promise.all([
    api("GET", "/projects"),
    isInternal() ? api("GET", "/firms") : Promise.resolve([]),
  ]);
  const progress = await projectProgress(projects);
  const firmName = Object.fromEntries(firms.map((f) => [f.id, f.name]));

  const search = el("input", { type: "search", placeholder: "Search projects", "aria-label": "Search projects" });
  const trackFilter = el("select", { "aria-label": "Filter by track" }, el("option", { value: "" }, "All tracks"), TRACKS.map((t) => el("option", { value: t }, label(t))));
  const typeFilter = el("select", { "aria-label": "Filter by task type" }, el("option", { value: "" }, "All types"), TASK_TYPES.map((t) => el("option", { value: t }, t.toUpperCase())));
  const gridSlot = el("div", {});

  const projectCard = (p) => {
    const pr = progress[p.id];
    const pct = pr.total ? Math.round((pr.completed / pr.total) * 100) : 0;
    return el("a", { class: "card project-card", href: `#/projects/${p.id}` },
      el("div", { class: "chips" }, chip(label(p.track)), chip(p.task_type.toUpperCase())),
      el("div", {}, el("h3", {}, p.name), firmName[p.firm_id] ? el("p", { class: "muted small" }, firmName[p.firm_id]) : null),
      el("div", { class: "stack", style: "gap:.5rem" },
        el("div", { class: "project-meta" }, el("span", {}, el("strong", {}, `${pr.completed}`), ` of ${plural(pr.total, "task")} complete`), el("strong", {}, `${pct}%`)),
        progressBar(pr.completed, pr.total, `${p.name} progress`)),
      el("div", { class: "project-meta" },
        el("span", {}, `${pr.open} open · ${pr.assigned} in progress`),
        avatarStack(pr.assignees, 3)));
  };

  const render = () => {
    const q = search.value.trim().toLowerCase();
    const rows = projects.filter((p) => (!trackFilter.value || p.track === trackFilter.value)
      && (!typeFilter.value || p.task_type === typeFilter.value)
      && (!q || `${p.name} ${firmName[p.firm_id] || ""}`.toLowerCase().includes(q)));
    gridSlot.replaceChildren(rows.length ? el("div", { class: "grid" }, rows.map(projectCard))
      : card(null, empty(projects.length ? "No projects match" : "No projects yet", projects.length ? "Try a different search or filter." : isInternal() ? "Create a project to start assigning tasks." : "Projects shared with you appear here.")));
  };
  [search, trackFilter, typeFilter].forEach((n) => n.addEventListener(n === search ? "input" : "change", render));
  render();

  const actions = isInternal() ? [formButton("New project", {
    title: "Create a project",
    intro: "Each project belongs to a firm and produces one task type in one track.",
    fields: [
      { name: "name", label: "Project name", required: true, full: true },
      { name: "firm_id", label: "Firm", type: "select", required: true, placeholder: firms.length ? "Select a firm" : "Create a firm first", options: firms.map((f) => ({ value: f.id, label: f.name })), full: true },
      { name: "track", label: "Track", type: "select", options: TRACKS, required: true },
      { name: "task_type", label: "Task type", type: "select", options: TASK_TYPES, required: true },
      { name: "guidelines", label: "Guidelines for experts", type: "textarea", placeholder: "Scope, sourcing rules, tone, edge cases…" },
    ],
    onSubmit: async (v) => {
      const res = await api("POST", "/projects", v);
      toast("Project created");
      paletteCache = null;
      location.hash = `#/projects/${res.id}`;
    },
  })] : [];

  return [
    pageHead("Projects", "Dataset projects and their delivery progress.", { actions }),
    el("div", { class: "toolbar" }, el("div", { class: "search" }, icon("search"), search), trackFilter, typeFilter),
    gridSlot,
  ];
}

async function viewProject(projectId) {
  const projects = await api("GET", "/projects");
  const project = projects.find((p) => p.id === projectId);
  if (!project) throw new Error("Project not found");
  const manage = canManageFirm(project.firm_id);
  const [tasks, report, experts, members, firmMembers] = await Promise.all([
    api("GET", `/projects/${projectId}/tasks`),
    api("GET", `/projects/${projectId}/control-report`),
    isInternal() ? api("GET", "/experts") : Promise.resolve([]),
    manage ? api("GET", `/projects/${projectId}/members`).catch(() => null) : Promise.resolve(null),
    manage ? api("GET", `/firms/${project.firm_id}/members`).catch(() => []) : Promise.resolve([]),
  ]);
  crumbs = [["#/projects", "Projects"], [null, project.name]];
  const qualified = experts.filter((e) => e.status === "qualified");
  const completed = tasks.filter((t) => t.status === "completed").length;

  const assignControl = (t) => {
    if (!isInternal() || t.status === "completed") return null;
    const select = el("select", { "aria-label": `Assign task ${shortId(t.id)}` },
      el("option", { value: "" }, t.assigned_expert ? `Reassign from ${t.assigned_expert.name}` : "Assign expert…"),
      qualified.filter((e) => e.id !== t.assigned_to).map((e) => el("option", { value: e.id }, e.name)));
    select.addEventListener("change", async () => {
      if (!select.value) return;
      select.disabled = true;
      try { await api("POST", `/tasks/${t.id}/assign/${select.value}`); toast("Task assigned"); refresh(); }
      catch (err) { toast(err.message, "bad"); select.value = ""; select.disabled = false; }
    });
    return select;
  };

  const taskCard = (t) => el("article", { class: "task-card" },
    el("p", { title: t.prompt }, t.prompt),
    el("div", { class: "task-card-foot" },
      el("div", { class: "chips" }, idCell(t.id), t.is_gold ? chip("Gold", "gold") : null),
      t.assigned_expert ? el("span", { class: "person small" }, avatar(t.assigned_expert.name, "sm"), t.assigned_expert.name) : null),
    assignControl(t));

  const COLUMNS = [["open", "Open", ""], ["assigned", "In progress", "info"], ["completed", "Completed", "ok"]];
  const board = () => el("div", { class: "board" }, COLUMNS.map(([status, name, tone]) => {
    const items = tasks.filter((t) => t.status === status);
    return el("section", { class: "column", "aria-label": name },
      el("div", { class: "column-head" }, el("h3", {}, el("span", { class: `dot ${tone}` }), name), el("span", { class: "chip" }, items.length)),
      el("div", { class: "column-body" }, items.length ? items.map(taskCard) : empty("No tasks")));
  }));

  const list = () => flushCard(plural(tasks.length, "task"), null, table([
    { label: "Prompt", truncate: true, render: (t) => el("span", { title: t.prompt }, t.prompt) },
    { label: "Status", render: (t) => badge(t.status) },
    ...(isInternal() ? [{ label: "Gold", render: (t) => (t.is_gold ? chip("Gold", "gold") : "") }] : []),
    { label: "Assignee", render: (t) => (t.assigned_expert ? el("span", { class: "person" }, avatar(t.assigned_expert.name, "sm"), t.assigned_expert.name) : el("span", { class: "muted" }, "Unassigned")) },
    { label: "Created", render: (t) => el("span", { class: "muted", title: fmtDate(t.created_at) }, ago(t.created_at)) },
  ], tasks, "No tasks yet", isInternal() ? "Add the first task to this project." : undefined));

  const controls = () => {
    const blocks = [card(cardHead("Control report", "Must be clean before data can be released."), kv([
      ["Audit chain", report.audit_chain_intact ? toneBadge("ok", `Intact · ${report.audit_chain_length} events`) : toneBadge("bad", "Broken")],
      ["Approved records", report.approved_records],
      ["Tasks without an approved submission", report.tasks_without_approved_submission.length],
      ["Approved without review evidence", report.approved_without_review_evidence.length],
      ["Release check", report.clean ? toneBadge("ok", "Clean") : toneBadge("warn", "Not ready")],
    ]))];
    if (isInternal()) {
      const exportSlot = el("div", { class: "stack", style: "gap:.75rem" });
      exportSlot.append(el("div", { class: "actions" }, el("button", { type: "button", onclick: async (e) => {
        e.currentTarget.disabled = true;
        const btn = e.currentTarget;
        try {
          const res = await api("POST", `/projects/${projectId}/exports`);
          exportSlot.replaceChildren(
            el("p", {}, "Export batch ", idCell(res.batch_id), " requested ", badge(res.status)),
            el("p", { class: "muted small" }, "Dual control: a different internal user must approve the release."),
            el("div", { class: "actions" }, el("button", { type: "button", class: "secondary", onclick: () => approveExport(res.batch_id) }, "Approve as me")));
        } catch (err) { toast(err.message, "bad"); btn.disabled = false; }
      } }, icon("send"), "Request export")));
      blocks.push(card(cardHead("Release", "Exports need a clean control report and approval by a second person."),
        exportSlot,
        el("details", { class: "disclosure" }, el("summary", {}, "Approve a batch requested by someone else"),
          form({ submitLabel: "Approve batch", fields: [{ name: "batch_id", label: "Batch ID", required: true, full: true }], onSubmit: (v) => approveExport(v.batch_id) }))));
    }
    return el("div", { class: "row" }, blocks);
  };

  const team = () => {
    const granted = new Set(members.map((m) => m.user_id));
    const candidates = firmMembers.filter((m) => !granted.has(m.user_id) && m.firm_role === "member" && m.active);
    const grant = candidates.length ? formButton("Grant access", {
      intro: "Firm owners and admins already see every project. Grant members access one project at a time.",
      fields: [{ name: "user_id", label: "Firm member", type: "select", required: true, placeholder: "Select a member", options: candidates.map((m) => ({ value: m.user_id, label: `${m.name} (${m.email})` })), full: true }],
      onSubmit: async (v) => { await api("POST", `/projects/${projectId}/members`, v); toast("Access granted"); refresh(); },
    }) : null;
    return flushCard("Project access", grant, table([
      { label: "Member", render: (m) => el("div", { class: "person" }, avatar(m.name), el("div", { class: "person-text" }, m.name, el("span", {}, m.email))) },
      { label: "", render: (m) => el("button", { type: "button", class: "small danger", onclick: async () => {
        if (!confirm(`Revoke ${m.name}'s access to this project?`)) return;
        try { await api("DELETE", `/projects/${projectId}/members/${m.user_id}`); toast("Access revoked"); refresh(); } catch (err) { toast(err.message, "bad"); }
      } }, "Revoke") },
    ], members, "No member-level access granted", "Owners and admins of the firm can always see this project."));
  };

  const actions = isInternal() ? [formButton("Add task", {
    title: "Add a task",
    fields: [
      { name: "prompt", label: "Prompt", type: "textarea", required: true, placeholder: "The question or instruction the expert answers" },
      { name: "context", label: "Context (JSON)", type: "json", value: {}, hint: "Source documents, figures, constraints" },
      { name: "is_gold", label: "Gold (honeypot) task — scored blind against a known answer", type: "checkbox" },
      { name: "gold_answer", label: "Gold answer (JSON)", type: "json", hint: "Required for gold tasks. Never shown to experts." },
    ],
    onSubmit: async (v) => {
      await api("POST", `/projects/${projectId}/tasks`, { prompt: v.prompt, context: v.context || {}, is_gold: v.is_gold, gold_answer: v.gold_answer ?? null });
      toast("Task created");
      refresh();
    },
  })] : [];

  return [
    pageHead(project.name, null, { actions, chips: [chip(label(project.track)), chip(project.task_type.toUpperCase()), report.clean ? toneBadge("ok", "Release ready") : toneBadge("warn", "Not release ready")] }),
    el("div", { class: "stats" },
      stat("Tasks", tasks.length, `${completed} completed`),
      stat("Progress", `${tasks.length ? Math.round((completed / tasks.length) * 100) : 0}%`, null),
      stat("Approved records", report.approved_records),
      stat("Awaiting approval", report.tasks_without_approved_submission.length)),
    tabs([
      { id: "board", label: "Board", render: board },
      { id: "list", label: "List", count: tasks.length, render: list },
      { id: "controls", label: "Controls & release", render: controls },
      members ? { id: "team", label: "Access", count: members.length, render: team } : null,
    ]),
  ];
}

async function approveExport(batchId) {
  try {
    const res = await api("POST", `/exports/${batchId}/approve`, { approved_by: me.id });
    toast(`Export ${label(res.status).toLowerCase()}`);
    refresh();
  } catch (err) { toast(err.message, "bad"); throw err; }
}

// ------------------------------------------------------------------ views: review

async function viewReviewQueue() {
  const queue = await api("GET", "/review-queue");
  const sampled = queue.filter((s) => s.sampled).length;
  return [
    pageHead("Review queue", "Submissions sampled or escalated for human review. Author identity is withheld from reviewers."),
    el("div", { class: "stats" },
      stat("Awaiting review", queue.length, null, queue.length ? "" : "ok"),
      stat("Random sample", sampled, "Quality assurance draw"),
      stat("Escalated by QC", queue.length - sampled, "Gray-zone scores")),
    el("section", { class: "card flush", "aria-label": "Queue" },
      el("div", { class: "card-head" }, el("h2", {}, "Oldest first")),
      queue.length ? el("div", { class: "list" }, queue.map((s) => el("a", { class: "list-item", href: `#/review/${s.submission_id}` },
        el("span", { class: "avatar", "aria-hidden": "true" }, icon("review")),
        el("div", { class: "list-item-main" },
          el("p", {}, `Submission ${shortId(s.submission_id)}`),
          el("span", { class: "small" }, `Task ${shortId(s.task_id)} · submitted ${ago(s.created_at)}`)),
        s.sampled ? chip("Random sample") : badge("human_review", "Escalated"),
        el("span", { class: "button small secondary" }, "Review", icon("arrow")))))
        : empty("The queue is clear", "New submissions that need a human will appear here.")),
  ];
}

async function viewSubmission(submissionId) {
  const sub = await api("GET", `/submissions/${submissionId}`);
  const [task, experts] = await Promise.all([
    api("GET", `/tasks/${sub.task_id}`),
    isInternal() ? api("GET", "/experts") : Promise.resolve([]),
  ]);
  crumbs = [["#/review", "Review queue"], [null, `Submission ${shortId(sub.id)}`]];
  const reviewers = experts.filter((e) => e.is_reviewer && e.status === "qualified" && e.id !== sub.expert_id);
  const reviewerField = me.role === "reviewer"
    ? []
    : [{ name: "reviewer_id", label: "Review as", type: "select", required: true, placeholder: "Select a reviewer", options: reviewers.map((e) => ({ value: e.id, label: e.name })), full: true }];

  const left = el("div", { class: "stack wide" },
    card(cardHead("Task prompt", `Task ${shortId(task.id)}`), el("p", { class: "text-pretty" }, task.prompt),
      Object.keys(task.context || {}).length ? el("details", { class: "disclosure", open: true }, el("summary", {}, "Context"), el("pre", {}, JSON.stringify(task.context, null, 2))) : null),
    card(cardHead("Automated reviews", "Deterministic validators and autonomous QC run before a human sees the work."),
      sub.reviews.length ? sub.reviews.map((r) => el("div", { class: "review-block" },
        el("div", { class: "card-head" }, el("h3", {}, label(r.kind)),
          el("div", { class: "actions" }, badge(r.verdict), r.overall_score != null ? chip(`Score ${Number(r.overall_score).toFixed(2)}`) : null)),
        r.detail ? el("details", { class: "disclosure" }, el("summary", {}, "Detail"), el("pre", {}, JSON.stringify(r.detail, null, 2))) : null))
        : empty("No reviews yet")));

  let right;
  if (sub.status !== "human_review") {
    right = card("Decision", el("p", { class: "muted" }, "This submission is not awaiting human review."), el("p", {}, "Current status ", badge(sub.status)));
  } else if ((me.role === "reviewer" && !me.expert_id) || (me.role !== "reviewer" && reviewers.length === 0)) {
    right = card("Your review", empty("No qualified reviewer available", "A qualified reviewer other than the author must record this decision."));
  } else {
    right = card(cardHead("Your review", "Your verdict updates the expert's quality score."), form({
      submitLabel: "Submit review",
      submitIcon: "check",
      fields: [
        ...reviewerField,
        { name: "verdict", label: "Verdict", type: "radio", required: true, options: [{ value: "pass", label: "Pass" }, { value: "revise", label: "Needs revision" }, { value: "fail", label: "Fail" }] },
        { name: "comments", label: "Comments", type: "textarea", placeholder: "What should the expert keep or change?" },
        { name: "criterion_scores", label: "Criterion scores (JSON, optional)", type: "json", rows: 3, hint: 'e.g. [{"criterion": "accuracy", "score": 4}]' },
      ],
      onSubmit: async (v) => {
        if (!v.verdict) throw new Error("Choose a verdict");
        const res = await api("POST", `/submissions/${submissionId}/human-review`, {
          reviewer_id: v.reviewer_id || me.expert_id,
          verdict: v.verdict,
          comments: v.comments || "",
          criterion_scores: v.criterion_scores ?? null,
        });
        toast(`Review recorded — submission ${label(res.submission_status).toLowerCase()}`);
        location.hash = "#/review";
      },
    }));
  }

  return [
    pageHead(`Submission ${shortId(sub.id)}`, null, { chips: [badge(sub.status), chip(`Version ${sub.version}`), sub.sampled_for_human_review ? chip("Random sample") : null] }),
    el("div", { class: "row" }, left, el("div", { class: "stack" }, right)),
  ];
}

// ------------------------------------------------------------------ views: expert work

async function viewMyTasks() {
  const tasks = await api("GET", "/my/tasks");
  const todo = tasks.filter((t) => t.status !== "completed");
  const done = tasks.filter((t) => t.status === "completed");
  const item = (t) => el("a", { class: "list-item", href: `#/my-tasks/${t.id}` },
    el("div", { class: "list-item-main" },
      el("p", {}, t.prompt),
      el("span", { class: "small" }, `${t.project_name} · ${label(t.track)} · ${t.task_type.toUpperCase()}`)),
    badge(t.status),
    icon("chevron"));
  return [
    pageHead("My tasks", me.expert_id ? "Work assigned to you. Open a task to write and submit your answer." : "Your account is not linked to an expert record, so no tasks can be assigned to you."),
    el("div", { class: "stats" },
      stat("To do", todo.length),
      stat("Completed", done.length, null, done.length ? "ok" : ""),
      stat("Projects", new Set(tasks.map((t) => t.project_id)).size)),
    tabs([
      { id: "todo", label: "To do", count: todo.length, render: () => el("section", { class: "card flush", "aria-label": "To do" },
        todo.length ? el("div", { class: "list" }, todo.map(item)) : empty("You're all caught up", "New assignments will show up here.")) },
      { id: "done", label: "Completed", count: done.length, render: () => el("section", { class: "card flush", "aria-label": "Completed" },
        done.length ? el("div", { class: "list" }, done.map(item)) : empty("Nothing completed yet")) },
    ]),
  ];
}

async function viewMyTask(taskId) {
  const tasks = await api("GET", "/my/tasks");
  const task = tasks.find((t) => t.id === taskId);
  if (!task) throw new Error("Task not found or not assigned to you");
  crumbs = [["#/my-tasks", "My tasks"], [null, `Task ${shortId(task.id)}`]];
  const template = CONTENT_TEMPLATES[task.task_type];
  const result = el("div", { class: "stack", style: "gap:.75rem" });

  const textKeys = template ? Object.keys(template).filter((k) => k !== "citations") : [];
  const fields = template
    ? [
      ...textKeys.map((k, i) => ({ name: k, label: label(k), type: "textarea", required: true, rows: i === 0 ? 9 : 4, counter: i === 0 ? MIN_MAIN_TEXT : undefined })),
      { name: "citations", label: "Citations", type: "textarea", rows: 3, placeholder: "ASC 606-10-25-1\nIAS 16.30", hint: "One source per line" },
    ]
    : [{ name: "content", label: "Content (JSON)", type: "json", required: true, rows: 14, value: {} }];

  const submitForm = form({
    submitLabel: "Submit for review",
    submitIcon: "send",
    resetOnSuccess: false,
    fields,
    onSubmit: async (v) => {
      const content = template
        ? { ...Object.fromEntries(textKeys.map((k) => [k, v[k] || ""])), citations: (v.citations || "").split("\n").map((s) => s.trim()).filter(Boolean) }
        : v.content;
      const sub = await api("POST", `/tasks/${taskId}/submissions`, { expert_id: me.expert_id, content });
      result.replaceChildren(
        el("p", {}, "Submitted. Status ", badge(sub.status)),
        sub.reviews.map((r) => el("div", { class: "review-block" },
          el("div", { class: "card-head" }, el("h3", {}, label(r.kind)), badge(r.verdict)),
          r.detail ? el("details", { class: "disclosure" }, el("summary", {}, "Detail"), el("pre", {}, JSON.stringify(r.detail, null, 2))) : null)));
      toast("Submission received");
    },
  });

  return [
    pageHead(task.project_name, null, { chips: [chip(label(task.track)), chip(task.task_type.toUpperCase()), badge(task.status)] }),
    el("div", { class: "row" },
      el("div", { class: "stack" },
        card("Prompt", el("p", { class: "text-pretty" }, task.prompt),
          Object.keys(task.context || {}).length ? el("details", { class: "disclosure", open: true }, el("summary", {}, "Context"), el("pre", {}, JSON.stringify(task.context, null, 2))) : null),
        task.guidelines ? card("Project guidelines", el("p", { class: "text-pretty", style: "white-space:pre-line" }, task.guidelines)) : null),
      el("section", { class: "card wide", "aria-label": "Your submission" },
        cardHead("Your submission", `Write at least ${MIN_MAIN_TEXT} characters in the main answer and cite your sources.`),
        submitForm,
        result)),
  ];
}

// ------------------------------------------------------------------ views: users

async function viewUsers() {
  const [users, firms, experts] = await Promise.all([api("GET", "/users"), api("GET", "/firms"), api("GET", "/experts")]);
  const firmName = Object.fromEntries(firms.map((f) => [f.id, f.name]));
  const expertName = Object.fromEntries(experts.map((e) => [e.id, e.name]));
  const invite = formButton("Invite user", {
    intro: "Client users must belong to a firm. Reviewers and experts must be linked to an expert record.",
    fields: [
      { name: "name", label: "Name", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "role", label: "Role", type: "select", required: true, options: ROLES, full: true },
      { name: "firm_id", label: "Firm", type: "select", placeholder: "None", options: firms.map((f) => ({ value: f.id, label: f.name })) },
      { name: "expert_id", label: "Expert record", type: "select", placeholder: "None", options: experts.map((e) => ({ value: e.id, label: e.name })) },
    ],
    onSubmit: async (v, { body }) => {
      const res = await api("POST", "/users", { ...v, firm_id: v.firm_id || null, expert_id: v.expert_id || null });
      body.replaceChildren(secretReveal(`Key for ${v.name}`, res.api_key, () => { body.closest("dialog").close(); refresh(); }));
      return true;
    },
  });
  const active = users.filter((u) => u.active).length;
  return [
    pageHead("Users & keys", "People who can sign in. Each user gets one API key, shown once at creation.", { actions: [invite] }),
    el("div", { class: "stats" }, stat("Users", users.length), stat("Active", active, null, "ok"), stat("Revoked", users.length - active)),
    flushCard(plural(users.length, "user"), null, table([
      { label: "Name", render: (u) => el("div", { class: "person" }, avatar(u.name), el("div", { class: "person-text" }, u.name, el("span", {}, u.email))) },
      { label: "Role", render: (u) => chip(label(u.role)) },
      { label: "Linked to", render: (u) => firmName[u.firm_id] || expertName[u.expert_id] || el("span", { class: "muted" }, "—") },
      { label: "Status", render: (u) => (u.active ? badge("approved", "Active") : badge("rejected", "Revoked")) },
      { label: "", render: (u) => (u.active && u.id !== me.id ? el("button", { type: "button", class: "small danger", onclick: async () => {
        if (!confirm(`Revoke access for ${u.name}? Their API keys stop working immediately.`)) return;
        try { await api("POST", `/users/${u.id}/revoke`); toast("Access revoked"); refresh(); } catch (err) { toast(err.message, "bad"); }
      } }, "Revoke") : "") },
    ], users)),
  ];
}

// ------------------------------------------------------------------ boot

window.addEventListener("hashchange", route);

(async function boot() {
  if (!sessionStorage.getItem(KEY_STORAGE)) return renderSignIn();
  try {
    me = await api("GET", "/me");
    route();
  } catch {
    sessionStorage.removeItem(KEY_STORAGE);
    renderSignIn();
  }
})();
