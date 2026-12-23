/*! compact-rain-gauge-card 3.0.1 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i5 = decorators.length - 1, decorator; i5 >= 0; i5--)
    if (decorator = decorators[i5])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t4, e5, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t4, this.t = e5;
  }
  get styleSheet() {
    let t4 = this.o;
    const s4 = this.t;
    if (e && void 0 === t4) {
      const e5 = void 0 !== s4 && 1 === s4.length;
      e5 && (t4 = o.get(s4)), void 0 === t4 && ((this.o = t4 = new CSSStyleSheet()).replaceSync(this.cssText), e5 && o.set(s4, t4));
    }
    return t4;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t4) => new n("string" == typeof t4 ? t4 : t4 + "", void 0, s);
var i = (t4, ...e5) => {
  const o6 = 1 === t4.length ? t4[0] : e5.reduce((e6, s4, o7) => e6 + ((t5) => {
    if (true === t5._$cssResult$) return t5.cssText;
    if ("number" == typeof t5) return t5;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t5 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t4[o7 + 1], t4[0]);
  return new n(o6, t4, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t4) => t4 instanceof CSSStyleSheet ? t4 : t4.styleSheet);
  else for (const e5 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e5.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t4) => t4 : (t4) => t4 instanceof CSSStyleSheet ? ((t5) => {
  let e5 = "";
  for (const s4 of t5.cssRules) e5 += s4.cssText;
  return r(e5);
})(t4) : t4;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t4, s4) => t4;
var u = { toAttribute(t4, s4) {
  switch (s4) {
    case Boolean:
      t4 = t4 ? l : null;
      break;
    case Object:
    case Array:
      t4 = null == t4 ? t4 : JSON.stringify(t4);
  }
  return t4;
}, fromAttribute(t4, s4) {
  let i5 = t4;
  switch (s4) {
    case Boolean:
      i5 = null !== t4;
      break;
    case Number:
      i5 = null === t4 ? null : Number(t4);
      break;
    case Object:
    case Array:
      try {
        i5 = JSON.parse(t4);
      } catch (t5) {
        i5 = null;
      }
  }
  return i5;
} };
var f = (t4, s4) => !i2(t4, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t4) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t4);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t4, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t4) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t4, s4), !s4.noAccessor) {
      const i5 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t4, i5, s4);
      void 0 !== h3 && e2(this.prototype, t4, h3);
    }
  }
  static getPropertyDescriptor(t4, s4, i5) {
    const { get: e5, set: r6 } = h(this.prototype, t4) ?? { get() {
      return this[s4];
    }, set(t5) {
      this[s4] = t5;
    } };
    return { get: e5, set(s5) {
      const h3 = e5?.call(this);
      r6?.call(this, s5), this.requestUpdate(t4, h3, i5);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t4) {
    return this.elementProperties.get(t4) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t4 = n2(this);
    t4.finalize(), void 0 !== t4.l && (this.l = [...t4.l]), this.elementProperties = new Map(t4.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t5 = this.properties, s4 = [...r2(t5), ...o2(t5)];
      for (const i5 of s4) this.createProperty(i5, t5[i5]);
    }
    const t4 = this[Symbol.metadata];
    if (null !== t4) {
      const s4 = litPropertyMetadata.get(t4);
      if (void 0 !== s4) for (const [t5, i5] of s4) this.elementProperties.set(t5, i5);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t5, s4] of this.elementProperties) {
      const i5 = this._$Eu(t5, s4);
      void 0 !== i5 && this._$Eh.set(i5, t5);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i5 = [];
    if (Array.isArray(s4)) {
      const e5 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e5) i5.unshift(c(s5));
    } else void 0 !== s4 && i5.push(c(s4));
    return i5;
  }
  static _$Eu(t4, s4) {
    const i5 = s4.attribute;
    return false === i5 ? void 0 : "string" == typeof i5 ? i5 : "string" == typeof t4 ? t4.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t4) => this.enableUpdating = t4), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t4) => t4(this));
  }
  addController(t4) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t4), void 0 !== this.renderRoot && this.isConnected && t4.hostConnected?.();
  }
  removeController(t4) {
    this._$EO?.delete(t4);
  }
  _$E_() {
    const t4 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i5 of s4.keys()) this.hasOwnProperty(i5) && (t4.set(i5, this[i5]), delete this[i5]);
    t4.size > 0 && (this._$Ep = t4);
  }
  createRenderRoot() {
    const t4 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t4, this.constructor.elementStyles), t4;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t4) => t4.hostConnected?.());
  }
  enableUpdating(t4) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t4) => t4.hostDisconnected?.());
  }
  attributeChangedCallback(t4, s4, i5) {
    this._$AK(t4, i5);
  }
  _$ET(t4, s4) {
    const i5 = this.constructor.elementProperties.get(t4), e5 = this.constructor._$Eu(t4, i5);
    if (void 0 !== e5 && true === i5.reflect) {
      const h3 = (void 0 !== i5.converter?.toAttribute ? i5.converter : u).toAttribute(s4, i5.type);
      this._$Em = t4, null == h3 ? this.removeAttribute(e5) : this.setAttribute(e5, h3), this._$Em = null;
    }
  }
  _$AK(t4, s4) {
    const i5 = this.constructor, e5 = i5._$Eh.get(t4);
    if (void 0 !== e5 && this._$Em !== e5) {
      const t5 = i5.getPropertyOptions(e5), h3 = "function" == typeof t5.converter ? { fromAttribute: t5.converter } : void 0 !== t5.converter?.fromAttribute ? t5.converter : u;
      this._$Em = e5;
      const r6 = h3.fromAttribute(s4, t5.type);
      this[e5] = r6 ?? this._$Ej?.get(e5) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t4, s4, i5, e5 = false, h3) {
    if (void 0 !== t4) {
      const r6 = this.constructor;
      if (false === e5 && (h3 = this[t4]), i5 ?? (i5 = r6.getPropertyOptions(t4)), !((i5.hasChanged ?? f)(h3, s4) || i5.useDefault && i5.reflect && h3 === this._$Ej?.get(t4) && !this.hasAttribute(r6._$Eu(t4, i5)))) return;
      this.C(t4, s4, i5);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t4, s4, { useDefault: i5, reflect: e5, wrapped: h3 }, r6) {
    i5 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t4) && (this._$Ej.set(t4, r6 ?? s4 ?? this[t4]), true !== h3 || void 0 !== r6) || (this._$AL.has(t4) || (this.hasUpdated || i5 || (s4 = void 0), this._$AL.set(t4, s4)), true === e5 && this._$Em !== t4 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t4));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t5) {
      Promise.reject(t5);
    }
    const t4 = this.scheduleUpdate();
    return null != t4 && await t4, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t6, s5] of this._$Ep) this[t6] = s5;
        this._$Ep = void 0;
      }
      const t5 = this.constructor.elementProperties;
      if (t5.size > 0) for (const [s5, i5] of t5) {
        const { wrapped: t6 } = i5, e5 = this[s5];
        true !== t6 || this._$AL.has(s5) || void 0 === e5 || this.C(s5, void 0, i5, e5);
      }
    }
    let t4 = false;
    const s4 = this._$AL;
    try {
      t4 = this.shouldUpdate(s4), t4 ? (this.willUpdate(s4), this._$EO?.forEach((t5) => t5.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t4 = false, this._$EM(), s5;
    }
    t4 && this._$AE(s4);
  }
  willUpdate(t4) {
  }
  _$AE(t4) {
    this._$EO?.forEach((t5) => t5.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t4)), this.updated(t4);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t4) {
    return true;
  }
  update(t4) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t5) => this._$ET(t5, this[t5]))), this._$EM();
  }
  updated(t4) {
  }
  firstUpdated(t4) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t4) => t4;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t4) => t4 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t4) => null === t4 || "object" != typeof t4 && "function" != typeof t4;
var u2 = Array.isArray;
var d2 = (t4) => u2(t4) || "function" == typeof t4?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t4) => (i5, ...s4) => ({ _$litType$: t4, strings: i5, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t4, i5) {
  if (!u2(t4) || !t4.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i5) : i5;
}
var N = (t4, i5) => {
  const s4 = t4.length - 1, e5 = [];
  let n5, l3 = 2 === i5 ? "<svg>" : 3 === i5 ? "<math>" : "", c4 = v;
  for (let i6 = 0; i6 < s4; i6++) {
    const s5 = t4[i6];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t4[i6 + 1].startsWith("/>") ? " " : "";
    l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e5.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i6 : x2);
  }
  return [V(t4, l3 + (t4[s4] || "<?>") + (2 === i5 ? "</svg>" : 3 === i5 ? "</math>" : "")), e5];
};
var S2 = class _S {
  constructor({ strings: t4, _$litType$: i5 }, e5) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u3 = t4.length - 1, d3 = this.parts, [f3, v2] = N(t4, i5);
    if (this.el = _S.createElement(f3, e5), P.currentNode = this.el.content, 2 === i5 || 3 === i5) {
      const t5 = this.el.content.firstChild;
      t5.replaceWith(...t5.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t5 of r6.getAttributeNames()) if (t5.endsWith(h2)) {
          const i6 = v2[a3++], s4 = r6.getAttribute(t5).split(o3), e6 = /([.?@])?(.*)/.exec(i6);
          d3.push({ type: 1, index: l3, name: e6[2], strings: s4, ctor: "." === e6[1] ? I : "?" === e6[1] ? L : "@" === e6[1] ? z : H }), r6.removeAttribute(t5);
        } else t5.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t5));
        if (y2.test(r6.tagName)) {
          const t5 = r6.textContent.split(o3), i6 = t5.length - 1;
          if (i6 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i6; s4++) r6.append(t5[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t5[i6], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t5 = -1;
        for (; -1 !== (t5 = r6.data.indexOf(o3, t5 + 1)); ) d3.push({ type: 7, index: l3 }), t5 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t4, i5) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t4, s4;
  }
};
function M(t4, i5, s4 = t4, e5) {
  if (i5 === E) return i5;
  let h3 = void 0 !== e5 ? s4._$Co?.[e5] : s4._$Cl;
  const o6 = a2(i5) ? void 0 : i5._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t4), h3._$AT(t4, s4, e5)), void 0 !== e5 ? (s4._$Co ?? (s4._$Co = []))[e5] = h3 : s4._$Cl = h3), void 0 !== h3 && (i5 = M(t4, h3._$AS(t4, i5.values), h3, e5)), i5;
}
var R = class {
  constructor(t4, i5) {
    this._$AV = [], this._$AN = void 0, this._$AD = t4, this._$AM = i5;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t4) {
    const { el: { content: i5 }, parts: s4 } = this._$AD, e5 = (t4?.creationScope ?? l2).importNode(i5, true);
    P.currentNode = e5;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r6 = s4[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i6;
        2 === r6.type ? i6 = new k(h3, h3.nextSibling, this, t4) : 1 === r6.type ? i6 = new r6.ctor(h3, r6.name, r6.strings, this, t4) : 6 === r6.type && (i6 = new Z(h3, this, t4)), this._$AV.push(i6), r6 = s4[++n5];
      }
      o6 !== r6?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e5;
  }
  p(t4) {
    let i5 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t4, s4, i5), i5 += s4.strings.length - 2) : s4._$AI(t4[i5])), i5++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t4, i5, s4, e5) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t4, this._$AB = i5, this._$AM = s4, this.options = e5, this._$Cv = e5?.isConnected ?? true;
  }
  get parentNode() {
    let t4 = this._$AA.parentNode;
    const i5 = this._$AM;
    return void 0 !== i5 && 11 === t4?.nodeType && (t4 = i5.parentNode), t4;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t4, i5 = this) {
    t4 = M(this, t4, i5), a2(t4) ? t4 === A || null == t4 || "" === t4 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t4 !== this._$AH && t4 !== E && this._(t4) : void 0 !== t4._$litType$ ? this.$(t4) : void 0 !== t4.nodeType ? this.T(t4) : d2(t4) ? this.k(t4) : this._(t4);
  }
  O(t4) {
    return this._$AA.parentNode.insertBefore(t4, this._$AB);
  }
  T(t4) {
    this._$AH !== t4 && (this._$AR(), this._$AH = this.O(t4));
  }
  _(t4) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t4 : this.T(l2.createTextNode(t4)), this._$AH = t4;
  }
  $(t4) {
    const { values: i5, _$litType$: s4 } = t4, e5 = "number" == typeof s4 ? this._$AC(t4) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e5) this._$AH.p(i5);
    else {
      const t5 = new R(e5, this), s5 = t5.u(this.options);
      t5.p(i5), this.T(s5), this._$AH = t5;
    }
  }
  _$AC(t4) {
    let i5 = C.get(t4.strings);
    return void 0 === i5 && C.set(t4.strings, i5 = new S2(t4)), i5;
  }
  k(t4) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i5 = this._$AH;
    let s4, e5 = 0;
    for (const h3 of t4) e5 === i5.length ? i5.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i5[e5], s4._$AI(h3), e5++;
    e5 < i5.length && (this._$AR(s4 && s4._$AB.nextSibling, e5), i5.length = e5);
  }
  _$AR(t4 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t4 !== this._$AB; ) {
      const s5 = i3(t4).nextSibling;
      i3(t4).remove(), t4 = s5;
    }
  }
  setConnected(t4) {
    void 0 === this._$AM && (this._$Cv = t4, this._$AP?.(t4));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t4, i5, s4, e5, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t4, this.name = i5, this._$AM = e5, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t4, i5 = this, s4, e5) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t4 = M(this, t4, i5, 0), o6 = !a2(t4) || t4 !== this._$AH && t4 !== E, o6 && (this._$AH = t4);
    else {
      const e6 = t4;
      let n5, r6;
      for (t4 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r6 = M(this, e6[s4 + n5], i5, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t4 = A : t4 !== A && (t4 += (r6 ?? "") + h3[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e5 && this.j(t4);
  }
  j(t4) {
    t4 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t4 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t4) {
    this.element[this.name] = t4 === A ? void 0 : t4;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t4) {
    this.element.toggleAttribute(this.name, !!t4 && t4 !== A);
  }
};
var z = class extends H {
  constructor(t4, i5, s4, e5, h3) {
    super(t4, i5, s4, e5, h3), this.type = 5;
  }
  _$AI(t4, i5 = this) {
    if ((t4 = M(this, t4, i5, 0) ?? A) === E) return;
    const s4 = this._$AH, e5 = t4 === A && s4 !== A || t4.capture !== s4.capture || t4.once !== s4.once || t4.passive !== s4.passive, h3 = t4 !== A && (s4 === A || e5);
    e5 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t4), this._$AH = t4;
  }
  handleEvent(t4) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t4) : this._$AH.handleEvent(t4);
  }
};
var Z = class {
  constructor(t4, i5, s4) {
    this.element = t4, this.type = 6, this._$AN = void 0, this._$AM = i5, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t4) {
    M(this, t4);
  }
};
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t4, i5, s4) => {
  const e5 = s4?.renderBefore ?? i5;
  let h3 = e5._$litPart$;
  if (void 0 === h3) {
    const t5 = s4?.renderBefore ?? null;
    e5._$litPart$ = h3 = new k(i5.insertBefore(c3(), t5), t5, void 0, s4 ?? {});
  }
  return h3._$AI(t4), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t4 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t4.firstChild), t4;
  }
  update(t4) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t4), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/custom-element.js
var t3 = (t4) => (e5, o6) => {
  void 0 !== o6 ? o6.addInitializer(() => {
    customElements.define(t4, e5);
  }) : customElements.define(t4, e5);
};

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t4 = o5, e5, r6) => {
  const { kind: n5, metadata: i5 } = r6;
  let s4 = globalThis.litPropertyMetadata.get(i5);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i5, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t4 = Object.create(t4)).wrapped = true), s4.set(r6.name, t4), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e5.get.call(this);
      e5.set.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    }, init(e6) {
      return void 0 !== e6 && this.C(o6, void 0, t4, e6), e6;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e5.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t4) {
  return (e5, o6) => "object" == typeof o6 ? r4(t4, e5, o6) : ((t5, e6, o7) => {
    const r6 = e6.hasOwnProperty(o7);
    return e6.constructor.createProperty(o7, t5), r6 ? Object.getOwnPropertyDescriptor(e6, o7) : void 0;
  })(t4, e5, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// src/actions.ts
var HOLD_MS = 500;
var DOUBLE_TAP_MS = 250;
function hasAction(action) {
  return action !== void 0 && action.action !== "none";
}
function isTappable(config) {
  return config.tap_action === void 0 || hasAction(config.tap_action) || hasAction(config.hold_action) || hasAction(config.double_tap_action);
}
var GestureDetector = class {
  constructor(config, fire) {
    this.config = config;
    this.fire = fire;
    this.held = false;
  }
  pointerDown(event) {
    this.held = false;
    clearTimeout(this.holdTimer);
    if (event.button === 0 && hasAction(this.config()?.hold_action)) {
      this.holdTimer = setTimeout(() => {
        this.held = true;
        this.fire("hold");
      }, HOLD_MS);
    }
  }
  pointerUp() {
    clearTimeout(this.holdTimer);
  }
  click() {
    if (this.held) {
      this.held = false;
      return;
    }
    if (!hasAction(this.config()?.double_tap_action)) {
      this.fire("tap");
      return;
    }
    if (this.tapTimer !== void 0) {
      clearTimeout(this.tapTimer);
      this.tapTimer = void 0;
      this.fire("double_tap");
      return;
    }
    this.tapTimer = setTimeout(() => {
      this.tapTimer = void 0;
      this.fire("tap");
    }, DOUBLE_TAP_MS);
  }
  dispose() {
    clearTimeout(this.holdTimer);
    clearTimeout(this.tapTimer);
    this.tapTimer = void 0;
  }
};

// src/format.ts
var numbers = /* @__PURE__ */ new Map();
var dates = /* @__PURE__ */ new Map();
function numberFormat(language, options = {}) {
  const key = `${language} ${JSON.stringify(options)}`;
  let format = numbers.get(key);
  if (!format) {
    format = new Intl.NumberFormat(language, options);
    numbers.set(key, format);
  }
  return format;
}
function dateFormat(language, options) {
  const key = `${language} ${JSON.stringify(options)}`;
  let format = dates.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(language, options);
    dates.set(key, format);
  }
  return format;
}

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookPlot = /* @__PURE__ */ (() => i`
    .look-plot {
        position: relative;
        box-sizing: border-box;
        overflow: hidden;
        border: 1px solid var(--plot-border, color-mix(in srgb, var(--secondary-text-color) 22%, transparent));
        border-radius: var(--plot-radius, 7px);
        background: var(--plot-ground, color-mix(in srgb, var(--secondary-text-color) 6%, transparent));
    }

    .look-plate {
        position: absolute;
        padding: 0 3px;
        border-radius: 3px;
        font-size: 10.5px;
        line-height: 15px;
        white-space: nowrap;
        color: var(--secondary-text-color);
        background: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent);
        pointer-events: none;
    }

    .look-plate.look-legend {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 0 5px;
        font-size: 11px;
        line-height: 18px;
    }

    .look-axis-in {
        position: absolute;
        inset: auto 3px 3px;
        height: 15px;
        pointer-events: none;
    }

    .look-axis-in > .look-plate {
        bottom: 0;
        transform: translateX(-50%);
    }

    .look-axis-in > .look-plate:first-child {
        transform: none;
    }

    .look-axis-in > .look-plate:last-child {
        transform: translateX(-100%);
    }
`)();
var lookTip = /* @__PURE__ */ (() => i`
    .look-tip {
        position: absolute;
        z-index: 2;
        box-sizing: border-box;
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        white-space: nowrap;
        pointer-events: none;
    }

    .look-tip[hidden] {
        display: none;
    }
`)();
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text : A}>${text}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text, ids);
}
function nothingToShow(icon, text, { middle = false, beside = false } = {}) {
  return message(`${middle ? "look-middle" : ""} ${middle && beside ? "look-beside" : ""}`.trim(), icon, text, []);
}

