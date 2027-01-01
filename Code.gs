/**
 * =====================================================================
 *  SITE DU CLUB PONGISTE NIEULAIS — Google Apps Script (application web)
 * =====================================================================
 *  Ce fichier est le « moteur » du site. Il sert la page index.html
 *  et conserve les scores saisis chaque week-end.
 *
 *  À FAIRE AVANT LA MISE EN LIGNE (voir LISEZ-MOI.txt) :
 *  1. Remplacez le code administrateur ci-dessous par le vôtre.
 *  2. Complétez les adversaires « Adversaire à compléter » dans la
 *     liste RENCONTRES quand les poules définitives sont connues.
 *     Si la rencontre se joue chez l'adversaire, inversez les noms
 *     entre « recevant » et « visiteur » et retirez  aConfirmer: true
 *  3. Déployez le projet en « Application web » (voir LISEZ-MOI.txt).
 * =====================================================================
 */

// ⚠️ CHANGEZ CE CODE : c'est lui qui protège la saisie des scores.
// Choisissez un code que vous seul connaissez, par exemple 'CPN-2027-soleil'.
// Ne le communiquez qu'aux personnes autorisées à saisir les résultats.
var ADMIN_CODE = 'A_CHANGER';

// Nom de l'emplacement où les scores sont conservés dans le script.
// Ne modifiez pas cette ligne : les scores déjà saisis y sont rangés.
var CLE_SCORES = 'SCORES_CPN';

/**
 * Point d'entrée du site : quand un visiteur ouvre l'adresse /exec,
 * Google appelle cette fonction, qui lui envoie la page index.html.
 */
function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Club Pongiste Nieulais')
    // Favicon : URL d'image hébergée (extension .png). Apps Script
    // refuse les data URI base64 ici (« type d'image des icônes
    // favicon non autorisé ») : ne pas remettre de base64.
    .setFaviconUrl('https://cpn.kalisport.com/public/3841/upload/images/clubs/logo-club-pongiste-nieulais.png')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Rencontres de la phase 2, saison 2026/2027.
 * - id        : identifiant unique de la rencontre, ne pas modifier.
 * - date      : au format année-mois-jour, par exemple '2027-01-16'.
 * - heure     : '' si l'horaire n'est pas encore connu.
 * - recevant / visiteur : les deux équipes, dans cet ordre.
 * Les scores ne sont PAS écrits ici : ils sont saisis sur le site
 * (formulaire en bas de la page Résultats) et conservés à part.
 */
