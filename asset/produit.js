/* Fiche produit : tout vient de programmes.json (entrée dont l'id vaut window.ID_PRODUIT). */
(function () {
  'use strict';
  var G = window.GP, ID = window.ID_PRODUIT, prod = null;
  var TX = {
    fr: { dl: 'Télécharger', pour: 'pour', aussi: 'Aussi disponible pour', gratuit: 'Gratuit', ecrans: 'Un aperçu des fenêtres', bientot: 'Les captures d’écran arrivent bientôt.',
      pasPour: 'Ce programme est conçu pour ', pasPour2: '. Ouvrez cette page depuis votre ordinateur pour le télécharger.', inconnu: 'Programme introuvable.',
      legal: 'Documents', conf: 'Politique de confidentialité', cgu: 'Conditions d’utilisation', version: 'Version', retour: '← Tous les programmes',
      note: 'Windows peut afficher un avertissement au premier lancement : programme non signé. Cliquez sur « Informations complémentaires », puis « Exécuter quand même ».' },
    en: { dl: 'Download', pour: 'for', aussi: 'Also available for', gratuit: 'Free', ecrans: 'A look at the windows', bientot: 'Screenshots are coming soon.',
      pasPour: 'This program is designed for ', pasPour2: '. Open this page on your computer to download it.', inconnu: 'Program not found.',
      legal: 'Documents', conf: 'Privacy policy', cgu: 'Terms of use', version: 'Version', retour: '← All programs',
      note: 'Windows may show a warning on first launch: the program is not signed. Click “More info”, then “Run anyway”.' }
  };
  function x(k) { return (TX[G.langue()] || TX.fr)[k]; }

  function section(s) {
    var l = G.langue();
    var h = '<h2>' + G.esc(s.titre) + '</h2>';
    if (s.texte) h += '<p>' + G.esc(s.texte) + '</p>';
    if (s.liste) h += (s.numerote ? '<ol>' : '<ul>') + s.liste.map(function (i) { return '<li>' + G.esc(i) + '</li>'; }).join('') + (s.numerote ? '</ol>' : '</ul>');
    return '<section class="bloc">' + h + '</section>';
  }
  function boutons(p, vu) {
    var pls = G.plateformesDe(p), prim = [], aut = [];
    pls.forEach(function (n) {
      var u = G.lienDe(p, n); if (!u) return;
      (n === vu ? prim : aut).push({ n: n, u: u });
    });
    var h = '';
    if (!prim.length && !aut.length) return '';
    (prim.length ? prim : aut.slice(0, 1)).forEach(function (b) {
      h += '<a class="bouton gros" href="' + G.esc(b.u) + '">⬇ ' + x('dl') + ' ' + x('pour') + ' ' + G.esc(b.n) + '</a>';
    });
    var reste = prim.length ? aut : aut.slice(1);
    if (reste.length) h += '<span class="note" style="margin:0">' + x('aussi') + ' ' + reste.map(function (b) { return '<a href="' + G.esc(b.u) + '">' + G.esc(b.n) + '</a>'; }).join(', ') + '</span>';
    return h;
  }
  function rendre() {
    var racine = document.getElementById('contenu');
    if (!prod) return;
    var p = prod, l = G.langue(), d = p[l] || p.fr || p.en || {}, vu = G.detecter(), pls = G.plateformesDe(p);
    var fiche = (p.fiche && (p.fiche[l] || p.fiche.fr)) || [];
    document.title = p.nom + ' — Le Garage de Phil';

    var h = '<a class="retour" href="' + G.BASE + '">' + x('retour') + '</a>';
    h += '<section class="heros"><div><h1>' + G.esc(p.nom) + '</h1><div class="badges" style="margin-bottom:10px">' +
      pls.map(function (n) { return '<span class="badge">' + G.esc(n) + '</span>'; }).join('') +
      (p.gratuit ? '<span class="badge gratuit">' + x('gratuit') + '</span>' : '') +
      (p.version ? '<span class="badge">' + x('version') + ' ' + G.esc(p.version) + '</span>' : '') + '</div>' +
      '<p class="resume">' + G.esc(d.resume || '') + '</p><p style="color:var(--doux)">' + G.esc(d.description || '') + '</p>' +
      '<div class="actions">' + boutons(p, vu) + '</div>';
    if (vu && pls.indexOf(vu) < 0 && vu !== '') h += '<p class="note">' + x('pasPour') + G.esc(pls.join(' / ')) + x('pasPour2') + '</p>';
    if (pls.indexOf('Windows') >= 0) h += '<p class="note">' + x('note') + '</p>';
    h += '</div><div class="astre"><span class="an"></span><span class="an an2"></span><div class="globe">' +
      (p.image ? '<img src="' + G.esc(G.BASE + p.image) + '" alt="" onerror="this.parentNode.textContent=\'' + G.esc(p.nom) + '\'">' : G.esc(p.nom)) + '</div></div></section>';

    fiche.forEach(function (s) { h += section(s); });

    var imgs = p.images || [];
    h += '<section class="bloc"><h2>' + x('ecrans') + '</h2><div class="galerie" id="galerie">' +
      imgs.map(function (i) {
        var leg = (i[l] || i.fr || i.en || '');
        return '<figure data-leg="' + G.esc(leg) + '"><img src="' + G.esc(G.BASE + i.src) + '" alt="' + G.esc(leg) + '" loading="lazy"><figcaption>' + G.esc(leg) + '</figcaption></figure>';
      }).join('') + '</div><p class="bientot" id="bientot" style="display:none">' + x('bientot') + '</p></section>';

    var dossier = G.BASE + ID + '/';
    h += '<section class="bloc"><h2>' + x('legal') + '</h2><ul><li><a href="' + dossier + (l === 'fr' ? 'confidentialite.html' : 'privacy.html') + '">' + x('conf') + '</a></li>' +
      '<li><a href="' + dossier + (l === 'fr' ? 'cgu.html' : 'terms.html') + '">' + x('cgu') + '</a></li></ul></section>';
    h += '<div class="voile" id="voile"><figure><img alt=""><figcaption></figcaption></figure></div>';
    racine.innerHTML = h;

    // Galerie : une capture absente est simplement masquée ; si aucune n'existe, on l'annonce gentiment.
    var gal = document.getElementById('galerie'), figs = gal.querySelectorAll('figure'), restantes = figs.length;
    function verifier() { if (restantes <= 0) { gal.style.display = 'none'; document.getElementById('bientot').style.display = 'block'; } }
    Array.prototype.forEach.call(figs, function (f) {
      var im = f.querySelector('img');
      im.addEventListener('error', function () { f.style.display = 'none'; restantes--; verifier(); });
      f.addEventListener('click', function () {
        var v = document.getElementById('voile'); v.querySelector('img').src = im.src; v.querySelector('figcaption').textContent = f.getAttribute('data-leg'); v.classList.add('ouvert');
      });
    });
    verifier();
    document.getElementById('voile').addEventListener('click', function () { this.classList.remove('ouvert'); });
  }
  G.rendre = rendre;
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { var v = document.getElementById('voile'); if (v) v.classList.remove('ouvert'); } });

  G.charger().then(function (l) {
    for (var i = 0; i < l.length; i++) if (l[i].id === ID) prod = l[i];
    if (!prod) { document.getElementById('contenu').innerHTML = '<p class="vide">' + x('inconnu') + '</p>'; return; }
    rendre();
  }).catch(function () { document.getElementById('contenu').innerHTML = '<p class="vide">' + x('inconnu') + '</p>'; });
})();