// src/chart.ts
var WIDTH = 100;
var HEIGHT = 32;
var TOP = 2;
var PLOT_HEIGHT = 44;
var MARK_GAP = 16;
var BASELINE_GAP = 9;
var MESSAGE_PX = 52;
var MESSAGE_HEADED_PX = 80;
var HEADING_PX = 40;
var CompactRainGaugeChart = class extends i4 {
  constructor() {
    super(...arguments);
    this.kind = "bars";
    this.items = [];
    this.start = 0;
    this.end = 0;
    this.floor = 1;
    this.heading = "";
    this.caption = false;
    this.empty = "";
    this.language = "en";
    this.plotHeight = PLOT_HEIGHT;
    this.resizer = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(([entry]) => {
      const height = Math.round(entry.contentRect.height);
      if (height > 0) {
        this.plotHeight = height;
      }
    });
  }
  connectedCallback() {
    super.connectedCallback();
    this.watch();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.resizer?.disconnect();
  }
  firstUpdated() {
    this.watch();
  }
  watch() {
    const plot = this.renderRoot?.querySelector(".look-plot");
    if (plot) {
      this.resizer?.observe(plot);
    }
  }
  render() {
    const top = this.items.reduce((highest, item) => Math.max(highest, item.value ?? 0), this.floor);
    const active = this.active === void 0 ? void 0 : this.items[this.active];
    const label = active?.label();
    const x2 = active === void 0 ? 0 : this.xOf(this.active ?? 0);
    const marks = this.empty ? [] : marksUnder(top, roundValues(top), this.plotHeight);
    const headed = !this.caption && !(this.empty && this.plotHeight < HEADING_PX);
    const number = numberFormat(this.language);
    const at = (value) => `--at: ${100 - heightOf(value, top) / HEIGHT * 100}%`;
    return b2`
            <div
                class="frame ${this.kind}"
                tabindex="0"
                role="img"
                aria-label=${[this.heading, this.empty, label].filter(Boolean).join(", ")}
                @pointerdown=${this.point}
                @pointermove=${this.point}
                @pointerleave=${(event) => {
      if (event.pointerType !== "touch") {
        this.active = void 0;
      }
    }}
                @blur=${() => this.active = void 0}
                @keydown=${this.step}
            >
                <div class="look-plot">
                    <div class="area">
                        <svg viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="none" aria-hidden="true">
                            ${this.kind === "bars" ? this.bars(top) : this.line(top)}
                            ${active === void 0 || this.kind === "bars" ? A : w`<line class="cursor" x1=${x2} x2=${x2} y1="0" y2=${HEIGHT}></line>`}
                        </svg>
                    </div>
                    ${marks.map((mark) => b2`<i class="mark" style=${at(mark)}></i>`)}
                    ${marks.map((mark) => b2`<span class="look-plate value" style=${at(mark)}>${number.format(mark)}</span>`)}
                    ${headed ? b2`<span class="look-plate look-legend" title=${this.heading}>${this.heading}</span>` : A}
                    ${this.empty ? nothingToShow("mdi:chart-line", this.empty, { middle: true, beside: this.plotHeight < (this.caption ? MESSAGE_PX : MESSAGE_HEADED_PX) }) : A}
                </div>
                ${active === void 0 ? A : b2`<div class="tips">
                              <div class="look-tip" style="left: ${x2}%; transform: translateX(-${x2}%)">${label}</div>
                          </div>`}
            </div>
            ${this.caption ? b2`<div class="caption" title=${this.heading}>${this.heading}</div>` : A}
        `;
  }
  bars(top) {
    const slot = WIDTH / Math.max(this.items.length, 1);
    return w`${this.items.map((item, index) => {
      const height = item.value ? Math.max(heightOf(item.value, top), 0.8) : 0;
      return w`<rect class=${index === this.active ? "bar active" : "bar"} x=${index * slot + slot * 0.15}
        y=${HEIGHT - height} width=${slot * 0.7} height=${height}></rect>`;
    })}`;
  }
  /** A step line: a reading holds until the next one, as the rain of an hour does. */
  line(top) {
    const points = this.items.filter((item) => item.value !== null);
    if (points.length === 0) {
      return w``;
    }
    let path = "";
    points.forEach((point, index) => {
      const x2 = this.xAt(point.time);
      const y3 = HEIGHT - heightOf(point.value ?? 0, top);
      path += index === 0 ? `M${x2} ${y3}` : ` H${x2} V${y3}`;
    });
    path += ` H${WIDTH}`;
    const under = `${path} V${HEIGHT} H${this.xAt(points[0].time)} Z`;
    return w`<path class="under" d=${under}></path><path class="stroke" d=${path}></path>`;
  }
  xAt(time) {
    const span = this.end - this.start;
    return span > 0 ? Math.min(Math.max((time - this.start) / span * WIDTH, 0), WIDTH) : 0;
  }
  xOf(index) {
    if (this.kind === "bars") {
      const slot = WIDTH / Math.max(this.items.length, 1);
      return index * slot + slot / 2;
    }
    return this.xAt(this.items[index].time);
  }
  /** The item under the pointer: the bar in its slot, or the reading in force at that moment of the line. */
  point(event) {
    const box = this.renderRoot.querySelector(".area")?.getBoundingClientRect();
    if (!box || box.width <= 0 || this.items.length === 0 || this.empty) {
      return;
    }
    const share = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 0.9999);
    this.active = indexAt(this.kind, this.items, share, this.start, this.end);
  }
  /** The arrow keys move from item to item, starting from the latest. */
  step(event) {
    const by = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (by === 0 || this.items.length === 0 || this.empty) {
      return;
    }
    event.preventDefault();
    const last = this.items.length - 1;
    this.active = this.active === void 0 ? last : Math.min(Math.max(this.active + by, 0), last);
  }
  static get styles() {
    return [
      lookMessage,
      lookPlot,
      lookTip,
      i`
                :host {
                    display: flex;
                    flex-direction: column;
                    min-height: 0;
                }
                /* A chart reads left to right in any language, as its time does. */
                .frame {
                    direction: ltr;
                    position: relative;
                    flex: 1 1 0;
                    min-height: 0;
                    border-radius: 7px;
                    touch-action: pan-y;
                }
                .frame:focus {
                    outline: none;
                }
                .frame:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }
                .look-plot {
                    position: absolute;
                    inset: 0;
                }
                .area,
                .tips {
                    position: absolute;
                    inset: 0;
                }
                .tips {
                    pointer-events: none;
                }
                /* The bars at the plot's sides keep a few pixels from its edge. */
                .bars .area,
                .bars .tips {
                    inset: 0 4px;
                }
                svg {
                    display: block;
                    width: 100%;
                    height: 100%;
                }
                .mark {
                    position: absolute;
                    top: var(--at);
                    left: 0;
                    right: 0;
                    border-top: 1px solid color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }
                /* On its line, but never over the plot's edge. */
                .value {
                    top: clamp(8px, var(--at), calc(100% - 8px));
                    left: 3px;
                    transform: translateY(-50%);
                    font-variant-numeric: tabular-nums;
                }
                /* A block rather than the shared flex box, whose text can't end in an ellipsis. */
                .look-plate.look-legend {
                    display: block;
                    top: 3px;
                    right: 3px;
                    max-width: calc(100% - 6px);
                    box-sizing: border-box;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .caption {
                    flex: none;
                    padding-top: 2px;
                    font-size: 10.5px;
                    line-height: 14px;
                    color: var(--secondary-text-color);
                    text-align: center;
                    overflow: hidden;
                    white-space: nowrap;
                    text-overflow: ellipsis;
                }
                .bar,
                .under {
                    fill: var(--rain-gauge-fill-color, #04acff);
                }
                .bar {
                    opacity: 0.8;
                }
                .bar.active {
                    opacity: 1;
                }
                .under {
                    opacity: 0.3;
                }
                .stroke {
                    fill: none;
                    stroke: var(--rain-gauge-fill-color, #04acff);
                    stroke-width: 1.5px;
                    vector-effect: non-scaling-stroke;
                }
                .cursor {
                    stroke: var(--secondary-text-color);
                    stroke-width: 1px;
                    vector-effect: non-scaling-stroke;
                }
                .look-tip {
                    bottom: calc(100% + 4px);
                }
            `
    ];
  }
};
__decorateClass([
  n4()
], CompactRainGaugeChart.prototype, "kind", 2);
__decorateClass([
  n4({ attribute: false })
], CompactRainGaugeChart.prototype, "items", 2);
__decorateClass([
  n4({ type: Number })
], CompactRainGaugeChart.prototype, "start", 2);
__decorateClass([
  n4({ type: Number })
], CompactRainGaugeChart.prototype, "end", 2);
__decorateClass([
  n4({ type: Number })
], CompactRainGaugeChart.prototype, "floor", 2);
__decorateClass([
  n4()
], CompactRainGaugeChart.prototype, "heading", 2);
__decorateClass([
  n4({ type: Boolean })
], CompactRainGaugeChart.prototype, "caption", 2);
__decorateClass([
  n4()
], CompactRainGaugeChart.prototype, "empty", 2);
__decorateClass([
  n4()
], CompactRainGaugeChart.prototype, "language", 2);
__decorateClass([
  r5()
], CompactRainGaugeChart.prototype, "active", 2);
__decorateClass([
  r5()
], CompactRainGaugeChart.prototype, "plotHeight", 2);
CompactRainGaugeChart = __decorateClass([
  t3("compact-rain-gauge-chart")
], CompactRainGaugeChart);
function heightOf(value, top) {
  return value / top * (HEIGHT - TOP);
}
function roundValues(top) {
  const values = [];
  for (let power = -2; 10 ** power <= top; power++) {
    for (const step of [1, 2, 5]) {
      const value = parseFloat((step * 10 ** power).toPrecision(1));
      if (value <= top) {
        values.push(value);
      }
    }
  }
  return values.reverse();
}
function marksUnder(top, candidates, plotHeight = PLOT_HEIGHT) {
  const pixels = (value) => heightOf(value, top) * (plotHeight / HEIGHT);
  const marks = [];
  for (const value of candidates) {
    const clear = marks.every((mark) => Math.abs(pixels(value) - pixels(mark)) >= MARK_GAP);
    if (value <= top && pixels(value) >= BASELINE_GAP && clear) {
      marks.push(value);
    }
  }
  return marks.sort((a3, b3) => a3 - b3);
}
function indexAt(kind, items, share, start, end) {
  if (kind === "bars") {
    return Math.min(Math.floor(share * items.length), items.length - 1);
  }
  const time = start + share * (end - start);
  let found = 0;
  items.forEach((item, index) => {
    if (item.time <= time) {
      found = index;
    }
  });
  return found;
}

