var $t = Object.defineProperty;
var bt = (r, t, e) => t in r ? $t(r, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : r[t] = e;
var E = (r, t, e) => bt(r, typeof t != "symbol" ? t + "" : t, e);
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const z = globalThis, Q = z.ShadowRoot && (z.ShadyCSS === void 0 || z.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, F = Symbol(), K = /* @__PURE__ */ new WeakMap();
let ht = class {
  constructor(t, e, s) {
    if (this._$cssResult$ = !0, s !== F) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (Q && t === void 0) {
      const s = e !== void 0 && e.length === 1;
      s && (t = K.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), s && K.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const mt = (r) => new ht(typeof r == "string" ? r : r + "", void 0, F), gt = (r, ...t) => {
  const e = r.length === 1 ? r[0] : t.reduce((s, i, o) => s + ((n) => {
    if (n._$cssResult$ === !0) return n.cssText;
    if (typeof n == "number") return n;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + n + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(i) + r[o + 1], r[0]);
  return new ht(e, r, F);
}, yt = (r, t) => {
  if (Q) r.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const s = document.createElement("style"), i = z.litNonce;
    i !== void 0 && s.setAttribute("nonce", i), s.textContent = e.cssText, r.appendChild(s);
  }
}, Z = Q ? (r) => r : (r) => r instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const s of t.cssRules) e += s.cssText;
  return mt(e);
})(r) : r;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: vt, defineProperty: At, getOwnPropertyDescriptor: Et, getOwnPropertyNames: St, getOwnPropertySymbols: wt, getPrototypeOf: xt } = Object, m = globalThis, Y = m.trustedTypes, Ct = Y ? Y.emptyScript : "", L = m.reactiveElementPolyfillSupport, P = (r, t) => r, B = { toAttribute(r, t) {
  switch (t) {
    case Boolean:
      r = r ? Ct : null;
      break;
    case Object:
    case Array:
      r = r == null ? r : JSON.stringify(r);
  }
  return r;
}, fromAttribute(r, t) {
  let e = r;
  switch (t) {
    case Boolean:
      e = r !== null;
      break;
    case Number:
      e = r === null ? null : Number(r);
      break;
    case Object:
    case Array:
      try {
        e = JSON.parse(r);
      } catch {
        e = null;
      }
  }
  return e;
} }, lt = (r, t) => !vt(r, t), X = { attribute: !0, type: String, converter: B, reflect: !1, useDefault: !1, hasChanged: lt };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), m.litPropertyMetadata ?? (m.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let S = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = X) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const s = Symbol(), i = this.getPropertyDescriptor(t, s, e);
      i !== void 0 && At(this.prototype, t, i);
    }
  }
  static getPropertyDescriptor(t, e, s) {
    const { get: i, set: o } = Et(this.prototype, t) ?? { get() {
      return this[e];
    }, set(n) {
      this[e] = n;
    } };
    return { get: i, set(n) {
      const h = i == null ? void 0 : i.call(this);
      o == null || o.call(this, n), this.requestUpdate(t, h, s);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? X;
  }
  static _$Ei() {
    if (this.hasOwnProperty(P("elementProperties"))) return;
    const t = xt(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(P("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(P("properties"))) {
      const e = this.properties, s = [...St(e), ...wt(e)];
      for (const i of s) this.createProperty(i, e[i]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const e = litPropertyMetadata.get(t);
      if (e !== void 0) for (const [s, i] of e) this.elementProperties.set(s, i);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [e, s] of this.elementProperties) {
      const i = this._$Eu(e, s);
      i !== void 0 && this._$Eh.set(i, e);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const e = [];
    if (Array.isArray(t)) {
      const s = new Set(t.flat(1 / 0).reverse());
      for (const i of s) e.unshift(Z(i));
    } else t !== void 0 && e.push(Z(t));
    return e;
  }
  static _$Eu(t, e) {
    const s = e.attribute;
    return s === !1 ? void 0 : typeof s == "string" ? s : typeof t == "string" ? t.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var t;
    this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (t = this.constructor.l) == null || t.forEach((e) => e(this));
  }
  addController(t) {
    var e;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t), this.renderRoot !== void 0 && this.isConnected && ((e = t.hostConnected) == null || e.call(t));
  }
  removeController(t) {
    var e;
    (e = this._$EO) == null || e.delete(t);
  }
  _$E_() {
    const t = /* @__PURE__ */ new Map(), e = this.constructor.elementProperties;
    for (const s of e.keys()) this.hasOwnProperty(s) && (t.set(s, this[s]), delete this[s]);
    t.size > 0 && (this._$Ep = t);
  }
  createRenderRoot() {
    const t = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return yt(t, this.constructor.elementStyles), t;
  }
  connectedCallback() {
    var t;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (t = this._$EO) == null || t.forEach((e) => {
      var s;
      return (s = e.hostConnected) == null ? void 0 : s.call(e);
    });
  }
  enableUpdating(t) {
  }
  disconnectedCallback() {
    var t;
    (t = this._$EO) == null || t.forEach((e) => {
      var s;
      return (s = e.hostDisconnected) == null ? void 0 : s.call(e);
    });
  }
  attributeChangedCallback(t, e, s) {
    this._$AK(t, s);
  }
  _$ET(t, e) {
    var o;
    const s = this.constructor.elementProperties.get(t), i = this.constructor._$Eu(t, s);
    if (i !== void 0 && s.reflect === !0) {
      const n = (((o = s.converter) == null ? void 0 : o.toAttribute) !== void 0 ? s.converter : B).toAttribute(e, s.type);
      this._$Em = t, n == null ? this.removeAttribute(i) : this.setAttribute(i, n), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var o, n;
    const s = this.constructor, i = s._$Eh.get(t);
    if (i !== void 0 && this._$Em !== i) {
      const h = s.getPropertyOptions(i), a = typeof h.converter == "function" ? { fromAttribute: h.converter } : ((o = h.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? h.converter : B;
      this._$Em = i;
      const l = a.fromAttribute(e, h.type);
      this[i] = l ?? ((n = this._$Ej) == null ? void 0 : n.get(i)) ?? l, this._$Em = null;
    }
  }
  requestUpdate(t, e, s, i = !1, o) {
    var n;
    if (t !== void 0) {
      const h = this.constructor;
      if (i === !1 && (o = this[t]), s ?? (s = h.getPropertyOptions(t)), !((s.hasChanged ?? lt)(o, e) || s.useDefault && s.reflect && o === ((n = this._$Ej) == null ? void 0 : n.get(t)) && !this.hasAttribute(h._$Eu(t, s)))) return;
      this.C(t, e, s);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: s, reflect: i, wrapped: o }, n) {
    s && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t) && (this._$Ej.set(t, n ?? e ?? this[t]), o !== !0 || n !== void 0) || (this._$AL.has(t) || (this.hasUpdated || s || (e = void 0), this._$AL.set(t, e)), i === !0 && this._$Em !== t && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (e) {
      Promise.reject(e);
    }
    const t = this.scheduleUpdate();
    return t != null && await t, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var s;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [o, n] of this._$Ep) this[o] = n;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [o, n] of i) {
        const { wrapped: h } = n, a = this[o];
        h !== !0 || this._$AL.has(o) || a === void 0 || this.C(o, void 0, n, a);
      }
    }
    let t = !1;
    const e = this._$AL;
    try {
      t = this.shouldUpdate(e), t ? (this.willUpdate(e), (s = this._$EO) == null || s.forEach((i) => {
        var o;
        return (o = i.hostUpdate) == null ? void 0 : o.call(i);
      }), this.update(e)) : this._$EM();
    } catch (i) {
      throw t = !1, this._$EM(), i;
    }
    t && this._$AE(e);
  }
  willUpdate(t) {
  }
  _$AE(t) {
    var e;
    (e = this._$EO) == null || e.forEach((s) => {
      var i;
      return (i = s.hostUpdated) == null ? void 0 : i.call(s);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(t)), this.updated(t);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t) {
    return !0;
  }
  update(t) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((e) => this._$ET(e, this[e]))), this._$EM();
  }
  updated(t) {
  }
  firstUpdated(t) {
  }
};
S.elementStyles = [], S.shadowRootOptions = { mode: "open" }, S[P("elementProperties")] = /* @__PURE__ */ new Map(), S[P("finalized")] = /* @__PURE__ */ new Map(), L == null || L({ ReactiveElement: S }), (m.reactiveElementVersions ?? (m.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const N = globalThis, tt = (r) => r, D = N.trustedTypes, et = D ? D.createPolicy("lit-html", { createHTML: (r) => r }) : void 0, ct = "$lit$", b = `lit$${Math.random().toFixed(9).slice(2)}$`, dt = "?" + b, Tt = `<${dt}>`, A = document, O = () => A.createComment(""), k = (r) => r === null || typeof r != "object" && typeof r != "function", G = Array.isArray, Pt = (r) => G(r) || typeof (r == null ? void 0 : r[Symbol.iterator]) == "function", q = `[ 	
\f\r]`, T = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, st = /-->/g, it = />/g, g = RegExp(`>|${q}(?:([^\\s"'>=/]+)(${q}*=${q}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), rt = /'/g, ot = /"/g, ut = /^(?:script|style|textarea|title)$/i, Nt = (r) => (t, ...e) => ({ _$litType$: r, strings: t, values: e }), p = Nt(1), w = Symbol.for("lit-noChange"), d = Symbol.for("lit-nothing"), nt = /* @__PURE__ */ new WeakMap(), y = A.createTreeWalker(A, 129);
function pt(r, t) {
  if (!G(r) || !r.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return et !== void 0 ? et.createHTML(t) : t;
}
const Mt = (r, t) => {
  const e = r.length - 1, s = [];
  let i, o = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", n = T;
  for (let h = 0; h < e; h++) {
    const a = r[h];
    let l, u, c = -1, _ = 0;
    for (; _ < a.length && (n.lastIndex = _, u = n.exec(a), u !== null); ) _ = n.lastIndex, n === T ? u[1] === "!--" ? n = st : u[1] !== void 0 ? n = it : u[2] !== void 0 ? (ut.test(u[2]) && (i = RegExp("</" + u[2], "g")), n = g) : u[3] !== void 0 && (n = g) : n === g ? u[0] === ">" ? (n = i ?? T, c = -1) : u[1] === void 0 ? c = -2 : (c = n.lastIndex - u[2].length, l = u[1], n = u[3] === void 0 ? g : u[3] === '"' ? ot : rt) : n === ot || n === rt ? n = g : n === st || n === it ? n = T : (n = g, i = void 0);
    const $ = n === g && r[h + 1].startsWith("/>") ? " " : "";
    o += n === T ? a + Tt : c >= 0 ? (s.push(l), a.slice(0, c) + ct + a.slice(c) + b + $) : a + b + (c === -2 ? h : $);
  }
  return [pt(r, o + (r[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), s];
};
class U {
  constructor({ strings: t, _$litType$: e }, s) {
    let i;
    this.parts = [];
    let o = 0, n = 0;
    const h = t.length - 1, a = this.parts, [l, u] = Mt(t, e);
    if (this.el = U.createElement(l, s), y.currentNode = this.el.content, e === 2 || e === 3) {
      const c = this.el.content.firstChild;
      c.replaceWith(...c.childNodes);
    }
    for (; (i = y.nextNode()) !== null && a.length < h; ) {
      if (i.nodeType === 1) {
        if (i.hasAttributes()) for (const c of i.getAttributeNames()) if (c.endsWith(ct)) {
          const _ = u[n++], $ = i.getAttribute(c).split(b), R = /([.?@])?(.*)/.exec(_);
          a.push({ type: 1, index: o, name: R[2], strings: $, ctor: R[1] === "." ? kt : R[1] === "?" ? Ut : R[1] === "@" ? jt : I }), i.removeAttribute(c);
        } else c.startsWith(b) && (a.push({ type: 6, index: o }), i.removeAttribute(c));
        if (ut.test(i.tagName)) {
          const c = i.textContent.split(b), _ = c.length - 1;
          if (_ > 0) {
            i.textContent = D ? D.emptyScript : "";
            for (let $ = 0; $ < _; $++) i.append(c[$], O()), y.nextNode(), a.push({ type: 2, index: ++o });
            i.append(c[_], O());
          }
        }
      } else if (i.nodeType === 8) if (i.data === dt) a.push({ type: 2, index: o });
      else {
        let c = -1;
        for (; (c = i.data.indexOf(b, c + 1)) !== -1; ) a.push({ type: 7, index: o }), c += b.length - 1;
      }
      o++;
    }
  }
  static createElement(t, e) {
    const s = A.createElement("template");
    return s.innerHTML = t, s;
  }
}
function x(r, t, e = r, s) {
  var n, h;
  if (t === w) return t;
  let i = s !== void 0 ? (n = e._$Co) == null ? void 0 : n[s] : e._$Cl;
  const o = k(t) ? void 0 : t._$litDirective$;
  return (i == null ? void 0 : i.constructor) !== o && ((h = i == null ? void 0 : i._$AO) == null || h.call(i, !1), o === void 0 ? i = void 0 : (i = new o(r), i._$AT(r, e, s)), s !== void 0 ? (e._$Co ?? (e._$Co = []))[s] = i : e._$Cl = i), i !== void 0 && (t = x(r, i._$AS(r, t.values), i, s)), t;
}
class Ot {
  constructor(t, e) {
    this._$AV = [], this._$AN = void 0, this._$AD = t, this._$AM = e;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t) {
    const { el: { content: e }, parts: s } = this._$AD, i = ((t == null ? void 0 : t.creationScope) ?? A).importNode(e, !0);
    y.currentNode = i;
    let o = y.nextNode(), n = 0, h = 0, a = s[0];
    for (; a !== void 0; ) {
      if (n === a.index) {
        let l;
        a.type === 2 ? l = new H(o, o.nextSibling, this, t) : a.type === 1 ? l = new a.ctor(o, a.name, a.strings, this, t) : a.type === 6 && (l = new Ht(o, this, t)), this._$AV.push(l), a = s[++h];
      }
      n !== (a == null ? void 0 : a.index) && (o = y.nextNode(), n++);
    }
    return y.currentNode = A, i;
  }
  p(t) {
    let e = 0;
    for (const s of this._$AV) s !== void 0 && (s.strings !== void 0 ? (s._$AI(t, s, e), e += s.strings.length - 2) : s._$AI(t[e])), e++;
  }
}
class H {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, s, i) {
    this.type = 2, this._$AH = d, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = s, this.options = i, this._$Cv = (i == null ? void 0 : i.isConnected) ?? !0;
  }
  get parentNode() {
    let t = this._$AA.parentNode;
    const e = this._$AM;
    return e !== void 0 && (t == null ? void 0 : t.nodeType) === 11 && (t = e.parentNode), t;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t, e = this) {
    t = x(this, t, e), k(t) ? t === d || t == null || t === "" ? (this._$AH !== d && this._$AR(), this._$AH = d) : t !== this._$AH && t !== w && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Pt(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== d && k(this._$AH) ? this._$AA.nextSibling.data = t : this.T(A.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var o;
    const { values: e, _$litType$: s } = t, i = typeof s == "number" ? this._$AC(t) : (s.el === void 0 && (s.el = U.createElement(pt(s.h, s.h[0]), this.options)), s);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === i) this._$AH.p(e);
    else {
      const n = new Ot(i, this), h = n.u(this.options);
      n.p(e), this.T(h), this._$AH = n;
    }
  }
  _$AC(t) {
    let e = nt.get(t.strings);
    return e === void 0 && nt.set(t.strings, e = new U(t)), e;
  }
  k(t) {
    G(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let s, i = 0;
    for (const o of t) i === e.length ? e.push(s = new H(this.O(O()), this.O(O()), this, this.options)) : s = e[i], s._$AI(o), i++;
    i < e.length && (this._$AR(s && s._$AB.nextSibling, i), e.length = i);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var s;
    for ((s = this._$AP) == null ? void 0 : s.call(this, !1, !0, e); t !== this._$AB; ) {
      const i = tt(t).nextSibling;
      tt(t).remove(), t = i;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
class I {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, s, i, o) {
    this.type = 1, this._$AH = d, this._$AN = void 0, this.element = t, this.name = e, this._$AM = i, this.options = o, s.length > 2 || s[0] !== "" || s[1] !== "" ? (this._$AH = Array(s.length - 1).fill(new String()), this.strings = s) : this._$AH = d;
  }
  _$AI(t, e = this, s, i) {
    const o = this.strings;
    let n = !1;
    if (o === void 0) t = x(this, t, e, 0), n = !k(t) || t !== this._$AH && t !== w, n && (this._$AH = t);
    else {
      const h = t;
      let a, l;
      for (t = o[0], a = 0; a < o.length - 1; a++) l = x(this, h[s + a], e, a), l === w && (l = this._$AH[a]), n || (n = !k(l) || l !== this._$AH[a]), l === d ? t = d : t !== d && (t += (l ?? "") + o[a + 1]), this._$AH[a] = l;
    }
    n && !i && this.j(t);
  }
  j(t) {
    t === d ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class kt extends I {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === d ? void 0 : t;
  }
}
class Ut extends I {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== d);
  }
}
class jt extends I {
  constructor(t, e, s, i, o) {
    super(t, e, s, i, o), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = x(this, t, e, 0) ?? d) === w) return;
    const s = this._$AH, i = t === d && s !== d || t.capture !== s.capture || t.once !== s.once || t.passive !== s.passive, o = t !== d && (s === d || i);
    i && this.element.removeEventListener(this.name, this, s), o && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Ht {
  constructor(t, e, s) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = s;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    x(this, t);
  }
}
const W = N.litHtmlPolyfillSupport;
W == null || W(U, H), (N.litHtmlVersions ?? (N.litHtmlVersions = [])).push("3.3.3");
const Rt = (r, t, e) => {
  const s = (e == null ? void 0 : e.renderBefore) ?? t;
  let i = s._$litPart$;
  if (i === void 0) {
    const o = (e == null ? void 0 : e.renderBefore) ?? null;
    s._$litPart$ = i = new H(t.insertBefore(O(), o), o, void 0, e ?? {});
  }
  return i._$AI(r), i;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const v = globalThis;
class M extends S {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var e;
    const t = super.createRenderRoot();
    return (e = this.renderOptions).renderBefore ?? (e.renderBefore = t.firstChild), t;
  }
  update(t) {
    const e = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = Rt(e, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var t;
    super.connectedCallback(), (t = this._$Do) == null || t.setConnected(!0);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this._$Do) == null || t.setConnected(!1);
  }
  render() {
    return w;
  }
}
var at;
M._$litElement$ = !0, M.finalized = !0, (at = v.litElementHydrateSupport) == null || at.call(v, { LitElement: M });
const V = v.litElementPolyfillSupport;
V == null || V({ LitElement: M });
(v.litElementVersions ?? (v.litElementVersions = [])).push("4.2.2");
const C = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function j() {
  return {
    Sun: [],
    Mon: [],
    Tue: [],
    Wed: [],
    Thu: [],
    Fri: [],
    Sat: []
  };
}
function zt(r) {
  if (typeof r != "object" || r === null || Array.isArray(r))
    return { valid: !1, errors: ["The MQTT message is not a JSON object."] };
  const t = r, e = j(), s = [];
  for (const o of C) {
    const n = t[o];
    if (n === void 0) {
      e[o] = [];
      continue;
    }
    if (!Array.isArray(n)) {
      s.push(`${o}: The value must be an array.`);
      continue;
    }
    e[o] = n.map((h, a) => {
      if (typeof h != "object" || h === null || Array.isArray(h))
        return s.push(`${o}, entry ${a + 1}: Invalid object.`), { time: "", temperature: Number.NaN };
      const l = h, u = typeof l.time == "string" ? l.time : "", c = typeof l.temperature == "number" ? l.temperature : Number.NaN;
      return _t(u) || s.push(`${o}, entry ${a + 1}: Invalid time.`), ft(c) || s.push(`${o}, entry ${a + 1}: Invalid temperature.`), { time: u, temperature: c };
    });
  }
  const i = Object.keys(t).filter(
    (o) => !C.includes(o)
  );
  return i.length > 0 && s.push(`Unknown weekdays: ${i.join(", ")}.`), {
    valid: s.length === 0,
    payload: e,
    errors: s
  };
}
function Dt(r) {
  try {
    return zt(JSON.parse(r));
  } catch {
    return { valid: !1, errors: ["The MQTT message does not contain valid JSON."] };
  }
}
function _t(r) {
  return !!/^([01]\d|2[0-3]):[0-5]\d$/.test(r);
}
function ft(r) {
  return Number.isFinite(r);
}
function It(r) {
  const t = [];
  for (const e of C)
    r[e].forEach((s, i) => {
      _t(s.time) || t.push(`${e}, entry ${i + 1}: Invalid time.`), ft(s.temperature) || t.push(`${e}, entry ${i + 1}: Invalid temperature.`);
    });
  return {
    valid: t.length === 0,
    payload: r,
    errors: t
  };
}
function Lt(r) {
  return [...r].sort((t, e) => t.time.localeCompare(e.time));
}
function qt(r) {
  const t = j();
  for (const e of C)
    t[e] = Lt(r[e]);
  return t;
}
function f(r) {
  const t = j();
  for (const e of C)
    t[e] = r[e].map((s) => ({ ...s }));
  return t;
}
class J extends M {
  constructor() {
    super();
    E(this, "_unsubscribe");
    E(this, "_subscribedTopic", "");
    E(this, "_subscriptionGeneration", 0);
    this._payload = j(), this._draft = j(), this._status = "loading", this._error = "", this._editing = !1;
  }
  setConfig(e) {
    if (!e.state_topic)
      throw new Error("json-table-card: state_topic is required.");
    if (!e.set_topic)
      throw new Error("json-table-card: set_topic is required.");
    this._config = {
      editable: !0,
      confirm_changes: !0,
      sort_entries: !0,
      temperature_unit: "°C",
      payload_format: "payload",
      ...e
    };
  }
  getCardSize() {
    return 5;
  }
  willUpdate(e) {
    e.has("hass") && this.hass && this._config && this._ensureSubscription();
  }
  updated(e) {
    e.has("_config") && this._ensureSubscription();
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this._unsubscribe) == null || e.call(this), this._unsubscribe = void 0, this._subscribedTopic = "";
  }
  connectedCallback() {
    super.connectedCallback(), this.hass && this._config && this._ensureSubscription();
  }
  async _ensureSubscription() {
    var s, i, o;
    if (!this.hass || !((s = this._config) != null && s.state_topic) || this._subscribedTopic === this._config.state_topic)
      return;
    (i = this._unsubscribe) == null || i.call(this), this._unsubscribe = void 0, this._subscribedTopic = this._config.state_topic;
    const e = ++this._subscriptionGeneration;
    try {
      this._unsubscribe = await this.hass.connection.subscribeMessage(
        (n) => this._handleMqttMessage(n),
        { type: "mqtt/subscribe", topic: this._config.state_topic }
      ), (e !== this._subscriptionGeneration || !this.isConnected) && ((o = this._unsubscribe) == null || o.call(this), this._unsubscribe = void 0);
    } catch (n) {
      this._subscribedTopic = "", this._status = "error", this._error = `Could not create the MQTT subscription: ${this._formatError(n)}`;
    }
  }
  _handleMqttMessage(e) {
    if (typeof e != "object" || e === null)
      return;
    const s = e;
    let i;
    typeof s.payload == "string" ? i = s.payload : s.payload !== void 0 ? i = JSON.stringify(s.payload) : i = JSON.stringify(e);
    const o = Dt(i);
    if (!o.valid || !o.payload) {
      this._status = "error", this._error = o.errors.join(" ");
      return;
    }
    this._payload = f(o.payload), this._error = "", this._editing ? this._status = "editing" : (this._draft = f(o.payload), this._status = "ready");
  }
  _startEditing() {
    var e;
    ((e = this._config) == null ? void 0 : e.editable) !== !1 && (this._draft = f(this._payload), this._editing = !0, this._status = "editing", this._error = "");
  }
  _cancelEditing() {
    this._draft = f(this._payload), this._editing = !1, this._status = "ready", this._error = "";
  }
  _updateEntry(e, s, i, o) {
    const n = f(this._draft), h = n[e][s];
    i === "time" ? h.time = o : h.temperature = o === "" ? Number.NaN : Number(o), this._draft = n, this._status = "editing";
  }
  _addEntry(e) {
    const s = f(this._draft);
    s[e].push({ time: "", temperature: Number.NaN }), this._draft = s, this._editing = !0, this._status = "editing";
  }
  _removeEntry(e, s) {
    const i = f(this._draft);
    i[e].splice(s, 1), this._draft = i, this._editing = !0, this._status = "editing";
  }
  async _save() {
    var o;
    if (!this._config)
      return;
    if (!this.hass) {
      this._status = "error", this._error = "Home Assistant is unavailable.";
      return;
    }
    const e = It(this._draft);
    if (!e.valid) {
      this._status = "error", this._error = e.errors.join(" ");
      return;
    }
    let s = f(e.payload ?? this._draft);
    this._config.sort_entries && (s = qt(s));
    const i = this._config.payload_format === "wrapped" ? { action: "set", payload: s } : s;
    this._status = "saving", this._error = "";
    try {
      await ((o = this.hass) == null ? void 0 : o.callWS({
        type: "mqtt/publish",
        topic: this._config.set_topic,
        payload: JSON.stringify(i),
        retain: this._config.retain === !0,
        qos: 0
      })), this._payload = s, this._draft = f(s), this._editing = !1, this._status = "ready";
    } catch (n) {
      this._status = "error", this._error = `MQTT publication failed: ${this._formatError(n)}`;
    }
  }
  _formatError(e) {
    return e instanceof Error ? e.message : String(e);
  }
  _renderEntry(e, s, i) {
    var a;
    const o = /^([01]\d|2[0-3]):[0-5]\d$/.test(s.time), n = Number.isFinite(s.temperature), h = ((a = this._config) == null ? void 0 : a.temperature_unit) ?? "°C";
    return p`
      <div class="entry">
        <label>
          <span>Time</span>
          <input
            type="time"
            .value=${s.time}
            ?disabled=${this._editing === !1}
            class=${o ? "" : "invalid"}
            @input=${(l) => this._updateEntry(
      e,
      i,
      "time",
      l.target.value
    )}
          />
        </label>
        <label>
          <span>Temperature (${h})</span>
          <input
            type="number"
            step="0.1"
            .value=${n ? String(s.temperature) : ""}
            ?disabled=${this._editing === !1}
            class=${n ? "" : "invalid"}
            @input=${(l) => this._updateEntry(
      e,
      i,
      "temperature",
      l.target.value
    )}
          />
        </label>
        ${this._editing ? p`
              <button
                class="icon-button remove"
                type="button"
                title="Remove entry"
                aria-label="Remove entry for ${e}"
                @click=${() => this._removeEntry(e, i)}
              >
                Remove
              </button>
            ` : d}
      </div>
    `;
  }
  render() {
    if (!this._config)
      return d;
    const e = this._config.editable !== !1, s = this._config.title;
    return this._config.temperature_unit, p`
      <ha-card>
        ${s ? p`<div class="header"><h2>${s}</h2></div>` : d}
        <div class="content">
          ${this._error ? p`<div class="error" role="alert">${this._error}</div>` : d}

          ${this._status === "loading" ? p`<p>Loading MQTT data…</p>` : p`
                <div class="table" role="table" aria-label="Weekly schedule">
                  ${C.map(
      (i) => p`
                      <section class="day" role="group" aria-label="${i}">
                        <h3>${i}</h3>
                        ${(this._editing ? this._draft : this._payload)[i].map(
        (o, n) => this._renderEntry(i, o, n)
      )}
                        ${this._editing ? p`
                              <button
                                class="add"
                                type="button"
                                @click=${() => this._addEntry(i)}
                              >
                                + Entry
                              </button>
                            ` : d}
                      </section>
                    `
    )}
                </div>
              `}

          ${e ? p`
                <div class="actions">
                  ${this._editing ? p`
                        <button type="button" class="secondary" @click=${this._cancelEditing}>
                          Cancel
                        </button>
                        <button
                          type="button"
                          class="primary"
                          ?disabled=${this._status === "saving"}
                          @click=${this._save}
                        >
                          ${this._status === "saving" ? "Saving…" : "Save"}
                        </button>
                      ` : p`
                        <button type="button" class="primary" @click=${this._startEditing}>
                          Edit
                        </button>
                      `}
                </div>
              ` : d}
        </div>
      </ha-card>
    `;
  }
}
E(J, "properties", {
  hass: { attribute: !1 },
  _config: { state: !0 },
  _payload: { state: !0 },
  _draft: { state: !0 },
  _status: { state: !0 },
  _error: { state: !0 },
  _editing: { state: !0 }
}), E(J, "styles", gt`
    :host {
      display: block;
      --json-table-border: var(--divider-color);
      --json-table-accent: var(--primary-color);
    }

    ha-card {
      overflow: hidden;
    }

    .header {
      padding: 16px 16px 0;
    }

    h2,
    h3 {
      margin: 0;
    }

    h2 {
      font-size: 20px;
    }

    h3 {
      padding: 8px;
      border-bottom: 1px solid var(--json-table-border);
      text-align: center;
      font-size: 14px;
    }

    .content {
      padding: 16px;
    }

    .table {
      display: grid;
      grid-template-columns: repeat(7, minmax(118px, 1fr));
      border: 1px solid var(--json-table-border);
      border-radius: var(--ha-card-border-radius, 12px);
      overflow-x: auto;
    }

    .day {
      min-width: 118px;
      border-right: 1px solid var(--json-table-border);
    }

    .day:last-child {
      border-right: none;
    }

    .entry {
      display: grid;
      gap: 6px;
      padding: 8px;
      border-bottom: 1px solid var(--json-table-border);
    }

    label {
      display: grid;
      gap: 4px;
      font-size: 12px;
    }

    input {
      box-sizing: border-box;
      width: 100%;
      min-width: 0;
      border: 1px solid var(--json-table-border);
      border-radius: 6px;
      background: var(--card-background-color, var(--primary-background-color));
      color: var(--primary-text-color);
      font: inherit;
      padding: 7px;
    }

    input.invalid {
      border-color: var(--error-color);
    }

    input:disabled {
      border-color: transparent;
      padding-inline: 0;
      background: transparent;
      color: var(--primary-text-color);
    }

    button {
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font: inherit;
      padding: 8px 12px;
    }

    button:disabled {
      cursor: wait;
      opacity: 0.65;
    }

    .add,
    .remove {
      width: 100%;
      background: transparent;
      color: var(--json-table-accent);
    }

    .remove {
      color: var(--error-color);
    }

    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 16px;
    }

    .primary {
      background: var(--json-table-accent);
      color: var(--text-primary-color, white);
    }

    .secondary {
      background: var(--secondary-background-color);
      color: var(--primary-text-color);
    }

    .error {
      margin-bottom: 12px;
      padding: 10px 12px;
      border-left: 3px solid var(--error-color);
      background: rgba(var(--rgb-error-color, 219, 68, 55), 0.1);
      color: var(--error-color);
    }

    @media (max-width: 600px) {
      .table {
        grid-template-columns: 1fr;
        overflow: visible;
      }

      .day {
        border-right: none;
        border-bottom: 1px solid var(--json-table-border);
      }

      .day:last-child {
        border-bottom: none;
      }
    }
  `);
customElements.define("json-table-card", J);
window.customCards = window.customCards ?? [];
window.customCards.push({
  type: "json-table-card",
  name: "JSON Table Card",
  description: "Editable weekly table for MQTT payloads"
});
export {
  J as JsonTableCard
};