var RENCONTRES = [
  // ---- Régionale 3 · Poule 5 · Équipe 1 (le samedi) ----
  { id: 'eq1-j1', equipe: 'Club Pongiste Nieulais 1', division: 'Régionale 3', journee: 1, date: '2027-01-16', heure: '17h00', recevant: 'Gémozac TT 1', visiteur: 'Club Pongiste Nieulais 1' },
  { id: 'eq1-j2', equipe: 'Club Pongiste Nieulais 1', division: 'Régionale 3', journee: 2, date: '2027-01-23', heure: '16h00', recevant: 'Club Pongiste Nieulais 1', visiteur: 'Surgères ACP 2' },
  { id: 'eq1-j3', equipe: 'Club Pongiste Nieulais 1', division: 'Régionale 3', journee: 3, date: '2027-02-06', heure: '', recevant: 'Futuro Val Vert TT 7', visiteur: 'Club Pongiste Nieulais 1' },
  { id: 'eq1-j4', equipe: 'Club Pongiste Nieulais 1', division: 'Régionale 3', journee: 4, date: '2027-03-13', heure: '', recevant: 'CSC Thouars 2', visiteur: 'Club Pongiste Nieulais 1' },
  { id: 'eq1-j5', equipe: 'Club Pongiste Nieulais 1', division: 'Régionale 3', journee: 5, date: '2027-04-10', heure: '16h00', recevant: 'Club Pongiste Nieulais 1', visiteur: 'Beaumont 1' },
  { id: 'eq1-j6', equipe: 'Club Pongiste Nieulais 1', division: 'Régionale 3', journee: 6, date: '2027-05-22', heure: '', recevant: 'Combrand 1', visiteur: 'Club Pongiste Nieulais 1' },
  { id: 'eq1-j7', equipe: 'Club Pongiste Nieulais 1', division: 'Régionale 3', journee: 7, date: '2027-05-29', heure: '16h00', recevant: 'Club Pongiste Nieulais 1', visiteur: 'Niort T.T. 4' },
  // ---- Pré-Régionale · Équipe 2 (le dimanche à 9h00, adversaires à compléter) ----
  { id: 'eq2-j1', equipe: 'Club Pongiste Nieulais 2', division: 'Pré-Régionale', journee: 1, date: '2027-01-17', heure: '9h00', recevant: 'Club Pongiste Nieulais 2', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq2-j2', equipe: 'Club Pongiste Nieulais 2', division: 'Pré-Régionale', journee: 2, date: '2027-01-24', heure: '9h00', recevant: 'Club Pongiste Nieulais 2', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq2-j3', equipe: 'Club Pongiste Nieulais 2', division: 'Pré-Régionale', journee: 3, date: '2027-02-07', heure: '9h00', recevant: 'Club Pongiste Nieulais 2', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq2-j4', equipe: 'Club Pongiste Nieulais 2', division: 'Pré-Régionale', journee: 4, date: '2027-03-14', heure: '9h00', recevant: 'Club Pongiste Nieulais 2', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq2-j5', equipe: 'Club Pongiste Nieulais 2', division: 'Pré-Régionale', journee: 5, date: '2027-04-11', heure: '9h00', recevant: 'Club Pongiste Nieulais 2', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq2-j6', equipe: 'Club Pongiste Nieulais 2', division: 'Pré-Régionale', journee: 6, date: '2027-05-23', heure: '9h00', recevant: 'Club Pongiste Nieulais 2', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq2-j7', equipe: 'Club Pongiste Nieulais 2', division: 'Pré-Régionale', journee: 7, date: '2027-05-30', heure: '9h00', recevant: 'Club Pongiste Nieulais 2', visiteur: 'Adversaire à compléter', aConfirmer: true },
  // ---- Pré-Régionale · Équipe 3 (le dimanche à 9h00, adversaires à compléter) ----
  { id: 'eq3-j1', equipe: 'Club Pongiste Nieulais 3', division: 'Pré-Régionale', journee: 1, date: '2027-01-17', heure: '9h00', recevant: 'Club Pongiste Nieulais 3', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq3-j2', equipe: 'Club Pongiste Nieulais 3', division: 'Pré-Régionale', journee: 2, date: '2027-01-24', heure: '9h00', recevant: 'Club Pongiste Nieulais 3', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq3-j3', equipe: 'Club Pongiste Nieulais 3', division: 'Pré-Régionale', journee: 3, date: '2027-02-07', heure: '9h00', recevant: 'Club Pongiste Nieulais 3', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq3-j4', equipe: 'Club Pongiste Nieulais 3', division: 'Pré-Régionale', journee: 4, date: '2027-03-14', heure: '9h00', recevant: 'Club Pongiste Nieulais 3', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq3-j5', equipe: 'Club Pongiste Nieulais 3', division: 'Pré-Régionale', journee: 5, date: '2027-04-11', heure: '9h00', recevant: 'Club Pongiste Nieulais 3', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq3-j6', equipe: 'Club Pongiste Nieulais 3', division: 'Pré-Régionale', journee: 6, date: '2027-05-23', heure: '9h00', recevant: 'Club Pongiste Nieulais 3', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq3-j7', equipe: 'Club Pongiste Nieulais 3', division: 'Pré-Régionale', journee: 7, date: '2027-05-30', heure: '9h00', recevant: 'Club Pongiste Nieulais 3', visiteur: 'Adversaire à compléter', aConfirmer: true },
  // ---- Pré-Régionale · Équipe 4 (le dimanche à 9h00, adversaires à compléter) ----
  { id: 'eq4-j1', equipe: 'Club Pongiste Nieulais 4', division: 'Pré-Régionale', journee: 1, date: '2027-01-17', heure: '9h00', recevant: 'Club Pongiste Nieulais 4', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq4-j2', equipe: 'Club Pongiste Nieulais 4', division: 'Pré-Régionale', journee: 2, date: '2027-01-24', heure: '9h00', recevant: 'Club Pongiste Nieulais 4', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq4-j3', equipe: 'Club Pongiste Nieulais 4', division: 'Pré-Régionale', journee: 3, date: '2027-02-07', heure: '9h00', recevant: 'Club Pongiste Nieulais 4', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq4-j4', equipe: 'Club Pongiste Nieulais 4', division: 'Pré-Régionale', journee: 4, date: '2027-03-14', heure: '9h00', recevant: 'Club Pongiste Nieulais 4', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq4-j5', equipe: 'Club Pongiste Nieulais 4', division: 'Pré-Régionale', journee: 5, date: '2027-04-11', heure: '9h00', recevant: 'Club Pongiste Nieulais 4', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq4-j6', equipe: 'Club Pongiste Nieulais 4', division: 'Pré-Régionale', journee: 6, date: '2027-05-23', heure: '9h00', recevant: 'Club Pongiste Nieulais 4', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq4-j7', equipe: 'Club Pongiste Nieulais 4', division: 'Pré-Régionale', journee: 7, date: '2027-05-30', heure: '9h00', recevant: 'Club Pongiste Nieulais 4', visiteur: 'Adversaire à compléter', aConfirmer: true },
  // ---- Départementale 2 · Équipe 5 (le dimanche à 9h00, adversaires à compléter) ----
  { id: 'eq5-j1', equipe: 'Club Pongiste Nieulais 5', division: 'Départementale 2', journee: 1, date: '2027-01-17', heure: '9h00', recevant: 'Club Pongiste Nieulais 5', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq5-j2', equipe: 'Club Pongiste Nieulais 5', division: 'Départementale 2', journee: 2, date: '2027-01-24', heure: '9h00', recevant: 'Club Pongiste Nieulais 5', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq5-j3', equipe: 'Club Pongiste Nieulais 5', division: 'Départementale 2', journee: 3, date: '2027-02-07', heure: '9h00', recevant: 'Club Pongiste Nieulais 5', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq5-j4', equipe: 'Club Pongiste Nieulais 5', division: 'Départementale 2', journee: 4, date: '2027-03-14', heure: '9h00', recevant: 'Club Pongiste Nieulais 5', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq5-j5', equipe: 'Club Pongiste Nieulais 5', division: 'Départementale 2', journee: 5, date: '2027-04-11', heure: '9h00', recevant: 'Club Pongiste Nieulais 5', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq5-j6', equipe: 'Club Pongiste Nieulais 5', division: 'Départementale 2', journee: 6, date: '2027-05-23', heure: '9h00', recevant: 'Club Pongiste Nieulais 5', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq5-j7', equipe: 'Club Pongiste Nieulais 5', division: 'Départementale 2', journee: 7, date: '2027-05-30', heure: '9h00', recevant: 'Club Pongiste Nieulais 5', visiteur: 'Adversaire à compléter', aConfirmer: true },
  // ---- Départementale 3 · Équipe 6 (le dimanche à 9h00, adversaires à compléter) ----
  { id: 'eq6-j1', equipe: 'Club Pongiste Nieulais 6', division: 'Départementale 3', journee: 1, date: '2027-01-17', heure: '9h00', recevant: 'Club Pongiste Nieulais 6', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq6-j2', equipe: 'Club Pongiste Nieulais 6', division: 'Départementale 3', journee: 2, date: '2027-01-24', heure: '9h00', recevant: 'Club Pongiste Nieulais 6', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq6-j3', equipe: 'Club Pongiste Nieulais 6', division: 'Départementale 3', journee: 3, date: '2027-02-07', heure: '9h00', recevant: 'Club Pongiste Nieulais 6', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq6-j4', equipe: 'Club Pongiste Nieulais 6', division: 'Départementale 3', journee: 4, date: '2027-03-14', heure: '9h00', recevant: 'Club Pongiste Nieulais 6', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq6-j5', equipe: 'Club Pongiste Nieulais 6', division: 'Départementale 3', journee: 5, date: '2027-04-11', heure: '9h00', recevant: 'Club Pongiste Nieulais 6', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq6-j6', equipe: 'Club Pongiste Nieulais 6', division: 'Départementale 3', journee: 6, date: '2027-05-23', heure: '9h00', recevant: 'Club Pongiste Nieulais 6', visiteur: 'Adversaire à compléter', aConfirmer: true },
  { id: 'eq6-j7', equipe: 'Club Pongiste Nieulais 6', division: 'Départementale 3', journee: 7, date: '2027-05-30', heure: '9h00', recevant: 'Club Pongiste Nieulais 6', visiteur: 'Adversaire à compléter', aConfirmer: true }
];

/**
 * Envoie le calendrier de la saison (2 images + PDF) rangé dans le
 * fichier Medias.html, seulement quand un visiteur ouvre cette page.
 */
function getCalendrier() {
  return JSON.parse(HtmlService.createTemplateFromFile('Medias').getRawContent());
}

/**
 * Lit les scores déjà saisis.
 * Ils sont rangés dans les « propriétés du script » (PropertiesService),
 * sous forme de texte JSON, par exemple :
 *   { "eq1-j1": { "scoreRecevant": 6, "scoreVisiteur": 8 } }
 * Si aucun score n'a encore été saisi, on renvoie un objet vide.
 */
function lireScores_() {
  var texte = PropertiesService.getScriptProperties().getProperty(CLE_SCORES);
  if (!texte) return {};
  try {
    return JSON.parse(texte) || {};
  } catch (e) {
    return {};
  }
}

/**
 * Appelée par la page index.html au chargement
 * (google.script.run.getData()).
 * Renvoie toutes les rencontres, chacune avec son score si elle a
 * déjà été jouée et saisie (scoreRecevant / scoreVisiteur valent
 * null tant que la rencontre n'est pas jouée).
 */
function getData() {
  var scores = lireScores_();
  var rencontres = RENCONTRES.map(function (m) {
    var s = scores[m.id];
    return {
      id: m.id,
      equipe: m.equipe,
      division: m.division,
      journee: m.journee,
      date: m.date,
      heure: m.heure,
      recevant: m.recevant,
      visiteur: m.visiteur,
      aConfirmer: !!m.aConfirmer,
      scoreRecevant: s ? s.scoreRecevant : null,
      scoreVisiteur: s ? s.scoreVisiteur : null
    };
  });
  return { rencontres: rencontres };
}

/**
 * Vérifie qu'un score est bien un nombre entier entre 0 et 14.
 * Renvoie le nombre, ou lève une erreur avec un message en français
 * que la page affichera à la personne qui saisit.
 */
function validerScore_(valeur, libelle) {
  var n = Number(valeur);
  if (!isFinite(n) || Math.floor(n) !== n || n < 0 || n > 14) {
    throw new Error('Le score ' + libelle + ' doit être un nombre entier entre 0 et 14.');
  }
  return n;
}
/**
 * Appelée par le formulaire de saisie de la page Résultats
 * (google.script.run.saveScore(code, matchId, scoreRecevant, scoreVisiteur)).
 *
 * - code            : le code administrateur saisi dans le formulaire.
 *                     Il doit être identique à ADMIN_CODE ci-dessus.
 * - matchId         : l'id de la rencontre, par exemple 'eq1-j1'.
 * - scoreRecevant   : score de l'équipe recevante (entier de 0 à 14).
 * - scoreVisiteur   : score de l'équipe visiteuse (entier de 0 à 14).
 *
 * Pour effacer un score saisi par erreur, envoyez deux valeurs vides
 * (null, null) depuis le formulaire : la rencontre repasse « à venir ».
 *
 * Le verrou (LockService) évite que deux saisies simultanées
 * s'écrasent l'une l'autre.
 */
function saveScore(code, matchId, scoreRecevant, scoreVisiteur) {
  if (!code || String(code) !== ADMIN_CODE) {
    throw new Error('Code administrateur incorrect. Vérifiez le code et réessayez.');
  }
  var existe = RENCONTRES.some(function (m) { return m.id === matchId; });
  if (!existe) {
    throw new Error('Rencontre introuvable : ' + matchId);
  }
  var effacer = (scoreRecevant === null || scoreRecevant === '') &&
                (scoreVisiteur === null || scoreVisiteur === '');
  var rec = null;
  var vis = null;
  if (!effacer) {
    rec = validerScore_(scoreRecevant, 'de l\'équipe recevante');
    vis = validerScore_(scoreVisiteur, 'de l\'équipe visiteuse');
  }

  var verrou = LockService.getScriptLock();
  verrou.waitLock(10000);
  try {
    var scores = lireScores_();
    if (effacer) {
      delete scores[matchId];
    } else {
      scores[matchId] = { scoreRecevant: rec, scoreVisiteur: vis };
    }
    PropertiesService.getScriptProperties()
      .setProperty(CLE_SCORES, JSON.stringify(scores));
  } finally {
    verrou.releaseLock();
  }
  return {
    ok: true,
    rencontres: getData().rencontres,
    message: effacer
      ? 'Score effacé : la rencontre est de nouveau « à venir ».'
      : 'Score enregistré : ' + rec + ' – ' + vis + '.'
  };
}

/**
 * ⚠️ UTILITAIRE — À N'UTILISER QU'EN CAS DE BESOIN ⚠️
 * Efface TOUS les scores saisis (par exemple pour repartir à zéro
 * en début de phase). Les rencontres elles-mêmes ne sont pas touchées.
 *
 * Pour l'exécuter : dans l'éditeur Apps Script, choisissez
 * « reinitialiserScores » dans la liste des fonctions en haut,
 * puis cliquez sur « Exécuter ». Il n'y a pas d'annulation possible.
 */
function reinitialiserScores() {
  PropertiesService.getScriptProperties().deleteProperty(CLE_SCORES);
}