// src/const.ts
var CARD_VERSION = "3.0.1";
var DEFAULT_MAX_LEVEL_MM = 20;
var DEFAULT_MAX_LEVEL_IN = 0.8;
var MM_PER_INCH = 25.4;

// src/drop.ts
var DROP_WIDTH = 100;
var DROP_HEIGHT = 130;
var TOP2 = 4;
var BOTTOM = 126;
var OUTLINE = "M50 4 C42 20 10 58 10 86 A40 40 0 0 0 90 86 C90 58 58 20 50 4 Z";
var WAVELENGTH = 25;
var WAVE_HEIGHT = 2.5;
function levelY(fill) {
  return BOTTOM - fill * (BOTTOM - TOP2);
}
function scaleStep(maxLevel) {
  const steps = [0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200, 500];
  return steps.find((step) => maxLevel / step <= 4) ?? steps[steps.length - 1];
}
function scaleMarks(maxLevel) {
  if (!(maxLevel > 0)) {
    return [];
  }
  const step = scaleStep(maxLevel);
  const marks = [];
  for (let value = step; value < maxLevel * 0.999; value += step) {
    marks.push(value / maxLevel);
  }
  return marks;
}
function surface(raining) {
  if (!raining) {
    return `M0 0 H${DROP_WIDTH} V${DROP_HEIGHT} H0 Z`;
  }
  let path = `M${-WAVELENGTH} 0`;
  for (let x2 = -WAVELENGTH; x2 < DROP_WIDTH + WAVELENGTH; x2 += WAVELENGTH) {
    path += ` q${WAVELENGTH / 4} ${-WAVE_HEIGHT} ${WAVELENGTH / 2} 0 t${WAVELENGTH / 2} 0`;
  }
  return `${path} V${DROP_HEIGHT} H${-WAVELENGTH} Z`;
}
function drop({ fill, clipId, raining, marks }) {
  const level = levelY(fill);
  const falling = raining && level > 30;
  return w`
    <defs><clipPath id=${clipId}><path d=${OUTLINE}></path></clipPath></defs>
    <g clip-path="url(#${clipId})">
      <g class="level" style="transform: translateY(${level}px)">
        <path class=${raining ? "fill wave" : "fill"} d=${surface(raining)}></path>
      </g>
      ${marks.map((mark) => {
    const y3 = levelY(mark);
    return w`<line class="mark" x1="36" x2="48" y1=${y3} y2=${y3}></line>`;
  })}
      ${falling ? [36, 58, 47].map(
    (x2, index) => w`<ellipse class="falling" cx=${x2} cy="10" rx="1.6" ry="3"
                  style="--fall: ${level - 14}px; animation-delay: ${index * 0.45}s"></ellipse>`
  ) : ""}
    </g>
    <path class="outline" d=${OUTLINE}></path>
  `;
}

