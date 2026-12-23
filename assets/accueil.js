/* Page d'accueil : liste des programmes (programmes.json), triés par plateforme. */
(function () {
  'use strict';
  var G = window.GP, TOUT = '__tout__';
  var progs = [], choix = null, auto = G.detecter();

  var TX = {
    fr: { titre: 'Bienvenue au Garage de Phil', intro: 'Des petits programmes gratuits, faits avec passion, à télécharger. Installez-vous, explorez, créez.',
      pour: 'Je cherche pour :', tous: 'Toutes les plateformes', vu: 'Nous avons repéré votre appareil : ', vu2: '. Voici ses programmes — les autres plateformes restent à un clic.',
      fiche: 'Voir la fiche', gratuit: 'Gratuit', rien: 'Rien pour cette plateforme pour l’instant… mais ça arrive !', voirTout: 'Voir tous les programmes', charge: 'Chargement des programmes…', erreur: 'Impossible de charger la liste des programmes pour le moment.' },
    en: { titre: 'Welcome to Le Garage de Phil', intro: 'Small free programs, made with care, ready to download. Come in, explore, create.',
      pour: 'I’m looking for:', tous: 'All platforms', vu: 'We spotted your device: ', vu2: '. Here are its programs — the other platforms are one click away.',
      fiche: 'See details', gratuit: 'Free', rien: 'Nothing for this platform yet… but it’s coming!', voirTout: 'See all programs', charge: 'Loading programs…', erreur: 'Unable to load the programs list right now.' }
  };
  function x(k) { return (TX[G.langue()] || TX.fr)[k]; }

  function plateformes() {
    var vus = [];
    progs.forEach(function (p) { G.plateformesDe(p).forEach(function (n) { if (vus.indexOf(n) < 0) vus.push(n); }); });
    return vus;
  }
  function carte(p) {
    var l = G.langue(), d = p[l] || p.fr || p.en || {}, pls = G.plateformesDe(p);
    var c = G.el('article', { 'class': 'carte' });
    var pastille = p.image ? '<img src="' + G.esc(G.BASE + p.image) + '" alt="" onerror="this.parentNode.textContent=\'' + G.esc((p.nom || '?').charAt(0)) + '\'">' : G.esc((p.nom || '?').slice(0, 2));
    c.innerHTML =
      '<div class="haut"><div class="pastille' + (p.image ? ' icone' : '') + '">' + pastille + '</div><div><h3>' + G.esc(p.nom) + '</h3><div class="badges">' +
      pls.map(function (n) { return '<span class="badge">' + G.esc(n) + '</span>'; }).join('') +
      (p.gratuit ? '<span class="badge gratuit">' + x('gratuit') + '</span>' : '') + '</div></div></div>' +
      '<div class="info" tabindex="0"><span class="mot">' + G.esc(d.resume || '') + '</span><div class="bulle" role="tooltip">' + G.esc(d.description || d.resume || '') + '</div></div>' +
      '<a class="bouton" href="' + G.esc(G.BASE + (p.id || '') + '/') + '">' + x('fiche') + ' →</a>';
    var info = c.querySelector('.info');
    info.addEventListener('click', function (e) { if (matchMedia('(hover: none)').matches) { info.classList.toggle('ouverte'); e.stopPropagation(); } });
    return c;
  }
  function rendre() {
    var racine = document.getElementById('contenu');
    if (!progs.length) return;
    var pls = plateformes(), courant = choix;
    if (courant === null) courant = (auto && pls.indexOf(auto) >= 0) ? auto : TOUT;
    var liste = progs.filter(function (p) { return courant === TOUT || G.plateformesDe(p).indexOf(courant) >= 0; });

    var h = '<section class="accroche"><div class="orbite"><span></span><span></span><span></span></div><h1>' + x('titre') + '</h1><p>' + x('intro') + '</p></section>';
    h += '<div class="selecteur"><span class="lib">' + x('pour') + '</span>' +
      '<button class="puce' + (courant === TOUT ? ' actif' : '') + '" data-p="' + TOUT + '">' + x('tous') + '</button>' +
      pls.map(function (n) { return '<button class="puce' + (courant === n ? ' actif' : '') + '" data-p="' + G.esc(n) + '">' + G.esc(n) + '</button>'; }).join('') + '</div>';
    if (choix === null && courant !== TOUT) h += '<p class="detecte">' + x('vu') + '<b>' + G.esc(courant) + '</b>' + x('vu2') + '</p>';
    racine.innerHTML = h + '<div class="grille" id="grille"></div>';

    var grille = document.getElementById('grille');
    if (!liste.length) grille.outerHTML = '<div class="vide"><p>' + x('rien') + '</p><button class="bouton second" data-p="' + TOUT + '">' + x('voirTout') + '</button></div>';
    else liste.forEach(function (p) { grille.appendChild(carte(p)); });
    Array.prototype.forEach.call(racine.querySelectorAll('[data-p]'), function (b) {
      b.addEventListener('click', function () { choix = b.getAttribute('data-p'); rendre(); });
    });
  }
  G.rendre = rendre;

  document.getElementById('contenu').innerHTML = '<p class="vide">' + x('charge') + '</p>';
  G.charger().then(function (l) { progs = l; rendre(); })
    .catch(function () { document.getElementById('contenu').innerHTML = '<p class="vide">' + x('erreur') + '</p>'; });
})();
