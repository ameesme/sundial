/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ht = globalThis, Ct = ht.ShadowRoot && (ht.ShadyCSS === void 0 || ht.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Lt = Symbol(), Nt = /* @__PURE__ */ new WeakMap();
let le = class {
  constructor(t, s, i) {
    if (this._$cssResult$ = !0, i !== Lt) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = s;
  }
  get styleSheet() {
    let t = this.o;
    const s = this.t;
    if (Ct && t === void 0) {
      const i = s !== void 0 && s.length === 1;
      i && (t = Nt.get(s)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), i && Nt.set(s, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const ce = (e) => new le(typeof e == "string" ? e : e + "", void 0, Lt), $ = (e, ...t) => {
  const s = e.length === 1 ? e[0] : t.reduce((i, r, n) => i + ((a) => {
    if (a._$cssResult$ === !0) return a.cssText;
    if (typeof a == "number") return a;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + a + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + e[n + 1], e[0]);
  return new le(s, e, Lt);
}, Se = (e, t) => {
  if (Ct) e.adoptedStyleSheets = t.map((s) => s instanceof CSSStyleSheet ? s : s.styleSheet);
  else for (const s of t) {
    const i = document.createElement("style"), r = ht.litNonce;
    r !== void 0 && i.setAttribute("nonce", r), i.textContent = s.cssText, e.appendChild(i);
  }
}, Ut = Ct ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((t) => {
  let s = "";
  for (const i of t.cssRules) s += i.cssText;
  return ce(s);
})(e) : e;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Ae, defineProperty: Ce, getOwnPropertyDescriptor: Le, getOwnPropertyNames: Ee, getOwnPropertySymbols: Me, getPrototypeOf: Te } = Object, ft = globalThis, jt = ft.trustedTypes, Pe = jt ? jt.emptyScript : "", Oe = ft.reactiveElementPolyfillSupport, J = (e, t) => e, pt = { toAttribute(e, t) {
  switch (t) {
    case Boolean:
      e = e ? Pe : null;
      break;
    case Object:
    case Array:
      e = e == null ? e : JSON.stringify(e);
  }
  return e;
}, fromAttribute(e, t) {
  let s = e;
  switch (t) {
    case Boolean:
      s = e !== null;
      break;
    case Number:
      s = e === null ? null : Number(e);
      break;
    case Object:
    case Array:
      try {
        s = JSON.parse(e);
      } catch {
        s = null;
      }
  }
  return s;
} }, Et = (e, t) => !Ae(e, t), Bt = { attribute: !0, type: String, converter: pt, reflect: !1, useDefault: !1, hasChanged: Et };
Symbol.metadata ??= Symbol("metadata"), ft.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let j = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ??= []).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, s = Bt) {
    if (s.state && (s.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((s = Object.create(s)).wrapped = !0), this.elementProperties.set(t, s), !s.noAccessor) {
      const i = Symbol(), r = this.getPropertyDescriptor(t, i, s);
      r !== void 0 && Ce(this.prototype, t, r);
    }
  }
  static getPropertyDescriptor(t, s, i) {
    const { get: r, set: n } = Le(this.prototype, t) ?? { get() {
      return this[s];
    }, set(a) {
      this[s] = a;
    } };
    return { get: r, set(a) {
      const h = r?.call(this);
      n?.call(this, a), this.requestUpdate(t, h, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? Bt;
  }
  static _$Ei() {
    if (this.hasOwnProperty(J("elementProperties"))) return;
    const t = Te(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(J("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(J("properties"))) {
      const s = this.properties, i = [...Ee(s), ...Me(s)];
      for (const r of i) this.createProperty(r, s[r]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const s = litPropertyMetadata.get(t);
      if (s !== void 0) for (const [i, r] of s) this.elementProperties.set(i, r);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [s, i] of this.elementProperties) {
      const r = this._$Eu(s, i);
      r !== void 0 && this._$Eh.set(r, s);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const s = [];
    if (Array.isArray(t)) {
      const i = new Set(t.flat(1 / 0).reverse());
      for (const r of i) s.unshift(Ut(r));
    } else t !== void 0 && s.push(Ut(t));
    return s;
  }
  static _$Eu(t, s) {
    const i = s.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof t == "string" ? t.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t) => this.enableUpdating = t), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t) => t(this));
  }
  addController(t) {
    (this._$EO ??= /* @__PURE__ */ new Set()).add(t), this.renderRoot !== void 0 && this.isConnected && t.hostConnected?.();
  }
  removeController(t) {
    this._$EO?.delete(t);
  }
  _$E_() {
    const t = /* @__PURE__ */ new Map(), s = this.constructor.elementProperties;
    for (const i of s.keys()) this.hasOwnProperty(i) && (t.set(i, this[i]), delete this[i]);
    t.size > 0 && (this._$Ep = t);
  }
  createRenderRoot() {
    const t = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Se(t, this.constructor.elementStyles), t;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((t) => t.hostConnected?.());
  }
  enableUpdating(t) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t) => t.hostDisconnected?.());
  }
  attributeChangedCallback(t, s, i) {
    this._$AK(t, i);
  }
  _$ET(t, s) {
    const i = this.constructor.elementProperties.get(t), r = this.constructor._$Eu(t, i);
    if (r !== void 0 && i.reflect === !0) {
      const n = (i.converter?.toAttribute !== void 0 ? i.converter : pt).toAttribute(s, i.type);
      this._$Em = t, n == null ? this.removeAttribute(r) : this.setAttribute(r, n), this._$Em = null;
    }
  }
  _$AK(t, s) {
    const i = this.constructor, r = i._$Eh.get(t);
    if (r !== void 0 && this._$Em !== r) {
      const n = i.getPropertyOptions(r), a = typeof n.converter == "function" ? { fromAttribute: n.converter } : n.converter?.fromAttribute !== void 0 ? n.converter : pt;
      this._$Em = r;
      const h = a.fromAttribute(s, n.type);
      this[r] = h ?? this._$Ej?.get(r) ?? h, this._$Em = null;
    }
  }
  requestUpdate(t, s, i, r = !1, n) {
    if (t !== void 0) {
      const a = this.constructor;
      if (r === !1 && (n = this[t]), i ??= a.getPropertyOptions(t), !((i.hasChanged ?? Et)(n, s) || i.useDefault && i.reflect && n === this._$Ej?.get(t) && !this.hasAttribute(a._$Eu(t, i)))) return;
      this.C(t, s, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, s, { useDefault: i, reflect: r, wrapped: n }, a) {
    i && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(t) && (this._$Ej.set(t, a ?? s ?? this[t]), n !== !0 || a !== void 0) || (this._$AL.has(t) || (this.hasUpdated || i || (s = void 0), this._$AL.set(t, s)), r === !0 && this._$Em !== t && (this._$Eq ??= /* @__PURE__ */ new Set()).add(t));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (s) {
      Promise.reject(s);
    }
    const t = this.scheduleUpdate();
    return t != null && await t, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
        for (const [r, n] of this._$Ep) this[r] = n;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [r, n] of i) {
        const { wrapped: a } = n, h = this[r];
        a !== !0 || this._$AL.has(r) || h === void 0 || this.C(r, void 0, n, h);
      }
    }
    let t = !1;
    const s = this._$AL;
    try {
      t = this.shouldUpdate(s), t ? (this.willUpdate(s), this._$EO?.forEach((i) => i.hostUpdate?.()), this.update(s)) : this._$EM();
    } catch (i) {
      throw t = !1, this._$EM(), i;
    }
    t && this._$AE(s);
  }
  willUpdate(t) {
  }
  _$AE(t) {
    this._$EO?.forEach((s) => s.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(t)), this.updated(t);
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
    this._$Eq &&= this._$Eq.forEach((s) => this._$ET(s, this[s])), this._$EM();
  }
  updated(t) {
  }
  firstUpdated(t) {
  }
};
j.elementStyles = [], j.shadowRootOptions = { mode: "open" }, j[J("elementProperties")] = /* @__PURE__ */ new Map(), j[J("finalized")] = /* @__PURE__ */ new Map(), Oe?.({ ReactiveElement: j }), (ft.reactiveElementVersions ??= []).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Mt = globalThis, zt = (e) => e, gt = Mt.trustedTypes, Vt = gt ? gt.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, he = "$lit$", L = `lit$${Math.random().toFixed(9).slice(2)}$`, de = "?" + L, Re = `<${de}>`, D = document, Q = () => D.createComment(""), tt = (e) => e === null || typeof e != "object" && typeof e != "function", Tt = Array.isArray, He = (e) => Tt(e) || typeof e?.[Symbol.iterator] == "function", xt = `[ 	
\f\r]`, W = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Ft = /-->/g, qt = />/g, P = RegExp(`>|${xt}(?:([^\\s"'>=/]+)(${xt}*=${xt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Gt = /'/g, Zt = /"/g, ue = /^(?:script|style|textarea|title)$/i, Ie = (e) => (t, ...s) => ({ _$litType$: e, strings: t, values: s }), o = Ie(1), V = Symbol.for("lit-noChange"), l = Symbol.for("lit-nothing"), Kt = /* @__PURE__ */ new WeakMap(), O = D.createTreeWalker(D, 129);
function pe(e, t) {
  if (!Tt(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Vt !== void 0 ? Vt.createHTML(t) : t;
}
const De = (e, t) => {
  const s = e.length - 1, i = [];
  let r, n = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", a = W;
  for (let h = 0; h < s; h++) {
    const c = e[h];
    let g, p, d = -1, v = 0;
    for (; v < c.length && (a.lastIndex = v, p = a.exec(c), p !== null); ) v = a.lastIndex, a === W ? p[1] === "!--" ? a = Ft : p[1] !== void 0 ? a = qt : p[2] !== void 0 ? (ue.test(p[2]) && (r = RegExp("</" + p[2], "g")), a = P) : p[3] !== void 0 && (a = P) : a === P ? p[0] === ">" ? (a = r ?? W, d = -1) : p[1] === void 0 ? d = -2 : (d = a.lastIndex - p[2].length, g = p[1], a = p[3] === void 0 ? P : p[3] === '"' ? Zt : Gt) : a === Zt || a === Gt ? a = P : a === Ft || a === qt ? a = W : (a = P, r = void 0);
    const S = a === P && e[h + 1].startsWith("/>") ? " " : "";
    n += a === W ? c + Re : d >= 0 ? (i.push(g), c.slice(0, d) + he + c.slice(d) + L + S) : c + L + (d === -2 ? h : S);
  }
  return [pe(e, n + (e[s] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), i];
};
class et {
  constructor({ strings: t, _$litType$: s }, i) {
    let r;
    this.parts = [];
    let n = 0, a = 0;
    const h = t.length - 1, c = this.parts, [g, p] = De(t, s);
    if (this.el = et.createElement(g, i), O.currentNode = this.el.content, s === 2 || s === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (r = O.nextNode()) !== null && c.length < h; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const d of r.getAttributeNames()) if (d.endsWith(he)) {
          const v = p[a++], S = r.getAttribute(d).split(L), U = /([.?@])?(.*)/.exec(v);
          c.push({ type: 1, index: n, name: U[2], strings: S, ctor: U[1] === "." ? Ue : U[1] === "?" ? je : U[1] === "@" ? Be : bt }), r.removeAttribute(d);
        } else d.startsWith(L) && (c.push({ type: 6, index: n }), r.removeAttribute(d));
        if (ue.test(r.tagName)) {
          const d = r.textContent.split(L), v = d.length - 1;
          if (v > 0) {
            r.textContent = gt ? gt.emptyScript : "";
            for (let S = 0; S < v; S++) r.append(d[S], Q()), O.nextNode(), c.push({ type: 2, index: ++n });
            r.append(d[v], Q());
          }
        }
      } else if (r.nodeType === 8) if (r.data === de) c.push({ type: 2, index: n });
      else {
        let d = -1;
        for (; (d = r.data.indexOf(L, d + 1)) !== -1; ) c.push({ type: 7, index: n }), d += L.length - 1;
      }
      n++;
    }
  }
  static createElement(t, s) {
    const i = D.createElement("template");
    return i.innerHTML = t, i;
  }
}
function F(e, t, s = e, i) {
  if (t === V) return t;
  let r = i !== void 0 ? s._$Co?.[i] : s._$Cl;
  const n = tt(t) ? void 0 : t._$litDirective$;
  return r?.constructor !== n && (r?._$AO?.(!1), n === void 0 ? r = void 0 : (r = new n(e), r._$AT(e, s, i)), i !== void 0 ? (s._$Co ??= [])[i] = r : s._$Cl = r), r !== void 0 && (t = F(e, r._$AS(e, t.values), r, i)), t;
}
class Ne {
  constructor(t, s) {
    this._$AV = [], this._$AN = void 0, this._$AD = t, this._$AM = s;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t) {
    const { el: { content: s }, parts: i } = this._$AD, r = (t?.creationScope ?? D).importNode(s, !0);
    O.currentNode = r;
    let n = O.nextNode(), a = 0, h = 0, c = i[0];
    for (; c !== void 0; ) {
      if (a === c.index) {
        let g;
        c.type === 2 ? g = new at(n, n.nextSibling, this, t) : c.type === 1 ? g = new c.ctor(n, c.name, c.strings, this, t) : c.type === 6 && (g = new ze(n, this, t)), this._$AV.push(g), c = i[++h];
      }
      a !== c?.index && (n = O.nextNode(), a++);
    }
    return O.currentNode = D, r;
  }
  p(t) {
    let s = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(t, i, s), s += i.strings.length - 2) : i._$AI(t[s])), s++;
  }
}
class at {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t, s, i, r) {
    this.type = 2, this._$AH = l, this._$AN = void 0, this._$AA = t, this._$AB = s, this._$AM = i, this.options = r, this._$Cv = r?.isConnected ?? !0;
  }
  get parentNode() {
    let t = this._$AA.parentNode;
    const s = this._$AM;
    return s !== void 0 && t?.nodeType === 11 && (t = s.parentNode), t;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t, s = this) {
    t = F(this, t, s), tt(t) ? t === l || t == null || t === "" ? (this._$AH !== l && this._$AR(), this._$AH = l) : t !== this._$AH && t !== V && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : He(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== l && tt(this._$AH) ? this._$AA.nextSibling.data = t : this.T(D.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    const { values: s, _$litType$: i } = t, r = typeof i == "number" ? this._$AC(t) : (i.el === void 0 && (i.el = et.createElement(pe(i.h, i.h[0]), this.options)), i);
    if (this._$AH?._$AD === r) this._$AH.p(s);
    else {
      const n = new Ne(r, this), a = n.u(this.options);
      n.p(s), this.T(a), this._$AH = n;
    }
  }
  _$AC(t) {
    let s = Kt.get(t.strings);
    return s === void 0 && Kt.set(t.strings, s = new et(t)), s;
  }
  k(t) {
    Tt(this._$AH) || (this._$AH = [], this._$AR());
    const s = this._$AH;
    let i, r = 0;
    for (const n of t) r === s.length ? s.push(i = new at(this.O(Q()), this.O(Q()), this, this.options)) : i = s[r], i._$AI(n), r++;
    r < s.length && (this._$AR(i && i._$AB.nextSibling, r), s.length = r);
  }
  _$AR(t = this._$AA.nextSibling, s) {
    for (this._$AP?.(!1, !0, s); t !== this._$AB; ) {
      const i = zt(t).nextSibling;
      zt(t).remove(), t = i;
    }
  }
  setConnected(t) {
    this._$AM === void 0 && (this._$Cv = t, this._$AP?.(t));
  }
}
class bt {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, s, i, r, n) {
    this.type = 1, this._$AH = l, this._$AN = void 0, this.element = t, this.name = s, this._$AM = r, this.options = n, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = l;
  }
  _$AI(t, s = this, i, r) {
    const n = this.strings;
    let a = !1;
    if (n === void 0) t = F(this, t, s, 0), a = !tt(t) || t !== this._$AH && t !== V, a && (this._$AH = t);
    else {
      const h = t;
      let c, g;
      for (t = n[0], c = 0; c < n.length - 1; c++) g = F(this, h[i + c], s, c), g === V && (g = this._$AH[c]), a ||= !tt(g) || g !== this._$AH[c], g === l ? t = l : t !== l && (t += (g ?? "") + n[c + 1]), this._$AH[c] = g;
    }
    a && !r && this.j(t);
  }
  j(t) {
    t === l ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class Ue extends bt {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === l ? void 0 : t;
  }
}
class je extends bt {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== l);
  }
}
class Be extends bt {
  constructor(t, s, i, r, n) {
    super(t, s, i, r, n), this.type = 5;
  }
  _$AI(t, s = this) {
    if ((t = F(this, t, s, 0) ?? l) === V) return;
    const i = this._$AH, r = t === l && i !== l || t.capture !== i.capture || t.once !== i.once || t.passive !== i.passive, n = t !== l && (i === l || r);
    r && this.element.removeEventListener(this.name, this, i), n && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class ze {
  constructor(t, s, i) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = s, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    F(this, t);
  }
}
const Ve = Mt.litHtmlPolyfillSupport;
Ve?.(et, at), (Mt.litHtmlVersions ??= []).push("3.3.3");
const Fe = (e, t, s) => {
  const i = s?.renderBefore ?? t;
  let r = i._$litPart$;
  if (r === void 0) {
    const n = s?.renderBefore ?? null;
    i._$litPart$ = r = new at(t.insertBefore(Q(), n), n, void 0, s ?? {});
  }
  return r._$AI(e), r;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Pt = globalThis;
let x = class extends j {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const t = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= t.firstChild, t;
  }
  update(t) {
    const s = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = Fe(s, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return V;
  }
};
x._$litElement$ = !0, x.finalized = !0, Pt.litElementHydrateSupport?.({ LitElement: x });
const qe = Pt.litElementPolyfillSupport;
qe?.({ LitElement: x });
(Pt.litElementVersions ??= []).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const C = (e) => (t, s) => {
  s !== void 0 ? s.addInitializer(() => {
    customElements.define(e, t);
  }) : customElements.define(e, t);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ge = { attribute: !0, type: String, converter: pt, reflect: !1, hasChanged: Et }, Ze = (e = Ge, t, s) => {
  const { kind: i, metadata: r } = s;
  let n = globalThis.litPropertyMetadata.get(r);
  if (n === void 0 && globalThis.litPropertyMetadata.set(r, n = /* @__PURE__ */ new Map()), i === "setter" && ((e = Object.create(e)).wrapped = !0), n.set(s.name, e), i === "accessor") {
    const { name: a } = s;
    return { set(h) {
      const c = t.get.call(this);
      t.set.call(this, h), this.requestUpdate(a, c, e, !0, h);
    }, init(h) {
      return h !== void 0 && this.C(a, void 0, e, h), h;
    } };
  }
  if (i === "setter") {
    const { name: a } = s;
    return function(h) {
      const c = this[a];
      t.call(this, h), this.requestUpdate(a, c, e, !0, h);
    };
  }
  throw Error("Unsupported decorator location: " + i);
};
function u(e) {
  return (t, s) => typeof s == "object" ? Ze(e, t, s) : ((i, r, n) => {
    const a = r.hasOwnProperty(n);
    return r.constructor.createProperty(n, i), a ? Object.getOwnPropertyDescriptor(r, n) : void 0;
  })(e, t, s);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function f(e) {
  return u({ ...e, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Ke = (e, t, s) => (s.configurable = !0, s.enumerable = !0, Reflect.decorate && typeof t != "object" && Object.defineProperty(e, t, s), s);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Ot(e, t) {
  return (s, i, r) => {
    const n = (a) => a.renderRoot?.querySelector(e) ?? null;
    return Ke(s, i, { get() {
      return n(this);
    } });
  };
}
function vt(e) {
  if (e instanceof Error) return e.message;
  if (typeof e == "object" && e !== null) {
    const { message: t, code: s } = e;
    if (typeof t == "string" && t) return t;
    if (typeof s == "string" && s) return s;
  }
  return String(e);
}
class We {
  constructor(t) {
    this.hass = t;
  }
  setHass(t) {
    this.hass = t;
  }
  getConfig() {
    return this.send("sundial/get_config");
  }
  updateSettings(t) {
    return this.send("sundial/update_settings", { settings: t });
  }
  saveSchema(t) {
    return this.send("sundial/save_schema", { schema: t });
  }
  deleteSchema(t) {
    return this.send("sundial/delete_schema", { schema_id: t });
  }
  setActiveSchema(t) {
    return this.send("sundial/set_active_schema", { schema_id: t });
  }
  // Pass the (possibly unsaved) draft schema so the timeline/preview reflect
  // edits live, without persisting on every change.
  timeline(t) {
    return this.send("sundial/timeline", { schema: t });
  }
  preview(t, s, i) {
    return this.send("sundial/preview", { schema: t, hour: s, apply: i });
  }
  apply(t) {
    return this.send("sundial/apply", t ? { entity_id: t } : {});
  }
  // Live diagnostics for the Status section; polled while a sheet is open.
  status() {
    return this.send("sundial/status");
  }
  // Hand a light back to the schedule (or take it away) from the Status
  // section. Resolves with the refreshed status.
  setManualControl(t, s) {
    return this.send("sundial/set_manual_control", {
      entity_id: t,
      manual: s
    });
  }
  // Full-configuration backup: the raw store document (all schemas + settings).
  exportConfig() {
    return this.send("sundial/export");
  }
  importConfig(t) {
    return this.send("sundial/import", { data: t });
  }
  send(t, s = {}) {
    return this.hass.connection.sendMessagePromise({ type: t, ...s });
  }
}
const R = Array.from({ length: 24 }, (e, t) => t), z = 5, ge = R.length * 60 - z, H = 1500, I = 6500;
function Xe() {
  return {
    min_brightness: 5,
    max_brightness: 100,
    min_color_temp: 2e3,
    max_color_temp: 5500,
    ramp_dark: 5e3,
    ramp_light: 9e3,
    sunrise_time: null,
    sunset_time: null,
    sunrise_offset: 5e3,
    sunset_offset: -5e3,
    min_sunrise_time: null,
    max_sunrise_time: null,
    min_sunset_time: null,
    max_sunset_time: null,
    light_sensor_enabled: !0,
    light_sensor_strength: 50,
    light_sensor_min: null,
    light_sensor_max: null
  };
}
function Je() {
  return {
    min_brightness: 1,
    max_brightness: 100,
    min_color_temp: 2e3,
    max_color_temp: 5500,
    separate_turn_on_commands: !1,
    limit_mode: "cap",
    render_mode: "auto",
    use_light_sensor: !0,
    hours: Array.from({ length: 24 }, () => null)
  };
}
function Ye(e, t) {
  return { id: e, name: t, sun: Xe(), lights: {} };
}
function B(e) {
  return e ? e.supports_color_temp || e.supports_rgb : !0;
}
const dt = {
  brightness: 50,
  color_temp: 2700,
  rgb_color: null
}, Wt = [255, 90, 30];
function ve(e, t) {
  return t !== null && (!t.rgb_color || !!e?.supports_rgb);
}
function $t(e) {
  const t = Math.max(1e3, Math.min(12e3, e)) / 100;
  let s, i, r;
  t <= 66 ? (s = 255, i = 99.47 * Math.log(t) - 161.12) : (s = 329.7 * Math.pow(t - 60, -0.1332), i = 288.12 * Math.pow(t - 60, -0.0755)), t >= 66 ? r = 255 : t <= 19 ? r = 0 : r = 138.52 * Math.log(t - 10) - 305.04;
  const n = (a) => Math.max(0, Math.min(255, Math.round(a)));
  return `rgb(${n(s)}, ${n(i)}, ${n(r)})`;
}
function _e(e, t) {
  if (t) return "var(--accent-light)";
  const s = e.rgb_color;
  return s ? `rgb(${s[0]}, ${s[1]}, ${s[2]})` : $t(e.color_temp);
}
function Rt(e, t) {
  const i = [];
  for (let r = 0; r <= 10; r++)
    i.push($t(e + (t - e) * r / 10));
  return `linear-gradient(90deg, ${i.join(", ")})`;
}
function me(e) {
  const t = e < 0 ? "−" : "", s = Math.round(Math.abs(e) / 60), i = Math.floor(s / 60), r = s % 60;
  return i === 0 ? `${t}${r} min` : r === 0 ? `${t}${i} h` : `${t}${i} h ${r} min`;
}
function Qe(e) {
  return String(e).padStart(2, "0");
}
function _t(e) {
  return "#" + e.map((t) => Math.max(0, Math.min(255, Math.round(t))).toString(16).padStart(2, "0")).join("");
}
function ts(e) {
  const t = e.replace("#", "");
  return [
    parseInt(t.slice(0, 2), 16) || 0,
    parseInt(t.slice(2, 4), 16) || 0,
    parseInt(t.slice(4, 6), 16) || 0
  ];
}
function Y() {
  const e = /* @__PURE__ */ new Date(), t = e.getHours() * 60 + e.getMinutes(), s = Math.round(t / z) * z;
  return Math.min(ge, s) / 60;
}
function fe(e) {
  return e === null ? "no reading" : `${e < 10 ? e.toFixed(1) : Math.round(e).toLocaleString()} lx`;
}
const be = 960, ot = ce(`(max-width: ${be}px)`), es = $`
  :host {
    --bg: #fbf3e9;
    --surface: #fffaf2;
    --surface-alt: #f9f0e4;
    --border: #dec4a1;
    --text: #3d2c1e;
    --text-soft: #836a52;
    --accent: #c8743a;
    --accent-strong: #a8521f;
    --accent-light: #eda874;
    --accent-soft: #f0dcc3;
    --danger: #9c3b2e;
    --on-accent: #fff8ef;
    --scrim: rgba(61, 44, 30, 0.4);
    --shadow-sm: 0 1px 3px rgba(120, 80, 40, 0.4);
    --shadow: 0 2px 10px rgba(120, 80, 40, 0.12);
    --shadow-lg: 0 -8px 30px rgba(120, 80, 40, 0.3);
    color-scheme: light;

    --space: 4px;
    --space-2xs: calc(var(--space) * 0.5);
    --space-xs: var(--space);
    --space-sm: calc(var(--space) * 1.5);
    --space-md: calc(var(--space) * 2);
    --space-lg: calc(var(--space) * 3);
    --space-xl: calc(var(--space) * 4);
    --space-2xl: calc(var(--space) * 5);
    --space-3xl: calc(var(--space) * 7);

    --font-2xs: 0.6rem;
    --font-xs: 0.72rem;
    --font-sm: 0.8rem;
    --font-md: 0.85rem;
    --font-lg: 1.05rem;
    --font-xl: 1.3rem;
    --weight-medium: 500;
    --weight-semibold: 600;
    --leading: 1.4;
    --tracking: 0.05em;

    --hairline: 1px;
    --stroke: 2px;
    --line: var(--hairline) solid var(--border);
    --focus-ring: var(--stroke) solid var(--accent);
    --radius-xs: 2px;
    --radius-sm: 4px;
    --radius-md: 8px;
    --radius-lg: 12px;
    --radius-xl: 16px;
    --radius-full: 999px;

    --icon-xs: 14px;
    --icon-sm: 16px;
    --icon-md: 20px;
    --control-sm: 28px;
    --control-md: 36px;
    --control-lg: 44px;
    --thumb: 18px;
    --slider-height: calc(var(--thumb) + 3 * var(--stroke));

    --faded: 0.45;
    --duration: 150ms;
    --duration-slow: 300ms;
    --ease-sheet: cubic-bezier(0.32, 0.72, 0, 1);

    --bar-height: var(--header-height, 56px);
    --side-width: 340px;
    --label-width: 230px;
    --brush-width: 420px;
    --field-width: 190px;
    --chart-height: 30px;
    --gutter: var(--space-2xl);
    --inset: var(--space-xl);
    --safe-top: var(--safe-area-inset-top, env(safe-area-inset-top, 0px));
    --safe-bottom: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
    --safe-left: var(--safe-area-inset-left, env(safe-area-inset-left, 0px));
    --safe-right: var(--safe-area-inset-right, env(safe-area-inset-right, 0px));

    background: var(--bg);
    color: var(--text);
    font-family: var(--ha-font-family-body, Roboto, Noto, sans-serif);
  }

  :host([dark]) {
    --bg: #17120e;
    --surface: #211a15;
    --surface-alt: #2a211a;
    --border: #45362a;
    --text: #f3e8db;
    --text-soft: #ab947e;
    --accent: #d9834a;
    --accent-strong: #f0a86c;
    --accent-soft: #3a2b20;
    --danger: #e2705a;
    --on-accent: #1b1410;
    --shadow: 0 2px 10px rgba(0, 0, 0, 0.45);
    color-scheme: dark;
  }

  @media (prefers-reduced-motion: reduce) {
    :host {
      --duration: 0ms;
      --duration-slow: 0ms;
    }
  }
`, N = $`
  * {
    box-sizing: border-box;
  }

  .card {
    background: var(--surface);
    border: var(--line);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow);
    padding: var(--inset);
    margin-bottom: var(--space-xl);
  }

  .grow {
    flex: 1;
    min-width: 0;
  }

  .muted {
    color: var(--text-soft);
    font-size: var(--font-md);
  }

  .warn {
    margin: var(--space-xl) 0;
    padding: var(--space-md) var(--space-lg);
    font-size: var(--font-sm);
    line-height: var(--leading);
    color: var(--danger);
    background: var(--accent-soft);
    border-radius: var(--radius-md);
  }

  .pill {
    flex: none;
    padding: var(--space-2xs) var(--space-md);
    border-radius: var(--radius-full);
    background: var(--accent-soft);
    color: var(--accent-strong);
    font-size: var(--font-2xs);
    font-weight: bold;
    line-height: var(--leading);
    letter-spacing: var(--tracking);
    text-transform: uppercase;
  }
  .pill.manual {
    background: var(--danger);
    color: var(--surface);
  }
  .pill.idle {
    background: transparent;
    color: var(--text-soft);
    box-shadow: inset 0 0 0 var(--hairline) var(--border);
  }

  .heading {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    color: var(--text);
    font-size: var(--font-xs);
    font-weight: bold;
    text-transform: uppercase;
    letter-spacing: var(--tracking);
  }

  .with-info {
    display: inline-flex;
    align-items: center;
    gap: var(--space-sm);
  }

  .section {
    margin: var(--space-3xl) 0 var(--space-sm);
  }
  .section:first-child {
    margin-top: 0;
  }

  .field,
  .toggle {
    display: flex;
    font-size: var(--font-md);
    font-weight: var(--weight-medium);
    color: var(--text-soft);
  }
  .field {
    flex-direction: column;
    gap: var(--space-xs);
  }
  .field.inline {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-lg);
  }
  .field.inline select {
    width: auto;
    flex: 0 1 auto;
  }

  .field-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--space-md);
  }
  .field-head b,
  .duration-preview {
    color: var(--accent-strong);
    font-variant-numeric: tabular-nums;
  }
  .duration-preview {
    text-align: right;
    font-size: var(--font-xs);
    font-weight: var(--weight-semibold);
  }

  .grid,
  .pair {
    display: grid;
    gap: var(--space-xl);
  }
  .grid {
    grid-template-columns: repeat(auto-fill, minmax(var(--field-width), 1fr));
  }
  .pair {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .pair + .pair {
    margin-top: var(--space-xl);
  }

  .temp-gradient {
    height: var(--space-md);
    border-radius: var(--radius-sm);
    border: var(--line);
  }

  .minmax {
    position: relative;
    height: var(--slider-height);
  }
  .minmax-track {
    position: absolute;
    inset: calc((100% - var(--space-xs)) / 2) 0;
    border-radius: var(--radius-full);
    background: var(--accent-soft);
  }
  .minmax-fill {
    position: absolute;
    inset-block: 0;
    border-radius: inherit;
    background: var(--accent);
  }
  .minmax input[type="range"] {
    position: absolute;
    inset: 0;
    height: 100%;
    margin: 0;
    -webkit-appearance: none;
    appearance: none;
    pointer-events: none;
  }
  .minmax input[type="range"]::-webkit-slider-runnable-track {
    background: transparent;
    border: none;
  }
  .minmax input[type="range"]::-moz-range-track {
    background: transparent;
    border: none;
  }
  .minmax input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    pointer-events: auto;
    width: var(--thumb);
    height: var(--thumb);
    margin-top: calc(
      (var(--slider-height) - var(--thumb) - 2 * var(--stroke)) / 2
    );
    border-radius: var(--radius-full);
    background: var(--accent);
    border: var(--stroke) solid var(--surface);
    box-shadow: var(--shadow-sm);
    cursor: pointer;
  }
  .minmax input[type="range"]::-moz-range-thumb {
    pointer-events: auto;
    width: var(--thumb);
    height: var(--thumb);
    border-radius: var(--radius-full);
    background: var(--accent);
    border: var(--stroke) solid var(--surface);
    box-shadow: var(--shadow-sm);
    cursor: pointer;
  }

  input[type="text"],
  input[type="number"],
  input[type="time"],
  select {
    font: inherit;
    color: var(--text);
    background: var(--surface);
    border: var(--line);
    border-radius: var(--radius-md);
    padding: var(--space-md) var(--space-lg);
    width: 100%;
    min-width: 0;
  }
  input:focus,
  select:focus {
    outline: var(--focus-ring);
    border-color: var(--accent);
  }
  input[type="range"] {
    width: 100%;
    accent-color: var(--accent);
    padding: 0;
    border: none;
    background: transparent;
  }
  input[type="range"]:focus:not(:focus-visible) {
    outline: none;
  }

  .toggle {
    --switch-height: calc(
      var(--thumb) + 2 * var(--stroke) + 2 * var(--hairline)
    );
    flex-direction: row-reverse;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    gap: var(--space-lg);
    cursor: pointer;
  }
  .toggle input[type="checkbox"] {
    -webkit-appearance: none;
    appearance: none;
    flex: none;
    width: calc(var(--switch-height) + var(--thumb) - var(--stroke));
    height: var(--switch-height);
    margin: 0;
    padding: var(--stroke);
    border: var(--line);
    border-radius: var(--radius-full);
    background: var(--accent-soft);
    cursor: pointer;
    transition:
      background var(--duration) ease,
      border-color var(--duration) ease;
  }
  .toggle input[type="checkbox"]::before {
    content: "";
    display: block;
    width: var(--thumb);
    height: var(--thumb);
    border-radius: var(--radius-full);
    background: var(--surface);
    box-shadow: var(--shadow-sm);
    transition: transform var(--duration) ease;
  }
  .toggle input[type="checkbox"]:checked {
    background: var(--accent);
    border-color: var(--accent);
  }
  .toggle input[type="checkbox"]:checked::before {
    transform: translateX(calc(var(--thumb) - var(--stroke)));
  }
  .toggle input[type="checkbox"]:focus-visible {
    outline: var(--focus-ring);
    outline-offset: var(--stroke);
  }

  .btn,
  .icon-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--radius-md);
    cursor: pointer;
  }
  .btn:focus-visible,
  .icon-btn:focus-visible {
    outline: var(--focus-ring);
    outline-offset: var(--stroke);
  }
  .btn:disabled,
  .icon-btn:disabled {
    opacity: var(--faded);
    cursor: default;
  }

  .btn {
    gap: var(--space-sm);
    font: inherit;
    font-weight: var(--weight-semibold);
    padding: var(--space-md) var(--space-lg);
    border: var(--hairline) solid var(--accent);
    background: var(--accent);
    color: var(--on-accent);
  }
  .btn svg {
    width: var(--icon-sm);
    height: var(--icon-sm);
    flex: none;
  }
  .btn.ghost,
  .btn.plain,
  .btn.danger {
    background: transparent;
    color: var(--accent-strong);
  }
  .btn.plain {
    border-color: transparent;
  }
  .btn.danger {
    color: var(--danger);
  }
  .btn.small {
    padding: var(--space-xs) var(--space-md);
    font-size: var(--font-sm);
  }

  .icon-btn {
    flex: none;
    width: var(--control-md);
    height: var(--control-md);
    padding: 0;
    border: var(--line);
    background: var(--surface);
    color: var(--accent-strong);
  }
  .icon-btn svg {
    width: var(--icon-md);
    height: var(--icon-md);
  }
  .icon-btn.active {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--on-accent);
    opacity: 1;
  }
  .icon-btn.danger {
    color: var(--danger);
  }
  .icon-btn.plain {
    border-color: transparent;
    background: transparent;
  }
  .icon-btn.plain:hover {
    background: var(--accent-soft);
  }

  .actions {
    display: flex;
    gap: var(--space-md);
    flex-wrap: wrap;
    margin-top: var(--space-lg);
  }
  .actions:not(:last-child) {
    margin-bottom: var(--space-lg);
  }

  .empty {
    text-align: center;
    color: var(--text-soft);
    padding: var(--space-3xl);
  }

  @container ${ot} {
    .card {
      padding-inline: 0;
      border: none;
      border-radius: 0;
      box-shadow: none;
      background: transparent;
    }
    .grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
`, $e = $`
  .cells,
  .hours {
    display: grid;
    grid-template-columns: repeat(${R.length}, minmax(0, 1fr));
    gap: var(--hairline);
  }
  .cells {
    position: relative;
    box-shadow: inset 0 calc(-1 * var(--hairline)) var(--border);
  }
  .cell {
    display: flex;
    align-items: flex-end;
    border-radius: var(--radius-xs);
    overflow: hidden;
  }
  .cell.explicit {
    background: var(--border);
  }
  .cell .fill {
    width: 100%;
    border-radius: var(--radius-xs);
  }
`, we = $`
  .live {
    background: repeating-linear-gradient(
      -45deg,
      var(--accent) 0 var(--hairline),
      transparent var(--hairline) var(--space-xs)
    );
    box-shadow: inset 0 0 0 var(--hairline) var(--accent);
  }
`, ye = $`
  .brush .minmax input[type="range"] {
    pointer-events: auto;
    cursor: pointer;
  }
  .unused .minmax {
    opacity: var(--faded);
  }
  .swatch {
    display: grid;
    position: relative;
    flex: none;
    width: var(--control-md);
    height: var(--control-md);
    border-radius: var(--radius-md);
  }
  .swatch.picker {
    padding: var(--stroke);
    background: conic-gradient(red, yellow, lime, aqua, blue, magenta, red);
  }
  .swatch.picker:focus-within {
    outline: var(--focus-ring);
    outline-offset: var(--stroke);
  }
  .swatch input[type="color"] {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
  }
  .swatch-cell {
    display: flex;
    align-items: flex-end;
    border: var(--stroke) solid var(--surface);
    border-radius: calc(var(--radius-md) - var(--stroke));
    overflow: hidden;
    background: var(--border);
  }
  .swatch-cell.unset {
    background: var(--surface);
  }
  .swatch-cell i {
    width: 100%;
    border-radius: var(--radius-xs);
  }
`;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ss = (e) => (...t) => ({ _$litDirective$: e, values: t });
let is = class {
  constructor(t) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t, s, i) {
    this._$Ct = t, this._$AM = s, this._$Ci = i;
  }
  _$AS(t, s) {
    return this.update(t, s);
  }
  update(t, s) {
    return this.render(...s);
  }
};
/**
 * @license
 * Copyright 2020 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const rs = {}, ns = (e, t = rs) => e._$AH = t;
/**
 * @license
 * Copyright 2021 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const as = ss(class extends is {
  constructor() {
    super(...arguments), this.key = l;
  }
  render(e, t) {
    return this.key = e, t;
  }
  update(e, [t, s]) {
    return t !== this.key && (ns(e), this.key = t), s;
  }
}), w = (e) => o`<svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d=${e} />
  </svg>`, Xt = w("M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z"), Jt = w(
  "M12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9M12,4.5C17,4.5 21.27,7.61 23,12C21.27,16.39 17,19.5 12,19.5C7,19.5 2.73,16.39 1,12C2.73,7.61 7,4.5 12,4.5M3.18,12C4.83,15.36 8.24,17.5 12,17.5C15.76,17.5 19.17,15.36 20.82,12C19.17,8.64 15.76,6.5 12,6.5C8.24,6.5 4.83,8.64 3.18,12Z"
), Yt = w(
  "M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4M11,16.5L6.5,12L7.91,10.59L11,13.67L16.59,8.09L18,9.5L11,16.5Z"
), Qt = w(
  "M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"
), St = w(
  "M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z"
), os = w(
  "M11,9H13V7H11M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M11,17H13V11H11V17Z"
), ls = w(
  "M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z"
), cs = w(
  "M13,3A9,9 0 0,0 4,12H1L4.89,15.89L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3Z"
), hs = w(
  "M10.07,14.27C10.57,14.03 11.16,14.25 11.4,14.75L13.7,19.74L15.5,18.89L13.19,13.91C12.95,13.41 13.17,12.81 13.67,12.58L13.95,12.5L16.25,12.05L8,5.12V15.9L9.82,14.43L10.07,14.27M13.64,21.97C13.14,22.21 12.54,22 12.31,21.5L10.13,16.76L7.62,18.78C7.45,18.92 7.24,19 7,19A1,1 0 0,1 6,18V3A1,1 0 0,1 7,2C7.24,2 7.47,2.09 7.64,2.23L7.65,2.22L19.14,11.86C19.57,12.22 19.62,12.85 19.27,13.27C19.12,13.45 18.91,13.57 18.7,13.61L15.54,14.23L17.74,18.96C18,19.46 17.76,20.05 17.26,20.28L13.64,21.97Z"
), ds = w(
  "M19.35,11.72L17.22,13.85L15.81,12.43L8.1,20.14L3.5,22L2,20.5L3.86,15.9L11.57,8.19L10.15,6.78L12.28,4.65L19.35,11.72M16.76,3C17.93,1.83 19.83,1.83 21,3C22.17,4.17 22.17,6.07 21,7.24L19.08,9.16L14.84,4.92L16.76,3M5.56,17.03L4.5,19.5L6.97,18.44L14.4,11L13,9.6L5.56,17.03Z"
), us = w(
  "M16.24,3.56L21.19,8.5C21.97,9.29 21.97,10.55 21.19,11.34L12,20.53C10.44,22.09 7.91,22.09 6.34,20.53L2.81,17C2.03,16.21 2.03,14.95 2.81,14.16L13.41,3.56C14.2,2.78 15.46,2.78 16.24,3.56M4.22,15.58L7.76,19.11C8.54,19.9 9.8,19.9 10.59,19.11L14.12,15.58L9.17,10.63L4.22,15.58Z"
), ps = w("M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z"), te = w(
  "M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7 7 0 0 0-1.62-.94l-.36-2.54a.5.5 0 0 0-.5-.42h-3.84a.5.5 0 0 0-.5.42l-.36 2.54a7 7 0 0 0-1.62.94l-2.39-.96a.5.5 0 0 0-.6.22L2.31 8.84a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32a.5.5 0 0 0 .6.22l2.39-.96a7 7 0 0 0 1.62.94l.36 2.54a.5.5 0 0 0 .5.42h3.84a.5.5 0 0 0 .5-.42l.36-2.54a7 7 0 0 0 1.62-.94l2.39.96a.5.5 0 0 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64zM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7z"
), ee = w(
  "M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8M12,10A2,2 0 0,0 10,12A2,2 0 0,0 12,14A2,2 0 0,0 14,12A2,2 0 0,0 12,10M10,22C9.75,22 9.54,21.82 9.5,21.58L9.13,18.93C8.5,18.68 7.96,18.34 7.44,17.94L4.95,18.95C4.73,19.03 4.46,18.95 4.34,18.73L2.34,15.27C2.21,15.05 2.27,14.78 2.46,14.63L4.57,12.97L4.5,12L4.57,11L2.46,9.37C2.27,9.22 2.21,8.95 2.34,8.73L4.34,5.27C4.46,5.05 4.73,4.96 4.95,5.05L7.44,6.05C7.96,5.66 8.5,5.32 9.13,5.07L9.5,2.42C9.54,2.18 9.75,2 10,2H14C14.25,2 14.46,2.18 14.5,2.42L14.87,5.07C15.5,5.32 16.04,5.66 16.56,6.05L19.05,5.05C19.27,4.96 19.54,5.05 19.66,5.27L21.66,8.73C21.79,8.95 21.73,9.22 21.54,9.37L19.43,11L19.5,12L19.43,13L21.54,14.63C21.73,14.78 21.79,15.05 21.66,15.27L19.66,18.73C19.54,18.95 19.27,19.04 19.05,18.95L16.56,17.95C16.04,18.34 15.5,18.68 14.87,18.93L14.5,21.58C14.46,21.82 14.25,22 14,22H10M11.25,4L10.88,6.61C9.68,6.86 8.62,7.5 7.85,8.39L5.44,7.35L4.69,8.65L6.8,10.2C6.4,11.37 6.4,12.64 6.8,13.8L4.68,15.36L5.43,16.66L7.86,15.62C8.63,16.5 9.68,17.14 10.87,17.38L11.24,20H12.76L13.13,17.39C14.32,17.14 15.37,16.5 16.14,15.62L18.57,16.66L19.32,15.36L17.2,13.81C17.6,12.64 17.6,11.37 17.2,10.2L19.31,8.65L18.56,7.35L16.15,8.39C15.38,7.5 14.32,6.86 13.12,6.62L12.75,4H11.25Z"
);
var gs = Object.defineProperty, vs = Object.getOwnPropertyDescriptor, wt = (e, t, s, i) => {
  for (var r = i > 1 ? void 0 : i ? vs(t, s) : t, n = e.length - 1, a; n >= 0; n--)
    (a = e[n]) && (r = (i ? a(t, s, r) : a(r)) || r);
  return i && r && gs(t, s, r), r;
};
const xe = 260, se = 8;
let q = class extends x {
  constructor() {
    super(...arguments), this.text = "", this._showOnHover = () => {
      this._canHover && this._tip.showPopover();
    }, this._hide = () => {
      this._tip.hidePopover();
    }, this._onClick = (e) => {
      this._canHover && (e.preventDefault(), this._tip.showPopover());
    }, this._onKeyDown = (e) => {
      e.key !== "Escape" || !this._tip.matches(":popover-open") || (e.stopPropagation(), this._hide());
    }, this._place = (e) => {
      if (e.newState !== "open") {
        window.removeEventListener("touchmove", this._hide);
        return;
      }
      window.addEventListener("touchmove", this._hide, { passive: !0 });
      const t = this._button.getBoundingClientRect(), s = window.innerWidth - xe - se, i = t.bottom < window.innerHeight * 0.7, { style: r } = this._tip;
      r.left = `${Math.max(se, Math.min(t.left, s))}px`, r.top = i ? `${t.bottom}px` : "auto", r.bottom = i ? "auto" : `${window.innerHeight - t.top}px`;
    };
  }
  disconnectedCallback() {
    window.removeEventListener("touchmove", this._hide), super.disconnectedCallback();
  }
  render() {
    return o`<button
        type="button"
        popovertarget="tip"
        aria-label="More information"
        aria-describedby="tip"
        @mouseenter=${this._showOnHover}
        @mouseleave=${this._hide}
        @focus=${this._showOnHover}
        @blur=${this._hide}
        @click=${this._onClick}
        @keydown=${this._onKeyDown}
      >
        ${os}
      </button>
      <div
        id="tip"
        class="tip"
        role="tooltip"
        popover
        @beforetoggle=${this._place}
      >
        ${this.text}
      </div>`;
  }
  get _canHover() {
    return window.matchMedia("(hover: hover)").matches;
  }
};
q.styles = $`
    :host {
      display: inline-flex;
    }
    button {
      display: inline-flex;
      padding: var(--space-md);
      margin: calc(-1 * var(--space-md));
      border: none;
      border-radius: var(--radius-full);
      background: none;
      color: var(--text-soft);
      cursor: help;
    }
    button:hover,
    button:focus-visible {
      color: var(--accent-strong);
    }
    button:focus-visible {
      outline: var(--focus-ring);
      outline-offset: calc(-1 * var(--space-xs));
    }
    svg {
      width: var(--icon-xs);
      height: var(--icon-xs);
    }
    .tip {
      position: fixed;
      inset: auto;
      box-sizing: border-box;
      width: max-content;
      max-width: ${xe}px;
      margin: 0;
      padding: var(--space-md) var(--space-lg);
      border: var(--line);
      border-radius: var(--radius-md);
      background: var(--surface-alt);
      color: var(--text);
      box-shadow: var(--shadow);
      font-size: var(--font-sm);
      font-weight: normal;
      line-height: var(--leading);
      letter-spacing: normal;
      text-transform: none;
      pointer-events: none;
    }
  `;
wt([
  u({ attribute: !1 })
], q.prototype, "text", 2);
wt([
  Ot("button")
], q.prototype, "_button", 2);
wt([
  Ot(".tip")
], q.prototype, "_tip", 2);
q = wt([
  C("sundial-info-tip")
], q);
function y(e, t) {
  return o`<div class="section heading">${Ht(e, t)}</div>`;
}
function Ht(e, t) {
  return o`<span class="with-info">
    ${e}
    ${t ? o`<sundial-info-tip .text=${t}></sundial-info-tip>` : l}
  </span>`;
}
function st(e, t, s, i, r, n) {
  const a = Math.max(0, Math.min(100, (e - t) / (s - t) * 100));
  return o`<div class="minmax">
    <div class="minmax-track" style=${n ? `background:${n}` : l}>
      ${n ? l : o`<div class="minmax-fill" style="left:0;width:${a}%"></div>`}
    </div>
    <input
      type="range"
      min=${t}
      max=${s}
      step=${i}
      .value=${String(e)}
      @input=${(h) => r(Number(h.target.value))}
    />
  </div>`;
}
function mt(e, t, s, i, r, n, a, h, c) {
  const g = (p) => (p - r) / (n - r) * 100;
  return o`<div class="field">
    <span class="field-head">
      <span>${e}</span>
      <b>${s}–${i}${t}</b>
    </span>
    ${c ? o`<div class="temp-gradient" style="background:${c}"></div>` : l}
    <div class="minmax">
      <div class="minmax-track">
        <div
          class="minmax-fill"
          style="left:${g(s)}%;width:${Math.max(0, g(i) - g(s))}%"
        ></div>
      </div>
      <input
        type="range"
        min=${r}
        max=${n}
        step=${a}
        .value=${String(s)}
        @input=${(p) => {
    const d = p.target, v = Math.min(Number(d.value), i);
    d.value = String(v), h(v, i);
  }}
      />
      <input
        type="range"
        min=${r}
        max=${n}
        step=${a}
        .value=${String(i)}
        @input=${(p) => {
    const d = p.target, v = Math.max(Number(d.value), s);
    d.value = String(v), h(s, v);
  }}
      />
    </div>
  </div>`;
}
function X(e, t, s, i, r, n) {
  const a = t === 0 && n ? n : me(t);
  return o`<label class="field">
    ${e}
    ${st(t, s, i, 60, r)}
    <span class="duration-preview">${a}</span>
  </label>`;
}
function At(e, t, s) {
  return o`<label class="field"
    >${e}
    <input
      type="number"
      .value=${String(t)}
      @change=${(i) => s(Number(i.target.value))}
    />
  </label>`;
}
function ie(e, t, s, i) {
  return o`<label class="field"
    >${e}
    <input
      type="number"
      step="any"
      placeholder=${s}
      .value=${t != null ? String(t) : ""}
      @change=${(r) => {
    const n = r.target.value.trim(), a = Number(n);
    i(n === "" || !Number.isFinite(a) ? null : a);
  }}
    />
  </label>`;
}
function ut(e, t, s, i, r, n, a, h) {
  return o`<label class="field">
    <span class="field-head">
      <span>${e}</span>
      <b>${t}${n}</b>
    </span>
    ${l}
    ${st(t, s, i, r, a)}
  </label>`;
}
function re(e, t, s) {
  return o`<label class="field"
    >${e}
    <input
      type="time"
      step="1"
      .value=${t ?? ""}
      @change=${(i) => s(i.target.value || null)}
    />
  </label>`;
}
function it(e, t, s, i) {
  return o`<label class="toggle">
    <input
      type="checkbox"
      .checked=${t}
      @change=${(r) => s(r.target.checked)}
    />
    ${Ht(e, i)}
  </label>`;
}
function ne(e, t, s, i, r) {
  return o`<label class="field inline">
    ${Ht(e, r)}
    <select
      @change=${(n) => i(n.target.value)}
    >
      ${s.map(
    (n) => o`<option value=${n.value} ?selected=${n.value === t}>
            ${n.label}
          </option>`
  )}
    </select>
  </label>`;
}
function ke(e, t, s) {
  const { brightness: i, color_temp: r, rgb_color: n } = e ?? dt, a = n ? _t(n) : null, h = e ? "" : "unused", c = t.color ? a ?? $t(r) : "var(--accent-light)", g = (d, v) => o`<span class="field-head">
    <span>${d}</span><b>${e ? v : "–"}</b>
  </span>`, p = e ? o`<div class="swatch-cell">
        <i style="height:${i}%;background:${c}"></i>
      </div>` : o`<div class="swatch-cell unset"></div>`;
  return o`
    <label class="field ${h}">
      ${g("Brightness", `${i}%`)}
      ${st(i, 0, 100, 1, (d) => s({ brightness: d }))}
    </label>
    ${t.color ? o`<label class="field ${a ? "unused" : h}">
          ${g(a ? "RGB" : "Color temp", a ?? `${r} K`)}
          ${st(
    r,
    H,
    I,
    50,
    (d) => s({ color_temp: d, rgb_color: null }),
    Rt(H, I)
  )}
        </label>` : l}
    ${t.rgb ? o`<label class="swatch picker" title="Pick an RGB colour">
          ${p}
          <input
            type="color"
            aria-label="RGB colour"
            .value=${a ?? _t(Wt)}
            @click=${() => {
    a || s({ rgb_color: Wt });
  }}
            @input=${(d) => s({ rgb_color: ts(d.target.value) })}
          />
        </label>` : o`<div class="swatch">${p}</div>`}
  `;
}
var _s = Object.defineProperty, ms = Object.getOwnPropertyDescriptor, k = (e, t, s, i) => {
  for (var r = i > 1 ? void 0 : i ? ms(t, s) : t, n = e.length - 1, a; n >= 0; n--)
    (a = e[n]) && (r = (i ? a(t, s, r) : a(r)) || r);
  return i && r && _s(t, s, r), r;
};
const fs = 8, bs = 17;
let m = class extends x {
  constructor() {
    super(...arguments), this.lights = [], this.status = null, this.sensor = null, this.liveLevels = {}, this.selected = null, this.selectedRow = null, this.previewHour = 12, this.scrollLocked = !1, this.previewActive = !1, this.tool = "select", this.brush = null, this._stroke = null, this._onStrokeStart = (e) => {
      if (!this._painting || !e.isPrimary || e.button !== 0) return;
      const t = this._cellAt(e);
      t && (this._stroke = { x: e.clientX, start: t, last: null }, e.pointerType === "mouse" && this._paintTo(t));
    }, this._onStrokeMove = (e) => {
      const t = this._stroke;
      if (!t || !e.isPrimary) return;
      if (e.buttons === 0) {
        this._stroke = null;
        return;
      }
      if (!t.last) {
        if (Math.abs(e.clientX - t.x) < fs) return;
        this._paintTo(t.start);
      }
      const s = this._cellAt(e);
      s && this._paintTo(s);
    }, this._onStrokeEnd = (e) => {
      !this._stroke || !e.isPrimary || (this._stroke.last || this._paintTo(this._stroke.start), this._stroke = null);
    };
  }
  render() {
    if (!this.timeline)
      return o`<div class="card"><div class="empty">Loading timeline…</div></div>`;
    const e = Math.floor(this.previewHour) % 24, t = [
      "rows",
      this.tool === "select" ? "" : "tooling",
      this._painting ? "painting" : ""
    ].join(" ");
    return o`<div class="card">
      ${this.previewActive ? this._scrubBar() : l}
      <div class="scroll ${this.scrollLocked ? "locked" : ""}">
        <div
          class=${t}
          @pointerdown=${this._onStrokeStart}
          @pointermove=${this._onStrokeMove}
          @pointerup=${this._onStrokeEnd}
          @pointercancel=${() => this._stroke = null}
        >
          <div class="timehead">
            ${this.previewActive ? this._scrubRow() : l}
            ${this._headerRow(e)}
          </div>
          ${this._sunRow()}
          ${this._lightGroups().map(
      (s) => o`
              <div class="heading section-row">${s.area}</div>
              ${s.lights.map((i) => this._lightRow(i))}
            `
    )}
        </div>
      </div>
      <slot name="footer"></slot>
    </div>`;
  }
  get _painting() {
    return this.tool === "draw" || this.tool === "erase";
  }
  _cellAt(e) {
    const s = this.renderRoot.elementFromPoint(e.clientX, e.clientY)?.closest(".cell[data-entity]");
    return s ? { entityId: s.dataset.entity, hour: Number(s.dataset.hour) } : null;
  }
  // Fast drags skip cells, so fill the gap since the last one in the same row.
  _paintTo(e) {
    const t = this._stroke, { last: s } = t;
    if (s?.entityId === e.entityId && s.hour === e.hour) return;
    const i = s?.entityId === e.entityId ? s.hour : e.hour;
    t.last = e;
    const r = Math.min(i, e.hour), n = Math.max(i, e.hour);
    this._emit("paint-cells", {
      entityId: e.entityId,
      hours: R.slice(r, n + 1)
    });
  }
  _onCellClick(e) {
    this.tool === "pick" ? this._emit("pick-cell", e) : this.tool === "select" && e.entityId !== "sun" && this._emit("select-cell", e);
  }
  get _clockLabel() {
    const e = Math.floor(this.previewHour), t = Math.round((this.previewHour - e) * 60);
    return `${String(e).padStart(2, "0")}:${String(t).padStart(2, "0")}`;
  }
  // Both scrubbers work in minutes with 5-minute steps.
  get _minutes() {
    return Math.round(this.previewHour * 60 / z) * z;
  }
  _scrubber() {
    return st(
      this._minutes,
      0,
      ge,
      z,
      (e) => this._emit("scrub", e / 60)
    );
  }
  // Desktop, while previewing: part of the grid, so the track lines up with
  // the hour columns.
  _scrubRow() {
    return o`<div class="gridrow scrubrow">
      <div class="label">
        <span class="clock">${this._clockLabel}</span>
        <button class="now-btn" @click=${this._jumpToNow} title="Jump to now">now</button>
      </div>
      ${this._scrubber()}
    </div>`;
  }
  _scrubBar() {
    return o`<div class="scrub-bar">${this._scrubber()}</div>`;
  }
  _jumpToNow() {
    this._emit("scrub", Y());
  }
  _headerRow(e) {
    return o`<div class="gridrow headrow">
      <div class="label"></div>
      <div class="hours">
        ${R.map(
      (t) => o`<div class="hourhead ${t === e ? "now" : ""}">
            ${Qe(t)}
          </div>`
    )}
      </div>
    </div>`;
  }
  /** Row-level playhead line at the currently shown time. */
  _playhead() {
    const e = this.previewHour % 24 / 24 * 100;
    return o`<div class="playhead" style="left:${e}%"></div>`;
  }
  // A selected hour marks its own cell, so only a whole-row selection fills the row.
  _rowClass(e) {
    return this.selectedRow !== e ? "" : this.selected ? "rowselected" : "rowselected filled";
  }
  _sunRow() {
    const e = this.timeline.sun, t = this._rowClass("sun");
    return o`<div class="gridrow sunrow ${t}">
      <div
        class="label clickable"
        title="Edit the sun"
        @click=${() => this._emit("select-sun", null)}
      >
        <span class="lname">☀️ Sun</span>
        ${this.sensor ? o`<span class="pill lux" title="Light sensor"
              >${fe(this.sensor.lux)}</span
            >` : l}
        ${te}
      </div>
      <div class="cells">
        ${R.map(
      (s) => this._cell(
        e[s],
        "readonly",
        !1,
        !1,
        () => this._onCellClick({ entityId: "sun", hour: s }),
        void 0,
        void 0,
        !1,
        this._liveLevel("sun", s)
      )
    )}
        ${this._playhead()}
      </div>
    </div>`;
  }
  // Consecutive lights that share an area render under one area heading (the
  // backend sorts by area already); unassigned lights group under "Other".
  _lightGroups() {
    const e = [];
    for (const t of this.lights) {
      const s = t.area_name ?? "Other", i = e[e.length - 1];
      i && i.area === s ? i.lights.push(t) : e.push({ area: s, lights: [t] });
    }
    return e.length === 1 && e[0].area === "Other" && (e[0].area = "Lights"), e;
  }
  _lightRow(e) {
    const t = this.timeline.lights[e.entity_id] ?? [], s = this._rowClass(e.entity_id), i = this.tool === "draw" && !ve(e, this.brush), r = i ? this.brush ? "This light can't do RGB colours" : "Pick or set a value first" : null;
    return o`<div
      class="gridrow lightrow ${s} ${i ? "blocked" : ""}"
    >
      <div
        class="label clickable"
        title="Edit ${e.name}"
        @click=${() => this._emit("select-light", e.entity_id)}
      >
        <span class="lname">${e.name}</span>
        ${this._statusTag(e.entity_id)} ${te}
      </div>
      <div
        class="cells"
        title=${r ?? l}
      >
        ${R.map((n) => {
      const a = t[n], h = this.selected?.entityId === e.entity_id && this.selected?.hour === n;
      return this._cell(
        a,
        "",
        !!a?.explicit,
        h,
        () => this._onCellClick({ entityId: e.entity_id, hour: n }),
        e,
        n,
        i,
        a?.explicit ? void 0 : this._liveLevel(e.entity_id, n)
      );
    })}
        ${this._playhead()}
      </div>
    </div>`;
  }
  // One pill beside the name. A light that's off or unavailable isn't being
  // driven, so its control mode says nothing useful — show the power state
  // instead. An on light is the reverse: "on" is evident from the row, the
  // mode isn't. Absent while the first status poll is in flight.
  _statusTag(e) {
    const t = this.status?.lights[e];
    if (!t) return l;
    if (t.state !== "on") {
      const s = t.state === "off";
      return o`<span class="pill idle">${s ? "Off" : "Unavailable"}</span>`;
    }
    return t.manual_control ? o`<span class="pill manual">Manual</span>` : o`<span class="pill">Auto</span>`;
  }
  _liveLevel(e, t) {
    return t === Math.floor(Y()) ? this.liveLevels[e] : void 0;
  }
  _cell(e, t, s, i, r, n, a, h = !1, c) {
    const g = c ?? e?.brightness ?? 0, p = n?.supports_rgb && e && "rgb_color" in e ? e.rgb_color : null, d = e ? _e({ color_temp: e.color_temp, rgb_color: p }, !B(n)) : "transparent", v = p ? _t(p) : `${e?.color_temp} K`, S = [
      "cell",
      t,
      s ? "explicit" : "",
      i ? "selected" : "",
      c !== void 0 ? "live" : ""
    ].join(" "), U = c !== void 0 ? `${c}% now, dimmed by the light sensor` : `${g}%`;
    return o`<div
      class=${S}
      data-entity=${n?.entity_id ?? l}
      data-hour=${a ?? l}
      @click=${r}
      title=${e && !h ? `${U} · ${v}` : l}
    >
      <div class="fill" style="height:${g}%;background:${d}"></div>
    </div>`;
  }
  _emit(e, t) {
    this.dispatchEvent(
      new CustomEvent(e, { detail: t, bubbles: !0, composed: !0 })
    );
  }
};
m.styles = [
  N,
  $e,
  we,
  $`
      :host {
        display: block;
        height: 100%;
        min-height: 0;
      }
      .card {
        display: flex;
        flex-direction: column;
        max-height: 100%;
        margin: 0;
        padding: 0;
        overflow: hidden;
      }
      .scroll {
        min-height: 0;
        overflow: hidden auto;
        overscroll-behavior: contain;
        padding-bottom: var(--space-xl);
      }
      .scroll.locked {
        overflow: hidden;
        touch-action: none;
      }
      slot[name="footer"]::slotted(*) {
        flex: none;
      }
      .rows {
        display: flex;
        flex-direction: column;
        gap: var(--hairline);
        padding: 0 var(--inset);
        isolation: isolate;
      }
      .gridrow {
        display: grid;
        grid-template-columns: var(--label-width) minmax(0, 1fr);
        gap: var(--hairline);
        align-items: center;
      }
      .lightrow + .lightrow {
        margin-top: var(--space-sm);
      }
      .filled {
        position: relative;
      }
      .filled::before {
        content: "";
        position: absolute;
        z-index: -1;
        inset: calc(-1 * var(--space-2xs)) calc(-1 * var(--space-md));
        border-radius: var(--radius-md);
        background: var(--surface-alt);
      }
      .section-row {
        margin: var(--space-3xl) 0 var(--space-md);
        padding-bottom: var(--space-sm);
        border-bottom: var(--line);
      }
      .timehead {
        position: sticky;
        /* Hides rows peeking through at fractional scroll positions. */
        top: calc(-1 * var(--hairline));
        z-index: 1;
        padding: var(--space-lg) 0 var(--space-xs);
        background: var(--surface);
      }
      .hours {
        container: hours / inline-size;
        font-size: var(--font-xs);
      }
      .hourhead {
        overflow: hidden;
        text-align: center;
        color: var(--text-soft);
        transition: opacity var(--duration) ease;
      }
      @container hours (max-width: ${R.length * bs}px) {
        .hourhead {
          opacity: 0;
        }
      }
      .hourhead.now {
        color: var(--accent-strong);
        font-weight: bold;
      }
      .label {
        display: flex;
        align-items: center;
        gap: var(--space-xs);
        min-width: 0;
        padding-right: var(--space-xs);
        font-size: var(--font-sm);
        font-weight: var(--weight-medium);
        white-space: nowrap;
      }
      .label.clickable {
        cursor: pointer;
      }
      .label svg {
        flex: none;
        width: var(--icon-xs);
        height: var(--icon-xs);
        opacity: var(--faded);
      }
      .label.clickable:hover svg {
        opacity: 1;
      }
      .pill.lux {
        text-transform: none;
        font-variant-numeric: tabular-nums;
      }
      .sunrow .label,
      .rowselected .label {
        color: var(--accent-strong);
      }
      .lname {
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .clock {
        font-variant-numeric: tabular-nums;
        font-weight: bold;
        color: var(--accent-strong);
      }
      .now-btn {
        background: none;
        border: none;
        padding: 0;
        margin-left: auto;
        font-size: var(--font-xs);
        color: var(--text-soft);
        cursor: pointer;
      }
      .now-btn:hover {
        color: var(--accent-strong);
      }
      .playhead {
        position: absolute;
        inset-block: 0;
        width: var(--hairline);
        background: var(--accent);
        opacity: var(--faded);
        pointer-events: none;
      }
      .cell {
        height: var(--chart-height);
        cursor: pointer;
      }
      .cell.readonly {
        cursor: default;
      }
      .cell.live .fill {
        border-top: var(--stroke) solid var(--accent-strong);
      }
      .cell.selected {
        position: relative;
      }
      .cell.selected::after {
        content: "";
        position: absolute;
        inset: 0;
        border: var(--stroke) solid var(--accent-strong);
        border-radius: inherit;
      }
      .tooling .cell {
        cursor: crosshair;
        -webkit-user-select: none;
        user-select: none;
      }
      .painting .cells {
        touch-action: pan-y;
      }
      .painting .sunrow .cells,
      .blocked .cells {
        opacity: var(--faded);
      }
      .painting .sunrow .cell,
      .blocked .cell {
        cursor: not-allowed;
      }
      @media (hover: hover) {
        .tooling .gridrow:not(.blocked) .cell[data-entity]:hover,
        .tooling:not(.painting) .cell:hover {
          background: var(--accent-soft);
        }
      }
      .scrub-bar {
        display: none;
      }
      @container ${ot} {
        .card {
          height: 100%;
        }
        .scroll {
          flex: 1;
        }
        .scrub-bar {
          display: block;
          flex: none;
          padding: var(--space-md) var(--inset) var(--space-xs);
        }
        .scrubrow,
        .headrow .label {
          display: none;
        }
        .timehead {
          padding: var(--hairline) 0 var(--space-xs);
          background: var(--bg);
        }
        .hours {
          container: none;
          font-size: var(--font-2xs);
        }
        .gridrow {
          grid-template-columns: minmax(0, 1fr);
        }
        .lightrow + .lightrow {
          margin-top: var(--space-md);
        }
        .section-row {
          margin-bottom: var(--space-xs);
        }
        .label {
          padding: var(--space-xs) 0;
        }
      }
    `
];
k([
  u({ attribute: !1 })
], m.prototype, "lights", 2);
k([
  u({ attribute: !1 })
], m.prototype, "timeline", 2);
k([
  u({ attribute: !1 })
], m.prototype, "status", 2);
k([
  u({ attribute: !1 })
], m.prototype, "sensor", 2);
k([
  u({ attribute: !1 })
], m.prototype, "liveLevels", 2);
k([
  u({ attribute: !1 })
], m.prototype, "selected", 2);
k([
  u({ attribute: !1 })
], m.prototype, "selectedRow", 2);
k([
  u({ type: Number })
], m.prototype, "previewHour", 2);
k([
  u({ type: Boolean })
], m.prototype, "scrollLocked", 2);
k([
  u({ type: Boolean })
], m.prototype, "previewActive", 2);
k([
  u({ attribute: !1 })
], m.prototype, "tool", 2);
k([
  u({ attribute: !1 })
], m.prototype, "brush", 2);
m = k([
  C("sundial-timeline-grid")
], m);
var $s = Object.defineProperty, ws = Object.getOwnPropertyDescriptor, Z = (e, t, s, i) => {
  for (var r = i > 1 ? void 0 : i ? ws(t, s) : t, n = e.length - 1, a; n >= 0; n--)
    (a = e[n]) && (r = (i ? a(t, s, r) : a(r)) || r);
  return i && r && $s(t, s, r), r;
};
const ys = [
  { id: "select", label: "Select", title: "Select an hour to edit it", icon: hs },
  { id: "pick", label: "Pick", title: "Copy a value from the timeline", icon: ds },
  { id: "draw", label: "Draw", title: "Draw your value on the timeline", icon: St },
  { id: "erase", label: "Erase", title: "Put hours back on the sun", icon: us }
], xs = 480;
let E = class extends x {
  constructor() {
    super(...arguments), this.tool = "select", this.brush = null, this.color = !0, this.rgb = !0, this.live = !1;
  }
  render() {
    return o`
      <div class="tools">${ys.map((e) => this._toolButton(e))}</div>
      ${this.tool === "draw" ? this._renderBrush() : this._renderLegend()}
    `;
  }
  _renderLegend() {
    return o`<div class="legend">
      ${this.live ? o`<span><i class="live"></i>Light sensor bias</span>` : l}
      <span><i class="overridden"></i>Overridden</span>
      <span><i class="selected"></i>Selected</span>
    </div>`;
  }
  _renderBrush() {
    return o`<div class="brush">
      ${ke(
      this.brush,
      { color: this.color, rgb: this.rgb },
      (e) => this._emit("brush-change", e)
    )}
    </div>`;
  }
  _toolButton({ id: e, label: t, title: s, icon: i }) {
    const r = this.tool === e;
    return o`<button
      class="icon-btn ${r ? "active" : ""}"
      title=${s}
      aria-label=${t}
      aria-pressed=${r}
      @click=${() => this._emit("tool-change", e)}
    >
      ${i}
    </button>`;
  }
  _emit(e, t) {
    this.dispatchEvent(
      new CustomEvent(e, { detail: t, bubbles: !0, composed: !0 })
    );
  }
};
E.styles = [
  N,
  ye,
  we,
  $`
      :host {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-md) var(--space-2xl);
        padding: var(--space-md) var(--inset);
        container-type: inline-size;
        border-top: var(--line);
        background: var(--surface);
      }
      .tools {
        display: flex;
        gap: var(--space-sm);
      }
      .brush {
        flex: 1;
        display: flex;
        align-items: center;
        gap: var(--space-lg);
        max-width: var(--brush-width);
        margin-left: auto;
      }
      .brush .field {
        flex: 1;
        gap: 0;
        min-width: 0;
        font-size: var(--font-xs);
        line-height: 1;
      }
      .legend {
        display: flex;
        gap: var(--space-xl);
        margin-left: auto;
        font-size: var(--font-xs);
        color: var(--text-soft);
      }
      .legend span {
        display: flex;
        align-items: center;
        gap: var(--space-sm);
      }
      .legend i {
        width: var(--space-lg);
        height: var(--space-lg);
        border-radius: var(--radius-xs);
      }
      .legend .overridden {
        background: var(--border);
      }
      .legend .selected {
        border: var(--stroke) solid var(--accent-strong);
      }
      @container (max-width: ${xs}px) {
        .brush {
          order: -1;
          flex: 1 0 100%;
          max-width: none;
        }
      }
      @container ${ot} {
        :host {
          padding-bottom: calc(var(--space-md) + var(--safe-bottom));
        }
      }
    `
];
Z([
  u({ attribute: !1 })
], E.prototype, "tool", 2);
Z([
  u({ attribute: !1 })
], E.prototype, "brush", 2);
Z([
  u({ type: Boolean })
], E.prototype, "color", 2);
Z([
  u({ type: Boolean })
], E.prototype, "rgb", 2);
Z([
  u({ type: Boolean })
], E.prototype, "live", 2);
E = Z([
  C("sundial-edit-toolbar")
], E);
var ks = Object.defineProperty, Ss = Object.getOwnPropertyDescriptor, It = (e, t, s, i) => {
  for (var r = i > 1 ? void 0 : i ? Ss(t, s) : t, n = e.length - 1, a; n >= 0; n--)
    (a = e[n]) && (r = (i ? a(t, s, r) : a(r)) || r);
  return i && r && ks(t, s, r), r;
};
let rt = class extends x {
  constructor() {
    super(...arguments), this.cells = [], this.colorless = !1;
  }
  render() {
    return o`<div class="cells">
      ${this.cells.map(
      (e) => o`<div class="cell ${e.explicit ? "explicit" : ""}">
          <div
            class="fill"
            style="height:${e.brightness}%;background:${_e(
        e,
        this.colorless
      )}"
          ></div>
        </div>`
    )}
    </div>`;
  }
};
rt.styles = [
  $e,
  $`
      :host {
        display: block;
      }
      .cell {
        height: var(--control-lg);
      }
    `
];
It([
  u({ attribute: !1 })
], rt.prototype, "cells", 2);
It([
  u({ type: Boolean })
], rt.prototype, "colorless", 2);
rt = It([
  C("sundial-row-preview")
], rt);
var As = Object.defineProperty, Cs = Object.getOwnPropertyDescriptor, Dt = (e, t, s, i) => {
  for (var r = i > 1 ? void 0 : i ? Cs(t, s) : t, n = e.length - 1, a; n >= 0; n--)
    (a = e[n]) && (r = (i ? a(t, s, r) : a(r)) || r);
  return i && r && As(t, s, r), r;
};
const lt = 4 * 3600, ae = 4 * 3600;
let nt = class extends x {
  constructor() {
    super(...arguments), this.sensor = null;
  }
  render() {
    const e = this.sun;
    return o`
      ${y(
      "Brightness",
      "Every hour you haven't set yourself follows the sun, and each light stays within its own limits."
    )}
      ${mt(
      "Range",
      "%",
      e.min_brightness,
      e.max_brightness,
      0,
      100,
      1,
      (t, s) => this._patch({ min_brightness: t, max_brightness: s })
    )}
      ${e.min_brightness <= 0 ? o`<p class="warn">
            At 0% lights following the sun can turn off at night, and Sundial
            won't turn them back on automatically.
          </p>` : l}
      ${y("Color temperature")}
      ${mt(
      "Range",
      " K",
      e.min_color_temp,
      e.max_color_temp,
      H,
      I,
      50,
      (t, s) => this._patch({ min_color_temp: t, max_color_temp: s }),
      Rt(H, I)
    )}
      ${y(
      "Sunrise & sunset",
      "Fill in a time if you don't want to follow the real sun. The offset moves sunrise or sunset earlier or later."
    )}
      <div class="pair">
        ${re(
      "Fixed sunrise",
      e.sunrise_time,
      (t) => this._patch({ sunrise_time: t })
    )}
        ${re(
      "Fixed sunset",
      e.sunset_time,
      (t) => this._patch({ sunset_time: t })
    )}
      </div>
      <div class="pair">
        ${X(
      "Sunrise offset",
      e.sunrise_offset,
      Math.min(-lt, e.sunrise_offset),
      Math.max(lt, e.sunrise_offset),
      (t) => this._patch({ sunrise_offset: t })
    )}
        ${X(
      "Sunset offset",
      e.sunset_offset,
      Math.min(-lt, e.sunset_offset),
      Math.max(lt, e.sunset_offset),
      (t) => this._patch({ sunset_offset: t })
    )}
      </div>
      ${y(
      "Ramp",
      "This is how long the light takes to fade around sunrise and sunset. The dark side is the part at night, the light side the part during the day."
    )}
      <div class="pair">
        ${X(
      "Dark side",
      e.ramp_dark,
      0,
      Math.max(ae, e.ramp_dark),
      (t) => this._patch({ ramp_dark: t })
    )}
        ${X(
      "Light side",
      e.ramp_light,
      0,
      Math.max(ae, e.ramp_light),
      (t) => this._patch({ ramp_light: t })
    )}
      </div>
      ${this.sensor ? this._renderSensor(this.sensor) : l}
    `;
  }
  _renderSensor(e) {
    const t = this.sun.light_sensor_enabled;
    return o`
      ${y("Light sensor")}
      <p class="muted intro">
        Let measured natural light affect your lighting using a light sensor.
      </p>
      <div class="actions">
        ${it(
      "Use light sensor",
      t,
      (s) => this._patch({ light_sensor_enabled: s })
    )}
      </div>
      ${t ? this._renderSensorFields(e) : l}
    `;
  }
  _renderSensorFields(e) {
    const t = this.sun, [s, i] = (e.auto_range ?? [0, 100]).map(Math.round), r = t.light_sensor_min === null && t.light_sensor_max === null;
    return o`
      ${ut(
      "Strength",
      t.light_sensor_strength,
      0,
      100,
      5,
      "%",
      (n) => this._patch({ light_sensor_strength: n })
    )}
      <div class="actions">
        ${it(
      r && e.auto_range ? `Automatic range (${s}–${i} lx)` : "Automatic range",
      r,
      (n) => this._patch({
        light_sensor_min: n ? null : s,
        light_sensor_max: n ? null : i
      }),
      "The darkest and brightest of an average day, over the past 30 days."
    )}
      </div>
      ${r ? e.auto_range ? l : o`<p class="warn">
              Not enough sensor data yet, so it has no effect for now. You can also
              set the range yourself.
            </p>` : o`<div class="pair">
            ${At(
      "Darkest (lx)",
      t.light_sensor_min ?? s,
      (n) => this._patch({ light_sensor_min: n })
    )}
            ${At(
      "Brightest (lx)",
      t.light_sensor_max ?? i,
      (n) => this._patch({ light_sensor_max: n })
    )}
          </div>`}
    `;
  }
  _patch(e) {
    this.dispatchEvent(
      new CustomEvent("sun-changed", {
        detail: { ...this.sun, ...e },
        bubbles: !0,
        composed: !0
      })
    );
  }
};
nt.styles = [
  N,
  $`
      .intro {
        margin: 0 0 var(--space-lg);
      }
    `
];
Dt([
  u({ attribute: !1 })
], nt.prototype, "sun", 2);
Dt([
  u({ attribute: !1 })
], nt.prototype, "sensor", 2);
nt = Dt([
  C("sundial-sun-config")
], nt);
var Ls = Object.defineProperty, Es = Object.getOwnPropertyDescriptor, yt = (e, t, s, i) => {
  for (var r = i > 1 ? void 0 : i ? Es(t, s) : t, n = e.length - 1, a; n >= 0; n--)
    (a = e[n]) && (r = (i ? a(t, s, r) : a(r)) || r);
  return i && r && Ls(t, s, r), r;
};
let G = class extends x {
  /** Run an API mutation and bubble the resulting config (or error) up. */
  async run(e) {
    try {
      const t = await e;
      this.dispatchEvent(
        new CustomEvent("config-changed", {
          detail: t,
          bubbles: !0,
          composed: !0
        })
      );
    } catch (t) {
      this._error(t);
    }
  }
  _error(e) {
    this.dispatchEvent(
      new CustomEvent("panel-error", {
        detail: vt(e),
        bubbles: !0,
        composed: !0
      })
    );
  }
  async _export() {
    try {
      const e = await this.api.exportConfig(), t = new Blob([JSON.stringify(e, null, 2)], {
        type: "application/json"
      }), s = URL.createObjectURL(t), i = document.createElement("a");
      i.href = s, i.download = "sundial-config.json", i.click(), URL.revokeObjectURL(s);
    } catch (e) {
      this._error(e);
    }
  }
  async _onImportFile(e) {
    const t = e.target, s = t.files?.[0];
    if (t.value = "", !!s)
      try {
        const i = JSON.parse(await s.text());
        await this.run(this.api.importConfig(i));
      } catch (i) {
        this._error(i);
      }
  }
  render() {
    const e = this.config.settings, t = (s) => void this.run(this.api.updateSettings(s));
    return o`
      ${y("Adaptation")}
      <div class="grid">
        ${ut(
      "Interval",
      e.interval,
      10,
      300,
      5,
      " s",
      (s) => t({ interval: s })
    )}
        ${ut(
      "Transition",
      e.transition,
      0,
      300,
      1,
      " s",
      (s) => t({ transition: s })
    )}
        ${ut(
      "Turn-on transition",
      e.initial_transition,
      0,
      300,
      1,
      " s",
      (s) => t({ initial_transition: s })
    )}
      </div>
      ${y(
      "Manual control",
      "If you change a light yourself, Sundial leaves it alone. With auto-reset it takes over again after the time you pick here."
    )}
      <div class="actions">
        ${it(
      "Pause when controlled manually",
      e.take_over_control,
      (s) => t({ take_over_control: s })
    )}
      </div>
      <div class="grid">
        ${X(
      "Auto-reset override",
      e.autoreset_control,
      0,
      3600,
      (s) => t({ autoreset_control: s }),
      "Never"
    )}
      </div>
      ${y(
      "Light commands",
      "Some lights get brightness and colour one after the other, and this is the pause in between. Make it longer if a light misses the second one."
    )}
      <div class="grid">
        ${At(
      "Pause in ms",
      e.send_split_delay,
      (s) => t({ send_split_delay: s })
    )}
      </div>
      ${y(
      "Location",
      "Sundial uses this to work out when the sun rises and sets. Leave it empty to use your home's location."
    )}
      <div class="pair">
        ${ie(
      "Latitude",
      e.sun_latitude,
      this.config.home_latitude.toFixed(4),
      (s) => t({ sun_latitude: s })
    )}
        ${ie(
      "Longitude",
      e.sun_longitude,
      this.config.home_longitude.toFixed(4),
      (s) => t({ sun_longitude: s })
    )}
      </div>
      ${y(
      "Backup",
      "Export saves all your schemas and settings to a file. Import replaces everything you have now with what's in that file."
    )}
      <div class="pair">
        <button class="btn ghost" @click=${() => void this._export()}>
          Export
        </button>
        <button class="btn ghost" @click=${() => this._fileInput.click()}>
          Import
        </button>
      </div>
      <input
        type="file"
        accept=".json,application/json"
        hidden
        @change=${this._onImportFile}
      />
      <p class="about">Sundial · v${this.config.version}</p>
    `;
  }
};
G.styles = [
  N,
  $`
      .about {
        margin: var(--space-3xl) 0 0;
        text-align: center;
        font-size: var(--font-xs);
        color: var(--text-soft);
      }
    `
];
yt([
  u({ attribute: !1 })
], G.prototype, "config", 2);
yt([
  u({ attribute: !1 })
], G.prototype, "api", 2);
yt([
  Ot("input[type=file]")
], G.prototype, "_fileInput", 2);
G = yt([
  C("sundial-settings-tab")
], G);
var Ms = Object.defineProperty, Ts = Object.getOwnPropertyDescriptor, K = (e, t, s, i) => {
  for (var r = i > 1 ? void 0 : i ? Ts(t, s) : t, n = e.length - 1, a; n >= 0; n--)
    (a = e[n]) && (r = (i ? a(t, s, r) : a(r)) || r);
  return i && r && Ms(t, s, r), r;
};
const Ps = {
  explicit_turn_on: "Adjusted manually",
  diverged: "Adjusted somewhere else",
  turned_on_while_scheduled_off: "Switched on outside its schedule",
  service: "Set to manual by an automation"
}, Os = {
  applied: "Updated because of schedule",
  turned_off: "Turned off because of schedule",
  skipped_disabled: "Idle — Sundial is disabled",
  skipped_manual: "Idle — Manually controlled",
  skipped_at_target: "Idle — Current status is correct",
  skipped_light_off: "Idle — Light is off",
  skipped_no_state: "Idle — Light not found"
};
function ct(e, t) {
  if (!e) return "—";
  const s = Math.round((new Date(e).getTime() - t) / 1e3), i = Math.abs(s), r = i < 60 ? `${i}s` : me(i);
  return i < 5 ? "just now" : s < 0 ? `${r} ago` : `in ${r}`;
}
function oe(e) {
  return e ? new Date(e).toLocaleTimeString(void 0, {
    hour: "2-digit",
    minute: "2-digit"
  }) : "—";
}
function kt(e) {
  if (!e) return "—";
  const t = [];
  if (e.brightness_pct !== null && t.push(`${e.brightness_pct}%`), e.color_temp_kelvin !== null && t.push(`${e.color_temp_kelvin} K`), e.rgb_color && t.push(`rgb(${e.rgb_color.join(", ")})`), !t.length) return "—";
  const s = e.rgb_color ? _t(e.rgb_color) : e.color_temp_kelvin !== null ? $t(e.color_temp_kelvin) : null;
  return o`${s ? o`<i class="chip" style="background:${s}"></i>` : l}${t.join(" · ")}`;
}
function Rs(e) {
  return `${fe(e.lux)} · brightness × ${e.brightness_pct}%`;
}
let M = class extends x {
  constructor() {
    super(...arguments), this.status = null, this.entityId = null, this.open = !1, this._busy = !1, this._onToggle = (e) => {
      const t = e.target.open;
      t !== this.open && (this.open = t, this.dispatchEvent(
        new CustomEvent("status-toggle", {
          detail: t,
          bubbles: !0,
          composed: !0
        })
      ));
    };
  }
  render() {
    return o`<details
      class="section"
      ?open=${this.open}
      @toggle=${this._onToggle}
    >
      <summary class="heading">Status ${ps}</summary>
      ${this.status ? this.entityId ? this._renderLight(this.entityId) : this._renderSun() : o`<p class="muted sub">Loading…</p>`}
    </details>`;
  }
  _row(e, t) {
    return o`<div class="row"><span>${e}</span><b>${t}</b></div>`;
  }
  _renderLight(e) {
    const t = this.status, s = t.lights[e];
    if (!s)
      return o`<p class="muted sub">
        Not controlled by Sundial — add it in the integration's options.
      </p>`;
    const i = new Date(t.now).getTime(), r = s.state === "on", n = s.target?.rgb_color ? { ...s.target, color_temp_kelvin: null } : s.target;
    return o`
      <div class="rows">
        ${this._row(
      "Control",
      o`<span class="pill ${s.manual_control ? "manual" : ""}"
            >${s.manual_control ? "Manual" : "Automatic"}</span
          >`
    )}
        ${s.manual_control ? o`
              ${this._row(
      "Reason",
      s.manual_reason ? Ps[s.manual_reason] : "unknown"
    )}
              ${s.auto_reset_at ? this._row(
      "Back to automatic",
      ct(s.auto_reset_at, i)
    ) : l}
            ` : l}
        ${this._row("Target", kt(n))}
        ${this._row(
      "Reports",
      r ? kt(s.reported) : s.state ?? "not found"
    )}
        ${this._row(
      "Last run",
      s.last_outcome ? `${Os[s.last_outcome]} · ${ct(s.last_evaluated_at, i)}` : "—"
    )}
        ${this._row("Next run", ct(t.global.next_pass_at, i))}
        ${s.group.kind === "group" ? this._row(
      "Group",
      `${s.group.members} lights · ${s.group.members_on} on`
    ) : l}
      </div>
      ${s.group.kind === "group" ? o`<p class="warn">
            Light groups can misbehave. Adding the individual lights is
            recommended.
          </p>` : l}
      ${s.manual_control ? o`<div class="actions">
            <button
              class="btn ghost small"
              ?disabled=${this._busy}
              @click=${() => this._returnToAutomatic(e)}
            >
              Return to automatic
            </button>
          </div>` : l}
    `;
  }
  _renderSun() {
    const e = this.status, { sun: t } = e, s = e.global, i = new Date(e.now).getTime();
    return o`
      <div class="rows">
        ${this._row(
      "Adaptation",
      o`<span class="pill ${s.enabled ? "" : "manual"}"
            >${s.enabled ? "Enabled" : "Disabled"}</span
          >`
    )}
        ${this._row(
      "Sun",
      `${t.is_day ? "day" : "night"} · up ${oe(t.nearest_sunrise)} · down ${oe(t.nearest_sunset)}`
    )}
        ${this._row("Sun now", kt(t.values))}
        ${e.light_sensor ? this._row("Light sensor", Rs(e.light_sensor)) : l}
        ${this._row(
      "Next run",
      `${ct(s.next_pass_at, i)}${s.pass_running ? " · running" : ""}`
    )}
        ${this._row(
      "Lights",
      `${s.light_count} controlled · ${s.manual_count} manual` + (s.unavailable_count ? ` · ${s.unavailable_count} unavailable` : "")
    )}
      </div>
    `;
  }
  async _returnToAutomatic(e) {
    this._busy = !0;
    try {
      const t = await this.api.setManualControl(e, !1);
      this.dispatchEvent(
        new CustomEvent("status-changed", {
          detail: t,
          bubbles: !0,
          composed: !0
        })
      );
    } finally {
      this._busy = !1;
    }
  }
};
M.styles = [
  N,
  $`
      :host {
        display: block;
        margin-top: var(--space-3xl);
      }
      summary {
        cursor: pointer;
        list-style: none;
      }
      summary::-webkit-details-marker {
        display: none;
      }
      summary svg {
        width: var(--icon-xs);
        height: var(--icon-xs);
        color: var(--text-soft);
        transition: transform var(--duration) ease;
      }
      [open] summary svg {
        color: var(--accent-strong);
        transform: rotate(180deg);
      }
      .rows {
        display: grid;
        gap: var(--space-xs);
        margin-top: var(--space-md);
      }
      .row {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--space-lg);
        font-size: var(--font-sm);
      }
      .row > span {
        color: var(--text-soft);
        flex: none;
      }
      .row > b {
        color: var(--accent-strong);
        font-weight: var(--weight-semibold);
        font-variant-numeric: tabular-nums;
        text-align: right;
        overflow-wrap: anywhere;
      }
      .chip {
        display: inline-block;
        width: var(--space-md);
        height: var(--space-md);
        margin-right: var(--space-sm);
        border: var(--line);
        border-radius: var(--radius-full);
      }
      .sub {
        margin: var(--space-md) 0 0;
        font-size: var(--font-sm);
      }
    `
];
K([
  u({ attribute: !1 })
], M.prototype, "status", 2);
K([
  u({ attribute: !1 })
], M.prototype, "entityId", 2);
K([
  u({ attribute: !1 })
], M.prototype, "api", 2);
K([
  u({ type: Boolean })
], M.prototype, "open", 2);
K([
  f()
], M.prototype, "_busy", 2);
M = K([
  C("sundial-status-section")
], M);
var Hs = Object.defineProperty, Is = Object.getOwnPropertyDescriptor, b = (e, t, s, i) => {
  for (var r = i > 1 ? void 0 : i ? Is(t, s) : t, n = e.length - 1, a; n >= 0; n--)
    (a = e[n]) && (r = (i ? a(t, s, r) : a(r)) || r);
  return i && r && Hs(t, s, r), r;
};
let _ = class extends x {
  constructor() {
    super(...arguments), this.preview = !1, this.mobile = !1, this._sel = null, this._closing = !1, this._previewHour = Y(), this._status = null, this._statusOpen = !1, this._tool = "select", this._brush = null, this._onKeyDown = (e) => {
      const t = this.mobile && this._sel;
      e.key !== "Escape" || t || (this._tool = "select", this._closeSide());
    }, this._closeSide = async () => {
      if (!this._sel) return;
      this._closing = !0, await this.updateComplete;
      const e = this.renderRoot.querySelector(".side")?.getAnimations() ?? [];
      await Promise.allSettled(e.map((t) => t.finished)), this._closing && (this._sel = null);
    }, this._closeDrawer = () => {
      const e = this.renderRoot.querySelector("dialog.drawer");
      if (!e || !e.open || !e.classList.contains("shown")) return;
      const t = () => {
        window.clearTimeout(i), e.removeEventListener("transitionend", s), e.open && e.close();
      }, s = (r) => {
        r.target === e && r.propertyName === "transform" && t();
      };
      e.addEventListener("transitionend", s), e.classList.remove("shown");
      const i = window.setTimeout(t, 400);
    }, this._onDrawerCancel = (e) => {
      e.preventDefault(), this._closeDrawer();
    }, this._onDrawerClick = (e) => {
      e.target instanceof HTMLDialogElement && this._closeDrawer();
    }, this._setActive = () => {
      this.api.setActiveSchema(this._draft.id).then((e) => this._emit("config-changed", e)).catch((e) => this._emit("panel-error", vt(e)));
    }, this._rename = () => {
      const e = window.prompt("Schema name", this._draft.name);
      if (e === null) return;
      const t = e.trim();
      !t || t === this._draft.name || this._patchSchema({ name: t });
    }, this._delete = () => {
      const e = this._draft.name || this._draft.id;
      window.confirm(`Delete schema "${e}"? This cannot be undone.`) && this._emit("schema-delete", this._draft.id);
    };
  }
  get _active() {
    return this.schema.id === this.config.active_schema_id;
  }
  connectedCallback() {
    super.connectedCallback(), window.addEventListener("keydown", this._onKeyDown);
  }
  willUpdate(e) {
    e.has("_sel") && (this._closing = !1), e.has("schema") && (this._draft?.id !== this.schema.id ? (this._flushSave(), this._draft = structuredClone(this.schema), this._sel = null, this._loadTimeline()) : this._saveTimer === void 0 && JSON.stringify(this.schema) !== JSON.stringify(this._draft) && (this._draft = structuredClone(this.schema), this._loadTimeline())), e.has("preview") && e.get("preview") !== void 0 && (this.preview ? this._sendPreview() : (this._previewHour = Y(), this.api.apply()));
  }
  disconnectedCallback() {
    this._flushSave(), window.clearTimeout(this._previewTimer), window.clearTimeout(this._timelineTimer), this._stopStatusPolling(), window.removeEventListener("keydown", this._onKeyDown), super.disconnectedCallback();
  }
  // The drawer is rendered only while something is selected on mobile; open
  // it as a modal (backdrop, Esc, focus trap for free) right after render.
  // The forced reflow between showModal and .shown makes the off-screen
  // start state stick, so the class change transitions instead of snapping.
  updated() {
    const e = this.renderRoot.querySelector("dialog.drawer");
    e && !e.open && (e.showModal(), e.getBoundingClientRect(), e.classList.add("shown"));
  }
  // --- live status ---------------------------------------------------------
  // Polled for as long as the editor is mounted: the Status section needs it
  // while a sheet is open, and the timeline's per-row on/off + auto/manual
  // tags need it all the time.
  firstUpdated() {
    this._loadStatus(), this._statusTimer = window.setInterval(() => void this._loadStatus(), 2e3);
  }
  _stopStatusPolling() {
    this._statusTimer !== void 0 && (window.clearInterval(this._statusTimer), this._statusTimer = void 0);
  }
  async _loadStatus() {
    try {
      this._status = await this.api.status(), this.preview || (this._previewHour = Y());
    } catch {
    }
  }
  // Preview and other schemas show the plan, which the sensor doesn't touch.
  get _liveSensor() {
    const e = this._status?.light_sensor;
    return !this.preview && this._draft.id === this.config.active_schema_id && e?.active ? e : null;
  }
  get _liveLevels() {
    const e = this._status, t = this._liveSensor?.brightness_pct;
    if (!e || t === void 0) return {};
    const s = e.sun.values.brightness_pct ?? 0, i = { sun: Math.round(s * t / 100) };
    if (t >= 100) return i;
    for (const [r, n] of Object.entries(e.lights)) {
      const a = n.state === "on" && !n.manual_control, h = n.target?.brightness_pct ?? null;
      a && h !== null && this._lightCfg(r).use_light_sensor && (i[r] = h);
    }
    return i;
  }
  _renderStatus(e) {
    return o`<sundial-status-section
      .status=${this._status}
      .entityId=${e}
      .api=${this.api}
      .open=${this._statusOpen}
      @status-toggle=${(t) => this._statusOpen = t.detail}
      @status-changed=${(t) => this._status = t.detail}
    ></sundial-status-section>`;
  }
  // Render/preview the *draft* (unsaved) schema so edits are visible live.
  async _loadTimeline() {
    const e = this._draft;
    try {
      const t = await this.api.timeline(e);
      e === this._draft && (this._timeline = t);
    } catch {
      this._timeline = void 0;
    }
  }
  // Called after every edit: fast visual refresh + live preview, with a
  // slower debounce for the actual save.
  _afterEdit() {
    this._scheduleSave(), this._scheduleTimeline(), this.preview && this._sendPreview();
  }
  _scheduleTimeline() {
    window.clearTimeout(this._timelineTimer), this._timelineTimer = window.setTimeout(() => void this._loadTimeline(), 120);
  }
  // --- persistence ---------------------------------------------------------
  _scheduleSave() {
    window.clearTimeout(this._saveTimer), this._saveTimer = window.setTimeout(() => {
      this._saveTimer = void 0, this._saveAndRefresh();
    }, 400);
  }
  _flushSave() {
    this._saveTimer !== void 0 && (window.clearTimeout(this._saveTimer), this._saveTimer = void 0, this._saveAndRefresh());
  }
  async _saveAndRefresh() {
    try {
      const e = await this.api.saveSchema(this._draft);
      this._emit("config-changed", e);
    } catch (e) {
      this._emit("panel-error", vt(e));
    }
  }
  _lightCfg(e) {
    const t = this._draft.lights[e];
    if (t) return t;
    const s = Je(), i = this._bulbCtRange(e);
    return i && (s.min_color_temp = i[0], s.max_color_temp = i[1]), s;
  }
  /** The bulb's supported colour-temperature range, normalised to the
   *  editor's 50 K slider grid and bounds; null when unknown/RGB-only. */
  _bulbCtRange(e) {
    const t = this._lightInfo(e);
    if (t?.min_color_temp_kelvin == null || t?.max_color_temp_kelvin == null)
      return null;
    const s = (i) => Math.min(I, Math.max(H, Math.round(i / 50) * 50));
    return [s(t.min_color_temp_kelvin), s(t.max_color_temp_kelvin)];
  }
  _patchSchema(e) {
    this._draft = { ...this._draft, ...e }, this._afterEdit();
  }
  _patchLight(e, t) {
    const s = { ...this._lightCfg(e), ...t };
    this._draft = {
      ...this._draft,
      lights: { ...this._draft.lights, [e]: s }
    }, this._afterEdit();
  }
  _setCell(e, t) {
    this._setCells(e.entityId, [e.hour], t);
  }
  _setCells(e, t, s) {
    const i = this._lightInfo(e)?.supports_rgb ? s?.rgb_color : null, r = s && { ...s, rgb_color: i ?? null }, n = [...this._lightCfg(e).hours];
    for (const a of t) n[a] = r;
    this._patchLight(e, { hours: n });
  }
  _onBrushChange(e) {
    this._brush = { ...this._brush ?? dt, ...e };
  }
  _onPick({ entityId: e, hour: t }) {
    const s = e === "sun" ? void 0 : this._lightInfo(e), r = (s ? this._timeline?.lights[e] : this._timeline?.sun)?.[t];
    if (!r) return;
    const { brightness: n = 0, color_temp: a = 0, rgb_color: h = null } = r;
    this._brush = B(s) ? { brightness: n, color_temp: a, rgb_color: s?.supports_rgb ? h : null } : { ...this._brush ?? dt, brightness: n }, this._tool = "draw";
  }
  _onPaint(e, t) {
    const s = this._tool === "erase" ? null : this._brush;
    if (this._tool === "draw" && !ve(this._lightInfo(e), s)) return;
    const i = this._lightCfg(e).hours, r = s ? t : t.filter((n) => i[n]);
    r.length && (this._setCells(e, r, s), this._paintTimeline(e, r, s));
  }
  // Show the stroke right away; the debounced timeline load settles the rest.
  _paintTimeline(e, t, s) {
    const i = this._timeline?.lights[e];
    if (!this._timeline || !i) return;
    const r = i.map((n, a) => t.includes(a) ? s ? { ...s, rgb_color: s.rgb_color ?? null, explicit: !0 } : { ...n, explicit: !1 } : n);
    this._timeline = {
      ...this._timeline,
      lights: { ...this._timeline.lights, [e]: r }
    };
  }
  // --- render --------------------------------------------------------------
  render() {
    return o`
      <div class="head">
        <div class="switcher" title="Switch schema">
          <svg class="chev" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M8 10l4-4 4 4M8 14l4 4 4-4"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <select
            @change=${(e) => this._emit("schema-select", e.target.value)}
          >
            ${Object.values(this.config.schemas).map(
      (e) => o`<option
                value=${e.id}
                ?selected=${e.id === this.schema.id}
              >
                ${e.name}${e.id === this.config.active_schema_id ? " (active)" : ""}
              </option>`
    )}
          </select>
        </div>
        <span class="name">${this._draft.name}</span>
        <button
          class="icon-btn plain rename"
          title="Rename schema"
          @click=${this._rename}
        >
          ${St}
        </button>
        ${this.mobile ? l : this._renderSchemaActions()}
        <span class="grow"></span>
        ${this._renderActions()}
      </div>

      <div class="layout">
        <div class="main">
          <sundial-timeline-grid
            .lights=${this.config.lights}
            .timeline=${this._timeline}
            .status=${this._status}
            .sensor=${this._liveSensor}
            .liveLevels=${this._liveLevels}
            .selected=${this._sel?.kind === "cell" ? this._sel.ref : null}
            .selectedRow=${this._selectedRow}
            .previewHour=${this._previewHour}
            .previewActive=${this.preview}
            .scrollLocked=${this.mobile && this._sel !== null}
            .tool=${this._tool}
            .brush=${this._brush}
            @select-cell=${(e) => this._onSelectCell(e.detail)}
            @select-light=${(e) => this._sel = { kind: "light", entityId: e.detail }}
            @select-sun=${() => this._sel = { kind: "sun" }}
            @scrub=${(e) => this._onScrub(e.detail)}
            @pick-cell=${(e) => this._onPick(e.detail)}
            @paint-cells=${(e) => this._onPaint(e.detail.entityId, e.detail.hours)}
          >
            <sundial-edit-toolbar
              slot="footer"
              .live=${this._liveSensor !== null}
              .tool=${this._tool}
              .brush=${this._brush}
              .color=${this.config.lights.some(B)}
              .rgb=${this.config.lights.some((e) => e.supports_rgb)}
              @tool-change=${(e) => this._tool = e.detail}
              @brush-change=${(e) => this._onBrushChange(e.detail)}
            ></sundial-edit-toolbar>
          </sundial-timeline-grid>
        </div>

        ${this.mobile ? l : this._renderSide()}
      </div>

      ${this.mobile && this._sel ? this._renderDrawer() : l}
    `;
  }
  // A fixed set of controls in a fixed order — unavailable ones are disabled
  // rather than hidden, so nothing shifts around.
  _renderActions() {
    const e = this._draft.id !== "default";
    return this.mobile ? o`
      <button
        class="icon-btn"
        title="New schema"
        @click=${() => this._emit("schema-new", null)}
      >
        ${Xt}
      </button>
      <button
        class="icon-btn danger"
        ?disabled=${!e}
        title=${e ? "Delete schema" : "You can't delete the default schema"}
        @click=${this._delete}
      >
        ${Qt}
      </button>
      <button
        class="icon-btn ${this.preview ? "active" : ""}"
        title="Preview on your lights"
        @click=${() => this._emit("preview-toggle", !this.preview)}
      >
        ${Jt}
      </button>
      <button
        class="icon-btn ${this._active ? "active" : ""}"
        ?disabled=${this._active}
        title=${this._active ? "This schema is active" : "Use this schema"}
        @click=${this._setActive}
      >
        ${Yt}
      </button>
      <button
        class="icon-btn plain"
        title="Global settings"
        @click=${() => this._sel = { kind: "settings" }}
      >
        ${ee}
      </button>
    ` : o`
        <button
          class="btn ${this.preview ? "" : "ghost"}"
          @click=${() => this._emit("preview-toggle", !this.preview)}
        >
          ${Jt} Preview
        </button>
        <button
          class="btn ghost"
          ?disabled=${this._active}
          title=${this._active ? "This schema is active" : "Use this schema"}
          @click=${this._setActive}
        >
          ${Yt} ${this._active ? "Active" : "Apply"}
        </button>
        <button
          class="btn plain"
          title="Global settings"
          @click=${() => this._sel = { kind: "settings" }}
        >
          ${ee} Settings
        </button>
      `;
  }
  // Desktop: schema-scoped actions sit next to the title; the rest of the
  // controls stay on the right.
  _renderSchemaActions() {
    const e = this._draft.id !== "default";
    return o`
      <button class="btn ghost" @click=${() => this._emit("schema-new", null)}>
        ${Xt} New
      </button>
      <button
        class="btn danger"
        ?disabled=${!e}
        title=${e ? "Delete schema" : "You can't delete the default schema"}
        @click=${this._delete}
      >
        ${Qt} Delete
      </button>
    `;
  }
  _renderSide() {
    return o`<div class="side ${this._sel && !this._closing ? "open" : ""}">
      ${this._sel && as(
      this._sel.kind,
      o`<div class="card">${this._renderSheet(this._closeSide)}</div>`
    )}
    </div>`;
  }
  _renderDrawer() {
    return o`<dialog
      class="drawer"
      @close=${() => this._sel = null}
      @cancel=${this._onDrawerCancel}
      @click=${this._onDrawerClick}
    >
      ${this._renderSheet(this._closeDrawer)}
    </dialog>`;
  }
  _renderSheet(e) {
    return o`<div class="sheet-head">
        <div class="sheet-titles">
          <h2>${this._contextTitle()}</h2>
          ${this._renderSubtitle()}
        </div>
        ${this._renderOverrideToggle()}
        <button class="icon-btn plain" title="Close" @click=${e}>
          ${ls}
        </button>
      </div>
      <div class="sheet-body">${this._renderContextBody()}</div>`;
  }
  _renderOverrideToggle() {
    if (this._sel?.kind !== "cell") return l;
    const { ref: e } = this._sel, t = this._lightCfg(e.entityId).hours[e.hour];
    return o`<button
      class="icon-btn plain"
      title=${t ? "Follow the sun again" : "Override this hour"}
      @click=${() => this._setCell(e, t ? null : this._cellValue(e))}
    >
      ${t ? cs : St}
    </button>`;
  }
  get _selectedRow() {
    const e = this._sel;
    return e?.kind === "sun" ? "sun" : e?.kind === "light" ? e.entityId : e?.kind === "cell" ? e.ref.entityId : null;
  }
  _lightInfo(e) {
    return this.config.lights.find((t) => t.entity_id === e);
  }
  _lightName(e) {
    return this._lightInfo(e)?.name ?? e;
  }
  _contextTitle() {
    const e = this._sel;
    if (e?.kind === "sun") return "☀️ Sun";
    if (e?.kind === "light") return this._lightName(e.entityId);
    if (e?.kind === "cell") {
      const t = String(e.ref.hour).padStart(2, "0");
      return `${this._lightName(e.ref.entityId)} · ${t}:00`;
    }
    return "Global settings";
  }
  _renderSubtitle() {
    const e = this._sel;
    if (e?.kind === "cell") {
      const s = this._lightCfg(e.ref.entityId).hours[e.ref.hour];
      return o`<span class="pill">${s ? "Overridden" : "Sun-driven"}</span>`;
    }
    const t = e?.kind === "light" && this._lightInfo(e.entityId)?.area_name;
    return t ? o`<span class="area">${t}</span>` : l;
  }
  _renderContextBody() {
    const e = this._sel;
    return e?.kind === "sun" ? o`
        ${this._renderRowPreview(this._timeline?.sun)}
        <sundial-sun-config
          .sun=${this._draft.sun}
          .sensor=${this._status?.light_sensor ?? null}
          @sun-changed=${(t) => this._patchSchema({ sun: t.detail })}
        ></sundial-sun-config>
        ${this._renderStatus(null)}
      ` : e?.kind === "light" ? o`
        ${this._renderRowPreview(this._timeline?.lights[e.entityId], e.entityId)}
        ${this._renderLightEditor(e.entityId)} ${this._renderStatus(e.entityId)}
      ` : e?.kind === "cell" ? this._renderCellEditor(e.ref) : o`<sundial-settings-tab
      .config=${this.config}
      .api=${this.api}
    ></sundial-settings-tab>`;
  }
  // Mirrors the edited row in the mobile drawer, which covers the timeline.
  _renderRowPreview(e, t) {
    if (!this.mobile || !e?.length) return l;
    const s = t !== void 0 && !B(this._lightInfo(t));
    return o`<sundial-row-preview
      .cells=${e}
      ?colorless=${s}
    ></sundial-row-preview>`;
  }
  _cellValue({ entityId: e, hour: t }) {
    const s = this._lightCfg(e).hours[t], { brightness: i, color_temp: r, rgb_color: n } = s ?? this._timeline?.lights[e]?.[t] ?? dt;
    return { brightness: i, color_temp: r, rgb_color: n };
  }
  // Runs before the swatch's own click, so the first one overrides without opening the picker.
  _claimCell(e, t) {
    this._lightCfg(t.entityId).hours[t.hour] || (this._setCell(t, this._cellValue(t)), e.target.matches("input[type=color]") && (e.preventDefault(), e.stopPropagation()));
  }
  _renderCellEditor(e) {
    const t = this._lightInfo(e.entityId), s = this._lightCfg(e.entityId).hours[e.hour], i = this._cellValue(e);
    return o`
      <div
        class="brush ${s ? "" : "sun-driven"}"
        @click=${{
      handleEvent: (r) => this._claimCell(r, e),
      capture: !0
    }}
      >
        ${ke(
      i,
      { color: B(t), rgb: !!t?.supports_rgb },
      (r) => this._setCell(e, { ...i, ...r })
    )}
      </div>
      ${s && i.brightness <= 0 ? o`<p class="warn">
            At 0% this light turns off at this hour, and Sundial won't turn it
            back on automatically.
          </p>` : l}
    `;
  }
  /** A one-tap reset when the configured range deviates from the bulb's. */
  _renderBulbRangeReset(e, t) {
    const s = this._bulbCtRange(e);
    return !s || t.min_color_temp === s[0] && t.max_color_temp === s[1] ? l : o`<div class="actions">
      <button
        class="btn ghost small"
        title="The light says it can do ${s[0]}–${s[1]} K"
        @click=${() => this._patchLight(e, {
      min_color_temp: s[0],
      max_color_temp: s[1]
    })}
      >
        Use reported range
      </button>
    </div>`;
  }
  /** Colour-rendering choice, only for lights supporting both CT and RGB. */
  _renderRenderModeSelect(e, t) {
    const s = this._lightInfo(e);
    return !s?.supports_rgb || s.min_color_temp_kelvin == null ? l : ne(
      "Rendering",
      t.render_mode,
      [
        { value: "auto", label: "Color temperature" },
        { value: "rgb", label: "RGB" }
      ],
      (i) => this._patchLight(e, { render_mode: i })
    );
  }
  _renderLightEditor(e) {
    const t = this._lightCfg(e);
    return o`
      ${y("Brightness")}
      ${mt(
      "Range",
      "%",
      t.min_brightness,
      t.max_brightness,
      0,
      100,
      1,
      (s, i) => this._patchLight(e, { min_brightness: s, max_brightness: i })
    )}
      ${t.min_brightness <= 0 ? o`<p class="warn">
            At 0% this light can turn off during the day, and Sundial won't
            turn it back on automatically.
          </p>` : l}
      ${B(this._lightInfo(e)) ? o`${y("Color temperature")}
          ${mt(
      "Range",
      " K",
      t.min_color_temp,
      t.max_color_temp,
      H,
      I,
      50,
      (s, i) => this._patchLight(e, {
        min_color_temp: s,
        max_color_temp: i
      }),
      Rt(H, I)
    )}
          ${this._renderBulbRangeReset(e, t)}` : l}
      ${y("Behaviour")}
      ${ne(
      "Limits",
      t.limit_mode,
      [
        { value: "cap", label: "Clamp" },
        { value: "scale", label: "Scale" }
      ],
      (s) => this._patchLight(e, { limit_mode: s }),
      "Clamp follows the sun and stops at your limits. Scale stretches the sun's day to fit exactly between them."
    )}
      ${this._renderRenderModeSelect(e, t)}
      <div class="actions">
        ${it(
      "Send brightness and colour separately",
      t.separate_turn_on_commands,
      (s) => this._patchLight(e, { separate_turn_on_commands: s }),
      "Some lights, like the ones from IKEA, miss something when brightness and colour arrive together. Turn this on if yours does that."
    )}
        ${this.config.light_sensor ? it(
      "Follow the light sensor",
      t.use_light_sensor,
      (s) => this._patchLight(e, { use_light_sensor: s }),
      "Turn this off for lights in other rooms."
    ) : l}
      </div>
    `;
  }
  _onScrub(e) {
    this._previewHour = e, this.preview && this._sendPreview();
  }
  // Selecting an hour cell opens its editor; the playhead only follows the
  // selection while preview mode is on.
  _onSelectCell(e) {
    this._sel = { kind: "cell", ref: e }, this.preview && (this._previewHour = e.hour, this._sendPreview());
  }
  _sendPreview() {
    window.clearTimeout(this._previewTimer), this._previewTimer = window.setTimeout(() => {
      this.api.preview(this._draft, this._previewHour, !0);
    }, 150);
  }
  _emit(e, t) {
    this.dispatchEvent(
      new CustomEvent(e, { detail: t, bubbles: !0, composed: !0 })
    );
  }
};
_.styles = [
  N,
  ye,
  $`
      :host {
        display: flex;
        flex-direction: column;
      }
      .head {
        flex: none;
        display: flex;
        align-items: center;
        gap: var(--space-md);
        margin-bottom: var(--space-lg);
      }
      .name {
        min-width: 0;
        font-size: var(--font-xl);
        font-weight: bold;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .rename {
        width: var(--control-sm);
        height: var(--control-sm);
      }
      .rename svg {
        width: var(--icon-sm);
        height: var(--icon-sm);
      }
      .switcher {
        position: relative;
        display: inline-flex;
        color: var(--text-soft);
      }
      .switcher .chev {
        width: var(--icon-md);
        height: var(--icon-md);
      }
      .switcher select {
        position: absolute;
        inset: 0;
        padding: 0;
        opacity: 0;
        cursor: pointer;
      }

      .layout {
        flex: 1;
        min-height: 0;
        display: flex;
      }
      .main {
        flex: 1;
        min-width: 0;
      }
      .side {
        --motion: var(--duration-slow) var(--ease-sheet);
        display: flex;
        flex-direction: column;
        width: 0;
        opacity: 0;
        transition:
          width var(--motion),
          margin var(--motion),
          opacity var(--motion);
      }
      .side.open {
        width: var(--side-width);
        margin-left: var(--space-xl);
        opacity: 1;
      }
      .side .card {
        display: flex;
        flex-direction: column;
        width: var(--side-width);
        min-height: 0;
        margin: 0;
        padding: 0;
        border-color: var(--accent);
        overflow: hidden;
        animation: fade-in var(--duration-slow) ease-out;
      }
      @keyframes fade-in {
        from {
          opacity: 0;
        }
      }

      .sheet-head {
        flex: none;
        display: flex;
        align-items: center;
        padding: var(--space-md) var(--space-md) var(--space-md) var(--space-xl);
        border-bottom: var(--hairline) solid var(--surface-alt);
      }
      .sheet-titles {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-xs);
      }
      .sheet-titles h2 {
        margin: 0;
        font-size: var(--font-lg);
        font-weight: var(--weight-semibold);
        overflow-wrap: anywhere;
      }
      .sheet-titles .area {
        font-size: var(--font-xs);
        color: var(--text-soft);
      }
      .sheet-body {
        flex: 1;
        min-height: 0;
        overflow: hidden auto;
        overscroll-behavior: contain;
        padding: var(--space-xl);
      }
      .sheet-body > .field {
        margin-bottom: var(--space-xl);
      }
      .sheet-body > :last-child {
        margin-bottom: 0;
      }
      .brush {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: center;
        gap: var(--space-lg) var(--space-xl);
      }
      .brush .field {
        grid-column: 1;
      }
      .brush .swatch {
        grid-area: 1 / 2;
        align-self: stretch;
        width: var(--control-lg);
        height: auto;
      }
      .brush .field + .field + .swatch {
        grid-row-end: span 2;
      }
      .sun-driven {
        opacity: var(--faded);
      }
      sundial-row-preview {
        margin-bottom: var(--space-xl);
      }
      sundial-row-preview + .section {
        margin-top: 0;
      }

      dialog.drawer {
        inset-block: auto 0;
        inset-inline: auto 0;
        width: 100cqw;
        max-width: none;
        max-height: calc(100vh - var(--control-lg) - var(--safe-top));
        max-height: calc(100dvh - var(--control-lg) - var(--safe-top));
        margin: 0;
        padding: 0 0 var(--safe-bottom);
        border: none;
        border-radius: var(--radius-xl) var(--radius-xl) 0 0;
        background: var(--surface);
        color: var(--text);
        box-shadow: var(--shadow-lg);
      }
      dialog.drawer[open] {
        display: flex;
        flex-direction: column;
        transform: translateY(100%);
        transition: transform var(--duration-slow) var(--ease-sheet);
      }
      dialog.drawer[open].shown {
        transform: none;
      }
      dialog.drawer::backdrop {
        background: var(--scrim);
        opacity: 0;
        transition: opacity var(--duration-slow) ease-out;
      }
      dialog.drawer[open].shown::backdrop {
        opacity: 1;
      }

      @container ${ot} {
        .head {
          position: relative;
          z-index: 1;
          gap: var(--space-sm);
          height: calc(var(--bar-height) + var(--safe-top));
          margin-bottom: var(--space-md);
          padding: var(--safe-top) var(--inset) 0;
          background: var(--surface);
          box-shadow: var(--shadow);
        }
        .name {
          font-size: var(--font-lg);
        }
      }
    `
];
b([
  u({ attribute: !1 })
], _.prototype, "schema", 2);
b([
  u({ attribute: !1 })
], _.prototype, "config", 2);
b([
  u({ attribute: !1 })
], _.prototype, "api", 2);
b([
  u({ type: Boolean })
], _.prototype, "preview", 2);
b([
  u({ type: Boolean })
], _.prototype, "mobile", 2);
b([
  f()
], _.prototype, "_draft", 2);
b([
  f()
], _.prototype, "_timeline", 2);
b([
  f()
], _.prototype, "_sel", 2);
b([
  f()
], _.prototype, "_closing", 2);
b([
  f()
], _.prototype, "_previewHour", 2);
b([
  f()
], _.prototype, "_status", 2);
b([
  f()
], _.prototype, "_statusOpen", 2);
b([
  f()
], _.prototype, "_tool", 2);
b([
  f()
], _.prototype, "_brush", 2);
_ = b([
  C("sundial-schema-editor")
], _);
var Ds = Object.defineProperty, Ns = Object.getOwnPropertyDescriptor, T = (e, t, s, i) => {
  for (var r = i > 1 ? void 0 : i ? Ns(t, s) : t, n = e.length - 1, a; n >= 0; n--)
    (a = e[n]) && (r = (i ? a(t, s, r) : a(r)) || r);
  return i && r && Ds(t, s, r), r;
};
let A = class extends x {
  constructor() {
    super(...arguments), this.narrow = !1, this._preview = !1, this._mobile = !1, this._loaded = !1, this._onSchemeChange = () => this._syncTheme(), this._resize = new ResizeObserver(([e]) => {
      this._mobile = e.contentRect.width <= be;
    });
  }
  connectedCallback() {
    super.connectedCallback(), this._mqDark = window.matchMedia("(prefers-color-scheme: dark)"), this._mqDark.addEventListener("change", this._onSchemeChange), this._syncTheme(), this._resize.observe(this);
  }
  disconnectedCallback() {
    this._resize.disconnect(), this._mqDark?.removeEventListener("change", this._onSchemeChange), super.disconnectedCallback();
  }
  // Home Assistant's own dark mode wins; the OS preference is the fallback
  // for the dev harness (and for a hass that doesn't report themes yet).
  // The attribute lands on this host, where the tokens live, so every child
  // picks the palette up through custom-property inheritance.
  _syncTheme() {
    const e = this.hass?.themes?.darkMode ?? this._mqDark?.matches ?? !1;
    this.toggleAttribute("dark", e);
  }
  updated() {
    this._syncTheme(), this.hass && (this._api ? this._api.setHass(this.hass) : this._api = new We(this.hass), this._loaded || (this._loaded = !0, this._run(this._api.getConfig())));
  }
  get _currentId() {
    const e = this._config;
    return this._selectedId && e.schemas[this._selectedId] ? this._selectedId : e.active_schema_id;
  }
  _onConfigChanged(e) {
    this._config = e.detail, this._error = void 0;
  }
  _onError(e) {
    this._error = e.detail;
  }
  render() {
    if (!this._config)
      return o`<div class="wrap">
        <div class="empty">${this._error ?? "Loading…"}</div>
      </div>`;
    const e = this._config, t = this._currentId, s = e.schemas[t];
    return o`<div
      class="wrap"
      @config-changed=${this._onConfigChanged}
      @panel-error=${this._onError}
      @preview-toggle=${(i) => this._preview = i.detail}
      @schema-select=${(i) => this._selectedId = i.detail}
      @schema-new=${() => void this._new()}
    >
      ${this._error ? o`<div class="card error">${this._error}</div>` : l}

      ${s ? o`<sundial-schema-editor
            .schema=${s}
            .config=${e}
            .api=${this._api}
            .preview=${this._preview}
            .mobile=${this._mobile}
            @schema-delete=${this._onDelete}
          ></sundial-schema-editor>` : l}
    </div>`;
  }
  async _new() {
    const e = `schema_${Date.now().toString(36)}`;
    this._selectedId = e, await this._run(this._api.saveSchema(Ye(e, "New schema")));
  }
  async _onDelete(e) {
    this._selectedId = void 0, await this._run(this._api.deleteSchema(e.detail));
  }
  async _run(e) {
    try {
      this._config = await e, this._error = void 0;
    } catch (t) {
      this._error = vt(t);
    }
  }
};
A.styles = [
  es,
  N,
  $`
      :host {
        display: block;
        container-type: inline-size;
        height: 100vh;
        height: 100dvh;
        overflow: hidden;
      }
      .wrap {
        display: flex;
        flex-direction: column;
        height: 100%;
        padding: calc(var(--gutter) + var(--safe-top))
          calc(var(--gutter) + var(--safe-right))
          calc(var(--gutter) + var(--safe-bottom))
          calc(var(--gutter) + var(--safe-left));
      }
      .wrap > .card {
        flex: none;
      }
      sundial-schema-editor {
        flex: 1;
        min-height: 0;
      }
      .error {
        border-color: var(--danger);
        color: var(--danger);
      }
      /* Only when Home Assistant's sidebar is an overlay: a docked one would be covered. */
      :host([narrow]) {
        position: fixed;
        inset: 0;
        overscroll-behavior: none;
      }
      @container ${ot} {
        .wrap {
          --chart-height: 52px;
          --inset: var(--space-lg);
          padding: 0 var(--safe-right) 0 var(--safe-left);
        }
        .wrap > .card {
          margin: calc(var(--space-md) + var(--safe-top)) var(--inset) 0;
        }
      }
    `
];
T([
  u({ attribute: !1 })
], A.prototype, "hass", 2);
T([
  u({ type: Boolean, reflect: !0 })
], A.prototype, "narrow", 2);
T([
  f()
], A.prototype, "_config", 2);
T([
  f()
], A.prototype, "_error", 2);
T([
  f()
], A.prototype, "_selectedId", 2);
T([
  f()
], A.prototype, "_preview", 2);
T([
  f()
], A.prototype, "_mobile", 2);
A = T([
  C("sundial-panel")
], A);
export {
  A as SundialPanel
};