// src/editor-parts.ts
function helperOf(text, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  };
}
function layoutField(layouts, text) {
  return dropdown("layout", layouts, text);
}
function interactionsSection() {
  return {
    type: "expandable",
    name: "interactions",
    flatten: true,
    schema: [
      { name: "tap_action", selector: { ui_action: { default_action: "more-info" } } },
      { name: "hold_action", selector: { ui_action: { default_action: "none" } } },
      { name: "double_tap_action", selector: { ui_action: { default_action: "none" } } }
    ]
  };
}
function shownField(offered, label) {
  return {
    name: "shown",
    selector: { select: { multiple: true, mode: "list", options: offered.map((value) => ({ value, label: label(value) })) } }
  };
}

// src/history.ts
var HOUR = 36e5;
var DAY = 24 * HOUR;
var WEEK_DAYS = 7;
var LOOKBACK_DAYS = 30;
var MAX_RATE_CHART_HOURS = 168;
function dayFormatter(timeZone) {
  const format = dateFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
  return (time) => {
    const parts = format.formatToParts(new Date(time));
    const part = (type) => parts.find((entry) => entry.type === type)?.value ?? "";
    return `${part("year")}-${part("month")}-${part("day")}`;
  };
}
function lastDays(count, now, timeZone) {
  const dayOf = dayFormatter(timeZone);
  const days = [];
  for (let time = now; days.length < count; time -= 6 * HOUR) {
    const day = dayOf(time);
    if (days[0]?.day !== day) {
      days.unshift({ day, time });
    }
  }
  return days;
}
function isCounter(entity) {
  const stateClass = entity.attributes.state_class;
  return stateClass === "total" || stateClass === "total_increasing";
}
function daysFromHourly(rows, days, timeZone) {
  const dayOf = dayFormatter(timeZone);
  const last = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const day = dayOf(row.start);
    const previous = last.get(day);
    if (typeof row.max === "number" && (!previous || row.start > previous.start)) {
      last.set(day, row);
    }
  }
  return days.map(({ day, time }) => ({ day, time, amount: last.get(day)?.max ?? null }));
}
function daysFromChange(rows, days, timeZone) {
  const dayOf = dayFormatter(timeZone);
  const change = /* @__PURE__ */ new Map();
  for (const row of rows) {
    if (typeof row.change === "number") {
      change.set(dayOf(row.start), Math.max(row.change, 0));
    }
  }
  return days.map(({ day, time }) => ({ day, time, amount: change.get(day) ?? null }));
}
function sumOf(days, count) {
  const recent = days.slice(-count);
  if (recent.length < count || recent.every((day) => day.amount === null)) {
    return null;
  }
  return recent.reduce((total, day) => total + (day.amount ?? 0), 0);
}
function pointsOf(answer, id) {
  const points = [];
  for (const row of answer?.[id] ?? []) {
    const value = Number.parseFloat(String(row.s));
    const seconds = Number(row.lu ?? row.lc);
    if (Number.isFinite(value) && Number.isFinite(seconds)) {
      points.push({ time: seconds * 1e3, value });
    }
  }
  return points.sort((one, other) => one.time - other.time);
}
async function statistics(hass, id, start, end, period, types) {
  if (!hass.callWS) {
    return [];
  }
  const answer = await hass.callWS({
    type: "recorder/statistics_during_period",
    start_time: new Date(start).toISOString(),
    end_time: new Date(end).toISOString(),
    statistic_ids: [id],
    period,
    types
  });
  return answer?.[id] ?? [];
}
async function fetchDays(hass, entity, count, now) {
  const timeZone = hass.config?.time_zone;
  const days = lastDays(count, now, timeZone);
  const start = days[0].time - DAY;
  if (isCounter(entity)) {
    return daysFromChange(await statistics(hass, entity.entity_id, start, now, "day", ["change"]), days, timeZone);
  }
  return daysFromHourly(await statistics(hass, entity.entity_id, start, now, "hour", ["max"]), days, timeZone);
}
function withNewer(read2, handed) {
  const last = read2[read2.length - 1]?.time ?? -Infinity;
  return [...read2, ...handed.filter(({ time }) => time > last)];
}
async function fetchRate(hass, rateId, hours, now) {
  if (!hass.callWS) {
    return [];
  }
  const answer = await hass.callWS({
    type: "history/history_during_period",
    start_time: new Date(now - hours * HOUR).toISOString(),
    end_time: new Date(now).toISOString(),
    entity_ids: [rateId],
    minimal_response: true,
    no_attributes: true,
    significant_changes_only: false
  });
  return pointsOf(answer, rateId);
}

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Compact rain gauge",
    description: "The day's rain as a filling drop, with how hard it is raining now",
    invalid_configuration: "Choose a rain sensor for the card",
    invalid_max_level: "The full drop threshold must be a number greater than zero",
    invalid_rate_chart_hours: "Hours in the rate chart must be a number",
    invalid_daily_chart_days: "Days in the bars must be a number",
    missing: "Sensor not found",
    choose_sensor: "Select a sensor in the card's settings",
    no_data: "No data",
    total: "Rainfall",
    rate: "Rate",
    yesterday: "Yesterday",
    week: "Past 7 days",
    month: "Past 30 days",
    daily_chart: "Rain, last {days} days",
    rate_chart: "Rain rate, last {hours} h",
    yesterday_short: "1 d",
    week_short: "7 d",
    month_short: "30 d",
    daily_chart_short: "Rain, {days} d",
    rate_chart_short: "Rate, {hours} h",
    invalid_layout: "The layout must be normal, compact or upright",
    invalid_chart_rows: "A chart's rows must be 0.5, 1, 2 or 3",
    invalid_chart_height: "A chart's height must be a number greater than zero"
  },
  editor: {
    entity: "Rain sensor",
    entity_helper: "The rain so far, such as today's total. The drop fills with it.",
    hourly_rate_entity: "Rain rate sensor",
    hourly_rate_entity_helper: "How hard it is raining now. Optional.",
    max_level: "Full drop",
    max_level_helper: "The rain that fills the drop, in the sensor's unit. 20 mm or 0.8 inches when left empty.",
    is_imperial: "Inches",
    is_imperial_helper: "Reads a sensor without a unit as inches. A sensor with a unit says which it is.",
    fill_drop_colour: "Fill colour",
    border_colour: "Outline colour",
    interactions: "Interactions",
    tap_action: "Tap",
    hold_action: "Hold",
    double_tap_action: "Double tap",
    animate_rain: "Rain animation",
    animate_rain_helper: "The surface moves and drops fall while the rate sensor says it rains",
    show_scale: "Scale marks on the drop",
    show_intensity: "Intensity bars beside the rate",
    show_daily_chart: "Daily rain bars",
    daily_chart_days: "Days in the bars",
    show_rate_chart: "Rain rate chart",
    rate_chart_hours: "Hours in the rate chart",
    rate_chart_hours_helper: "Up to 168, a week. The recorder keeps the rate's history for ten days by default.",
    layout: "Layout",
    layout_helper: "Each layout has its own least and greatest width. The card's height follows from what it shows.",
    layout_normal: "Normal",
    layout_compact: "Compact",
    layout_upright: "Upright",
    show_header: "Header",
    title: "Title",
    title_helper: "Left empty, the title shown is {title}. If a space is set as its content, the title is hidden. With no title and no icon the whole header is hidden.",
    icon: "Icon",
    shown: "Details shown",
    show_totals: "Rain of yesterday and the last 7 and 30 days",
    daily_chart_rows: "Height of the daily bars, in rows",
    rate_chart_rows: "Height of the rate chart, in rows"
  },
  intensity: {
    none: "Not raining",
    light: "Light rain",
    moderate: "Moderate rain",
    heavy: "Heavy rain",
    violent: "Violent rain"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "Kompakti sademittari",
    description: "P\xE4iv\xE4n sadem\xE4\xE4r\xE4 t\xE4yttyv\xE4n\xE4 pisarana ja sateen voimakkuus juuri nyt",
    invalid_configuration: "Valitse kortille sadem\xE4\xE4r\xE4n anturi",
    invalid_max_level: "T\xE4yden pisaran raja-arvon on oltava nollaa suurempi luku",
    invalid_rate_chart_hours: "Voimakkuuden kaavion tuntim\xE4\xE4r\xE4n on oltava luku",
    invalid_daily_chart_days: "Pylv\xE4iden p\xE4ivien m\xE4\xE4r\xE4n on oltava luku",
    missing: "Anturia ei l\xF6ydy",
    choose_sensor: "Valitse anturi kortin asetuksista",
    no_data: "Ei tietoja",
    total: "Sadem\xE4\xE4r\xE4",
    rate: "Voimakkuus",
    yesterday: "Eilen",
    week: "7 p\xE4iv\xE4\xE4",
    month: "30 p\xE4iv\xE4\xE4",
    daily_chart: "Sadem\xE4\xE4r\xE4, {days} pv",
    rate_chart: "Sateen voimakkuus, {hours} h",
    yesterday_short: "Eilen",
    week_short: "7 pv",
    month_short: "30 pv",
    daily_chart_short: "M\xE4\xE4r\xE4, {days} pv",
    rate_chart_short: "Voimakkuus, {hours} h",
    invalid_layout: "Asettelun on oltava normal, compact tai upright",
    invalid_chart_rows: "Kaavion rivien on oltava 0,5, 1, 2 tai 3",
    invalid_chart_height: "Kaavion korkeuden on oltava nollaa suurempi luku"
  },
  editor: {
    entity: "Sadem\xE4\xE4r\xE4n anturi",
    entity_helper: "T\xE4h\xE4nastinen sadem\xE4\xE4r\xE4, esimerkiksi p\xE4iv\xE4n kertym\xE4. Pisara t\xE4yttyy sen mukaan.",
    hourly_rate_entity: "Sateen voimakkuuden anturi",
    hourly_rate_entity_helper: "Kuinka kovaa sataa juuri nyt. Vapaaehtoinen.",
    max_level: "T\xE4ysi pisara",
    max_level_helper: "Sadem\xE4\xE4r\xE4, joka t\xE4ytt\xE4\xE4 pisaran, anturin yksik\xF6ss\xE4. Tyhj\xE4n\xE4 20 mm tai 0,8 tuumaa.",
    is_imperial: "Tuumat",
    is_imperial_helper: "Lukee yksik\xF6tt\xF6m\xE4n anturin arvon tuumina. Anturi, jolla on yksikk\xF6, kertoo sen itse.",
    fill_drop_colour: "T\xE4yt\xF6n v\xE4ri",
    border_colour: "Reunan v\xE4ri",
    interactions: "Toiminnot",
    tap_action: "Napautus",
    hold_action: "Pitk\xE4 painallus",
    double_tap_action: "Kaksoisnapautus",
    animate_rain: "Sadeanimaatio",
    animate_rain_helper: "Pinta liikkuu ja ylh\xE4\xE4lt\xE4 putoaa pisaroita, kun sateen voimakkuuden anturi kertoo, ett\xE4 sataa",
    show_scale: "Pisaran asteikko",
    show_intensity: "Voimakkuuspalkit",
    show_daily_chart: "P\xE4ivitt\xE4iset sadem\xE4\xE4r\xE4t",
    daily_chart_days: "P\xE4ivi\xE4 pylv\xE4iss\xE4",
    show_rate_chart: "Sateen voimakkuuden kaavio",
    rate_chart_hours: "Tunteja voimakkuuden kaaviossa",
    rate_chart_hours_helper: "Enint\xE4\xE4n 168 eli viikko. Tallennin s\xE4ilytt\xE4\xE4 historiaa oletuksena kymmenen p\xE4iv\xE4\xE4.",
    layout: "Asettelu",
    layout_helper: "Jokainen asettelu m\xE4\xE4r\xE4\xE4 oman minimi- ja maksimileveytens\xE4. Kortin korkeus m\xE4\xE4r\xE4ytyy sille valitun sis\xE4ll\xF6n perusteella.",
    layout_normal: "Normaali",
    layout_compact: "Tiivis",
    layout_upright: "Pysty",
    show_header: "Otsikkorivi",
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n {title}. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan. Ilman otsikkoa ja kuvaketta koko otsikkorivi piilotetaan.",
    icon: "Kuvake",
    shown: "N\xE4ytett\xE4v\xE4t tiedot",
    show_totals: "Eilisen sek\xE4 viimeisten 7 ja 30 p\xE4iv\xE4n sadem\xE4\xE4r\xE4",
    daily_chart_rows: "Sadem\xE4\xE4r\xE4kaavion korkeus rivein\xE4",
    rate_chart_rows: "Voimakkuuskaavion korkeus rivein\xE4"
  },
  intensity: {
    none: "Ei sada",
    light: "Heikkoa sadetta",
    moderate: "Kohtalaista sadetta",
    heavy: "Voimakasta sadetta",
    violent: "Rankkaa sadetta"
  }
};

