/* Page panier — liste, total, retrait d'une formation.
 * Tolérant : détecte la clé localStorage du panier (contenant "panier" ou "cart")
 * et le catalogue exposé par data.js. Ajuste CART_KEY / CATALOG_NAMES si besoin. */
(function () {
  'use strict';

  var CART_KEY = null; // ex. 'formadev-panier' pour forcer la clé, sinon détection auto
  var CATALOG_NAMES = ['FORMATIONS', 'formations', 'CATALOGUE', 'catalogue', 'COURSES', 'courses', 'DATA', 'data'];
  var fmt = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Catalogue ---------- */
  function getCatalog() {
    for (var i = 0; i < CATALOG_NAMES.length; i++) {
      try {
        var v = (0, eval)(CATALOG_NAMES[i]);
        if (v && !Array.isArray(v) && Array.isArray(v.formations)) v = v.formations;
        if (Array.isArray(v) && v.length && v[0] && typeof v[0] === 'object') return v;
      } catch (e) { /* nom absent */ }
    }
    return [];
  }

  /* ---------- Stockage du panier ---------- */
  function findKey() {
    if (CART_KEY) return CART_KEY;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (/panier|cart/i.test(k)) return k;
      }
    } catch (e) { /* stockage indisponible */ }
    return 'formadev-panier';
  }
  var key = findKey();

  function readRaw() {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? [] : v; }
    catch (e) { return []; }
  }
  function writeRaw(v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }

  // Normalise les formes possibles : [id], [{id,qty}], {id:qty}, {items:[…]}
  function normalize(raw) {
    var list = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.items) ? raw.items : null);
    if (list) {
      return list.map(function (e) {
        return (e && typeof e === 'object')
          ? { id: String(e.id != null ? e.id : e.slug), qty: Number(e.qty || e.quantite || 1) || 1, own: e }
          : { id: String(e), qty: 1, own: null };
      });
    }
    if (raw && typeof raw === 'object') {
      return Object.keys(raw).map(function (id) { return { id: id, qty: Number(raw[id]) || 1, own: null }; });
    }
    return [];
  }
  function without(raw, id) {
    var keep = function (e) { return String(e && typeof e === 'object' ? (e.id != null ? e.id : e.slug) : e) !== id; };
    if (Array.isArray(raw)) return raw.filter(keep);
    if (raw && Array.isArray(raw.items)) { raw.items = raw.items.filter(keep); return raw; }
    if (raw && typeof raw === 'object') { delete raw[id]; return raw; }
    return [];
  }
  function emptied(raw) {
    if (raw && !Array.isArray(raw) && Array.isArray(raw.items)) { raw.items = []; return raw; }
    return Array.isArray(raw) ? [] : {};
  }

  /* ---------- Rendu ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function lines() {
    var catalog = getCatalog();
    return normalize(readRaw()).map(function (l) {
      var f = catalog.filter(function (c) { return String(c.id) === l.id; })[0] || l.own || {};
      return { id: l.id, qty: l.qty, titre: f.titre || f.title || l.id, resume: f.resume || '',
               prix: Number(f.prix != null ? f.prix : f.price) || 0, duree: f.duree, niveau: f.niveau, categorie: f.categorie };
    });
  }

  function render(announce) {
    var items = lines();
    var count = items.reduce(function (s, l) { return s + l.qty; }, 0);
    var total = items.reduce(function (s, l) { return s + l.prix * l.qty; }, 0);

    document.querySelectorAll('[data-cart-count]').forEach(function (n) { n.textContent = count; });
    $('cart-layout').hidden = !items.length;
    $('cart-empty').hidden = !!items.length;
    $('cart-sub').textContent = items.length
      ? count + (count > 1 ? ' formations dans votre panier' : ' formation dans votre panier') : '';
    $('sum-count').textContent = count;
    $('sum-total').textContent = fmt.format(total);

    var ul = $('cart-list');
    ul.textContent = '';
    items.forEach(function (l) {
      var li = el('li', 'cart__item');
      li.setAttribute('data-testid', 'ligne-panier');
      li.appendChild(el('div', 'cart__thumb', (l.titre || '?').trim().charAt(0).toUpperCase()));

      var body = el('div', 'cart__body');
      var meta = el('div', 'cart__meta');
      if (l.categorie) meta.appendChild(el('span', 'tag', l.categorie));
      if (l.niveau) meta.appendChild(el('span', 'tag tag--neutral', l.niveau));
      if (l.duree) meta.appendChild(el('span', 'tag tag--neutral', l.duree));
      var h = el('h2'); var a = el('a', null, l.titre);
      a.href = 'formation.html?id=' + encodeURIComponent(l.id); h.appendChild(a);
      body.appendChild(meta); body.appendChild(h);
      if (l.resume) body.appendChild(el('p', null, l.resume));
      li.appendChild(body);

      var side = el('div', 'cart__side');
      side.appendChild(el('span', 'cart__price', fmt.format(l.prix * l.qty) + (l.qty > 1 ? ' (×' + l.qty + ')' : '')));
      var rm = el('button', 'btn btn--plain btn--sm', 'Retirer');
      rm.type = 'button';
      rm.setAttribute('aria-label', 'Retirer ' + l.titre + ' du panier');
      rm.setAttribute('data-testid', 'retirer');
      rm.addEventListener('click', function () { remove(l.id, l.titre); });
      side.appendChild(rm);
      li.appendChild(side);
      ul.appendChild(li);
    });

    if (announce) $('cart-note').textContent = announce;
  }

  function remove(id, titre) {
    writeRaw(without(readRaw(), id));
    render('« ' + titre + ' » a été retirée du panier.');
    var next = document.querySelector('#cart-list .btn') || document.querySelector('#cart-empty .btn');
    if (next) next.focus();
  }

  $('clear').addEventListener('click', function () {
    writeRaw(emptied(readRaw()));
    render('Le panier a été vidé.');
  });
  $('checkout').addEventListener('click', function () {
    $('cart-note').textContent = "Site fictif : aucune commande n'est réellement passée.";
  });
  window.addEventListener('storage', function (e) { if (e.key === key) render(); });

  render();
})();