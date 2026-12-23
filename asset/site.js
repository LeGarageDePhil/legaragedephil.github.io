/* Le Garage de Phil — noyau commun : langue, en-tête/pied, plateformes, étoiles, traînée et vagues.
   Aucune requête vers un tiers : tout est servi par ce site. */
(function () {
  'use strict';
  var script = document.currentScript;
  var BASE = new URL('../', script.src).href;                       // racine du site
  var REDUIT = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KOFI = 'https://ko-fi.com/legaragedephil';
  var MAIL = 'mailto:legaragedephil@gmail.com';

  var TXT = {
    fr: {
      menu1: 'Accueil', menu2: 'Soutenir', menu3: 'Contact',
      confid: 'Politique de confidentialité', droits: 'Le Garage de Phil — petits programmes gratuits',
      retour: '← Tous les programmes'
    },
    en: {
      menu1: 'Home', menu2: 'Support', menu3: 'Contact',
      confid: 'Privacy policy', droits: 'Le Garage de Phil — small free programs',
      retour: '← All programs'
    }
  };

  /* ── Langue ── */
  function langue() {
    var p = new URLSearchParams(location.search).get('lang');
    if (p === 'fr' || p === 'en') { try { localStorage.setItem('gp-lang', p); } catch (e) {} return p; }
    try { var s = localStorage.getItem('gp-lang'); if (s === 'fr' || s === 'en') return s; } catch (e) {}
    return (navigator.language || 'fr').toLowerCase().indexOf('fr') === 0 ? 'fr' : 'en';
  }
  var LANG = langue();
  function definirLangue(l) {
    LANG = l; try { localStorage.setItem('gp-lang', l); } catch (e) {}
    document.documentElement.lang = l;
    habillage(); if (window.GP && typeof window.GP.rendre === 'function') window.GP.rendre();
  }
  function t(k) { return (TXT[LANG] || TXT.fr)[k] || k; }
  function tr(o) { return o ? (o[LANG] || o.fr || o.en || '') : ''; }

  /* ── Plateformes ── */
  var NOMS = { windows: 'Windows', android: 'Android', ios: 'iOS', mac: 'Mac', macos: 'Mac', 'mac os': 'Mac', linux: 'Linux', web: 'Web' };
  function norm(n) { n = String(n || '').trim(); return NOMS[n.toLowerCase()] || n; }
  function detecter() {
    var ua = navigator.userAgent || '';
    var p = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    if (/android/i.test(ua)) return 'Android';
    if (/iphone|ipad|ipod/i.test(ua) || (p === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'iOS';
    if (/win/i.test(p) || /windows/i.test(ua)) return 'Windows';
    if (/mac/i.test(p)) return 'Mac';
    if (/linux|x11|cros/i.test(p + ua)) return 'Linux';
    return '';
  }
  function plateformesDe(p) {
    var l = Array.isArray(p.plateforme) ? p.plateforme : [p.plateforme || 'Windows'];
    return l.map(norm).filter(Boolean);
  }
  function lienDe(p, plateforme) {
    var d = p.telechargement;
    if (!d) return '';
    if (typeof d === 'string') return plateformesDe(p)[0] === plateforme || !plateforme ? d : '';
    return d[plateforme] || '';
  }
  function charger() {
    return fetch(BASE + 'programmes.json', { cache: 'no-cache' }).then(function (r) { return r.json(); })
      .then(function (j) { return j.programmes || []; });
  }
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ── En-tête et pied ── */
  function habillage() {
    var h = document.getElementById('entete');
    if (h) {
      h.className = 'entete';
      h.innerHTML =
        '<a class="marque" href="' + BASE + '"><span class="logo"><img src="' + BASE + 'assets/logo-256.png" alt="" onerror="this.remove()"></span><span class="titre">Le Garage de Phil</span></a>' +
        '<div class="barres"><i class="b1"></i><i class="b2"></i><i class="b3"></i></div>' +
        '<nav class="menu"><a href="' + BASE + '">' + t('menu1') + '</a><a href="' + KOFI + '" target="_blank" rel="noopener">' + t('menu2') + '</a><a href="' + MAIL + '">' + t('menu3') + '</a></nav>' +
        '<div class="lang"><button data-l="fr" class="' + (LANG === 'fr' ? 'actif' : '') + '">FR</button><button data-l="en" class="' + (LANG === 'en' ? 'actif' : '') + '">EN</button></div>';
      Array.prototype.forEach.call(h.querySelectorAll('.lang button'), function (b) { b.onclick = function () { definirLangue(b.getAttribute('data-l')); }; });
    }
    var f = document.getElementById('pied');
    if (f) {
      f.className = 'pied';
      var conf = BASE + (LANG === 'fr' ? 'confidentialite.html' : 'privacy.html');
      f.innerHTML = '<div class="liens"><a href="' + conf + '">' + t('confid') + '</a><a href="' + KOFI + '" target="_blank" rel="noopener">Ko-fi</a><a href="' + MAIL + '">' + t('menu3') + '</a></div>© 2026 ' + t('droits');
    }
  }

  /* ── Étoiles (fond), traînée de la souris, vagues au clic ── */
  var COULEURS = ['255,201,163', '255,160,90', '201,166,255', '126,196,255', '255,143,184', '127,240,200'];
  function effets() {
    var fond = document.createElement('canvas'); fond.id = 'etoiles';
    var haut = document.createElement('canvas'); haut.id = 'effets';
    document.body.insertBefore(fond, document.body.firstChild); document.body.appendChild(haut);
    var cf = fond.getContext('2d'), ch = haut.getContext('2d');
    var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2), etoiles = [], filante = null;

    function dimension() {
      W = innerWidth; H = innerHeight;
      [fond, haut].forEach(function (c) { c.width = W * DPR; c.height = H * DPR; });
      cf.setTransform(DPR, 0, 0, DPR, 0, 0); ch.setTransform(DPR, 0, 0, DPR, 0, 0);
      var n = Math.min(420, Math.round(W * H / 5200)); etoiles = [];
      for (var i = 0; i < n; i++) {
        etoiles.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.4 + .25, ph: Math.random() * 6.28,
          v: Math.random() * .9 + .3, d: Math.random() * 7 + 1.5, c: Math.random() < .18 ? COULEURS[(Math.random() * COULEURS.length) | 0] : '255,255,255' });
      }
      if (REDUIT) dessinerFond(0, 0);
    }
    function dessinerFond(t, dt) {
      cf.clearRect(0, 0, W, H);
      for (var i = 0; i < etoiles.length; i++) {
        var s = etoiles[i];
        if (!REDUIT) { s.x -= s.d * dt * .6; s.y += s.d * dt * .25; if (s.x < -2) s.x = W + 2; if (s.y > H + 2) s.y = -2; }
        var a = .35 + .65 * (.5 + .5 * Math.sin(t * .001 * s.v * 2 + s.ph));
        cf.fillStyle = 'rgba(' + s.c + ',' + a.toFixed(3) + ')';
        cf.beginPath(); cf.arc(s.x, s.y, s.r, 0, 6.2832); cf.fill();
      }
      if (!REDUIT) {
        if (!filante && Math.random() < .0025) filante = { x: Math.random() * W * .8 + W * .2, y: Math.random() * H * .4, vx: -520 - Math.random() * 260, vy: 230 + Math.random() * 120, vie: 0 };
        if (filante) {
          var f = filante; f.vie += dt; f.x += f.vx * dt; f.y += f.vy * dt;
          var g = cf.createLinearGradient(f.x, f.y, f.x - f.vx * .12, f.y - f.vy * .12);
          g.addColorStop(0, 'rgba(255,255,255,' + Math.max(0, 1 - f.vie * 1.4) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
          cf.strokeStyle = g; cf.lineWidth = 1.6; cf.beginPath(); cf.moveTo(f.x, f.y); cf.lineTo(f.x - f.vx * .12, f.y - f.vy * .12); cf.stroke();
          if (f.vie > .8) filante = null;
        }
      }
    }

    var parts = [], vagues = [], dernier = { x: -99, y: -99 };
    function etincelle(x, y, r, rot) {
      ch.beginPath();
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4 + rot, rad = i % 2 ? r * .28 : r;
        ch.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
      }
      ch.closePath(); ch.fill();
    }
    function semer(x, y, n) {
      for (var i = 0; i < n; i++) parts.push({ x: x + (Math.random() - .5) * 6, y: y + (Math.random() - .5) * 6, vx: (Math.random() - .5) * 26, vy: Math.random() * 22 + 6,
        vie: 0, dur: .7 + Math.random() * .6, r: 3.5 + Math.random() * 5, rot: Math.random() * 3, c: COULEURS[(Math.random() * COULEURS.length) | 0] });
      if (parts.length > 160) parts.splice(0, parts.length - 160);
    }
    function dessinerEffets(now, dt) {
      ch.clearRect(0, 0, W, H);
      ch.globalCompositeOperation = 'lighter';
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i]; p.vie += dt;
        if (p.vie >= p.dur) { parts.splice(i, 1); continue; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * 2;
        var k = 1 - p.vie / p.dur;
        ch.fillStyle = 'rgba(' + p.c + ',' + (k * .9).toFixed(3) + ')';
        etincelle(p.x, p.y, p.r * (.4 + .6 * k), p.rot);
      }
      for (var j = vagues.length - 1; j >= 0; j--) {
        var v = vagues[j], age = (now - v.t0) / 1000;
        if (age > 2.1) { vagues.splice(j, 1); continue; }
        for (var q = 0; q < 3; q++) {
          var pr = (age - q * .22) / 1.3; if (pr <= 0 || pr >= 1) continue;
          var e = 1 - Math.pow(1 - pr, 2.4), rayon = e * (96 + q * 8), al = Math.pow(1 - pr, 1.7);
          ch.strokeStyle = 'rgba(' + (q === 1 ? '255,201,163' : '170,222,255') + ',' + (al * .8).toFixed(3) + ')';
          ch.lineWidth = 3.2 * (1 - pr) + .6;
          ch.beginPath(); ch.arc(v.x, v.y, rayon, 0, 6.2832); ch.stroke();
          if (q === 0) {
            var gr = ch.createRadialGradient(v.x, v.y, rayon * .6, v.x, v.y, rayon);
            gr.addColorStop(0, 'rgba(170,222,255,0)'); gr.addColorStop(1, 'rgba(170,222,255,' + (al * .16).toFixed(3) + ')');
            ch.fillStyle = gr; ch.beginPath(); ch.arc(v.x, v.y, rayon, 0, 6.2832); ch.fill();
          }
        }
      }
      ch.globalCompositeOperation = 'source-over';
    }

    addEventListener('resize', dimension); dimension();
    if (REDUIT) return;
    addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var dx = e.clientX - dernier.x, dy = e.clientY - dernier.y;
      if (dx * dx + dy * dy > 49) { semer(e.clientX, e.clientY, Math.random() < .35 ? 2 : 1); dernier = { x: e.clientX, y: e.clientY }; }
    }, { passive: true });
    addEventListener('pointerdown', function (e) {
      vagues.push({ x: e.clientX, y: e.clientY, t0: performance.now() });
      if (vagues.length > 8) vagues.shift();
      semer(e.clientX, e.clientY, 6);
    }, { passive: true });

    var avant = performance.now();
    (function boucle(now) {
      var dt = Math.min(.05, (now - avant) / 1000); avant = now;
      if (!document.hidden) { dessinerFond(now, dt); dessinerEffets(now, dt); }
      requestAnimationFrame(boucle);
    })(avant);
  }

  window.GP = { BASE: BASE, t: t, tr: tr, esc: esc, el: el, norm: norm, detecter: detecter, plateformesDe: plateformesDe, lienDe: lienDe,
    charger: charger, langue: function () { return LANG; }, rendre: null };
  document.documentElement.lang = LANG;
  document.addEventListener('DOMContentLoaded', function () { habillage(); effets(); });
})();