// src/localize/languages/pt-br.json
var pt_br_default = {
  common: {
    name: "Pluvi\xF4metro compacto",
    description: "A chuva do dia numa gota que vai enchendo, com a intensidade da chuva agora",
    invalid_configuration: "Escolha um sensor de chuva para o cart\xE3o",
    invalid_max_level: "O limite da gota cheia precisa ser um n\xFAmero maior que zero",
    invalid_rate_chart_hours: "As horas no gr\xE1fico de intensidade precisam ser um n\xFAmero",
    invalid_daily_chart_days: "Os dias nas barras precisam ser um n\xFAmero",
    total: "Total",
    rate: "Intensidade",
    yesterday: "Ontem",
    week: "\xDAltimos 7 dias",
    month: "\xDAltimos 30 dias",
    daily_chart: "Chuva nos \xFAltimos {days} dias",
    rate_chart: "Intensidade da chuva nas \xFAltimas {hours} h",
    yesterday_short: "1 d",
    week_short: "7 d",
    month_short: "30 d",
    daily_chart_short: "Chuva, {days} d",
    rate_chart_short: "Intensidade, {hours} h"
  },
  editor: {
    entity: "Sensor de chuva",
    entity_helper: "A chuva acumulada at\xE9 agora, como o total de hoje. A gota enche conforme esse valor.",
    hourly_rate_entity: "Sensor de intensidade da chuva",
    hourly_rate_entity_helper: "Qu\xE3o forte est\xE1 chovendo agora. Opcional.",
    max_level: "Gota cheia",
    max_level_helper: "A chuva que enche a gota, na unidade do sensor. Se ficar vazio, 20 mm ou 0,8 polegada.",
    is_imperial: "Polegadas",
    is_imperial_helper: "L\xEA um sensor sem unidade como polegadas. Se o sensor tiver unidade, ela \xE9 usada.",
    fill_drop_colour: "Cor do preenchimento",
    border_colour: "Cor do contorno",
    interactions: "Intera\xE7\xF5es",
    tap_action: "Toque",
    hold_action: "Segurar",
    double_tap_action: "Toque duplo",
    animate_rain: "Anima\xE7\xE3o de chuva",
    animate_rain_helper: "A superf\xEDcie se mexe e gotas caem enquanto o sensor de intensidade indicar chuva",
    show_scale: "Marca\xE7\xF5es da escala",
    show_intensity: "Barras de intensidade",
    show_daily_chart: "Barras de chuva por dia",
    daily_chart_days: "Dias nas barras",
    show_rate_chart: "Gr\xE1fico de intensidade da chuva",
    rate_chart_hours: "Horas no gr\xE1fico de intensidade",
    rate_chart_hours_helper: "At\xE9 168, ou seja, uma semana. Por padr\xE3o, o recorder guarda o hist\xF3rico de intensidade por dez dias."
  },
  intensity: {
    none: "N\xE3o est\xE1 chovendo",
    light: "Chuva fraca",
    moderate: "Chuva moderada",
    heavy: "Chuva forte",
    violent: "Chuva muito forte"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default, "./languages/pt-br.json": pt_br_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text = read(LANGUAGES[code], key);
    if (text !== void 0) {
      return text;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/size.ts
var LAYOUTS = ["normal", "compact", "upright"];
var ROW = 56;
var ROW_GAP = 8;
var PART_GAP = 10;
var DROP_ROWS = { normal: 2, compact: 1, upright: 3 };
function rowsOf(parts) {
  const fixed = DROP_ROWS[parts.layout] + (parts.header ? 1 : 0) + (parts.totals ? 1 : 0);
  const charts = parts.charts.reduce(
    (sum, chart) => sum + (chart.pixels === void 0 ? chart.rows : (chart.pixels + PART_GAP) / (ROW + ROW_GAP)),
    0
  );
  return fixed + Math.ceil(charts - 1e-9);
}
function heightOf2(rows) {
  return rows * (ROW + ROW_GAP) - ROW_GAP;
}

// src/types.ts
var DEFAULTS = {
  show_header: false,
  animate_rain: true,
  show_scale: true,
  show_intensity: true,
  show_totals: false,
  show_daily_chart: false,
  daily_chart_days: 14,
  daily_chart_rows: 1,
  show_rate_chart: false,
  rate_chart_hours: 24,
  rate_chart_rows: 1,
  is_imperial: false
};
var CHART_ROWS = [0.5, 1, 2, 3];
function checkOptions(config, editing = false) {
  const refuse = (key) => {
    throw new Error(translate(browserLanguage(), `common.invalid_${key}`));
  };
  const isNumber = (value) => typeof value === "number" && Number.isFinite(value);
  if (config.layout != null && !LAYOUTS.includes(config.layout)) {
    refuse("layout");
  }
  const level = config.max_level;
  if (level != null && !(isNumber(level) && (editing || level > 0))) {
    refuse("max_level");
  }
  for (const key of ["daily_chart_days", "rate_chart_hours"]) {
    const value = config[key];
    if (value != null && !isNumber(value)) {
      refuse(key);
    }
  }
  for (const key of ["daily_chart_rows", "rate_chart_rows"]) {
    const value = config[key];
    if (value != null && !CHART_ROWS.includes(value)) {
      refuse("chart_rows");
    }
  }
  for (const key of ["daily_chart_height", "rate_chart_height"]) {
    const value = config[key];
    if (value != null && !(isNumber(value) && value > 0)) {
      refuse("chart_height");
    }
  }
}
function layoutOf(config) {
  return config.layout ?? "normal";
}
function option(config, key) {
  const value = config[key];
  return value ?? DEFAULTS[key];
}

// src/editor.ts
var OPTIONAL = [
  "hourly_rate_entity",
  "max_level",
  "border_colour",
  "fill_drop_colour",
  "icon",
  "daily_chart_days",
  "rate_chart_hours"
];
var ROWS = ["daily_chart_rows", "rate_chart_rows"];
var PARTS = ["show_scale", "show_intensity", "show_totals", "show_daily_chart", "show_rate_chart"];
var RATE_PARTS = ["show_intensity", "show_rate_chart"];
function offeredParts(config) {
  return PARTS.filter((part) => Boolean(config.hourly_rate_entity) || !RATE_PARTS.includes(part));
}
function schema(viewer, data, text) {
  const sensor = { entity: { domain: "sensor" } };
  const toggle = (name) => ({ name, selector: { boolean: {} } });
  const count = (name, min, max) => ({ name, selector: { number: { min, max, step: 1, mode: "box" } } });
  const number = numberFormat(viewer);
  const rows = (name) => ({
    name,
    required: true,
    selector: {
      select: { mode: "dropdown", options: CHART_ROWS.map((value) => ({ value: String(value), label: number.format(value) })) }
    }
  });
  const shown = data.shown;
  return [
    layoutField(LAYOUTS, text),
    toggle("show_header"),
    ...data.show_header ? [
      { name: "title", selector: { text: {} } },
      { name: "icon", selector: { icon: {} } }
    ] : [],
    { name: "entity", required: true, selector: sensor },
    { name: "hourly_rate_entity", selector: sensor },
    toggle("is_imperial"),
    { name: "max_level", selector: { number: { min: 0, step: "any", mode: "box" } } },
    shownField(offeredParts(data), (part) => text(`editor.${part}`)),
    ...shown.includes("show_daily_chart") ? [count("daily_chart_days", 2, 60), rows("daily_chart_rows")] : [],
    ...shown.includes("show_rate_chart") ? [count("rate_chart_hours", 1, MAX_RATE_CHART_HOURS), rows("rate_chart_rows")] : [],
    ...data.hourly_rate_entity ? [toggle("animate_rain")] : [],
    { name: "fill_drop_colour", selector: { text: {} } },
    { name: "border_colour", selector: { text: {} } },
    interactionsSection()
  ];
}
function formData(config) {
  const data = { ...DEFAULTS, ...config, layout: layoutOf(config) };
  for (const key of ROWS) {
    data[key] = String(data[key]);
  }
  data.shown = offeredParts(config).filter((part) => option(config, part));
  return data;
}
function configOf(data, offered) {
  const { shown, ...rest } = data;
  const config = rest;
  for (const part of offered) {
    config[part] = shown.includes(part);
  }
  for (const key of ROWS) {
    config[key] = Number(data[key]);
  }
  if (config.layout === "normal") {
    delete config.layout;
  }
  for (const key of OPTIONAL) {
    const value = config[key];
    if (value === void 0 || value === null || String(value).trim() === "") {
      delete config[key];
    }
  }
  if (!config.title) {
    delete config.title;
  }
  for (const [key, value] of Object.entries(DEFAULTS)) {
    if (config[key] === value) {
      delete config[key];
    }
  }
  return config;
}
var CompactRainGaugeCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = {
      type: "custom:compact-rain-gauge-card",
      entity: ""
    };
  }
  /** An option the form can't show sends Home Assistant to the YAML editor instead. */
  setConfig(config) {
    checkOptions(config, true);
    this.config = { ...config };
  }
  render() {
    if (!this.hass) {
      return A;
    }
    const language = this.hass.locale?.language ?? this.hass.language ?? browserLanguage();
    const text = (key) => translate(language, key);
    let form = this.form;
    if (!form || form.config !== this.config || form.language !== language) {
      const data = formData(this.config);
      form = { config: this.config, language, data, schema: schema(language, data, text) };
      this.form = form;
    }
    return b2`
            <ha-form
                .hass=${this.hass}
                .data=${form.data}
                .schema=${form.schema}
                .computeLabel=${(entry) => text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => helperOf(text, entry.name, text("common.total"))}
                @value-changed=${this.valueChanged}
            ></ha-form>
        `;
  }
  valueChanged(event) {
    this.config = configOf(event.detail.value, offeredParts(this.config));
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
};
__decorateClass([
  n4({ attribute: false })
], CompactRainGaugeCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], CompactRainGaugeCardEditor.prototype, "config", 2);
CompactRainGaugeCardEditor = __decorateClass([
  t3("compact-rain-gauge-card-editor")
], CompactRainGaugeCardEditor);

// src/gauge.ts
var NO_VALUE = "\u2014";
function valueOf(entity) {
  if (!entity) {
    return null;
  }
  const value = Number.parseFloat(entity.state);
  return Number.isFinite(value) ? value : null;
}
function unitOf(entity, config) {
  const unit = entity?.attributes.unit_of_measurement;
  if (typeof unit === "string" && unit.trim() !== "") {
    return unit.trim();
  }
  return config.is_imperial ? "in" : "mm";
}
function isInches(unit) {
  return ["in", "inch", "inches", "\u2033", '"'].includes(unit.split("/")[0].trim().toLowerCase());
}
function maxLevelOf(config, unit) {
  return config.max_level ?? (isInches(unit) ? DEFAULT_MAX_LEVEL_IN : DEFAULT_MAX_LEVEL_MM);
}
function fillOf(value, maxLevel) {
  if (value === null || value <= 0 || maxLevel <= 0) {
    return 0;
  }
  return Math.min(value / maxLevel, 1);
}
function formatReading(hass, entity, unit, language, perHour = false) {
  const value = valueOf(entity);
  if (!entity || value === null) {
    return NO_VALUE;
  }
  const hasUnit = typeof entity.attributes.unit_of_measurement === "string";
  const text = hasUnit && hass.formatEntityState ? hass.formatEntityState(entity) : `${numberFormat(language, { maximumFractionDigits: 2 }).format(value)} ${unit}`;
  return perHour && !unit.includes("/") ? `${text}/h` : text;
}
function findRainSensor(hass) {
  const sensors = Object.values(hass?.states ?? {}).filter(
    (entity) => !!entity && entity.entity_id.startsWith("sensor.") && entity.attributes.device_class === "precipitation"
  );
  const daily = sensors.find((entity) => /daily|day|vuorokau|paiva/i.test(entity.entity_id));
  return (daily ?? sensors[0])?.entity_id;
}

// src/intensity.ts
var STEPS = [
  [50, "violent"],
  [7.6, "heavy"],
  [2.5, "moderate"],
  [0, "light"]
];
function intensityOf(rate, unit) {
  if (rate === null || rate <= 0) {
    return "none";
  }
  const perHour = rate * hourlyFactor(unit);
  const mm = isInches(unit) ? perHour * MM_PER_INCH : perHour;
  return STEPS.find(([floor]) => mm >= floor)?.[1] ?? "light";
}
function rateFloor(unit) {
  return (isInches(unit) ? 0.05 : 1) / hourlyFactor(unit);
}
function hourlyFactor(unit) {
  return /\/\s*(min|minute)/i.test(unit) ? 60 : /\/\s*(d|day)/i.test(unit) ? 1 / 24 : 1;
}
function barsOf(intensity) {
  return { none: 0, light: 1, moderate: 2, heavy: 3, violent: 3 }[intensity];
}

// src/compact-rain-gauge-card.ts
console.info(
  `%c  COMPACT-RAIN-GAUGE-CARD 
%c  ${CARD_VERSION}    `,
  "color: orange; font-weight: bold; background: black",
  "color: white; font-weight: bold; background: dimgray"
);
var registry = window;
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
  type: "compact-rain-gauge-card",
  name: translate(browserLanguage(), "common.name"),
  description: translate(browserLanguage(), "common.description"),
  documentationURL: "https://github.com/jesmak/compact-rain-gauge-card",
  preview: true
});
var REFRESH_INTERVAL = 15 * 6e4;
var DAY_RECHECK = 6e4;
var COLUMNS = { normal: [9, 12, 12], compact: [6, 6, 9], upright: [4, 4, 5] };
var instances = 0;
var CompactRainGaugeCard = class extends i4 {
  constructor() {
    super(...arguments);
    /** Each card clips its own drop, so two cards on one page never share the clip. */
    this.clipId = `compact-rain-gauge-${++instances}`;
    /** One for each sensor the card's parts open. */
    this.gestures = /* @__PURE__ */ new Map();
    /** When the recorder was last asked, or 0 when it is to be asked again at the next update. */
    this.fetchedAt = 0;
    this.fetching = false;
  }
  static getConfigElement() {
    return document.createElement("compact-rain-gauge-card-editor");
  }
  /** Offers a precipitation sensor that is there when the card is added from the picker. */
  static getStubConfig(hass) {
    const entity = findRainSensor(hass);
    return entity ? { entity } : {};
  }
  setConfig(config) {
    if (!config || config.entity != null && typeof config.entity !== "string") {
      throw new Error(translate(browserLanguage(), "common.invalid_configuration"));
    }
    checkOptions(config);
    this.config = { ...config, entity: config.entity ?? "" };
    this.days = void 0;
    this.rates = void 0;
    this.fetchedAt = 0;
  }
  getCardSize() {
    return this.rows();
  }
  /**
   * The rows are the card's only height, so a sections view can't set them by hand, and each layout has the widths
   * its texts were fitted to.
   */
  getGridOptions() {
    const [least, columns, most] = COLUMNS[this.config ? layoutOf(this.config) : "normal"];
    const rows = this.rows();
    return { columns, rows, min_columns: least, max_columns: most, min_rows: rows, max_rows: rows };
  }
  /**
   * A card taken off the page and put back, as a masonry view does when it moves cards between columns, isn't
   * rendered again by itself: the update asks the recorder if the days are old.
   */
  connectedCallback() {
    super.connectedCallback();
    this.timer = setInterval(() => {
      if (this.isStale()) {
        void this.refresh();
      }
    }, DAY_RECHECK);
    this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this.timer);
    this.gestures.forEach((gestures) => gestures.dispose());
    this.gestures.clear();
  }
  shouldUpdate(changed) {
    if (!this.config || changed.size > 1 || !changed.has("hass")) {
      return true;
    }
    const previous = changed.get("hass");
    if (!previous || previous.locale !== this.hass?.locale || previous.language !== this.hass?.language) {
      return true;
    }
    return [this.config.entity, this.config.hourly_rate_entity].some(
      (id) => id !== void 0 && previous.states[id] !== this.hass?.states[id]
    );
  }
  /** Adds the rate's new readings as they come, so a shower between two reads of the history isn't left out of the chart. */
  willUpdate() {
    const entity = this.hass?.states[this.config?.hourly_rate_entity ?? ""];
    const value = valueOf(entity);
    if (this.rates && entity && value !== null) {
      this.rates = withNewer(this.rates, [{ time: Date.parse(entity.last_changed), value }]);
    }
  }
  updated() {
    if (this.isStale()) {
      void this.refresh();
    }
  }
  /**
   * Whether the recorder is to be asked again: never asked, asked too long ago, or the day has changed since. The
   * day is checked at most once a minute, as a failed read keeps yesterday's days, and every render would ask again.
   */
  isStale() {
    const since = Date.now() - this.fetchedAt;
    if (this.fetchedAt === 0 || since >= REFRESH_INTERVAL) {
      return true;
    }
    const last = this.days?.[this.days.length - 1];
    return since >= DAY_RECHECK && last !== void 0 && last.day !== this.today();
  }
  today() {
    return dayFormatter(this.hass?.config?.time_zone)(Date.now());
  }
  /** Asks the recorder for what the options need, and nothing when they need nothing. */
  async refresh() {
    const hass = this.hass;
    const config = this.config;
    const entity = config ? hass?.states[config.entity] : void 0;
    if (!hass?.callWS || !config || !entity || this.fetching) {
      return;
    }
    this.fetching = true;
    this.fetchedAt = Date.now();
    const now = Date.now();
    const rateId = config.hourly_rate_entity;
    const wantsRates = !!rateId && option(config, "show_rate_chart");
    const count = this.daysNeeded();
    const orShown = (promise, shown) => promise.catch((error) => {
      console.warn("compact-rain-gauge-card: could not read the recorder", error);
      return shown;
    });
    try {
      const [days, rates] = await Promise.all([
        count > 0 ? orShown(fetchDays(hass, entity, count, now), this.days) : void 0,
        wantsRates ? orShown(fetchRate(hass, rateId, this.rateHours(), now), this.rates) : void 0
      ]);
      if (config === this.config) {
        this.days = days;
        this.rates = rates && withNewer(rates, this.rates ?? []);
      }
    } finally {
      this.fetching = false;
    }
    if (config !== this.config) {
      void this.refresh();
    }
  }
  /** How many days of rain the options need. */
  daysNeeded() {
    const config = this.config;
    if (!config) {
      return 0;
    }
    const needs = [option(config, "show_daily_chart") ? this.chartDays() : 0, option(config, "show_totals") ? LOOKBACK_DAYS : 0];
    return Math.max(...needs);
  }
  chartDays() {
    return this.config ? Math.min(Math.max(option(this.config, "daily_chart_days"), 2), 60) : 0;
  }
  rateHours() {
    return this.config ? Math.min(Math.max(option(this.config, "rate_chart_hours"), 1), MAX_RATE_CHART_HOURS) : 0;
  }
  /** A chart's height as the options give it, or nothing when the chart isn't shown. The rate chart needs its sensor. */
  chartSize(chart) {
    const config = this.config;
    if (!config || !option(config, `show_${chart}_chart`) || chart === "rate" && !config.hourly_rate_entity) {
      return void 0;
    }
    return { rows: option(config, `${chart}_chart_rows`), pixels: config[`${chart}_chart_height`] };
  }
  /** The header's title, the card's own when the option is left out. A blank title is no title. */
  headerTitle() {
    return this.config?.title ? String(this.config.title).trim() : this.text("common.total");
  }
  parts() {
    const config = this.config;
    return {
      layout: config ? layoutOf(config) : "normal",
      header: !!config && option(config, "show_header") && (this.headerTitle() !== "" || !!config.icon),
      totals: !!config && option(config, "show_totals"),
      charts: [this.chartSize("daily"), this.chartSize("rate")].filter((size) => size !== void 0)
    };
  }
  rows() {
    return rowsOf(this.parts());
  }
  /** The days from the recorder, with today's rain from the sensor's state where that is what it measures. */
  liveDays(entity) {
    if (!this.days || this.days.length === 0 || isCounter(entity)) {
      return this.days;
    }
    const today = valueOf(entity);
    if (today === null || this.days[this.days.length - 1].day !== this.today()) {
      return this.days;
    }
    return [...this.days.slice(0, -1), { ...this.days[this.days.length - 1], amount: today }];
  }
  render() {
    if (!this.hass || !this.config) {
      return A;
    }
    const config = this.config;
    const entity = config.entity ? this.hass.states[config.entity] : void 0;
    if (!entity) {
      return this.withoutSensor(config.entity);
    }
    const language = this.language();
    const unit = unitOf(entity, config);
    const days = this.liveDays(entity);
    const { layout, header, charts } = this.parts();
    const rateId = config.hourly_rate_entity;
    const rateEntity = rateId ? this.hass.states[rateId] : void 0;
    const rateUnit = unitOf(rateEntity, config);
    const loose = charts.every((chart) => chart.pixels !== void 0);
    const parts = [
      header ? this.header() : A,
      this.gauge(entity, unit, rateEntity, rateUnit, language),
      this.totals(days, unit, language),
      this.dailyChart(days, unit, language),
      this.rateChart(rateUnit, language)
    ].filter((part) => part !== A);
    return b2`
            <ha-card style=${[this.colours(), this.ownHeight()].filter(Boolean).join("; ")}>
                <div class="content ${layout} ${loose ? "loose" : ""}">
                    <i class="edge"></i>
                    ${parts.map((part, index) => index === 0 ? part : b2`<i class="gap"></i>${part}`)}
                    <i class="edge"></i>
                </div>
            </ha-card>
        `;
  }
  /** The card without its rain sensor, as high as it would be with one: the header, and what is wrong under it. */
  withoutSensor(id) {
    const { layout, header } = this.parts();
    const beside = this.rows() - (header ? 1 : 0) === 1;
    return b2`<ha-card style="height: ${heightOf2(this.rows())}px">
            <div class="content ${layout}">
                ${header ? b2`${this.header()}<i class="gap"></i>` : A}
                ${id ? problem("missing", this.text("common.missing"), { ids: [id], beside }) : problem("setup", this.text("common.choose_sensor"), { beside })}
            </div>
        </ha-card>`;
  }
  header() {
    const icon = this.config?.icon;
    const title = this.headerTitle();
    return b2`<div class="look-header">
            ${icon ? b2`<span class="look-disc"><ha-icon .icon=${icon}></ha-icon></span>` : A}
            ${title ? b2`<span class="look-title" title=${title}>${title}</span>` : A}
        </div>`;
  }
  /**
   * The drop and the figures beside or under it. The drop and the total open the rain sensor, and the rate its own,
   * but in the compact layout, whose lines are too low to be touched apart, all of it opens the rain sensor.
   */
  gauge(entity, unit, rateEntity, rateUnit, language) {
    const { hass, config } = this;
    if (!hass || !config) {
      return A;
    }
    const layout = layoutOf(config);
    const maxLevel = maxLevelOf(config, unit);
    const raining = (valueOf(rateEntity) ?? 0) > 0;
    const label = this.text("common.total");
    const total = formatReading(hass, entity, unit, language);
    const picture = b2`<svg viewBox="0 0 ${DROP_WIDTH} ${DROP_HEIGHT}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
            ${drop({
      fill: fillOf(valueOf(entity), maxLevel),
      clipId: this.clipId,
      raining: raining && option(config, "animate_rain"),
      marks: option(config, "show_scale") ? scaleMarks(maxLevel) : []
    })}
        </svg>`;
    const totalFigure = b2`${layout === "normal" ? b2`<span class="label" title=${label}>${label}</span>` : A}
            <span class="value" title=${total}>${total}</span>`;
    const rateId = config.hourly_rate_entity;
    const rateLabel = this.text("common.rate");
    const missing = rateId && !rateEntity ? rateId : void 0;
    const rate = missing ? this.text("common.missing") : rateId ? formatReading(hass, rateEntity, rateUnit, language, true) : "";
    const intensity = intensityOf(valueOf(rateEntity), rateUnit);
    const intensityText = this.text(`intensity.${intensity}`);
    const showIntensity = valueOf(rateEntity) !== null && option(config, "show_intensity");
    const rateName = [`${rateLabel} ${rate}`, showIntensity ? intensityText : ""].filter(Boolean).join(", ");
    const rateFigure = b2`${layout === "normal" ? b2`<span class="label" title=${rateLabel}>${rateLabel}</span>` : A}
        ${missing ? this.missingSensor(rate, missing) : b2`<span class="value" title=${rate}
                      >${rate}${showIntensity ? this.intensity(intensity, intensityText) : A}</span
                  >`}`;
    if (layout === "compact") {
      const name = [`${label} ${total}`, rateId ? rateName : ""].filter(Boolean).join(", ");
      return this.opener(
        config.entity,
        "gauge",
        name,
        b2`<div class="drop">${picture}</div>
                    <div class="figures">
                        <div class="total">${totalFigure}</div>
                        ${rateId ? b2`<div class="rate">${rateFigure}</div>` : A}
                    </div>`
      );
    }
    return b2`<div class="gauge">
            ${this.opener(config.entity, "drop", "", picture)}
            <div class="figures">
                ${this.opener(config.entity, "total", `${label} ${total}`, totalFigure)}
                ${rateId ? this.opener(rateId, "rate", rateName, rateFigure) : A}
            </div>
        </div>`;
  }
  /** In place of a figure whose sensor doesn't exist. Its button is the ID's alone, though the part around it opens a sensor. */
  missingSensor(text, id) {
    const keep = (event) => event.stopPropagation();
    return b2`<span class="gone"
            ><span class="gone-text" title=${text}>${text}</span><span @pointerdown=${keep} @keydown=${keep}>${idsInfo([id])}</span></span
        >`;
  }
  /**
   * A part of the card that opens a sensor, with the card's actions. One with no name repeats what another part
   * does, so a keyboard and a screen reader pass it by.
   */
  opener(entity, name, label, content) {
    if (!this.config || !this.hass?.states[entity] || !isTappable(this.config)) {
      return b2`<div class=${name}>${content}</div>`;
    }
    const gestures = this.gesturesFor(entity);
    return b2`<div
            class="${name} opens"
            role=${label ? "button" : A}
            tabindex=${label ? "0" : A}
            aria-label=${label || A}
            @pointerdown=${(event) => gestures.pointerDown(event)}
            @pointerup=${() => gestures.pointerUp()}
            @pointercancel=${() => gestures.pointerUp()}
            @pointerleave=${() => gestures.pointerUp()}
            @click=${() => gestures.click()}
            @keydown=${(event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        gestures.click();
      }
    }}
        >
            ${content}
        </div>`;
  }
  gesturesFor(entity) {
    let gestures = this.gestures.get(entity);
    if (!gestures) {
      gestures = new GestureDetector(
        () => this.config,
        (gesture) => this.act(entity, gesture)
      );
      this.gestures.set(entity, gestures);
    }
    return gestures;
  }
  /** Three bars of rising height, as many filled as it rains hard. */
  intensity(level, text) {
    const filled = barsOf(level);
    return b2`<span class="intensity" title=${text} role="img" aria-label=${text}
            >${[1, 2, 3].map((bar) => b2`<i class=${bar <= filled ? "on" : ""}></i>`)}</span
        >`;
  }
  /** The rain of yesterday, and of the last 7 and 30 days. Dashes until the days are in. */
  totals(days, unit, language) {
    const config = this.config;
    if (!config || !option(config, "show_totals")) {
      return A;
    }
    const wanted = [
      ["yesterday", days && days.length >= 2 ? days[days.length - 2].amount : null],
      ["week", days ? sumOf(days, WEEK_DAYS) : null],
      ["month", days ? sumOf(days, LOOKBACK_DAYS) : null]
    ];
    const short = layoutOf(config) !== "normal";
    const said = wanted.map(([name, amount]) => `${this.text(`common.${name}`)} ${amountText(amount, unit, language)}`);
    return this.opener(
      config.entity,
      "totals",
      said.join(", "),
      b2`${wanted.map(
        ([name, amount], index) => b2`<span class="past" title=${said[index]}
                        ><span class="name">${this.text(`common.${name}${short ? "_short" : ""}`)}</span
                        ><b>${short ? bareAmount(amount, unit, language) : amountText(amount, unit, language)}</b></span
                    >`
      )}`
    );
  }
  dailyChart(days, unit, language) {
    const config = this.config;
    const size = this.chartSize("daily");
    if (!config || !size) {
      return A;
    }
    const layout = layoutOf(config);
    const count = this.chartDays();
    const date = dateFormat(language, {
      weekday: "short",
      day: "numeric",
      month: "numeric",
      timeZone: this.hass?.config?.time_zone
    });
    const items = (days ?? []).slice(-count).map((day) => ({
      time: day.time,
      value: day.amount,
      label: () => `${date.format(day.time)}: ${amountText(day.amount, unit, language)}`
    }));
    return b2`<compact-rain-gauge-chart
            class="chart daily-chart"
            style=${this.chartStyle(size)}
            kind="bars"
            .items=${items}
            .floor=${isInches(unit) ? 0.1 : 2}
            .language=${language}
            .heading=${this.text(layout === "normal" ? "common.daily_chart" : "common.daily_chart_short", { days: String(count) })}
            .caption=${layout === "upright"}
            .empty=${days && items.every((item) => item.value === null) ? this.text("common.no_data") : ""}
        ></compact-rain-gauge-chart>`;
  }
  rateChart(unit, language) {
    const config = this.config;
    const size = this.chartSize("rate");
    if (!config || !size) {
      return A;
    }
    const layout = layoutOf(config);
    const hours = this.rateHours();
    const end = Date.now();
    const start = end - hours * HOUR;
    const points = this.rates ?? [];
    const perHour = unit.includes("/") ? unit : `${unit}/h`;
    const time = dateFormat(language, {
      hour: "numeric",
      minute: "2-digit",
      ...hours > 24 ? { weekday: "short" } : {},
      timeZone: this.hass?.config?.time_zone
    });
    const items = points.filter((point, index) => point.time >= start || (points[index + 1]?.time ?? end) > start).map((point) => ({
      time: Math.max(point.time, start),
      value: point.value,
      label: () => `${time.format(point.time)}: ${amountText(point.value, perHour, language)}`
    }));
    return b2`<compact-rain-gauge-chart
            class="chart rate-chart"
            style=${this.chartStyle(size)}
            kind="line"
            .items=${items}
            .start=${start}
            .end=${end}
            .floor=${rateFloor(unit)}
            .language=${language}
            .heading=${this.text(layout === "normal" ? "common.rate_chart" : "common.rate_chart_short", { hours: String(hours) })}
            .caption=${layout === "upright"}
            .empty=${this.rates && !items.length ? this.text("common.no_data") : ""}
        ></compact-rain-gauge-chart>`;
  }
  /** The colours given in the configuration; without them the card follows the theme. */
  colours() {
    const styles = [];
    if (this.config?.fill_drop_colour) {
      styles.push(`--rain-gauge-fill-color: ${this.config.fill_drop_colour}`);
    }
    if (this.config?.border_colour) {
      styles.push(`--rain-gauge-outline-color: ${this.config.border_colour}`);
    }
    return styles.join("; ");
  }
  /**
   * A chart given in pixels is that high. The others share the room the card has left by their rows, and outside
   * a sections view, where a pixel height lets the card end where its parts do, have their rows' own height.
   */
  chartStyle(size) {
    if (size.pixels !== void 0) {
      return `flex: none; height: ${size.pixels}px`;
    }
    return this.endsWithParts() ? `flex: none; height: ${heightOf2(size.rows)}px` : `flex: ${size.rows} 1 0`;
  }
  /** Whether the card is as high as its parts: outside a sections view, with a chart's height given in pixels. */
  endsWithParts() {
    return this.layout !== "grid" && this.parts().charts.some((chart) => chart.pixels !== void 0);
  }
  /** The card takes its rows' height itself, as a sections view whose rows are set to automatic gives it none. */
  ownHeight() {
    return this.endsWithParts() ? "height: auto" : `height: ${heightOf2(this.rows())}px`;
  }
  /** Hands a gesture to Home Assistant, with the sensor of the part it was made on as the actions' entity. */
  act(entity, gesture) {
    const { tap_action, hold_action, double_tap_action } = this.config ?? {};
    this.dispatchEvent(
      new CustomEvent("hass-action", {
        detail: { config: { entity, tap_action, hold_action, double_tap_action }, action: gesture },
        bubbles: true,
        composed: true
      })
    );
  }
  text(key, values = {}) {
    return Object.entries(values).reduce((text, [name, value]) => text.replace(`{${name}}`, value), translate(this.language(), key));
  }
  language() {
    return this.hass?.locale?.language || this.hass?.language || browserLanguage();
  }
  static get styles() {
    return [
      lookHeader,
      lookMessage,
      i`
                :host {
                    display: block;
                    height: 100%;
                    --tint: var(--secondary-text-color);
                    --rain: var(--rain-gauge-fill-color, #04acff);
                    --outline: var(--rain-gauge-outline-color, var(--secondary-text-color));
                }

                ha-card {
                    display: flex;
                    flex-direction: column;
                    box-sizing: border-box;
                    overflow: hidden;
                    transition: none;
                }

                /*
                 * The parts in a column, with a gap between each two and an edge above and below. The padding is 16 px
                 * with the card's border, and 12 px in the compact and upright layouts, which are for narrow cards. The
                 * border is taken off in the margin, as a panel view sets its width to a 0 without a unit. That makes
                 * the sum invalid, which leaves a margin at 0 but would leave the padding at 0 too.
                 */
                .content {
                    display: flex;
                    flex-direction: column;
                    flex: 1 1 auto;
                    min-height: 0;
                    box-sizing: border-box;
                    margin: calc(0px - var(--ha-card-border-width, 1px));
                    padding: 16px;
                    --drop: 84px;
                }
                .content.compact,
                .content.upright {
                    padding: 12px;
                }
                /* A row less its padding is 32 px: the drop's height, and the two lines of text beside it. */
                .content.compact {
                    --drop: 32px;
                }
                .content.upright {
                    --drop: 56px;
                }

                .gap,
                .edge {
                    display: block;
                    flex: none;
                }
                .gap {
                    height: 10px;
                }
                /* With no chart to take the spare room, the gaps grow first, by up to 12 px each, and the edges take the rest. */
                .loose .gap {
                    flex: 1000 0 10px;
                    height: auto;
                    max-height: 22px;
                }
                .loose .edge {
                    flex: 1 0 0;
                }

                .gauge {
                    flex: none;
                    display: flex;
                    align-items: center;
                    gap: 14px;
                    min-width: 0;
                }
                .compact .gauge {
                    gap: 10px;
                }
                .upright .gauge {
                    flex-direction: column;
                    gap: 6px;
                }

                .drop {
                    flex: none;
                }
                .drop svg {
                    display: block;
                    width: calc(var(--drop) * ${DROP_WIDTH} / ${DROP_HEIGHT});
                    height: var(--drop);
                    overflow: visible;
                }

                .level {
                    transition: transform 0.6s ease-out;
                }
                .fill {
                    fill: var(--rain);
                }
                .wave {
                    animation: wave 2.4s linear infinite;
                }
                @keyframes wave {
                    to {
                        transform: translateX(-25px);
                    }
                }
                .falling {
                    fill: var(--rain);
                    opacity: 0;
                    animation: fall 1.35s ease-in infinite;
                }
                @keyframes fall {
                    0% {
                        opacity: 0;
                        transform: translateY(0);
                    }
                    15% {
                        opacity: 0.9;
                    }
                    100% {
                        opacity: 0.9;
                        transform: translateY(var(--fall));
                    }
                }
                .mark {
                    stroke: var(--outline);
                    stroke-width: 1px;
                    vector-effect: non-scaling-stroke;
                    opacity: 0.6;
                }
                .outline {
                    fill: none;
                    stroke: var(--outline);
                    stroke-width: 2px;
                    vector-effect: non-scaling-stroke;
                    stroke-linejoin: round;
                }

                .figures {
                    flex: 1 1 auto;
                    display: flex;
                    flex-direction: column;
                    min-width: 0;
                }
                .upright .figures {
                    flex: none;
                    width: 100%;
                    text-align: center;
                }

                /* A text that doesn't fit its line is cut short. */
                .label,
                .value,
                .name,
                .past b {
                    display: block;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .label {
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                }
                .value {
                    font-size: 22px;
                    line-height: 26px;
                    font-weight: 500;
                    color: var(--primary-text-color);
                }
                .compact .total .value {
                    font-size: 18px;
                    line-height: 18px;
                }
                .compact .rate .value {
                    font-size: 12px;
                    line-height: 14px;
                }
                .upright .total .value {
                    font-size: 18px;
                    line-height: 24px;
                }
                .upright .rate .value {
                    font-size: 12px;
                    line-height: 18px;
                }

                /* As high as the figure it stands in for, with the button's target reaching past it. */
                .gone {
                    display: flex;
                    align-items: center;
                    gap: 2px;
                    height: 26px;
                    font-size: 13px;
                    color: var(--secondary-text-color);
                }
                .gone-text {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .compact .gone {
                    height: 14px;
                    font-size: 12px;
                }
                .upright .gone {
                    height: 18px;
                    justify-content: center;
                    font-size: 12px;
                }

                /*
                 * The bars stand on the text's baseline and reach the top of its digits, whatever the font: an inline
                 * flex box sits on the baseline, and a cap is the height of a capital or a digit.
                 */
                .intensity {
                    display: inline-flex;
                    align-items: flex-end;
                    vertical-align: baseline;
                    gap: 2px;
                    height: 1cap;
                    margin-inline-start: 6px;
                }
                /* Closer to the rate, or the narrowest card cuts them off in heavy rain. */
                .upright .intensity {
                    gap: 1px;
                    margin-inline-start: 3px;
                }
                .intensity i {
                    display: block;
                    width: 3px;
                    border-radius: 1px;
                    background: var(--divider-color, rgba(127, 127, 127, 0.3));
                }
                .intensity i:nth-child(1) {
                    height: 40%;
                }
                .intensity i:nth-child(2) {
                    height: 70%;
                }
                .intensity i:nth-child(3) {
                    height: 100%;
                }
                .intensity i.on {
                    background: var(--rain);
                }

                /* The totals in equal columns, each its name over its amount, with a thin line between them. */
                .totals {
                    flex: none;
                    display: flex;
                    border: 1px solid color-mix(in srgb, var(--tint) 22%, transparent);
                    border-radius: 7px;
                    background: color-mix(in srgb, var(--tint) 6%, transparent);
                }
                .past {
                    flex: 1;
                    min-width: 0;
                    padding: 5px 8px;
                    font-size: 11px;
                    line-height: 15px;
                    color: var(--secondary-text-color);
                }
                .compact .past {
                    padding: 5px;
                }
                .past + .past {
                    border-inline-start: 1px solid color-mix(in srgb, var(--tint) 12%, transparent);
                }
                .past b {
                    font-size: 14px;
                    line-height: 19px;
                    font-weight: 500;
                    color: var(--primary-text-color);
                }
                /* One to a row, the name left and the amount right. */
                .upright .totals {
                    flex-direction: column;
                }
                .upright .past {
                    flex: none;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 4px;
                    padding: 1px 6px;
                }
                .upright .past + .past {
                    border-inline-start: 0;
                    border-top: 1px solid color-mix(in srgb, var(--tint) 12%, transparent);
                }
                .upright .past b {
                    flex: none;
                    font-size: 13px;
                }

                /* Two charts of half a row are 22 px high in the compact layout, and a scale's value still fits in 20. */
                .chart {
                    min-height: 20px;
                }

                /* The lit area of a part that opens a sensor is drawn behind it, reaching a little past its texts. */
                .opens {
                    position: relative;
                    isolation: isolate;
                    cursor: pointer;
                    border-radius: 8px;
                }
                .opens:focus {
                    outline: none;
                }
                .opens:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }
                .opens:not(.drop, .totals)::before {
                    content: "";
                    position: absolute;
                    z-index: -1;
                    inset: 0 -6px;
                    border-radius: 8px;
                }
                @media (hover: hover) {
                    .opens:hover::before,
                    .gauge:has(> .drop:hover) .total.opens::before,
                    .totals.opens:hover {
                        background: color-mix(in srgb, var(--tint) 12%, transparent);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .level {
                        transition: none;
                    }
                    .wave,
                    .falling {
                        animation: none;
                    }
                }
            `
    ];
  }
};
__decorateClass([
  n4({ attribute: false })
], CompactRainGaugeCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], CompactRainGaugeCard.prototype, "layout", 2);
__decorateClass([
  r5()
], CompactRainGaugeCard.prototype, "config", 2);
__decorateClass([
  r5()
], CompactRainGaugeCard.prototype, "days", 2);
__decorateClass([
  r5()
], CompactRainGaugeCard.prototype, "rates", 2);
CompactRainGaugeCard = __decorateClass([
  t3("compact-rain-gauge-card")
], CompactRainGaugeCard);
function bareAmount(amount, unit, language) {
  if (amount === null) {
    return NO_VALUE;
  }
  const digits = amount >= 100 ? 0 : isInches(unit) ? 2 : 1;
  return numberFormat(language, { maximumFractionDigits: digits }).format(amount);
}
function amountText(amount, unit, language) {
  if (amount === null) {
    return NO_VALUE;
  }
  const digits = isInches(unit) ? 2 : 1;
  return `${numberFormat(language, { maximumFractionDigits: digits }).format(amount)} ${unit}`;
}
export {
  CompactRainGaugeCard,
  amountText,
  bareAmount
};
