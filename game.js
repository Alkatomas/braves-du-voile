{
// ================= Outils =================
const $ = s => document.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = n => Math.round(n).toLocaleString("fr-FR");
const now = () => performance.now();
function hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function mkRng(seed) { let s = (seed >>> 0) || 7; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function today() { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }

const isDj = w => typeof w === "string" && w.startsWith("dj-");
const PARADE = { id: "dj-parade", n: "Parade dorée", sub: "Événement du week-end", desc: "Des mékhans dorés par dizaines", sky: ["#2a1e04", "#c9962a"], ground: "#3a2a08", ball: ["#fff0a0", "#8a6a10"], tiers: [{ n: "Unique", lv: 40 }] };
function failleW() { const f = S.faille; return { id: "dj-faille", n: "Faille du Voile", sub: f ? "Faille " + EL[f.el].n + " · temporaire" : "Aucune faille ouverte", desc: "Gemmes, Larmes et héros rares", sky: ["#05030c", f ? EL[f.el].c2 : "#3a1670"], ground: "#120a24", ball: [f ? EL[f.el].c : "#a45cff", "#05030c"], tiers: [{ n: "Faille", lv: f ? f.lv : 20 }] }; }
const RAIDW = { id: "dj-raid", n: "Destructeur ranimé par le Râle", sub: "Raid", desc: "Un mékhan de siège que le Râle refuse de laisser mourir", sky: ["#14061c", "#4a1a5a"], ground: "#1a0a1e", ball: ["#e0b0ff", "#3a0a4a"], tiers: [{ n: "Raid", lv: 50 }], els: ["O"] };
// Épreuve du Râle : un boss à patterns. Il parle à chaque tour ; quand il parle de souffle ou de silence, il charge
// un « Souffle noir » qui tue toute l'équipe au tour suivant, sauf les héros en Garde (ils perdent la moitié de leurs PV).
const RALEW = { id: "dj-rale", n: "L'Écho du Râle", sub: "Épreuve", desc: "Écoute-le. Quand il parle de souffle, garde-toi.", sky: ["#06040c", "#2a1040"], ground: "#0c0814", ball: ["#d8c8ff", "#14061c"], els: ["O"],
  tiers: [{ n: "Initiation", lv: 40 }, { n: "Épreuve", lv: 70 }, { n: "Cauchemar", lv: 100 }] };
const RALE_N = "L'Écho du Râle";
// ---- La Tour du Voile (fin de jeu, façon TOA) : 50 étages, une règle par étage, un boss tous les 10, remise à zéro chaque mois.
// Récompense = cristaux de Nihil au premier passage du mois. Pas de relance aux gemmes : une défaite, on retente l'étage.
const TOUR_N = 50, TOUR_BOSS = ["Le Gardien du vide", "Krynn alpha", "Le Traître du conseil", "Le Héraut du Dominion", "Xethir, dans le corps de Rhein"];
const TOUR_POOL = ["Malfrat", "Chasseur de primes", "Vigile corporatiste", "Drone de sécurité", "Ver des glaces", "Spectre de givre", "Bête du vide", "Gardien de pierre", "Acolyte zélé", "Inquisiteur", "Golem de prière", "Salamandre", "Sbire de Vekar", "Noctis", "Noctis cuirassé", "Choriste macabre", "Mékhan déréglé", "Méduse de lumière", "Pillard", "Distorsion", "Sentinelle solaire", "Spectre ashkaari", "Garde de Xethir", "Cristal de Nihil"];
const TOUR_MODS = [
  { k: "atk", n: "Rage", d: "ATK ennemie +30 %" }, { k: "def", n: "Carapace", d: "DEF ennemie +60 %" }, { k: "hp", n: "Endurance", d: "PV ennemis +40 %" },
  { k: "el", n: "Marée", d: "tous les ennemis ont le même élément" }, { k: "calme", n: "Accalmie", d: "aucune règle" }, { k: "nombre", n: "Horde", d: "une vague de plus" }];
const NORETRY = new Set(["dj-rale", "dj-tour", "dj-mann"]);
// Salle d'entraînement (20/12) : un mannequin increvable qui ne riposte pas, 10 tours, pour comparer les équipes (theory craft)
const MANNW = { id: "dj-mann", n: "Salle d'entraînement", sub: "Mannequin", desc: "10 tours sans danger pour mesurer les dégâts de ton équipe", sky: ["#0a0f14", "#1d2a36"], ground: "#0c1218", ball: ["#9fe0ff", "#13202c"], els: ["T"], tiers: "FETDLO".split("").map(k => ({ n: "Mannequin " + EL[k].n, el: k, lv: 60 })) }, MANN_T = 10;
const monthKey = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };
function tourS() { const m = monthKey(); let T = S.tour; if (!T) T = S.tour = { m, f: 0, best: 0 }; if (T.m !== m) { T.m = m; T.f = 0; } return T; }
const tourBoss = i => (i + 1) % 10 === 0;
const tourR = (i, k) => (hash(tourS().m + ":" + i + ":" + k) % 10000) / 10000;
const tourMod = i => tourBoss(i) ? { k: "boss", n: "Gardien", d: TOUR_BOSS[Math.floor(i / 10)] } : TOUR_MODS[Math.floor(tourR(i, "mod") * TOUR_MODS.length)];
const tourEl = i => Object.keys(EL)[Math.floor(tourR(i, "el") * Object.keys(EL).length)];
const tourNihil = i => tourBoss(i) ? 12 + 2 * Math.floor(i / 10) : 3 + Math.floor(i / 10);
const TOURW = { id: "dj-tour", n: "La Tour du Voile", sub: "Fin de jeu", desc: "50 étages, une règle par étage. Remise à zéro chaque mois.", sky: ["#05030a", "#1a0f33"], ground: "#0a0712", ball: ["#ffd76a", "#2a1040"], els: ["O"],
  tiers: Array.from({ length: TOUR_N }, (_, i) => ({ n: "Étage " + (i + 1), lv: 50 + Math.round(i * 1.5) })) };
const RALE_CH = ["Retiens ton souffle, Tisseur. C'est le dernier.", "Le silence vient. Écoute-le.", "Tout souffle finit par s'éteindre.", "Respire encore. Une dernière fois.", "Je vais boire votre souffle.", "Le Voile se tait. Vous aussi, bientôt."];
const RALE_OK = ["Frappe. Je te regarde faire.", "Vos lames me chatouillent.", "Encore debout ? Amusant.", "Je goûte votre peur.", "Ta lumière vacille, Tisseur.", "Xethir n'était qu'une voix. Je suis le chœur."];
const RALE_FT = ["Tremblez. Votre fin approche.", "Je vais vous briser, un par un.", "Votre histoire s'arrête ici.", "Rien ne vous sauvera."];
const RAID_N = { 1: "Destructeur ranimé par le Râle", 2: "Destructeur, phase 2", 3: "Destructeur, phase 3" }, RAID_TRIES = 3, RAID_PH = [0, 0, 150000, 500000], RAID_HEAT = 1.15;
// paliers : [dégâts, gemmes, zel] — récompense unique
const RAID_PAL = [[25e3, 2, 5000], [75e3, 3, 10000], [150e3, 4, 20000], [300e3, 5, 30000], [500e3, 6, 50000], [800e3, 8, 80000], [1.2e6, 10, 120000], [2e6, 12, 150000], [3e6, 12, 150000], [5e6, 15, 200000], [8e6, 18, 250000], [12e6, 20, 300000], [20e6, 25, 400000]];
// zones : la dernière zone d'un monde est son boss. Niveaux répartis jusqu'au monde suivant.
// ---- Notes de mise à jour : la plus récente en premier. Ajouter une entrée à chaque mise à jour. ----
const PATCH = [
  { v: "2026-12-28a", d: "28 décembre 2026", t: "Étincelles d'essai", l: [
    "Essai de nouveaux effets visuels (moteur Effekseer) sur le BB de quatre héros : Kael, Mira, Nari et Sam. Dis-nous ce que tu en penses !",
    "Les effets se chargent seulement au premier combat qui en a besoin, et restent coupés avec « Effets de combat : légers »."
  ] },
  { v: "2026-12-20f", d: "20 décembre 2026", t: "La reine des murmures", l: [
    "Lena peut maintenant monter jusqu'à 6★ : deux nouvelles formes, « la toile des murmures » (5★) et « Reine des murmures » (6★). Leurs illustrations arrivent bientôt.",
    "Lyss s'arrête désormais à 5★. Si tu l'as déjà en 6★, elle reste en 6★."
  ] },
  { v: "2026-12-20e", d: "20 décembre 2026", t: "Le mannequin", l: [
    "Nouveau : la Salle d'entraînement (Donjons → Combats → Entraînement). Un mannequin increvable qui ne riposte pas, pendant 10 tours, avec l'élément de ton choix.",
    "À la fin : dégâts totaux, moyenne par tour, graphique tour par tour, détail par héros (part des dégâts, Sparks) et rappel des chefs, du bonus d'équipe et des liens actifs. Parfait pour comparer tes équipes au pourcent près.",
    "Gratuit, sans énergie et sans récompense : c'est un banc d'essai."
  ] },
  { v: "2026-12-20d", d: "20 décembre 2026", t: "Entre Braves", l: [
    "Sur GitHub Pages, avec un compte en ligne : les autres joueurs apparaissent maintenant dans la liste des amis (badge JOUEUR). Chacun prête le chef de son équipe active.",
    "Les amis inventés restent là pour compléter la liste."
  ] },
  { v: "2026-12-20c", d: "20 décembre 2026", t: "Chaque chef a son plan", l: [
    "Grand rééquilibrage des compétences de chef : il n'y a plus une seule compo gagnante. Une équipe montée au hasard reste moyenne, une équipe réfléchie devient nettement plus forte.",
    "Chefs Brise (Spark) : Spark +120 % à 6★, jauge BB +20 % (au lieu de +50 %). Les bonus de jauge des deux chefs (le tien et celui de l'ami) sont plafonnés ensemble à +30 %. Les bonus de Spark sont plafonnés à +100 % (+240 % dans le raid, au lieu de +900 %).",
    "Chefs Attaque : si les 6 héros (ami compris) sont de l'élément du chef, l'équipe Mono inflige +30 % de dégâts. Gare aux ennemis qui résistent à cet élément !",
    "Chefs Défense : chacun gagne en plus 25 % de sa DEF en ATK. Les tanks frappent enfin.",
    "Chefs Soin : les soins en trop remplissent la jauge BB.",
    "Chefs Équilibre : toutes les stats +30 %, et +1 de jauge BB par tour à partir de 5★.",
    "Équipe Arc-en-ciel : 6 éléments différents (ami compris) = dégâts +20 % et un peu plus de jauge BB, quel que soit le chef.",
    "Raid : les records déjà établis restent au classement. Ils ont été gagnés à la loyale avec les règles d'avant."
  ] },
  { v: "2026-12-20b", d: "20 décembre 2026", t: "Antisèche de combat", l: [
    "En combat, reste appuyé sur la carte d'un héros : en plus de ses stats et de ses effets en cours, la bulle résume maintenant son BB et son SBB, avec un rappel des gestes (↑ BB, ↓ garde)."
  ] },
  { v: "2026-12-20a", d: "20 décembre 2026", t: "Tout le confort", l: [
    "Tanière : toutes les salles au niveau 5 donnent maintenant 100 % d'habitabilité, comme prévu (on plafonnait à 90 %, et le succès « La Tanière » était impossible). Merci Berzy !",
    "Le Sapin garde son +8 % : il aide pendant la construction, mais n'est plus nécessaire pour atteindre 100 %."
  ] },
  { v: "2026-12-19a", d: "19 décembre 2026", t: "Chacun à sa place", l: [
    "Équipes : glisse un héros de l'équipe sur une autre place pour changer l'ordre (ou faire de lui le chef).",
    "Nouveau bouton « Gérer l'équipe » : touche un héros de la liste, puis choisis directement sa place. S'il reste de la place, les autres se décalent au lieu de partir.",
    "Depuis cette fenêtre, tu peux aussi retirer un héros de l'équipe ou ouvrir sa fiche."
  ] },
  { v: "2026-12-17i", d: "17 décembre 2026", t: "Au fond de la caverne", l: [
    "Nouveaux décors HD du Cœur de l'Irkan : le Réacteur figé, ses anneaux immobiles au fond de la caverne, et les cages des Noctis, là où on les a forgés.",
    "Et au secteur 82 : le marché fermé, sous la pluie et les flammes, et le repaire de l'Éclipse, avec son trône d'obus.",
    "Et sur Mal'tar : les portes de l'Enclave, sous un ciel violet étoilé. Tous les décors du jeu sont désormais en HD !"
  ] },
  { v: "2026-12-17h", d: "17 décembre 2026", t: "Le bouton retour", l: [
    "Le bouton retour du téléphone marche enfin dans le jeu : il ferme la fenêtre ouverte, sinon il revient à l'écran précédent. À l'accueil, appuie deux fois pour quitter.",
    "En combat, il ne fait rien (pour ne pas fuir par erreur) : utilise « Fuir »."
  ] },
  { v: "2026-12-17g", d: "17 décembre 2026", t: "Les labos de la jungle", l: [
    "Nouveau décor HD de l'Irkan : les installations abandonnées, cuves violettes fissurées et passerelles mangées par la jungle."
  ] },
  { v: "2026-12-17f", d: "17 décembre 2026", t: "Tout l'atelier est sorti", l: [
    "Augurd est complet jusqu'à 6★ : Boulon lui a ajouté un deuxième œil, une roue, une hélice, une ombrelle… et ce n'est que le début.",
    "Boum rejoint l'invocation : un petit drone, un canon beaucoup trop gros, et la clé rose de Boulon peinte sur le flanc."
  ] },
  { v: "2026-12-17e", d: "17 décembre 2026", t: "Une forge par élément", l: [
    "Dans Donjons → Trésors, la Forge des Éclats a maintenant six petites sœurs : une par élément (braise, marée, sève, orage, lumière, ombre). Golems et Forgeron de l'élément, et tous les éclats gagnés sont de cet élément. Merci Zion pour l'idée !",
    "La Forge d'origine reste là, pour les éclats de toutes les couleurs."
  ] },
  { v: "2026-12-17d", d: "17 décembre 2026", t: "Sortis de l'atelier", l: [
    "Boulon a enfin sa forme 6★ : la Reine des Rouages, toujours entre ses mékhans et le danger.",
    "Augurd, le petit boîtier qui calcule tout, et Doudou, le gros mékhan de charge qui protège les petits de la Tanière, rejoignent l'invocation. Doudou est complet jusqu'à 6★ ; les formes supérieures d'Augurd arrivent bientôt.",
    "Boum, lui, est encore sur l'établi."
  ] },
  { v: "2026-12-17c", d: "17 décembre 2026", t: "Ça bricole dans la casse", l: [
    "Trois mékhans se préparent dans l'atelier de Boulon. Ils arrivent dès qu'ils tiennent debout (ou qu'ils flottent)."
  ] },
  { v: "2026-12-17b", d: "17 décembre 2026", t: "La Reine des Rouages", l: [
    "Boulon débarque pour de bon : la mécanicienne des casses de Morn'zaar, avec sa clé de douze. Elle soigne et protège l'équipe, et deux fois mieux les mékhans.",
    "Sa tournée de Noël devient une version alternative d'elle-même.",
    "Sa forme 6★ arrive bientôt."
  ] },
  { v: "2026-12-17a", d: "17 décembre 2026", t: "Bruits d'atelier", l: [
    "On entend des clés de douze dans les bas-fonds de Morn'zaar… Quelqu'un prépare son arrivée."
  ] },
  { v: "2026-12-16p", d: "16 décembre 2026", t: "Plus de Rhein, plus de place", l: [
    "Xethir prend plus de place dans sa forme finale, sur Mal'tar : sa troisième phase est enfin plus grande (la première retouche ne prenait pas)."
  ] },
  { v: "2026-12-16o", d: "16 décembre 2026", t: "De vrais objets", l: [
    "Les équipements ont leurs illustrations : quinze objets, du couteau de ferrailleur au Fil-de-Souffle.",
    "La Tour du Voile a son illustration en tête de page."
  ] },
  { v: "2026-12-16n", d: "16 décembre 2026", t: "Le grand rééquilibrage", l: [
    "Le Chant d'Alesha est un peu moins écrasant : son SBB donne ATK +50 % (au lieu de +60 %), critiques +25 % et Sparks +25 % (au lieu de +30 %), avant le bonus d'étoiles. Le BB passe à ATK +30 %.",
    "Les ennemis se renforcent doucement à partir du niveau 50 : jusqu'à +20 % de PV et +10 % d'ATK au niveau 120. De quoi compenser les liens et les équipements.",
    "La Tour du Voile commence au niveau 50 et monte jusqu'au niveau 124. Au sommet, il faut des héros 6★ bien équipés : en simulation, une équipe 6★ niveau 100 sans équipement tombe à l'étage 50, la même équipe équipée en 5★ +10 passe de justesse."
  ] },
  { v: "2026-12-16m", d: "16 décembre 2026", t: "L'Atelier de Tariq", l: [
    "Les équipements arrivent ! Chaque héros a trois emplacements : une arme (ATK), une armure (PV et DEF) et un accessoire (REC et un effet).",
    "Les effets : critiques, dégâts des Sparks, dégâts reçus réduits, régénération, ATK, DEF ou jauge BB par tour. Les accessoires en ont toujours un, les armes et armures à partir de 4★.",
    "Où les trouver : dans la Tour du Voile (un objet garanti au premier passage de chaque étage), contre l'Écho du Râle, ou à l'Atelier de Tariq (Unités → Équipement), qui forge avec tes cristaux de Nihil.",
    "On améliore un objet jusqu'à +10 avec des Nihil et des zels (+8 % de stats par niveau). Un objet en trop se démantèle en Nihil.",
    "Touche un emplacement dans la fiche d'un héros pour l'équiper. Les bonus apparaissent en vert sous ses stats."
  ] },
  { v: "2026-12-16l", d: "16 décembre 2026", t: "La Tour du Voile", l: [
    "Nouveau mode de fin de jeu, dans Donjons → Combats : la Tour du Voile. 50 étages qui montent du niveau 35 au niveau 113.",
    "Chaque étage a sa règle (Rage, Carapace, Endurance, Marée, Horde ou Accalmie), et un Gardien t'attend tous les 10 étages.",
    "Pas d'énergie, mais pas de relance aux gemmes non plus : si tu tombes, tu retentes l'étage. La Tour se reforme au début de chaque mois, avec de nouvelles règles.",
    "Nouvelle monnaie : les cristaux de Nihil, gagnés au premier passage de chaque étage du mois, et en battant l'Écho du Râle. Ils serviront bientôt à la Forge."
  ] },
  { v: "2026-12-16k", d: "16 décembre 2026", t: "La vipère du conseil", l: [
    "Le Traître du conseil change d'allure en phase 2 : robe déchirée, cheveux défaits, dague tenue à l'envers. Le masque tombe, le conseiller reste.",
    "Prologue : plus d'ombres de passants, mais Morn'zaar a enfin un son. La pluie et le brouhaha de la foule t'accueillent.",
    "Correction : après une défaite ou une victoire, « Recommencer » / « Rejouer » puis annuler le choix d'ami ne bloque plus le jeu sur l'écran de combat (merci à Azylyss d'avoir trouvé le bug)."
  ] },
  { v: "2026-12-16j", d: "16 décembre 2026", t: "Le vrai visage du Râle", l: [
    "L'Écho du Râle a enfin son apparence : une silhouette d'ombre et de cristaux, un cœur qui aspire les fils de lumière.",
    "Prologue : Morn'zaar grouille de vie quand tu y arrives, avant que la caméra ne descende vers le gamin qui t'interpelle."
  ] },
  { v: "2026-12-16i", d: "16 décembre 2026", t: "Pas de seconde chance", l: [
    "L'Écho du Râle : plus de relance avec les gemmes. Une défaite, et l'épreuve se recommence depuis le début.",
    "Il est aussi bien plus solide (plus de deux fois plus de PV), mais il paie mieux : 2 à 5 Larmes, 6 à 13 Éclats et 2 à 6 gemmes garanties par victoire selon la difficulté.",
    "Prologue : l'arrivée dans le passé prend son temps. On redescend sur un Morn'zaar plein de vie avant qu'une petite voix ne t'interpelle."
  ] },
  { v: "2026-12-16h", d: "16 décembre 2026", t: "Le prologue en images", l: [
    "Le prologue est maintenant illustré : six grands plans animés (la trame des fils, la plongée, Morn'zaar après la fin, l'ombre qui approche, le fil d'or, et une rencontre sous la pluie).",
    "On peut toujours le revoir depuis Plus → « Revoir le prologue »."
  ] },
  { v: "2026-12-16g", d: "16 décembre 2026", t: "Des donjons bien rangés", l: [
    "L'onglet Donjons se range en quatre sous-pages : Événements (Noël, butin du jour, Parade, failles), Mékhans (tous les donjons d'expérience), Trésors (zels, éclats, Larmes) et Combats (raid, épreuves, défis)."
  ] },
  { v: "2026-12-16f", d: "16 décembre 2026", t: "Tire le fil", l: [
    "Nouvelle invocation : plus de mains dans la brèche. Un fil de lumière en pend : glisse vers le bas pour le tirer, et quelqu'un te répond depuis l'autre côté du Voile. Un simple toucher le tire tout seul, et « Passer » reste là.",
    "La couleur du fil annonce la rareté… et parfois, elle change en cours de route.",
    "Prologue : la voix qui te parle reste dans l'ombre, et son nom est brouillé. À toi de deviner qui c'est.",
    "Le prologue commence dans la trame des fils, et se termine par le premier fil à tirer pour revenir dans le passé… où quelqu'un t'attend."
  ] },
  { v: "2026-12-16e", d: "16 décembre 2026", t: "Le prologue", l: [
    "Nouveau prologue pour les nouvelles parties : Morn'zaar, après la fin. Seule Syntara a survécu, et elle te voit. Une ombre approche…",
    "Tu peux le revoir à tout moment dans Plus, « Revoir le prologue »."
  ] },
  { v: "2026-12-16d", d: "16 décembre 2026", t: "Moins de flashs", l: [
    "Les flashs lumineux sont nettement atténués : invocations (surtout en série), évolutions et Brave Burst en combat. Merci Azylyss pour l'alerte !",
    "Nouveau réglage dans Plus : « Flashs lumineux : atténués / coupés ». Ils sont coupés d'office si ton appareil demande moins d'animations."
  ] },
  { v: "2026-12-16c", d: "16 décembre 2026", t: "L'Écho du Râle", l: [
    "Nouvelle section Épreuves dans les Donjons, avec un premier boss à patterns : l'Écho du Râle. Il te parle à chaque tour.",
    "Quand il parle de souffle ou de silence, il prépare le Souffle noir : au tour suivant, il éteint toute l'équipe. Les héros en Garde (glisse vers le bas) survivent en perdant la moitié de leurs PV. À toi de soigner ensuite !",
    "Trois niveaux : Initiation (rythme fixe, il te prévient), Épreuve (rythme irrégulier, il ment parfois) et Cauchemar (imprévisible, il ment souvent, il frappe plus fort). Le mode Auto ne sait pas l'écouter…",
    "Orya divisée et la bataille du Dernier Soleil affichent enfin leurs propres décors HD (ils prenaient ceux d'Orya et de Mal'tar)."
  ] },
  { v: "2026-12-16b", d: "16 décembre 2026", t: "Six nouveaux décors", l: [
    "Orya : le quartier du triumvirat, une salle du trône sous verrière avec ses trois sièges et ses bannières.",
    "Fyrath : le terminal Ashkaari, le couloir souterrain qui descend vers la salle ronde du chapitre, comme dans le livre.",
    "L'Irkan : le lac aux ruines, où les failles du Voile tombent du ciel comme des éclairs figés.",
    "Orya divisée : le hangar des réfugiés, ses tentes sous la verrière, et le dôme qui brûle au loin.",
    "La bataille du Dernier Soleil : le pont du croiseur en flammes, face à la flotte et au soleil mourant.",
    "Mal'tar : le cœur du RAG, ses anneaux dorés autour d'un puits de lumière violette."
  ] },
  { v: "2026-12-16a", d: "16 décembre 2026", t: "Ils tombent le masque", l: [
    "Nouveaux sprites de deuxième phase : le Traître du conseil abandonne sa robe pour la brute du Dominion, et le Héraut jette marteau et armure, le dos hérissé de piques violettes.",
    "Xethir a enfin ses vraies phases 2 et 3 : le corps de Rhein se brise dans les chaînes, puis il ne reste plus que Xethir, couronné de cristal noir, ses deux lames croisées."
  ] },
  { v: "2026-12-15zr", d: "15 décembre 2026", t: "Qui tire les fils ?", l: [
    "Le boss du Secteur 82 s'appelle désormais le Pantin désarticulé. En combat, il apparaît sous sa forme 3★ : tête basse, suspendu à ses fils violets.",
    "Le héros garde le même nom, et son visage se révèle en évoluant : à 5★, on comprend enfin qui il est. On recolle les morceaux de l'histoire en faisant évoluer ses héros.",
    "Si tu l'as déjà, rien ne change pour lui, sauf son nom et sa description.",
    "Le Traître du conseil (Orya divisée) a sa propre deuxième phase : il arrache son masque de conseiller, frappe plus fort (+30 %) mais se protège moins, et lance une attaque de zone tous les 3 tours. Son nouveau sprite brutal arrive bientôt (en attendant, il s'assombrit).",
    "Pareil pour le Héraut du Dominion (Dernier Soleil) : marteau et armure à terre, piques violettes dans le dos. Il frappe beaucoup plus fort (+35 %) mais encaisse mal, avec une attaque de zone tous les 2 tours. Sprite en préparation lui aussi."
  ] },
  { v: "2026-12-15zq", d: "15 décembre 2026", t: "Les boss font face", l: [
    "Le Colosse de la ruelle, le Gardien du vide et le Protocole du Seuil (ses deux phases) regardent enfin les héros (ils fixaient le mur)."
  ] },
  { v: "2026-12-15zp", d: "15 décembre 2026", t: "Classement et filtres", l: [
    "Sur GitHub Pages, le classement du raid s'affiche enfin : il utilise les comptes en ligne (ton pseudo de compte). Connecte-toi pour y apparaître.",
    "Onglet Unités : nouveau filtre par élément (Brasier, Marée, Sylve, Foudre, Lucens, Umbrens), dans les Équipes comme dans la Collection. On peut en cocher plusieurs."
  ] },
  { v: "2026-12-15zo", d: "15 décembre 2026", t: "Le raid retrouve ses Sparks", l: [
    "Dans le raid, les Sparks et les baisses de DEF reprennent leurs valeurs d'avant le 15 décembre : le Destructeur ne meurt jamais, il n'y a donc pas de risque de le raser en un tour, et les records restent comparables avec ceux d'avant.",
    "Partout ailleurs, rien ne change."
  ] },
  { v: "2026-12-15zn", d: "15 décembre 2026", t: "Le Dévoreur se retourne", l: [
    "Le Grand Dévoreur regarde enfin ses proies en face : il tournait la tête vers le décor pendant son combat."
  ] },
  { v: "2026-12-15zm", d: "15 décembre 2026", t: "Mal'tar en HD", l: [
    "Nouveaux décors HD de Mal'tar : le plus gros fragment de la planète brisée, et l'esprit de Rhein avec son échiquier fissuré et ses miroirs qui reflètent la planète en feu."
  ] },
  { v: "2026-12-15zl", d: "15 décembre 2026", t: "Le Secteur 82 en HD", l: [
    "Nouveaux décors HD du Secteur 82 : les toits industriels sous le ciel en feu, et la cachette de Sam pour les zones finales."
  ] },
  { v: "2026-12-15zk", d: "15 décembre 2026", t: "Nouvel espace Unités", l: [
    "L'onglet Unités a deux espaces : Équipes et Collection.",
    "Équipes : 4 équipes à composer, et « Combattre avec cette équipe » choisit celle qui part au combat (★).",
    "Collection : toutes tes unités, avec un verrou 🔒 sur la fiche de chacune. Une unité verrouillée ou placée dans une équipe ne peut être ni vendue, ni fusionnée, ni consommée comme doublon d'évolution.",
    "Bouton « Améliorer (fusion)… » : touche une unité et la fusion s'ouvre directement."
  ] },
  { v: "2026-12-15zj", d: "15 décembre 2026", t: "Le jeu sait attendre", l: [
    "Quand tu changes d'onglet ou que ton téléphone se met en veille, le jeu se met en pause : la musique s'arrête et le combat attend ton retour. Tout reprend là où tu l'avais laissé."
  ] },
  { v: "2026-12-15zi", d: "15 décembre 2026", t: "Sous la jungle", l: [
    "Nouveau décor HD du Cœur de l'Irkan : le complexe-ville enfoui dans une grotte géante, éclairé par les puits de lumière du plafond."
  ] },
  { v: "2026-12-15zh", d: "15 décembre 2026", t: "Le crépuscule du Cœur", l: [
    "Nouveau décor HD pour les zones finales du Cœur de l'Irkan : la clairière d'Eclipse au crépuscule, arbres lacérés et armures vides.",
    "Kael 6★ porte un nouveau titre : « Jared Amedda, Héritier du dernier soleil »."
  ] },
  { v: "2026-12-15zg", d: "15 décembre 2026", t: "L'Irkan en HD", l: [
    "Nouveaux décors HD de l'Irkan : la jungle aux statues sous l'orage figé, et le Seuil d'AUG-033 avec sa grande porte scellée."
  ] },
  { v: "2026-12-15zf", d: "15 décembre 2026", t: "La première pomme", l: [
    "Pomme 2★ redessiné en Cyralis : un gosse des rues trempé qui croque la première pomme de sa vie. Toute la lignée de Pomme est maintenant en Cyralis."
  ] },
  { v: "2026-12-15ze", d: "15 décembre 2026", t: "Pomme fait les poches en Cyralis", l: [
    "Pomme 4★, 5★ et 6★ redessinés en Cyralis : cuir élimé, capes en lambeaux, néons ébréchés. Un vrai voleur des rues, même en manteau brodé d'or.",
    "Son 2★ suit bientôt."
  ] },
  { v: "2026-12-15zd", d: "15 décembre 2026", t: "La lignée d'Azylyss au complet", l: [
    "Azylyss Lynthera de 2★ à 6★ : consolée par son renard, apprentie, soigneuse, sûre d'elle, puis rempart des siens.",
    "Le renard grandit avec elle. Le chat, lui, reste un chat."
  ] },
  { v: "2026-12-15zc", d: "15 décembre 2026", t: "Pomme et Azylyss changent de peau", l: [
    "Pomme 3★ redessiné en vrai Cyralis : peau gris-bleu, yeux rouges, capuche et cristal volé.",
    "Azylyss 3★ redessinée en Lynthera : fourrure fauve, cornes, queue annelée, et ses deux fidèles compagnons, le renard et le chat (qui juge).",
    "Les autres formes suivent bientôt, dessinées à partir de ces modèles."
  ] },
  { v: "2026-12-15zb", d: "15 décembre 2026", t: "Sparks calmés et boss à phases", l: [
    "Les Sparks des BB et SBB passent de ×1,5 à ×1,2, et les bonus de Spark (chef et buffs) sont plafonnés à +40 %. Avant, une salve de SBB lancés ensemble pouvait vider 97 % des PV du boss final en un seul tour ; maintenant, c'est environ la moitié.",
    "Les Sparks en attaque normale ne changent pas (×1,5).",
    "Tous les boss ont maintenant des phases : 2 barres de vie, et 3 pour le boss final de chaque acte. Même règle que Xethir : pas de débordement, intouchable jusqu'à la fin du tour du changement de phase, et plus fort à chaque phase.",
    "Plus → Musique d'accueil : choisis la musique des menus parmi celles du jeu (celle d'un monde se débloque quand tu l'as atteint).",
    "Pomme devient un cyralis (comme Tariq) et Azylyss une lynthera. Leurs histoires sont à lire dans le Codex. Nouveau lien : « Deux paires d'yeux rouges » (Pomme et Tariq).",
    "Les amis proposés dans l'histoire ont maintenant le niveau de la zone (fini l'ami niveau 100 qui fait tout le travail dès Morn'zaar). En donjon, rien ne change.",
    "Les boss résistent mieux aux baisses de DEF : elles ne leur font que la moitié de l'effet.",
    "Boss à phases (idée de Berzy) : Xethir, dans le corps de Rhein, a maintenant 3 barres de vie. Les dégâts ne débordent pas d'une barre sur l'autre, et à chaque nouvelle phase il devient intouchable jusqu'à la fin du tour, se purifie, frappe plus fort, puis en forme finale lance une attaque de zone tous les 2 tours. Le Protocole du Seuil passe sur le même système (2 barres).",
    "Pomme et Azylyss ont maintenant leur forme 2★ : « le premier fruit » et « l'amie des renards »."
  ] },
  { v: "2026-12-15za", d: "15 décembre 2026", t: "Pomme et Azylyss, ennemis plus coriaces", l: [
    "Deux nouveaux héros de bêta-testeurs, de 3★ à 6★ : Pomme (Ombre, voleur) et Azylyss (Eau, soigneuse).",
    "Pomme, la nuit blanche : dans l'équipe ou en ami, l'XP gagnée par tes héros augmente (×1,2 à ×1,4). Son BB chaparde des zels, son SBB « Encore une partie ! » lui rend de la jauge pour chaque ennemi achevé.",
    "Azylyss : soins de groupe avec 15 % de « Oups ! » (une maladresse qui soigne 50 % de plus). Son SBB « Prête à tout » donne le sursis à toute l'équipe.",
    "Nouveau lien : « Les bêta-testeurs » (Vanika, Pomme et Azylyss).",
    "Les ennemis sont plus coriaces : PV +30 % et ATK +10 %, avec une montée douce sur les premiers niveaux pour ne pas brusquer les débutants.",
    "Sur la version web : si tu n'es pas connecté, le jeu te propose de créer un compte ou de te connecter (avec « Plus tard » et « Ne plus demander »)."
  ] },
  { v: "2026-12-15z", d: "15 décembre 2026", t: "Compte en ligne", l: [
    "Nouveau dans Plus : crée un compte avec un pseudo et un mot de passe pour sauvegarder ta partie en ligne et la retrouver sur tous tes appareils.",
    "Ta progression s'envoie toute seule (au plus une fois par minute, et quand tu quittes le jeu).",
    "Classement des Braves : record de raid, zones terminées et niveau de chaque joueur.",
    "Orya a ses décors HD : le parc intérieur et l'arène des épreuves."] },
  { v: "2026-12-15y", d: "15 décembre 2026", t: "Les pieds sur terre", l: [
    "Héros et ennemis se placent maintenant sur le sol des décors : plus personne ne flotte sur l'horizon.",
    "Les rangs du fond sont légèrement plus petits, pour donner de la profondeur au champ de bataille."] },
  { v: "2026-12-15x", d: "15 décembre 2026", t: "Liens de Noël et décors de Fyrath", l: [
    "Nouveau lien caché pour les héros de Noël. Indice : une tournée.",
    "Deux exemplaires du même héros ne cumulent plus les bonus d'un lien : seul le premier en profite.",
    "En combat, l'appui long sur un héros affiche maintenant ses liens actifs.",
    "Fyrath a ses décors HD : les coulées, les coulisses, et la scène du maestro réservée au combat final contre Daren et Vekar."] },
  { v: "2026-12-15w", d: "15 décembre 2026", t: "Liens : toutes les versions et des liens de groupe", l: [
    "Un lien suit maintenant le personnage, pas l'unité : toutes les versions d'un héros (Noël compris) partagent ses liens.",
    "Nouveaux liens de groupe : ils s'activent dès que deux membres combattent ensemble et se renforcent avec chaque membre en plus.",
    "Quatre nouveaux liens cachés sont à découvrir. Indices : une meute, un petit garçon courageux, une armure entretenue avec soin, et trois sièges à Orya."] },
  { v: "2026-12-15v", d: "15 décembre 2026", t: "Décors HD d'Eralith et de Velaris", l: [
    "Eralith : la cour ensoleillée du cloître Lucens, puis l'enclave souterraine en ruines où rôde le Krynn alpha.",
    "Velaris : le festin de la tribu, pour les dernières zones et le Grand Dévoreur.",
    "Un monde peut maintenant avoir un décor réservé à son combat final (bientôt : la scène du maestro sur Fyrath)."] },
  { v: "2026-12-15u", d: "15 décembre 2026", t: "Vignettes des donjons de mékhans", l: [
    "Les six donjons de mékhans élémentaires ont leur illustration : salle de lave, salle inondée, serre, salle des bobines, hall de lumière et salle d'ombre."] },
  { v: "2026-12-15t", d: "15 décembre 2026", t: "Le Krynn retrouve sa planète", l: [
    "Le Krynn alpha est maintenant le boss d'Eralith, comme dans le livre : il attend Kael dans l'enclave en ruines, avec ses chiens Krynn.",
    "Velaris : les chiens Krynn laissent la place aux miliciens de Qesh'taar, un peu trop zélés.",
    "Velaris a un nouveau boss : le Grand Dévoreur, chef de la tribu qui a failli manger Kael et Mira, en grand format HD.",
    "Velaris a son décor HD : le désert, l'épave et Qesh'taar sous les arches."] },
  { v: "2026-12-15s", d: "15 décembre 2026", t: "Effets de combat pour tous", l: [
    "Les nouveaux effets testés sur Kael s'appliquent maintenant à tous les héros : ruée avec rémanences, chiffres stylés, butin qui tombe au sol, secousses, sprites qui respirent et prennent leur élan.",
    "Chaque style de combat a son impact : croissant de lame pour les combattants, onde de choc pour les tireurs et stratèges, cercle magique pour les soigneurs et chanteurs.",
    "Le Brave Burst a maintenant son petit bandeau (plus discret que celui du Super Brave Burst, il ne ralentit pas le combat).",
    "Réglages → Effets de combat : « légers » revient aux anciens effets si ton téléphone rame.",
    "Vydos a ses décors HD : la banquise et le complexe gelé."] },
  { v: "2026-12-15r", d: "15 décembre 2026", t: "Quatre boss HD et un boss à deux phases", l: ["Nouveaux sprites HD : le Simulacre parfait, le Haut-Inquisiteur Caldren et le Héraut du Dominion (version définitive, mains enfin en place).", "Le Protocole du Seuil passe en phase 2 à mi-vie : nouveau sprite, ATK +25 %, DEF −15 %."] },
  { v: "2026-12-15q", d: "15 décembre 2026", t: "Liens cachés et rééquilibrage", l: [
    "Liens cachés : trois duos de héros se renforcent quand ils combattent ensemble (un ami compte aussi). À toi de les trouver ! Une fois découvert, le lien s'affiche dans la fiche des deux héros.",
    "Fléau : à 5★, le BB frappe toujours tous les ennemis, mais avec une puissance réduite (il dépassait les SBB). En échange, le SBB Fléau frappe plus fort.",
    "Sentinelle : la réduction des dégâts du SBB passe de 30-50 % à 20-35 %, et l'éveil 6★ donne ATK +30 % au lieu d'un bouclier. Cumulée avec la baisse d'ATK ennemie, elle rendait l'équipe presque invincible.",
    "Vanika : la réduction des dégâts de son SBB passe de 35-50 % à 25-40 %. Son jackpot ne change pas."
  ] },
  { v: "2026-12-15p", d: "15 décembre 2026", t: "Essai : les combats façon Brave Frontier", l: [
    "Essai sur Kael uniquement : dis-nous ce que tu en penses avant qu'on l'étende à tous les héros !",
    "Son SBB déclenche une coupure : écran assombri, bandeau diagonal à la couleur de son élément, buste et nom de l'attaque.",
    "Ses attaques : ruée avec images rémanentes, arcs de lame colorés par élément, chiffres de dégâts stylés, flash et secousse sur les critiques et les Sparks.",
    "Quand il achève un ennemi, le butin tombe au sol, rebondit puis file vers ton compteur.",
    "Son sprite respire, prend son élan avant la ruée et rebondit en revenant."
  ] },
  { v: "2026-12-15o", d: "15 décembre 2026", t: "Trois nouveaux boss HD", l: [
    "Le Traître du conseil a son grand format définitif : calme, souriant, la main sur le cœur… et la lame cachée derrière lui.",
    "Boss HD : le Colosse du RAG, appuyé sur son poing, canon chargé, attend la Meute au cœur du réacteur de Nyssara.",
    "Boss HD : le Noctis massacreur, lame-tronçonneuse au sol et faux levée, dans les cages du Cœur de l'Irkan."
  ] },
  { v: "2026-12-15l", d: "15 décembre 2026", t: "Nyssara en HD et les derniers boss", l: [
    "Deux nouveaux décors HD pour Nyssara : la grande terrasse d'Orsalis, entre les dômes bleus et la mer, puis le cœur du réacteur pour la zone du boss.",
    "Boss HD, version provisoire : le Traître du conseil (Orya divisée) et le Héraut du Dominion (la bataille du Dernier Soleil). Tous les ennemis du jeu ont maintenant leur sprite."
  ] },
  { v: "2026-12-15h", d: "15 décembre 2026", t: "Vanika porte chance, et deux boss HD", l: [
    "Vanika porte chance : son SBB « Garantie totale » déclenche un JACKPOT. Jusqu'à la fin du combat, les chances de recruter le boss et le butin du boss sont doublées, en plus de son bonus de butin habituel.",
    "Nouvelles illustrations de planètes : Orya divisée, la bataille du Dernier Soleil, Mal'tar, et l'acte IV.",
    "Boss HD : le Krynn alpha (Velaris) et Xethir dans le corps de Rhein (Mal'tar) ont leur nouveau grand format."
  ] },
  { v: "2026-12-15f", d: "15 décembre 2026", t: "Refonte des BB et SBB", l: [
    "Chaque héros a maintenant un style de compétence, affiché dans sa fiche et dans le Codex : Lame, Salve, Traque, Rempart, Sentinelle, Soin, Aube, Chant, Tactique, Lien, Brise-garde ou Fléau.",
    "Monocible : les Lames et les Traques frappent une seule cible beaucoup plus fort. En auto, elles visent le boss, sinon l'ennemi le plus solide.",
    "Nouveau : le bouclier. Il absorbe les coups avant les PV (bordure bleue sur la barre de vie, badge BOU).",
    "Nouveau : la baisse d'ATK ennemie, garantie, en plus de la baisse de DEF (ATK↓ au-dessus des ennemis).",
    "Nouveau : le sursis. Les SBB d'Alesha de Noël, Elya, Syntara et Sam permettent à toute l'équipe de survivre à un coup fatal pendant 1 tour (badge SUR).",
    "Les buffs de soutien (Chant) renforcent toute l'équipe sans attaquer : Alesha, Sil, Boulon, Rhein Solarn…",
    "Appui long en combat : la fiche affiche enfin les buffs en cours et les baisses de stats ennemies avec leur durée."
  ] },
  { v: "2026-12-15e", d: "15 décembre 2026", t: "Les actes, le butin et Vanika", l: [
    "Nyssara passe avant Fyrath : l'acte I se termine avec Vekar. L'acte II se termine avec la mort d'Elya.",
    "L'acte III se termine avec la chute de Xethir… et l'arrivée du Rhein totalitaire. C'est la Meute qui accompagne Kael pendant cet acte.",
    "Nouvelles images HD pour le Colosse de la ruelle et le Gardien du vide.",
    "En combat, reste appuyé sur un héros ou un ennemi pour voir ses statistiques, ses bonus et ses altérations.",
    "Équilibrage : comme les zones ont plus de vagues, les crédits, éclats, héros et mékhans laissés par chaque ennemi sont réduits d'autant. Un combat rapporte autant qu'avant, pas plus.",
    "Vanika a enfin son propre kit : son BB pose un coffre-bouclier (dégâts reçus réduits, DEF en hausse), son SBB y ajoute une régénération. Et c'est le seul héros qui augmente les chances de butin : ×1,3, puis ×1,4 à 5★ et ×1,5 à 6★ (un boss à 4 % passe à 6 %).",
    "Nouveaux sprites pour les ennemis de la bataille du Dernier Soleil : Pilote du Dominion, Drone d'abordage et Tourelle d'abordage.",
    "Nouveaux sprites pour les ennemis d'Orya divisée : Aurens dissident, Agent du Dominion, Drone de quarantaine et Sentinelle Auralis."
  ] },
  { v: "2026-12-15c", d: "15 décembre 2026", t: "Corrections", l: [
    "Nouvelle option Réglages → Animations : « toujours » force les animations (invocation, évolution…) même si ton appareil demande moins de mouvement. C'était la cause des animations absentes chez certains.",
    "Sur iPhone et iPad, un avertissement explique comment ne pas perdre ta sauvegarde.",
    "Classement du raid : un message clair quand ton score ne peut pas être envoyé depuis cette version."
  ] },
  { v: "2026-12-15b", d: "15 décembre 2026", t: "L'histoire suit enfin les livres", l: [
    "La campagne est découpée en trois actes, chacun avec son guide : Syntara, Elya, puis Rhein le rescapé. L'acte IV arrive bientôt.",
    "Aurora s'appelle désormais Orya. Le secteur 82 devient « L'Empire des Cendres » : l'Éclipse, l'offensive de Xethir… et la mort d'Elya.",
    "Deux nouveaux mondes dans l'acte III : Orya divisée et La bataille du Dernier Soleil. Le dernier monde devient Mal'tar, la planète de Kael.",
    "Les combats grandissent avec l'histoire : 3, 4 puis 5 vagues par zone. Les zones de boss sont de vrais parcours de 6 à 9 vagues, avec un lieutenant toutes les 3 vagues.",
    "Elya et Rhein, le pantin désarticulé, ne s'invoquent plus : ils peuvent rejoindre la Meute après le combat de la mort d'Elya. Si tu as déjà Elya, tu la gardes.",
    "Si tu avais déjà terminé l'ancien dernier monde, les deux nouveaux mondes s'ouvrent à toi."
  ] },
  { v: "2026-12-15a", d: "15 décembre 2026", t: "Les mékhans changent de couleur", l: [
    "Les mékhans de fusion existent maintenant dans les six éléments, avec de nouveaux sprites : d'exercice (1★), d'élite (3★) et dorés (5★).",
    "Fusionné avec une unité du même élément, un mékhan rapporte 50 % d'expérience en plus : choisis-les bien !",
    "Six nouveaux donjons de mékhans, un par élément, pour farmer pile l'élément de tes héros. La Salle des mékhans classique donne tous les éléments au hasard."
  ] },
  { v: "2026-12-12a", d: "12 décembre 2026", t: "Vanika, la banque honnête", l: [
    "Nouveau héros de bêta-testeur : Vanika (Lumière, 3★ à 6★, défenseur).",
    "Dans une autre réalité, Zulech n'a jamais pris son fauteuil : petit, debout et honnête, il prête, protège et tient parole.",
    "Son histoire est à lire dans le Codex.",
    "Veyne, héroïne de départ, a enfin ses formes évoluées : lame du désordre (4★), la Régicide (5★) et le Chaos souriant (6★).",
    "Version GitHub : ajout d'un compteur de visites anonyme (GoatCounter), sans cookie ni donnée personnelle."
  ] },
  { v: "2026-12-11k", d: "11 décembre 2026", t: "Les mondes ont leur musique", l: [
    "« Glacial Bell Loop » accompagne désormais les combats sur la planète gelée de Vydos.",
    "« The Sacred Stand » résonne dans les cloîtres d'Eralith.",
    "Sur Fyrath, « Magma Front » gronde en deux versions, tirées au hasard.",
    "Les combats de Nyssara filent sur « Mediterranean Dash ».",
    "La station d'Aurora se défend sur « Orbal's Defense ».",
    "Au-delà du Voile, « Cosmic Ostinato » accompagne la route vers le trône de Xethir."] },
  { v: "2026-12-11i", d: "11 décembre 2026", t: "Vekar et Xethir ont leur thème", l: [
    "Vekar, le Monstre chantant, mène désormais la danse sur « The Boss's Waltz ».",
    "Face à Xethir, deux thèmes peuvent retentir : « The Final Ostinato », épique, ou « The Final Omen », plus sombre."] },
  { v: "2026-12-11h", d: "11 décembre 2026", t: "Morn'zaar a sa musique", l: [
    "« Neon Rain Showdown » accompagne désormais les combats de Morn'zaar, des strates et du secteur 82 (deux versions, tirées au hasard)."] },
  { v: "2026-12-11g", d: "11 décembre 2026", t: "Réglages du son", l: [
    "Nouveau : deux curseurs de volume dans les réglages, un pour la musique et un pour les bruitages.",
    "La fanfare de victoire se joue maintenant jusqu'au bout avant le retour de la musique des menus."] },
  { v: "2026-12-11f", d: "11 décembre 2026", t: "Le jeu a sa musique !", l: [
    "Premiers morceaux : « Rising Motif » pour les menus, « Base Camp Warmth » dans la Tanière, deux versions de « Blade of Dawn » en combat, deux versions de « Final Stand » contre les boss, et « The Sleigh's Bright Path » pour Noël.",
    "Les mondes ont désormais leur planète dans l'onglet Histoire, les donjons leur vignette, et Morn'zaar et les strates leurs décors en haute définition.",
    "Le Caillou 6★ a enfin les deux yeux devant sa galaxie.",
    "Pas de son ? Vérifie Réglages → Musique."] },
  { v: "2026-12-11e", d: "11 décembre 2026", t: "Un état par élément", l: [
    "Chaque élément a maintenant son propre état : Brasier brûle, Sylve corrompt, Foudre paralyse, Marée gèle (le gelé passe son tour), Lucens aveugle (30 % de coups ratés), Umbrens fragilise (+25 % de dégâts subis).",
    "Valable pour tes héros comme pour les ennemis : méfie-toi des Umbrens et des Lucens d'en face.",
    "Les boss résistent une fois sur deux au gel et à la paralysie."] },
  { v: "2026-12-11d", d: "11 décembre 2026", t: "Des versions vraiment différentes", l: [
    "Kael, Mira, Alesha et Grelot de Noël, ainsi que Rhein le pantin, ont désormais leurs propres effets de BB et SBB, distincts de leur version de base.",
    "Kael de Noël soigne et recharge les jauges, Mira de Noël paralyse, Alesha de Noël galvanise l'équipe, Grelot de Noël partage sa bûche, Rhein le pantin corrompt et affaiblit.",
    "Invocation : l'intro montre les héros dans leur forme 4★, celle que tu reçois. Écran d'accueil et noms plus lisibles."] },
  { v: "2026-12-11c", d: "11 décembre 2026", t: "Nouveaux héros, mondes agrandis et boss", l: [
    "Six nouveaux héros : Brune, Vaer'Khan, Orvel, Écrou, et pour Noël Boulon et Frimas. Darel et Père Néon gagnent leurs formes supérieures.",
    "Les mondes s'agrandissent : 6, 8 puis 10 zones selon la difficulté. Ta progression est conservée.",
    "La dernière zone de chaque monde est un vrai combat de boss, en un seul round, contre un monstre bien plus costaud.",
    "Zulech, Sorn, Vekar et Xethir ne s'invoquent plus : bats leur boss pour qu'ils rejoignent la Meute (garanti au bout de 20 victoires). Ceux qui les ont déjà les gardent.",
    "Rééquilibrage : ennemis plus solides en milieu et fin de campagne, montée de niveau plus lente.",
    "Raid : cinq nouveaux paliers, jusqu'à 20 millions de dégâts.",
    "Onglet Unités : nouveau tri « Personnage » pour repérer doublons et lignées.",
    "Corrections : sprites plus nets en combat (fin du « tearing »), amis affichés à leur vrai rang, fenêtres centrées sur grand écran.",
    "Veyne remplace Vekar parmi les héros de départ."] },
  { v: "2026-12-11a", d: "11 décembre 2026", t: "Le raid", l: [
    "Nouveau raid : le Destructeur ranimé par le Râle. Il ne meurt jamais, frappe de plus en plus fort : fais un maximum de dégâts.",
    "Classement des Braves (top 5) et paliers de récompenses."] }
];
function patchSheet(all) {
  const seen = S.pv, list = all ? PATCH : PATCH.slice(0, Math.max(1, PATCH.findIndex(p => p.v === seen) < 0 ? 1 : PATCH.findIndex(p => p.v === seen)));
  modal(`<h2 class="f">Quoi de neuf ?</h2>${list.map(p => `<div class="sec">${esc(p.d)} · ${esc(p.t)}</div><ul class="patch">${p.l.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`).join("")}<div class="btns"><button class="gold" data-a="close">Au combat !</button></div>`);
  S.pv = PATCH[0].v; save();
}
const SCRIPTED = new Set(["morn", "strates", "fyrath"]);
const BZ = W => W.zones.length - 1;
const zLv = (W, zi) => { const i = WORLDS.indexOf(W), nx = WORLDS[i + 1] ? WORLDS[i + 1].lv : W.lv + 14, span = Math.max(3, nx - W.lv - 1); return W.lv + Math.round(zi * span / Math.max(1, BZ(W))); };
// Les combats grandissent avec l'histoire : 3, 4 puis 5 vagues par zone ; la zone de boss est un long parcours
// (6, 8 puis 9 vagues) avec un lieutenant toutes les 3 vagues et le boss à la dernière.
const nWaves = (wid, zi) => { if (wid === "dj-raid" || wid === "dj-rale" || wid === "dj-mann") return 1; if (wid === "dj-tour") return tourMod(zi).k === "nombre" ? 3 : 2; if (isDj(wid)) return 3; const W = WORLDS.find(w => w.id === wid); if (!W || SCRIPTED.has(wid)) return 3; const a = W.act || 1; return zi === BZ(W) ? [6, 8, 9][a - 1] : 2 + a; };
const isBossZ = (wid, zi) => { if (isDj(wid)) return false; const W = WORLDS.find(w => w.id === wid); return !!W && zi === BZ(W); };
const getW = w => w === "dj-mann" ? MANNW : w === "dj-raid" ? RAIDW : w === "dj-tour" ? TOURW : w === "dj-rale" ? RALEW : w === "dj-noel" ? NOELDJ : w === "dj-faille" ? failleW() : w === "dj-parade" ? PARADE : isDj(w) ? DONJONS.find(d => d.id === w) : WORLDS.find(v => v.id === w);
const dayIdx = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
const isWeekend = () => [0, 6].includes(new Date().getDay());
const eventDj = () => DONJONS[dayIdx() % DONJONS.length].id; // donjon à butin ×2 du jour
const DJREW = {
  "dj-mann": () => "10 tours · aucune récompense · il ne riposte pas",
  "dj-noel": t => [1, 2, 3, 5][t] + " à " + [2, 4, 6, 10][t] + " Flocons par ennemi" + (t === 3 ? " · boss : le Père Néon (4 % de chances qu'il te rejoigne, garanti à la 25ᵉ victoire)" : ""),
  "dj-parade": () => "Mékhans dorés en masse",
  "dj-faille": () => "Gemmes, Larmes, Éclats · héros rares de l'élément",
  "dj-tour": t => tourMod(t).n + " · " + tourMod(t).d + " · " + tourNihil(t) + " Nihil",
  "dj-rale": t => ["Rythme fixe : il charge tous les 3 tours", "Rythme irrégulier, et il ment parfois", "Rythme imprévisible, il ment souvent, il frappe fort"][t] + " · sans relance · " + [2, 3, 5][t] + " Larmes, " + [6, 9, 13][t] + " Éclats, " + [2, 4, 6][t] + " gemmes par victoire",
  "dj-xp": t => ["Mékhans d'exercice", "Mékhans d'exercice, rares d'élite", "Mékhans d'élite", "Mékhans d'élite, dorés très rares", "Mékhans d'élite, dorés rares"][t],
  ...Object.fromEntries([..."FETDLO"].map(e => ["dj-xp-" + e, t => ["Mékhans d'exercice", "Mékhans d'exercice, rares d'élite", "Mékhans d'élite", "Mékhans d'élite, dorés très rares", "Mékhans d'élite, dorés rares"][t] + " de l'élément"])),
  "dj-or": t => "Zels ×" + [2, 3, 4, 6, 8][t],
  "dj-eclats": t => (t + 2) + " à " + (t + 4) + " éclats par victoire" + (t >= 3 ? " · Larmes" : ""),
  ...Object.fromEntries([..."FETDLO"].map(e => ["dj-eclats-" + e, t => (t + 1) + " à " + (t + 3) + " éclats de l'élément par victoire" + (t >= 3 ? " · Larmes" : "")])),
  "dj-larmes": t => ["1 à 2", "2 à 3", "3 à 5", "5 à 7", "7 à 10"][t] + " Larmes par victoire"
};
const DEF = {}; UNITS.forEach(u => DEF[u.id] = u); FODDER.forEach(u => DEF[u.id] = u);
const SM = [0, 1, 1.3, 1.7, 2.2, 2.9, 3.8], CAP = [0, 20, 30, 40, 60, 80, 100];
const TIER = ["", "Éveil", "Ferveur", "Ascension", "Zénith", "Héritage", "Dernier Soleil"];
const ADV = { F: "T", T: "D", D: "E", E: "F", L: "O", O: "L" };
const STN = { burn: "Brûlure", pois: "Corruption", para: "Paralysie", atkd: "Affaibli", gel: "Gel", blind: "Aveuglement", frag: "Fragilité" };
const STS = { burn: "BRÛ", pois: "COR", para: "PAR", atkd: "AFF", gel: "GEL", blind: "AVG", frag: "FRA" };
const STEL = { F: "burn", T: "pois", D: "para", E: "gel", L: "blind", O: "frag" }; // un état par élément
const GEM_LV = 113;
const SPR_RES = 2; // les sprites illustrés sont stockés en double résolution // niveau ennemi du dernier stage
const EVO_SH = [0, 1, 2, 4, 6, 10], EVO_LA = [0, 0, 0, 0, 1, 3], EVO_Z = [0, 300, 1200, 4000, 10000, 25000];

// ================= Sauvegarde =================
const KEY = "hds-braves-v1";
let S;
function fresh() { return { lock: {}, tsel: 0, teams: [[], [], [], []], mus: true, en: { v: 50, t: Date.now() }, ev: { flo: 0, adv: {}, shop: {} }, tan: { rooms: {}, t: {}, acc: {}, keys: 1 }, res: { fer: 50, comp: 0 }, st: {}, q: { day: "", list: [], bonus: false }, ach: {}, havre: { forge: { l: 1, t: Date.now() }, sanct: { l: 1, t: Date.now(), acc: 0 }, table: { l: 1, t: Date.now() }, keys: 1 }, faille: null, v: 1, gems: 0, zel: 5000, lp: 0, lvl: 1, xp: 0, units: [], squad: [], mats: { F: 0, E: 0, T: 0, D: 0, L: 0, O: 0, larme: 0 }, clr: {}, seen: {}, uid: 1, day: "", sfx: true, started: false, pulls: 0, wins: 0 }; }
function load() { try { const t = localStorage.getItem(KEY); if (t) { S = Object.assign(fresh(), JSON.parse(t)); migrate(); try { save(); } catch (e) {} return; } } catch (e) {} S = fresh(); }
function migrate() { // Jared (79) fusionné dans Kael (1)
  S.units.forEach(u => { if (u.id === 79) u.id = 1; }); if (S.seen[79]) { S.seen[1] = 1; delete S.seen[79]; } if (S.maxs && S.maxs[79]) { S.maxs[1] = Math.max(S.maxs[1] || 0, S.maxs[79]); delete S.maxs[79]; }
  S.units = S.units.filter(u => DEF[u.id]); S.squad = S.squad.filter(uid => S.units.some(u => u.u === uid));
  S.lock = S.lock || {}; S.tsel = S.tsel || 0; S.teams = S.teams || [S.squad.slice(), [], [], []]; S.teams = S.teams.map(t => (t || []).filter(uid => S.units.some(u => u.u === uid))); while (S.teams.length < NTEAMS) S.teams.push([]);
  (S.eq || []).forEach(it => { if (it.on && !S.units.some(u => u.u === it.on)) it.on = 0; }); }
const NTEAMS = 4;
// Une unité est protégée si elle est verrouillée ou dans une des équipes : ni fusion, ni vente, ni doublon d'évolution
const inTeam = uid => S.squad.includes(uid) || (S.teams || []).some(t => t.includes(uid)), prot = uid => !!(S.lock && S.lock[uid]) || inTeam(uid);
const teamArr = i => i === S.tsel ? S.squad : S.teams[i];
function save() { try { if (S.teams) S.teams[S.tsel || 0] = S.squad.slice(); localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} CLOUD_DIRTY = 1; }
// Vanika, la banque honnête : le seul héros qui augmente les chances de butin (s'il est dans l'équipe)
const VANIKA_LOOT = { 3: 1.3, 4: 1.3, 5: 1.4, 6: 1.5 };
// Pomme, la nuit blanche : le seul héros qui augmente l'XP gagnée par l'équipe
const POMME_XP = { 3: 1.2, 4: 1.2, 5: 1.3, 6: 1.4 };
const xpMul = party => Math.max(1, ...party.filter(u => u && u.id === 125).map(u => POMME_XP[u.s] || 1.2));
const lootMul = party => Math.max(1, ...party.filter(u => u && u.id === 124).map(u => VANIKA_LOOT[u.s] || 1.3));
const animCls = () => document.documentElement.classList.toggle("forceanim", S.anim === "on");
const MK = (t, el) => { const e = el || "FETDLO"[Math.floor(Math.random() * 6)], b = { 1: "T", 2: "D", 3: "L" }[t]; return e === b ? "m" + t : "m" + t + e; };
function addUnit(id, s, lvl) { const d = DEF[id]; const u = { u: S.uid++, id, s: s || d.r, lvl: lvl || 1, xp: 0 }; S.units.push(u); if (!d.fodder) { S.seen[id] = 1; reach(id, u.s); } return u; }
function reach(id, s) { try { animCls(); } catch (e) {}
// iPhone / iPad : dans le cadre de l'artefact ou un navigateur intégré, Safari efface souvent la sauvegarde
try {
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let ok = true; try { localStorage.setItem("hds-t", "1"); ok = localStorage.getItem("hds-t") === "1"; localStorage.removeItem("hds-t"); } catch (e) { ok = false; }
  const framed = (() => { try { return window.top !== window; } catch (e) { return true; } })();
  if ((ios && framed) || !ok) setTimeout(() => modal(`<h2 class="f">Attention à ta progression</h2><p>${ok ? "Sur iPhone et iPad, cette version du jeu peut perdre ta sauvegarde quand tu la fermes." : "Ton navigateur bloque l'enregistrement : ta progression ne sera pas gardée ici."}</p><p>Pour jouer sans rien perdre, ouvre le jeu dans <b>Safari</b> à l'adresse <b>alkatomas.github.io/braves-du-voile</b>, puis touche Partager → « Sur l'écran d'accueil ». Et pense à <b>Réglages → Exporter la sauvegarde</b> de temps en temps.</p><div class="btns"><button class="gold" data-a="export">Exporter maintenant</button><button class="ghost" data-a="close">J'ai compris</button></div>`), 1500);
} catch (e) {}
S.maxs = S.maxs || {}; if (!S.maxs[id] || S.maxs[id] < s) S.maxs[id] = s; }
const byUid = uid => S.units.find(u => u.u === uid);

// ================= Règles =================
function st(u) { const d = DEF[u.id], R = ROLES[d.role]; const k = SM[u.s] * (0.85 + 0.05 * (d.pw || d.r)) * (1 + 1.5 * (u.lvl - 1) / Math.max(1, CAP[u.s] - 1)); return { hp: Math.round(R.hp * k), atk: Math.round(R.atk * k), def: Math.round(R.def * k), rec: Math.round(R.rec * k) }; }
function xpNeed(u) { return Math.round(10 * Math.pow(u.lvl, 1.45) * (1 + 0.15 * u.s)); }
function gainXp(u, x) { if (DEF[u.id].fodder) return 0; let ups = 0; u.xp += x; while (u.lvl < CAP[u.s] && u.xp >= xpNeed(u)) { u.xp -= xpNeed(u); u.lvl++; ups++; } if (u.lvl >= CAP[u.s]) u.xp = 0; return ups; }
function uname(u) { const d = DEF[u.id]; return (d.forms && d.forms[u.s]) || d.n; }
function bbCost(d, s) { return Math.round(ROLES[d.role].bc * (1 + 0.04 * s)); }
const LSK = { mono: 0.3, rainbow: 0.2, conv: 0.5, all: 0.6, tbc: [0, 0, 0, 0, 0, 1, 1], spark: 2.4, bc: 0.4, bcCap: 0.3, ovhBC: 7 };
function lsOf(d, s) {
  const t = [0, 10, 15, 20, 30, 40, 50][s];
  switch (d.role) {
    // Rééquilibrage du 20/12 : chaque type de chef a sa mécanique (valeurs dans LSK)
    case "ATK": return { txt: `ATK +${t + 10} % pour les unités ${EL[d.el].n}. Équipe 100 % ${EL[d.el].n} (ami compris) : dégâts +${Math.round(LSK.mono * 100)} %`, atk: { el: d.el, v: (t + 10) / 100 }, mono: d.el };
    case "DEF": return { txt: `PV et DEF +${t} % pour toute l'équipe, et chacun gagne ${Math.round(t * LSK.conv)} % de sa DEF en ATK`, hp: t / 100, def: t / 100, conv: t * LSK.conv / 100 };
    case "SOIN": return { txt: `REC +${t} %, régénère ${Math.round(t / 5)} % des PV par tour. Les soins en trop remplissent la jauge BB`, rec: t / 100, regen: t / 500, ovh: t / 50 };
    case "EQU": return { txt: `Toutes les stats +${Math.round(t * LSK.all)} %${s >= 5 ? ", jauge BB +" + LSK.tbc[s] + " par tour" : ""}`, all: t * LSK.all / 100, tbc: LSK.tbc[s] || 0 };
    case "BRK": return { txt: `Dégâts de Spark +${Math.round(t * LSK.spark)} % (bonus de Spark plafonnés à +${SPARK_CAP * 100} %, +${RAID_SPARK_CAP * 100} % dans le raid), gain de BC +${Math.round(t * LSK.bc)} %`, spark: t * LSK.spark / 100, bc: t * LSK.bc / 100 };
  }
}
// ================= BB et SBB : kits (refonte du 15/12/2026) =================
// Chaque héros a un « style » de compétence, indépendant de son rôle (qui fixe ses stats).
// Briques : dégâts (zone ou monocible), buffs d'équipe (atk, def, crit, mit, regen, bcf, spark),
// bouclier qui absorbe (shd, en % des PV max de chacun), sursis (ange : survit à un coup fatal),
// baisses de stats ennemies garanties (atkr : ATK -X %, defd : DEF -X %) et altérations par chance.
const STYLE = {
  lame: "Lame", salve: "Salve", traque: "Traque", rempart: "Rempart", sentinelle: "Sentinelle",
  soin: "Soin", aube: "Aube", chant: "Chant", tactique: "Tactique", lien: "Lien", brise: "Brise-garde", fleau: "Fléau"
};
const STYLE_D = {
  lame: "Frappe une seule cible, très fort", salve: "Frappe tous les ennemis et renforce l'attaque", traque: "Frappe une cible et l'affaiblit",
  rempart: "Pose un bouclier qui absorbe les coups", sentinelle: "Affaiblit l'attaque ennemie et protège", soin: "Soigne et régénère",
  aube: "Soigne et pose un bouclier", chant: "Renforce toute l'équipe", tactique: "Frappe et renforce attaque et défense",
  lien: "Frappe, renforce et protège", brise: "Brise la défense et l'attaque de tous les ennemis", fleau: "Inflige des altérations"
};
// style de chaque héros (sinon : selon le rôle)
const KIT = {
  1: "lame", 8: "traque", 12: "salve", 20: "salve", 23: "salve", 25: "traque", 27: "lame", 28: "lame", 32: "salve", 36: "salve", 41: "lame", 42: "traque",
  51: "lame", 55: "salve", 59: "traque", 61: "salve", 64: "lame", 70: "traque", 81: "salve", 85: "traque", 86: "lame", 87: "salve", 92: "lame", 97: "traque",
  109: "salve", 110: "chant", 114: "traque", 120: "lame", 123: "salve",
  3: "rempart", 6: "sentinelle", 13: "rempart", 19: "rempart", 24: "rempart", 26: "sentinelle", 34: "sentinelle", 44: "rempart", 53: "rempart", 57: "sentinelle",
  62: "rempart", 74: "sentinelle", 77: "sentinelle", 78: "rempart", 83: "sentinelle", 88: "rempart", 90: "rempart", 96: "rempart", 99: "sentinelle",
  101: "sentinelle", 106: "sentinelle", 107: "rempart", 122: "rempart", 124: "rempart", 125: "traque", 126: "soin", 127: "aube", 128: "chant", 129: "rempart", 130: "lame",
  5: "soin", 14: "chant", 16: "soin", 17: "aube", 29: "soin", 33: "chant", 37: "aube", 43: "soin", 49: "aube", 52: "soin", 58: "soin", 66: "aube", 68: "soin",
  75: "chant", 82: "soin", 89: "aube", 98: "aube", 104: "aube", 112: "aube", 113: "chant", 119: "chant",
  4: "tactique", 15: "lien", 18: "tactique", 21: "lien", 31: "tactique", 39: "lien", 40: "chant", 45: "tactique", 48: "tactique", 50: "lien", 54: "tactique",
  60: "tactique", 63: "brise", 69: "chant", 71: "chant", 73: "traque", 76: "traque", 91: "chant", 94: "lien", 100: "lien", 103: "tactique", 105: "lien",
  115: "traque", 118: "brise",
  2: "fleau", 7: "brise", 9: "fleau", 10: "chant", 11: "fleau", 22: "traque", 30: "fleau", 35: "traque", 38: "brise", 46: "brise", 47: "fleau", 56: "fleau",
  65: "fleau", 67: "brise", 72: "brise", 80: "traque", 84: "brise", 93: "fleau", 95: "brise", 102: "fleau", 108: "traque", 111: "brise", 116: "brise",
  117: "brise", 121: "fleau"
};
const ROLE_KIT = { ATK: "salve", DEF: "rempart", SOIN: "soin", EQU: "tactique", BRK: "fleau" };
const kitOf = d => KIT[d.id] || ROLE_KIT[d.role];
// Sursis : le SBB permet à toute l'équipe de survivre à un coup fatal pendant 1 tour
const ANGE = new Set([112, 3, 5, 13, 126]);
// Kits de base. g : puissance selon les étoiles, V : valeur qui monte avec les étoiles (plafonnée), t : durée, hb : coups en plus, stt : altération de l'élément
const KITS = {
  lame: (sb, { g, V, t, hb }) => sb ? { dmg: { aoe: 0, m: 9.5 * g, h: 8 + hb }, buf: { atk: [V(0.5), t] } } : { dmg: { aoe: 0, m: 5 * g, h: 5 + hb }, buf: { crit: [V(0.2, 0.45), t] } },
  salve: (sb, { g, V, t, hb }) => sb ? { dmg: { aoe: 1, m: 5.2 * g, h: 6 + hb }, buf: { atk: [V(0.6), t] } } : { dmg: { aoe: 1, m: 2.8 * g, h: 4 + hb }, buf: { atk: [V(0.3), t] } },
  traque: (sb, { g, V, t, hb }) => sb ? { dmg: { aoe: 0, m: 8 * g, h: 7 + hb }, deb: { defd: [V(0.45, 0.7), 3], atkr: [V(0.35, 0.55), 3] }, buf: { spark: [V(0.4), t] } } : { dmg: { aoe: 0, m: 4.2 * g, h: 4 + hb }, deb: { defd: [V(0.3, 0.55), 2], atkr: [V(0.2, 0.4), 2] } },
  rempart: (sb, { g, V, t, hb }) => sb ? { dmg: { aoe: 1, m: 2.2 * g, h: 3 + hb }, buf: { shd: [V(0.3, 0.55), t], def: [V(0.6), t] } } : { dmg: { aoe: 1, m: 1.3 * g, h: 2 + hb }, buf: { shd: [V(0.15, 0.3), t], def: [V(0.3), t] } },
  sentinelle: (sb, { g, V, t, hb }) => sb ? { dmg: { aoe: 1, m: 2.4 * g, h: 3 + hb }, deb: { atkr: [V(0.4, 0.6), 3] }, buf: { mit: [V(0.2, 0.35), t], def: [V(0.6), t] } } : { dmg: { aoe: 1, m: 1.5 * g, h: 2 + hb }, deb: { atkr: [V(0.25, 0.45), 2] }, buf: { def: [V(0.4), t] } },
  soin: (sb, { g, V, t }) => sb ? { heal: [0.9 * g, 0.25], cure: 1, buf: { regen: [V(0.08, 0.15), t], bcf: [3, t] } } : { heal: [0.6 * g, 0.12], buf: { regen: [V(0.05, 0.1), t] } },
  aube: (sb, { g, V, t }) => sb ? { heal: [0.75 * g, 0.2], cure: 1, buf: { shd: [V(0.25, 0.45), t], regen: [V(0.05, 0.1), t] } } : { heal: [0.45 * g, 0.08], buf: { shd: [V(0.12, 0.25), t] } },
  chant: (sb, { V, t }) => sb ? { buf: { atk: [V(0.5), t], crit: [V(0.25, 0.4), t], spark: [V(0.25), t], bcf: [3, t] }, bcGain: 4 } : { buf: { atk: [V(0.3), t], crit: [V(0.12, 0.25), t] }, bcGain: 2 },
  tactique: (sb, { g, V, t, hb }) => sb ? { dmg: { aoe: 1, m: 3.8 * g, h: 5 + hb }, buf: { atk: [V(0.5), t], def: [V(0.5), t], bcf: [2, t] } } : { dmg: { aoe: 1, m: 2.1 * g, h: 3 + hb }, buf: { atk: [V(0.3), t], def: [V(0.3), t] } },
  lien: (sb, { g, V, t, hb }) => sb ? { dmg: { aoe: 1, m: 3 * g, h: 4 + hb }, buf: { atk: [V(0.45), t], shd: [V(0.22, 0.4), t], bcf: [2, t] } } : { dmg: { aoe: 1, m: 1.8 * g, h: 3 + hb }, buf: { atk: [V(0.25), t], shd: [V(0.1, 0.2), t] } },
  brise: (sb, { g, V, t, hb }) => sb ? { dmg: { aoe: 1, m: 3.6 * g, h: 6 + hb }, deb: { defd: [V(0.4, 0.6), 3], atkr: [V(0.35, 0.55), 3] }, buf: { spark: [V(0.5), t] } } : { dmg: { aoe: 1, m: 2.4 * g, h: 4 + hb }, deb: { defd: [V(0.25, 0.5), 2], atkr: [V(0.2, 0.4), 2] } },
  fleau: (sb, { g, V, t, hb, stt }) => sb ? { dmg: { aoe: 1, m: 4.6 * g, h: 6 + hb }, deb: { [stt]: [V(0.5, 0.85), 2], defd: [V(0.35, 0.6), 2] }, buf: { spark: [V(0.6), t] } } : { dmg: { aoe: 0, m: 3.8 * g, h: 5 + hb }, deb: { [stt]: [V(0.4, 0.75), 2], defd: [V(0.3, 0.55), 2] } }
};
// Effets débloqués avec les étoiles, par style
const BBUNL = {
  lame: { bb: [[3, "Cible : DEF -25 %", f => (f.deb = f.deb || {}).defd = [0.25, 2]], [5, "Jauge BB +4 pour toute l'équipe", f => f.bcGain = 4]], sbb: [[6, "Éveil : critiques +35 %", (f, t) => f.buf.crit = [0.35, t]]] },
  salve: { bb: [[3, "Critiques +20 %", (f, t) => f.buf.crit = [0.2, t]], [5, "Jauge BB +4 pour toute l'équipe", f => f.bcGain = 4]], sbb: [[6, "Éveil : critiques +30 %", (f, t) => f.buf.crit = [0.3, t]]] },
  traque: { bb: [[3, "Dégâts de Spark +30 %", (f, t) => f.buf.spark = [0.3, t]], [5, "Inflige l'altération de son élément", (f, t, stt) => f.deb[stt] = [0.5, 2]]], sbb: [[6, "Éveil : critiques +30 %", (f, t) => f.buf.crit = [0.3, t]]] },
  rempart: { bb: [[3, "Régénération 3 %/tour", (f, t) => f.buf.regen = [0.03, t]], [5, "Dégâts reçus -15 %", (f, t) => f.buf.mit = [0.15, t]]], sbb: [[6, "Éveil : ATK de l'équipe +40 %", (f, t) => f.buf.atk = [0.4, t]]] },
  sentinelle: { bb: [[3, "Dégâts reçus -15 %", (f, t) => f.buf.mit = [0.15, t]], [5, "Régénération 3 %/tour", (f, t) => f.buf.regen = [0.03, t]]], sbb: [[6, "Éveil : ATK de l'équipe +30 %", (f, t) => f.buf.atk = [0.3, t]]] },
  soin: { bb: [[3, "Purifie les altérations", f => f.cure = 1], [5, "DEF de l'équipe +30 %", (f, t) => f.buf.def = [0.3, t]]], sbb: [[6, "Éveil : ATK de l'équipe +40 %", (f, t) => f.buf.atk = [0.4, t]]] },
  aube: { bb: [[3, "Purifie les altérations", f => f.cure = 1], [5, "Dégâts reçus -15 %", (f, t) => f.buf.mit = [0.15, t]]], sbb: [[6, "Éveil : critiques +25 %", (f, t) => f.buf.crit = [0.25, t]]] },
  chant: { bb: [[3, "DEF de l'équipe +30 %", (f, t) => f.buf.def = [0.3, t]], [5, "Jauge BB +1 par tour", (f, t) => f.buf.bcf = [1, t]]], sbb: [[6, "Éveil : dégâts reçus -25 %", (f, t) => f.buf.mit = [0.25, t]]] },
  tactique: { bb: [[3, "Critiques +15 %", (f, t) => f.buf.crit = [0.15, t]], [5, "Jauge BB +1 par tour", (f, t) => f.buf.bcf = [1, t]]], sbb: [[6, "Éveil : critiques +25 %", (f, t) => f.buf.crit = [0.25, t]]] },
  lien: { bb: [[3, "DEF de l'équipe +30 %", (f, t) => f.buf.def = [0.3, t]], [5, "Jauge BB +1 par tour", (f, t) => f.buf.bcf = [1, t]]], sbb: [[6, "Éveil : critiques +25 %", (f, t) => f.buf.crit = [0.25, t]]] },
  brise: { bb: [[3, "Dégâts de Spark +30 %", (f, t) => f.buf.spark = [0.3, t]], [5, "Inflige l'altération de son élément", (f, t, stt) => f.deb[stt] = [0.4, 2]]], sbb: [[6, "Éveil : critiques +25 %", (f, t) => f.buf.crit = [0.25, t]]] },
  fleau: { bb: [[3, "Dégâts de Spark +30 %", (f, t) => f.buf.spark = [0.3, t]], [5, "Frappe tous les ennemis (puissance réduite)", f => { f.dmg.aoe = 1; f.dmg.m *= 0.6; }]], sbb: [[6, "Éveil : critiques +25 %", (f, t) => f.buf.crit = [0.25, t]]] }
};
// Retouches propres à certains héros (dont les versions alternatives : leurs BB/SBB ne copient pas ceux du personnage de base)
const VARK = {
  110: (f, sb, { g }) => { if (sb) { f.dmg = { aoe: 0, m: 6 * g, h: 8 }; f.heal = [0.4 * g, 0.1]; f.bcGain = 6; } else f.heal = [0.3 * g, 0.06]; }, // Kael de Noël : il distribue
  111: (f, sb, { V, stt }) => { delete f.deb[stt]; f.deb.para = [V(0.4, 0.7), 2]; if (sb) f.buf.mit = [V(0.3, 0.5), 3]; }, // Mira de Noël : le cadeau assomme tout le monde
  112: (f, sb, { V, t }) => { if (sb) f.buf.atk = [V(0.4), t]; else f.bcGain = 3; }, // Alesha de Noël : le chant qui veille
  113: (f, sb, { g }) => { f.heal = [(sb ? 0.5 : 0.3) * g, sb ? 0.1 : 0.05]; }, // Grelot de Noël : la bûche partagée
  124: (f, sb, { V, t }) => { f.buf.mit = [V(sb ? 0.25 : 0.2, sb ? 0.4 : 0.3), t]; if (sb) { f.buf.regen = [0.05, t]; f.bcGain = 3; f.jack = 2; } }, // Vanika : le coffre-bouclier
  125: (f, sb) => { if (sb) f.encore = 6; else f.steal = 1; }, // Pomme : le chapardage, puis « encore une partie »
  126: (f) => { f.oups = 0.15; }, // Azylyss : la maladresse qui soigne
  127: (f, sb, { V, t }) => { f.mek = 2; f.buf.def = [V(sb ? 0.4 : 0.25), t]; if (sb) f.bcGain = 4; }, // Boulon : la clé de douze, deux fois plus efficace sur les mékhans
  117: (f, sb, { V, t }) => { if (sb) f.buf.atk = [V(0.5), t]; else f.bcGain = 2; }, // le Pantin désarticulé (Rhein) : les fils corrompent et affaiblissent
  10: (f, sb, { g, hb }) => { f.dmg = { aoe: 1, m: (sb ? 2.6 : 1.4) * g, h: 3 + hb }; } // Rhein : l'ordre de bataille frappe aussi
};
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI"];
function bbFx(d, s, sb) {
  const L = s - 1, g = 1 + 0.15 * L, k = 1 + 0.08 * L, hb = Math.floor(L / 2), t = sb ? (s >= 6 ? 4 : 3) : (s >= 4 ? 3 : 2), stt = STEL[d.el];
  const V = (v, cap) => Math.min(cap || 9, +(v * k).toFixed(2));
  const ky = kitOf(d), f = KITS[ky](sb, { g, V, t, hb, stt });
  f.buf = f.buf || {}; f.deb = f.deb || {};
  for (const [st, , fn] of BBUNL[ky][sb ? "sbb" : "bb"]) if (s >= st) fn(f, t, stt);
  if (VARK[d.id]) VARK[d.id](f, sb, { g, V, t, s, hb, stt });
  if (sb && ANGE.has(d.id)) f.buf.ange = [1, 1];
  if (!Object.keys(f.buf).length) delete f.buf;
  if (!Object.keys(f.deb).length) delete f.deb;
  f.rank = s; f.kit = ky; f.txt = fxTxt(f, t); return f;
}
function fxTxt(f, t) {
  const P = v => Math.round(v * 100) + " %", out = [];
  if (f.dmg) out.push(`${f.dmg.aoe ? "Combo sur tous les ennemis" : "Combo monocible"} (${f.dmg.h} coups, puissance ×${f.dmg.m.toFixed(1).replace(".", ",")})`);
  if (f.heal) out.push("Soigne l'équipe");
  if (f.cure) out.push("purifie les altérations");
  if (f.deb) for (const k in f.deb) { const [v, tt] = f.deb[k]; out.push(k === "defd" ? `DEF ennemie -${P(v)} (${tt} tours)` : k === "atkr" ? `ATK ennemie -${P(v)} (${tt} tours)` : `${STN[k]} (${P(v)} de chances)`); }
  const N = { atk: v => "ATK +" + P(v), def: v => "DEF +" + P(v), crit: v => "critiques +" + P(v), mit: v => "dégâts reçus -" + P(v), regen: v => "régénération " + P(v) + "/tour", bcf: v => "jauge BB +" + v + " par tour", spark: v => "dégâts de Spark +" + P(v), shd: v => "bouclier de " + P(v) + " des PV" };
  const bs = Object.keys(f.buf || {}).filter(b => b !== "ange").map(b => N[b](f.buf[b][0]));
  if (bs.length) out.push(bs.join(", ") + ` (${t} tours)`);
  if (f.buf && f.buf.ange) out.push("sursis : l'équipe survit à un coup fatal pendant 1 tour");
  if (f.bcGain) out.push(`jauge BB +${f.bcGain} immédiate pour l'équipe`);
  if (f.steal) out.push("chaparde des zels à chaque utilisation");
  if (f.encore) out.push(`chaque ennemi achevé par ce SBB lui rend ${f.encore} de jauge BB (il ne sait pas s'arrêter)`);
  if (f.mek) out.push(`soins, bouclier et DEF ×${f.mek} sur les mékhans`);
  if (f.oups) out.push(`${Math.round(f.oups * 100)} % de chances de « Oups ! » : une maladresse qui soigne 50 % de plus`);
  if (f.jack) out.push(`Garantie totale : jusqu'à la fin du combat, chances de recruter le boss et butin du boss ×${f.jack}`);
  const s = out.join(", "); return s.charAt(0).toUpperCase() + s.slice(1);
}
// Liens cachés : deux héros liés par l'histoire, dans la même équipe (ami compris), se renforcent. On les découvre en combat.
// ---- Liens ----
// Un lien relie des PERSONNAGES, pas des unités : toutes leurs versions comptent (Mira de Noël = Mira).
// PERSO ramène chaque version alternative à son personnage de base.
const PERSO = { 110: 1, 111: 2, 112: 14, 113: 82, 117: 10, 119: 127 }; // 119 = Boulon de Noël, variante de Boulon (127)
const perso = id => PERSO[id] || id;
// Champs d'un lien :
//   ids : personnages concernés · min : nombre de présents requis (défaut : tous)
//   grp : lien de groupe, les bonus montent avec le nombre de présents (plein effet quand tous sont là)
//   atk, def, crit, bc (jauge BB), stp (chance d'altération) : bonus pour tous les membres présents
//   per : { id: { ...bonus } } bonus propres à un membre (remplacent ceux du groupe)
//   echo : n de jauge donnés aux autres membres quand un membre lance son BB · echoFrom : seul ce membre déclenche l'écho
//   exact : les ids sont des unités précises (ex. les versions de Noël), pas des personnages
// Deux exemplaires du même personnage ne cumulent pas : seul le premier reçoit les bonus d'un lien.
// Règle de Berzy (20/12) : 3 liens différents au maximum par personnage (versions alternatives comprises)
const LIENS = [
  { ids: [100, 2], n: "Il touche le sol", txt: "Caillou et Mira (toutes ses versions) : Mira gagne +20 % de critiques et +15 % d'ATK, Caillou +30 % de DEF. Quand Mira lance son BB, Caillou gagne 6 de jauge.", per: { 2: { crit: 0.2, atk: 0.15 }, 100: { def: 0.3 } }, echoFrom: 2, echo: 6 },
  { ids: [121, 118], n: "L'orage et la chaîne", txt: "Orvel et Vaer'Khan : ATK +20 % pour les deux, et leurs altérations ont 20 % de chances en plus de toucher.", atk: 0.2, stp: 0.2 },
  { ids: [1, 14, 12, 13, 21], sans: [110], min: 2, grp: 1, n: "La Meute", txt: "Kael (hors Kael de Noël), Alesha, Tariq, Sam et Darel : dès que deux d'entre eux combattent ensemble, ATK et gain de jauge BB augmentent pour chacun. Plus ils sont nombreux, plus c'est fort : jusqu'à ATK +15 % et jauge +20 % quand les cinq sont là.", atk: 0.15, bc: 0.2 },
  { ids: [6, 7], n: "Sur mesure", txt: "Serek et Nari : Nari entretient l'armure de Serek. Serek gagne +30 % de DEF, Nari +20 % de gain de jauge BB. Quand Nari lance son BB, Serek gagne 6 de jauge.", per: { 6: { def: 0.3 }, 7: { bc: 0.2 } }, echoFrom: 7, echo: 6 },
  { ids: [110, 111, 112, 113], exact: 1, min: 2, grp: 1, n: "La tournée de Noël", txt: "Kael, Mira, Alesha et Grelot de Noël : dès que deux d'entre eux combattent ensemble, ATK, DEF et jauge BB augmentent, et chaque BB offre un peu de jauge aux autres. Au complet : ATK +10 %, DEF +10 %, jauge +20 %, et 4 de jauge en cadeau par BB.", atk: 0.1, def: 0.1, bc: 0.2, echo: 4 },
  { ids: [124, 125, 126], min: 2, grp: 1, n: "Les bêta-testeurs", txt: "Vanika, Pomme et Azylyss : ceux qui ont tout testé avant tout le monde. Dès que deux d'entre eux combattent ensemble, critiques et jauge BB augmentent. Au complet : critiques +15 %, gain de jauge BB +20 %, et chaque BB donne 4 de jauge aux deux autres.", crit: 0.15, bc: 0.2, echo: 4 },
  { ids: [2, 1, 7, 6, 5], min: 2, grp: 1, n: "Escouade Phoenix", txt: "Mira, Kael, Nari, Serek et Syntara (toutes leurs versions) : l'escouade de Mira se retrouve. Dès que deux d'entre eux combattent ensemble, critiques, DEF et gain de jauge BB augmentent pour chacun : jusqu'à critiques +12 %, DEF +15 % et jauge +15 % quand les cinq sont là. Maître et élève : si Mira et Kael sont tous les deux là, Kael gagne en plus +15 % d'ATK et +15 % de jauge BB, Mira +10 % de critiques, et chaque BB de Mira donne 5 de jauge à Kael.", crit: 0.12, def: 0.15, bc: 0.15,
    duo: { ids: [2, 1], n: "Maître et élève", per: { 1: { atk: 0.15, bc: 0.15 }, 2: { crit: 0.1 } }, echoFrom: 2, echo: 5 } },
  { ids: [3, 2], n: "L'apprentie d'Elya", txt: "Elya et Mira (toutes leurs versions) : c'est Elya qui a formé Mira chez les Lucens. Elya gagne +25 % de DEF, Mira +15 % d'ATK et +15 % de critiques. Quand Elya lance son BB, Mira gagne 6 de jauge.", per: { 3: { def: 0.25 }, 2: { atk: 0.15, crit: 0.15 } }, echoFrom: 3, echo: 6 },
  { ids: [3, 15, 1], n: "Famille réunie", txt: "Elya, Amedda et Kael (toutes leurs versions) : la famille Amedda, enfin au complet. ATK, DEF et gain de jauge BB +20 % pour les trois, et chaque BB donne 8 de jauge aux deux autres.", atk: 0.2, def: 0.2, bc: 0.2, echo: 8 },
  { ids: [122, 24, 38, 49, 57, 58, 83, 84, 106, 128, 129, 130], min: 2, grp: 1, full: 5, n: "#include <amitie.h>", txt: "Les mékhans entre eux parlent en langage C. Personne d'autre ne comprend les blagues, mais elles compilent. Dès que deux mékhans combattent ensemble, DEF et jauge BB augmentent ; à cinq : DEF +20 %, jauge +20 %, et chaque BB donne 3 de jauge aux autres mékhans.", def: 0.2, bc: 0.2, echo: 3 },
  { ids: [115, 125, 80, 51, 52, 53, 54, 91, 127], min: 2, grp: 1, full: 4, n: "Gosses des rues", txt: "Lena, Pomme, Pépin, Boulon et les gamins des bas-fonds : on a grandi sans rien, alors on partage tout. Dès que deux d'entre eux combattent ensemble, critiques et jauge BB augmentent ; à quatre : critiques +15 %, jauge +25 %, et chaque BB donne 3 de jauge aux autres.", crit: 0.15, bc: 0.25, echo: 3 },
  { ids: [127, 12], n: "Deux mains pour la Source", txt: "Boulon et Tariq : lui imagine, elle bricole, et ça finit toujours par marcher. ATK et DEF +15 %, gain de jauge BB +20 % pour les deux. Quand l'un lance son BB, l'autre gagne 6 de jauge.", atk: 0.15, def: 0.15, bc: 0.2, echo: 6 },
  { ids: [127, 122, 128, 130], min: 2, grp: 1, n: "L'atelier de Boulon", txt: "Boulon, Écrou, Augurd et Boum : tout ce qui sort de son atelier finit par marcher, et en équipe. Dès que deux d'entre eux combattent ensemble, ATK, DEF et jauge BB augmentent. Au complet : ATK +15 %, DEF +15 %, jauge +20 %, et chaque BB donne 4 de jauge aux autres.", atk: 0.15, def: 0.15, bc: 0.2, echo: 4 },
  { ids: [129, 12, 115, 125, 80, 51, 52, 53, 54, 91], min: 2, grp: 1, full: 3, n: "Le gardien des petits", txt: "Doudou, Tariq et les gamins des bas-fonds : Tariq l'a construit pour eux, et il ne les lâche jamais. Doudou gagne jusqu'à +35 % de DEF, les autres +15 % d'ATK et de jauge BB.", atk: 0.15, bc: 0.15, per: { 129: { def: 0.35, bc: 0.15 } } },
  { ids: [3, 101, 102], min: 2, grp: 1, n: "Le triumvirat d'Orya", txt: "Elya, Malkyr et Helara : dès que deux d'entre eux combattent ensemble, DEF et chance d'altération augmentent. Au complet : DEF +25 %, altérations +15 %, et chaque BB donne 5 de jauge aux deux autres.", def: 0.25, stp: 0.15, echo: 5 }
];
function applyLiens() {
  S.liens = S.liens || {}; let nb = 0;
  for (const a of B.allies) { a.lk = { crit: 0, bc: 0, stp: 0, echo: [] }; a.lkn = []; }
  for (const L of LIENS) {
    const key = id => L.exact || (L.sans || []).includes(id) ? id : perso(id), here = new Set(B.allies.map(a => key(a.u.id)));
    const cnt = L.ids.filter(i => here.has(i)).length; if (cnt < (L.min || L.ids.length)) continue;
    const k = L.grp ? Math.min(1, (cnt - 1) / ((L.full || L.ids.length) - 1)) : 1; // lien de groupe : plein effet au complet
    const took = new Set(); // un seul exemplaire par personnage profite du lien
    for (const a of B.allies) { const pid = key(a.u.id); if (!L.ids.includes(pid) || took.has(pid)) continue; took.add(pid);
      a.lkn.push(L.n + (L.grp ? " (" + Math.min(cnt, L.full || 99) + "/" + (L.full || L.ids.length) + ")" : ""));
      const P = Object.assign({ atk: L.atk || 0, def: L.def || 0, crit: L.crit || 0, bc: L.bc || 0, stp: L.stp || 0 }, (L.per || {})[pid] || {});
      a.atk *= 1 + P.atk * k; a.def *= 1 + P.def * k; a.lk.crit += P.crit * k; a.lk.bc += P.bc * k; a.lk.stp += P.stp * k;
      if (L.echo && (!L.echoFrom || L.echoFrom === pid)) for (const to of L.ids) if (to !== pid && here.has(to)) a.lk.echo.push({ n: Math.round(L.echo * (L.grp ? k : 1)) || 1, to });
    }
    let duoOn = false;
    if (L.duo && L.duo.ids.every(i => here.has(i))) { duoOn = true; const D = L.duo, tk = new Set();
      for (const a of B.allies) { const pid = key(a.u.id); if (!D.ids.includes(pid) || tk.has(pid)) continue; tk.add(pid);
        a.lkn.push(D.n); const P = Object.assign({ atk: 0, def: 0, crit: 0, bc: 0, stp: 0 }, D.per[pid] || {});
        a.atk *= 1 + P.atk; a.def *= 1 + P.def; a.lk.crit += P.crit; a.lk.bc += P.bc; a.lk.stp += P.stp;
        if (D.echo && D.echoFrom === pid) for (const to of D.ids) if (to !== pid) a.lk.echo.push({ n: D.echo, to });
      } }
    const first = !S.liens[L.n]; S.liens[L.n] = 1; save();
    later((first ? 1600 : 1200) + 1400 * nb++, () => bannerTxt((first ? "Lien caché découvert : " : "Lien : ") + L.n + (L.grp ? " (" + Math.min(cnt, L.full || 99) + "/" + (L.full || L.ids.length) + ")" : "") + (duoOn ? " · " + L.duo.n : ""), "#5ee6d0", L.txt));
  }
}
function lienHTML(d) {
  const L = LIENS.filter(l => l.ids.includes(l.exact ? d.id : perso(d.id))); if (!L.length) return "";
  return L.map(l => (S.liens || {})[l.n] ? `<div class="skill"><span class="k">LIEN</span><b>${esc(l.n)}</b><p>${esc(l.txt)}</p></div>` : `<div class="skill lock"><span class="k">LIEN CACHÉ</span><b>???</b><p>Ce héros partage un lien avec quelqu'un. Combattez ensemble pour le découvrir.</p></div>`).join("");
}
function skillHTML(d, s) {
  const bb = bbFx(d, s, false), sbb = bbFx(d, s, true);
  const ul = (list) => `<div class="unl">${list.map(([st, txt]) => `<span class="${s >= st ? "on" : ""}">${st}★ · ${esc(txt)}</span>`).join("")}</div>`;
  const ky = kitOf(d), bbl = BBUNL[ky].bb.filter(([st]) => st <= (d.mx || 6)), sbl = BBUNL[ky].sbb.filter(([st]) => st <= (d.mx || 6));
  return `<div class="kitl">Style : <b>${STYLE[ky]}</b> · ${esc(STYLE_D[ky])}</div><div class="skill"><span class="k">BB · ${ROMAN[s]}</span><b>${esc(d.bb)}</b><p>${esc(bb.txt)} · Jauge ${bbCost(d, s)} BC</p>${bbl.length ? ul(bbl) : ""}</div>` +
    (hasSBB(d) ? `<div class="skill ${s < sbbAt(d) ? "lock" : ""}"><span class="k">SBB${s >= 5 ? " · " + ROMAN[s] : ""}</span><b>${esc(d.sbb)}</b><p>${s < sbbAt(d) ? "Se débloque à " + sbbAt(d) + "★. " : ""}${esc(sbb.txt)}</p>${sbl.length ? ul(sbl) : ""}</div>` : "") + lienHTML(d);
}

// ================= Sprites pixel art =================
const OUT = "#0a0716";
function gridCanvas(g, W, H, ghost) {
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  const has = (i, j) => i >= 0 && i < W && j >= 0 && j < H && g[j][i] && g[j][i] !== OUT;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (!g[j][i] && (has(i - 1, j) || has(i + 1, j) || has(i, j - 1) || has(i, j + 1))) g[j][i] = OUT;
  if (ghost) x.globalAlpha = 0.82;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (g[j][i]) { x.fillStyle = g[j][i]; x.fillRect(i, j, 1, 1); }
  return c;
}
function humanoid(seed, spk, elk, role) {
  const W = 18, H = 21, g = Array.from({ length: H }, () => new Array(W).fill(null));
  const r = mkRng(seed), sp = SPECIES[spk] || SPECIES.humain, E = EL[elk];
  const P = (i, j, c) => { if (i >= 0 && i < W && j >= 0 && j < H) g[j][i] = c; };
  const R = (i0, j0, i1, j1, c) => { for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) P(i, j, c); };
  const prim = E.c, dark = E.c2, light = E.l, metal = "#c9d1dc", boot = "#2a2438";
  if (spk === "mineral") {
    R(5, 12, 12, 19, "#8b8b8b"); R(4, 14, 13, 18, "#8b8b8b"); R(6, 11, 11, 11, "#9a9a9a"); R(6, 12, 9, 13, "#b5b5b5"); R(5, 18, 12, 19, "#5c5c5c");
    P(7, 15, "#111"); P(10, 15, "#111"); P(7, 14, "#fff"); P(10, 14, "#fff"); R(8, 17, 9, 17, "#3a3a3a"); P(13, 13, prim); P(3, 16, prim);
    return gridCanvas(g, W, H);
  }
  if (spk === "noctis") { // hybride de guerre : chair organique fondue dans un châssis mékhan
    const fl = "#2e2433", fl2 = "#46344c", mt = "#7d8794", mt2 = "#4d5560", vein = "#7dffb0", core = "#d8fff0";
    R(6, 2, 11, 8, fl); R(9, 2, 11, 8, mt); R(9, 2, 9, 8, mt2); P(7, 5, vein); P(10, 5, "#ff4a5a"); R(6, 7, 8, 7, fl2);
    R(5, 9, 12, 15, fl); R(9, 9, 12, 15, mt); R(9, 9, 9, 15, mt2); P(6, 10, vein); P(7, 12, vein); P(6, 14, vein); P(11, 13, mt2);
    R(7, 11, 8, 12, core); P(8, 11, "#ffffff"); P(6, 11, vein); P(9, 12, vein);
    R(4, 9, 4, 14, fl2); R(13, 9, 13, 14, mt2);
    P(3, 14, mt); P(2, 13, mt); P(1, 12, light); P(1, 11, light); P(2, 10, light); P(3, 9, light);
    P(14, 14, mt); P(15, 13, mt); P(16, 12, light); P(16, 11, light); P(15, 10, light); P(14, 9, light);
    R(6, 16, 7, 19, fl2); R(10, 16, 11, 19, mt2); P(6, 17, vein); R(5, 20, 7, 20, boot); R(10, 20, 12, 20, boot);
    return gridCanvas(g, W, H);
  }
  if (spk === "entite") {
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const dx = i - 8.5, dy = j - 10, d = Math.hypot(dx, dy * 0.85), a = Math.atan2(dy, dx); if (d < 6.5 + 1.8 * Math.sin(a * 3 + d)) g[j][i] = d < 3 ? "#e9fffb" : d < 5 ? "#5ee6d0" : (Math.sin(a * 5 + d * 2) > 0 ? light : prim); }
    P(7, 9, "#05221e"); P(10, 9, "#05221e");
    return gridCanvas(g, W, H, true);
  }
  const skin = sp.skin[Math.floor(r() * sp.skin.length)];
  const HAIR = ["#2b1d14", "#6b3b1f", "#d9b25a", "#e8e8f0", "#1d1d2e", "#b0303a", "#3a7bd9", "#7a2fb8", "#5ee6d0"];
  const hair = HAIR[Math.floor(r() * HAIR.length)];
  const eye = sp.eye || (sp.metal ? light : "#1a1020");
  R(6, 3, 11, 8, skin);
  const hs = Math.floor(r() * 5);
  if (sp.metal) { R(6, 2, 11, 3, dark); R(5, 4, 5, 7, dark); R(12, 4, 12, 7, dark); P(8, 1, light); }
  else if (spk === "spectre") { R(5, 2, 12, 3, light); R(5, 4, 5, 9, light); R(12, 4, 12, 9, light); }
  else if (hs === 0) { R(6, 2, 11, 3, hair); P(5, 4, hair); P(12, 4, hair); }
  else if (hs === 1) { R(6, 2, 11, 3, hair); R(5, 3, 5, 10, hair); R(12, 3, 12, 10, hair); }
  else if (hs === 2) { R(5, 2, 12, 4, prim); R(5, 5, 5, 7, dark); R(12, 5, 12, 7, dark); P(8, 1, light); P(9, 1, light); }
  else if (hs === 3) { R(6, 1, 11, 3, hair); P(6, 0, hair); P(9, 0, hair); P(11, 0, hair); P(5, 3, hair); P(12, 3, hair); }
  else { R(6, 2, 11, 3, hair); R(10, 3, 12, 6, hair); P(5, 4, hair); }
  if (spk === "lynthera") { P(5, 0, "#efe6d4"); P(5, 1, "#efe6d4"); P(4, 0, "#efe6d4"); P(12, 0, "#efe6d4"); P(12, 1, "#efe6d4"); P(13, 0, "#efe6d4"); P(6, 6, "#f5c542"); P(11, 6, "#f5c542"); P(8, 3, "#f5c542"); }
  if (spk === "sorynth") { P(7, 1, light); P(10, 1, light); }
  if (spk === "brasiard") { P(6, 7, "#ffcf6a"); P(11, 7, "#ffcf6a"); }
  P(7, 5, eye); P(10, 5, eye);
  R(8, 9, 9, 9, skin);
  R(5, 10, 12, 14, prim);
  const pat = Math.floor(r() * 3);
  if (pat === 0) R(8, 10, 9, 14, dark); else if (pat === 1) { R(5, 13, 12, 13, dark); P(8, 13, "#f5b642"); } else { R(5, 10, 12, 10, light); P(6, 11, light); }
  if (role === "DEF") { R(3, 10, 5, 11, metal); R(12, 10, 14, 11, metal); } else { P(4, 10, dark); P(13, 10, dark); }
  R(4, 11, 4, 14, dark); R(13, 11, 13, 14, dark); P(4, 15, skin); P(13, 15, skin);
  if (r() < 0.45) R(3, 11, 3, 18, dark);
  R(6, 15, 7, 18, dark); R(10, 15, 11, 18, dark); R(8, 15, 9, 15, dark);
  R(6, 19, 7, 19, boot); R(10, 19, 11, 19, boot); P(5, 19, boot); P(12, 19, boot);
  if (role === "ATK") { R(14, 4, 14, 14, metal); P(14, 3, "#ffffff"); R(13, 14, 15, 14, "#f5b642"); P(14, 15, "#6b3b1f"); R(15, 5, 15, 12, light); }
  else if (role === "BRK") { R(13, 13, 17, 14, metal); P(17, 13, prim); P(16, 12, light); R(14, 15, 14, 16, "#444"); }
  else if (role === "SOIN") { R(14, 5, 14, 19, "#8a5a30"); R(13, 2, 15, 4, light); P(14, 3, "#ffffff"); P(12, 3, prim); P(16, 3, prim); }
  else if (role === "DEF") { R(0, 10, 3, 17, prim); R(0, 10, 0, 17, metal); R(3, 10, 3, 17, metal); R(1, 12, 2, 14, light); }
  else { R(14, 2, 14, 19, "#9a7a50"); R(13, 2, 15, 3, metal); P(14, 1, "#ffffff"); P(14, 0, light); }
  return gridCanvas(g, W, H, !!sp.ghost);
}
function creature(seed, elk, N) {
  N = N || 18; const half = N / 2, r = mkRng(seed), E = EL[elk];
  const g = Array.from({ length: N }, () => new Array(N).fill(null));
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < half; i++) {
    const p = 0.12 + 0.62 * (i / (half - 1)) - Math.abs(j - N * 0.55) / N * 0.55;
    if (r() < p) { const q = r(); const c = q < 0.22 ? E.c2 : q < 0.36 ? E.l : E.c; g[j][i] = c; g[j][N - 1 - i] = c; }
  }
  for (let j = 3; j < N - 3; j++) { g[j][half - 1] = g[j][half - 1] || E.c; g[j][half] = g[j][half] || E.c; }
  const ey = Math.floor(N * 0.38), ec = elk === "O" ? "#ff3d6a" : "#ffffff";
  g[ey][half - 3] = ec; g[ey][half + 2] = ec; g[ey + 1][half - 3] = "#120818"; g[ey + 1][half + 2] = "#120818";
  for (let i = half - 2; i <= half + 1; i++) if (r() < 0.6) g[ey + 3][i] = E.c2;
  return gridCanvas(g, N, N);
}
const SPR = {}, URLS = {};
// sprites tirés des illustrations de l'auteur (pixel art détouré)
// sprites par étape de lignée : { id: { étoiles: fichier } } — la plus haute étape <= étoiles s'applique
const ART = { 3: { 3: "sprites/elya-3.png", 4: "sprites/elya-4.png", 5: "sprites/elya-5.png", 6: "sprites/elya-6.png" }, 2: { 3: "sprites/mira-ap.png", 4: "sprites/mira-lt.png", 5: "sprites/mira.png", 6: "sprites/mira-fl.png" }, 1: { 1: "sprites/kael-1.png", 2: "sprites/kael-3.png", 3: "sprites/kael-2.png", 4: "sprites/kael-4.png", 5: "sprites/kael-5.png", 6: "sprites/kael-6.png" }, 8: { 2: "sprites/vekar-2.png", 3: "sprites/vekar-3.png", 4: "sprites/vekar-4.png", 5: "sprites/vekar-5.png", 6: "sprites/vekar-6.png" }, 12: { 2: "sprites/tariq-2.png", 3: "sprites/tariq-3.png", 4: "sprites/tariq-4.png", 5: "sprites/tariq-5.png", 6: "sprites/tariq-6.png" }, 14: { 2: "sprites/alesha-2.png", 3: "sprites/alesha-3.png", 4: "sprites/alesha-4.png", 5: "sprites/alesha-5.png", 6: "sprites/alesha-6.png" } }, ARTIMG = {};
Object.entries(window.ARTX || {}).forEach(([k, v]) => { if (k !== "E") ART[k] = Object.assign(ART[k] || {}, v); });
// sprites des héros regroupés dans sdata*.js (limite de fichiers de l'artefact) : on remplace les chemins par les images intégrées
{ const SD = window.SDATA || {}; for (const id in ART) if (id !== "E") for (const k in ART[id]) if (SD[ART[id][k]]) ART[id][k] = SD[ART[id][k]]; }
for (const id in ART) if (id !== "E") for (const k in ART[id]) { const im = new Image(); im.src = ART[id][k]; ARTIMG[ART[id][k]] = im; }
const EART = (window.ARTX || {}).E || {}, EVAR = (window.ARTX || {}).EV || {}; const ED = window.EDATA || {}; for (const n in EART) { const im = new Image(); im.src = ED[EART[n]] || EART[n]; ARTIMG[EART[n]] = im; } for (const n in EVAR) for (const p of EVAR[n]) { const im = new Image(); im.src = ED[p] || p; ARTIMG[p] = im; }
// boss recrutables : uniquement par chance en battant leur boss (jamais par invocation)
const BOSS_REC = { strates: [[11, 0.06], [114, 0.06]], fyrath: [[8, 0.05]], s82: [[3, 0.05], [117, 0.05]], voile: [[9, 0.04]] }, BOSS_PITY = 20;
const BOSSU = new Set([116, ...Object.values(BOSS_REC).flat().map(x => x[0])]);
const BOSS_US = { "Pantin désarticulé": 3 }; // forme montrée en combat (le pantin, tête basse : on ne doit pas reconnaître Rhein)
const BOSS_UNIT = { "Pantin désarticulé": 117, "Xethir": 9, "Zulech": 11, "Rhein Solarn": 10, "Korrag": 20 };
const EALIAS = { "Homme de main de l'Éclipse": "Homme de main Bragan", "Garde de l'Éclipse": "Garde du cartel" };
const enemyArt = name => { name = EALIAS[name] || name; if (!EART[name]) for (const k in BOSS_UNIT) if (name.startsWith(k)) return artSpr(BOSS_UNIT[k], BOSS_US[k] || 6); /* un boss HD dédié passe avant le sprite du héros */ let p = EART[name], key = name; if (!p) for (const k in EART) if (name.startsWith(k)) { p = EART[k]; key = k; break; } const ok = q => { const i = q && ARTIMG[q]; return i && i.complete && i.naturalWidth ? i : null; }; const vs = [p, ...(EVAR[key] || [])].map(ok).filter(Boolean); return vs.length ? vs[Math.floor(Math.random() * vs.length)] : null; };
function artPath(id, s) { const a = ART[id]; if (!a) return null; s = s || DEF[id].r; let best = null, bk = 0; for (const k in a) { if (+k <= s && +k > bk) { bk = +k; best = a[k]; } } if (!best) { let lo = 99; for (const k in a) if (+k < lo) { lo = +k; best = a[k]; } } return best; }
const artSpr = (id, s) => { const p = artPath(id, s), im = p && ARTIMG[p]; return im && im.complete && im.naturalWidth ? im : null; };
const chKey = (id, s) => window.CHIBI && typeof id === "number" ? CHIBI.keyFor(id, s || DEF[id].r) : null;
// portraits tirés des illustrations de l'auteur

const sbbAt = () => 5, hasSBB = d => (d.mx || 6) >= 5;
function hdPath(id, s) { const m = (window.HDART || {})[id] || (id === 1 ? (window.HDART || {})[79] : null); if (!m) return null; let best = null; for (const k in m) if (+k <= s && (!best || +k > best)) best = +k; return best ? m[best] : null; }
function artPanel(id, s, locked, cap) {
  const d = DEF[id], hp = hdPath(id, s), src = hp || unitURL(id, s);
  return `<div class="artw" data-id="${id}" style="background:radial-gradient(ellipse at 50% 70%,${EL[d.el].c}55,#0a0818 70%)"><span class="cap">${cap || ""}</span><img class="on ${hp ? "" : "px"} ${locked ? "sil" : ""}" src="${src}" alt=""></div>`;
}
function swapArt(id, s, locked, cap) {
  const box = document.querySelector(".artw"); if (!box) return; const hp = hdPath(id, s);
  const old = [...box.querySelectorAll("img")]; const im = new Image(); im.alt = ""; im.className = (hp ? "" : "px") + (locked ? " sil" : ""); im.src = hp || unitURL(id, s);
  box.appendChild(im); box.querySelector(".cap").innerHTML = cap || "";
  const go = () => requestAnimationFrame(() => { im.classList.add("on"); old.forEach(o => { o.classList.remove("on"); setTimeout(() => o.remove(), 500); }); });
  if (im.complete) go(); else { im.onload = go; im.onerror = go; }
}
function portrait(id, s) {
  if (typeof id !== "number") return null; s = s || DEF[id].r;
    if (id === 1) return s >= 5 ? "portraits/kael.jpg" : s >= 3 ? "portraits/kael-jeune.jpg" : null;
  return { 2: "portraits/mira.jpg", 14: "portraits/alesha.jpg", 12: "portraits/tariq.jpg" }[id] || null;
}
function unitSpr(id, s) { const ar = artSpr(id, s); if (ar) return ar; const k = chKey(id, s); if (k) return CHIBI.frames(k).idle[0]; const d = DEF[id]; return SPR["u" + id] || (SPR["u" + id] = humanoid(hash("u" + id + d.n), d.sp, d.el, d.role)); }
function unitURL(id, s) {
  const ap = artPath(id, s); if (ap) return ap;
  const key = (chKey(id, s) || id) + "";
  if (URLS[key]) return URLS[key];
  const c = unitSpr(id, s), k = c.width > 30 ? 3 : 5, o = document.createElement("canvas"); o.width = c.width * k; o.height = c.height * k;
  const x = o.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, o.width, o.height);
  return (URLS[key] = o.toDataURL());
}
function artImg(id, s) { const p = portrait(id, s); return p ? `<img class="art" src="${p}" alt="">` : `<img class="pix${artPath(id, s) ? " asp" : ""}" src="${unitURL(id, s)}" alt="">`; }

// ================= Son =================
let AC = null;
function sfx(type) {
  if (!S.sfx) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.connect(g); g.connect(AC.destination);
    const P = { hit: ["square", 240, 90, 0.07, 0.05], spark: ["triangle", 900, 1500, 0.09, 0.07], bb: ["sawtooth", 160, 900, 0.45, 0.06], heal: ["sine", 520, 880, 0.3, 0.07], win: ["triangle", 520, 1040, 0.6, 0.08], tap: ["square", 600, 500, 0.04, 0.03], ko: ["sawtooth", 300, 60, 0.3, 0.05], sum: ["sine", 200, 1200, 0.9, 0.06] }[type] || ["sine", 400, 400, 0.05, 0.03];
    o.type = P[0]; o.frequency.setValueAtTime(P[1], t); o.frequency.exponentialRampToValueAtTime(P[2], t + P[3]);
    g.gain.setValueAtTime(Math.max(0.0002, P[4] * volS()), t); g.gain.exponentialRampToValueAtTime(0.0001, t + P[3]); o.start(t); o.stop(t + P[3] + 0.02);
  } catch (e) {}
}

// ================= Interface : cadre =================
let VIEW = "monde", VARG = null, UI = { ef: [], utab: "equipes", tview: -1, fpick: false, sort: "rar", pickSlot: -1, codexEl: "", fuseBase: null, fuseSel: [], rf: [], multi: false, msel: [] };
const rfOk = r => !UI.rf.length || UI.rf.includes(r);
// Filtre par élément (onglet Unités) : on peut en cocher plusieurs
const efOk = u => !UI.ef.length || UI.ef.includes(DEF[u.id].el);
const efBar = () => `<div class="tools ef"><button class="${!UI.ef.length ? "on" : ""}" data-a="ef" data-x="">Tous</button>${Object.keys(EL).map(k => `<button class="${UI.ef.includes(k) ? "on" : ""}" data-a="ef" data-x="${k}">${chip(k)} ${EL[k].n}</button>`).join("")}</div>`;
const rfBar = max => `<div class="tools rf"><button class="${!UI.rf.length ? "on" : ""}" data-a="rf" data-x="0">Toutes</button>${Array.from({ length: max }, (_, i) => i + 1).map(r => `<button class="r${r} ${UI.rf.includes(r) ? "on" : ""}" data-a="rf" data-x="${r}">${r}★</button>`).join("")}</div>`;
function toast(m) { const t = $("#toast"); t.textContent = m; t.style.opacity = 1; clearTimeout(toast.h); toast.h = setTimeout(() => t.style.opacity = 0, m.length > 60 ? 4500 : 2200); }
function chip(el) { return `<span class="chip" style="background:${EL[el].c}" title="${EL[el].n}">${EL[el].n[0]}</span>`; }
function stars(s, max) { return `<span class="stars">${"★".repeat(s)}<i>${"★".repeat(Math.max(0, (max || s) - s))}</i></span>`; }
function card(u, extra) { const d = DEF[u.id]; return `<div class="uc r${u.s} ${extra || ""}" data-a="unit" data-x="${u.u}"><span class="rb">${u.s}★</span>${chip(d.el)}<img class="pix${artPath(u.id, u.s) ? " asp" : ""}" src="${unitURL(u.id, u.s)}" alt="">${stars(u.s)}${S.lock && S.lock[u.u] ? '<span class="lk">🔒</span>' : ""}<span class="lv">Niv. ${u.lvl}</span></div>`; }
// ================= Énergie =================
// Assez pour jouer matin, midi et soir : 1 point toutes les 4 minutes, réserve qui grandit avec le niveau.
const EN_MIN = 4, enMax = () => Math.min(120, 40 + 2 * S.lvl);
function enNow() { if (!S.en) S.en = { v: enMax(), t: Date.now() }; const m = enMax(); if (S.en.v >= m) { S.en.t = Date.now(); return S.en.v; } const g = Math.floor((Date.now() - S.en.t) / (EN_MIN * 60000)); if (g > 0) { S.en.v = Math.min(m, S.en.v + g); S.en.t += g * EN_MIN * 60000; if (S.en.v >= m) S.en.t = Date.now(); } return S.en.v; }
function enCost(wid, zi) { if (wid === "dj-raid" || wid === "dj-tour" || wid === "dj-mann") return 0; if (wid === "dj-noel") return [5, 7, 9, 12][zi] || 6; if (wid === "dj-faille") return 8; if (wid === "dj-rale") return [6, 9, 12][zi]; if (wid === "dj-parade") return 6; if (isDj(wid)) return [4, 6, 8, 10, 12][zi]; const wi = WORLDS.findIndex(w => w.id === wid); return 3 + Math.floor(wi / 2) + (isBossZ(wid, zi) ? 2 : 0); }
const enNext = () => fmtDur(EN_MIN * 60000 - (Date.now() - S.en.t));
// ================= Événement : Noël à Morn'zaar =================
const NOEL = { start: new Date(2026, 11, 1).getTime(), end: new Date(2027, 0, 7).getTime() };
const noelOn = () => Date.now() >= NOEL.start && Date.now() < NOEL.end;
const NOELDJ = { id: "dj-noel", n: "Noël à Morn'zaar", sub: "Événement limité", desc: "Flocons à échanger à la boutique", sky: ["#0a1a33", "#5a8fc8"], ground: "#d8e6f2", ball: ["#ffffff", "#c43a3a"], tiers: [{ n: "Facile", lv: 10 }, { n: "Normal", lv: 30 }, { n: "Difficile", lv: 60 }, { n: "Cauchemar de Noël", lv: 90 }] };
const ADVENT = d => d === 25 ? { gem: 25, txt: "25 gemmes" } : d === 24 ? { m: "m3", txt: "Mékhan doré" } : d % 6 === 0 ? { gem: 10, txt: "10 gemmes" } : d % 4 === 0 ? { larme: 3, txt: "3 Larmes" } : d % 3 === 0 ? { m: "m2", txt: "Mékhan d'élite" } : d % 2 === 0 ? { flo: 30, txt: "30 Flocons" } : { gem: 3, fer: 50, txt: "3 gemmes, 50 ferraille" };
const SHOP = [
  { k: "gem5", n: "5 gemmes", p: 60, st: 10, give: () => { S.gems += 5; } },
  { k: "m2", n: "Mékhan d'élite", p: 40, st: 10, give: () => addUnit("m2") },
  { k: "larme", n: "3 Larmes du Souffle", p: 50, st: 5, give: () => { S.mats.larme += 3; } },
  { k: "comp", n: "15 composants", p: 30, st: 5, give: () => { S.res.comp += 15; } },
  { k: "en", n: "Recharge d'énergie", p: 25, st: 5, give: () => { S.en.v = Math.max(enNow(), enMax()); S.en.t = Date.now(); } },
  { k: "sapin", n: "Sapin de la Tanière (+8 % d'habitabilité, définitif)", p: 150, st: 1, give: () => { S.tan.deco = Object.assign(S.tan.deco || {}, { sapin: 1 }); } }
];
// ================= La Tanière (hangar de la Meute) =================
// Le joueur ramène des marchandises (ferraille, composants) pour aménager le hangar délabré.
// Chaque pièce augmente l'habitabilité ; certaines produisent des ressources, proportionnellement à l'habitabilité.
const ROOMS = [
  { k: "repos", n: "Salle de repos", who: 82, d: "Des matelas récupérés et une couverture pour chacun. Bonus d'XP en combat.", hab: 6, need: 0, eff: l => "+" + (3 * l) + " % d'XP en combat" },
  { k: "cuisine", n: "Cuisine", who: 82, d: "Grelot y fait sa fameuse soupe, revendue aux voisins. Produit des zels.", hab: 5, need: 0, prod: { r: "zel", rate: l => 500 * l, cap: l => 4000 * l }, eff: l => fmt(500 * l) + " zels/h" },
  { k: "douches", n: "Douches", who: 52, d: "De l'eau chaude, enfin. Lou veille à l'hygiène des petits. Beaucoup d'habitabilité.", hab: 9, need: 10, eff: () => "Habitabilité élevée" },
  { k: "atelier", n: "Atelier de Tariq", who: 12, d: "Tariq démonte et remonte tout ce qu'on lui rapporte. Produit des composants.", hab: 5, need: 20, prod: { r: "comp", rate: l => 0.5 * l, cap: l => 4 * l }, eff: l => (0.5 * l).toString().replace(".", ",") + " composant/h" },
  { k: "musique", n: "Coin musique", who: 14, d: "Alesha y joue le soir. Le Voile semble écouter. Produit lentement des gemmes.", hab: 7, need: 35, prod: { r: "gem", rate: l => 0.04 * l, cap: l => 2 + l }, eff: l => (0.04 * l).toFixed(2).replace(".", ",") + " gemme/h" },
  { k: "guet", n: "Poste de guet", who: 13, d: "Sam surveille les toits et repère les failles du Voile. Produit des clés de faille.", hab: 5, need: 50, prod: { r: "key", rate: l => 1 / Math.max(3, 12 - 2 * l), cap: () => 3 }, eff: l => "1 clé / " + Math.max(3, 12 - 2 * l) + " h" },
  { k: "infirmerie", n: "Infirmerie", who: 52, d: "Des bandages, une lampe et beaucoup d'autorité. Les héros reviennent plus vite au combat.", hab: 8, need: 65, eff: l => "+" + (4 * l) + " % de zels en combat" }
];
const RMAX = 5, ROOM = k => ROOMS.find(r => r.k === k);
const roomLv = k => (S.tan.rooms[k] || 0);
const roomCost = (r, l) => ({ zel: Math.round(2000 * (l + 1) ** 2 * (1 + r.need / 30)), fer: 40 * (l + 1) ** 2, comp: l >= 1 ? 3 * l * l : 0 });
const habit = () => Math.min(100, ROOMS.reduce((t, r) => t + r.hab * roomLv(r.k) * 100 / 225, 0) + ((S.tan.deco || {}).sapin ? 8 : 0));
const habMul = () => 0.5 + habit() / 100;
function stock(k) {
  const r = ROOM(k), l = roomLv(k); if (!r.prod || !l) return 0;
  const hrs = (Date.now() - (S.tan.t[k] || Date.now())) / 3600000, v = (S.tan.acc[k] || 0) + r.prod.rate(l) * habMul() * hrs;
  return Math.min(r.prod.cap(l) + (r.prod.r === "key" ? 0 : 0), r.prod.r === "key" ? S.tan.keys + v : v);
}
function collect(k, silent) {
  const r = ROOM(k), v = stock(k); if (!r.prod) return;
  if (r.prod.r === "key") { S.tan.keys = Math.floor(v); S.tan.acc[k] = v - Math.floor(v); }
  else { const n = Math.floor(v); S.tan.acc[k] = v - n; if (r.prod.r === "zel") S.zel += n; else if (r.prod.r === "gem") S.gems += n; else S.res.comp += n; if (!silent) toast(n ? "+" + fmt(n) + " " + { zel: "zels", gem: n > 1 ? "gemmes" : "gemme", comp: n > 1 ? "composants" : "composant" }[r.prod.r] : "Rien à récolter pour l'instant"); if (n) bump("harvest"); }
  S.tan.t[k] = Date.now(); save(); renderTop(); if (!silent) render();
}
const keysNow = () => roomLv("guet") ? Math.floor(stock("guet")) : S.tan.keys;
// ================= Quêtes et succès =================
const bump = (k, n) => { S.st[k] = (S.st[k] || 0) + (n || 1); const today = (S.q.list || []).filter(q => q.k === k); for (const q of today) q.p = Math.min(q.n, (q.p || 0) + (n || 1)); };
const QPOOL = [
  { k: "wins", n: 5, t: "Gagne 5 combats" }, { k: "sparks", n: 40, t: "Fais 40 Sparks" }, { k: "bb", n: 6, t: "Lance 6 Brave Burst" },
  { k: "boss", n: 1, t: "Bats un boss" }, { k: "dj", n: 3, t: "Termine 3 combats de donjon" }, { k: "fuse", n: 1, t: "Fais une fusion" }, { k: "harvest", n: 2, t: "Récolte 2 fois à la Tanière" }, { k: "summon", n: 1, t: "Fais une invocation" }
];
function dailyQuests() {
  const d = String(dayIdx()); if (S.q.day === d) return S.q.list;
  const pool = QPOOL.slice(), list = []; let seed = +d;
  while (list.length < 3) { seed = (seed * 9301 + 49297) % 233280; const q = pool.splice(seed % pool.length, 1)[0]; list.push({ k: q.k, n: q.n, t: q.t, p: 0, done: false }); }
  S.q = { day: d, list, bonus: false }; save(); return list;
}
const ACH = [
  ["wins", 10, "Premiers pas", 5], ["wins", 100, "Vétéran", 15], ["wins", 500, "Légende de Morn'zaar", 40],
  ["sparks", 200, "Étincelles", 5], ["sparks", 2000, "Maître des Sparks", 20], ["sparks", 10000, "Tempête de Sparks", 50],
  ["seen", 25, "Une belle Meute", 10], ["seen", 60, "La Meute s'agrandit", 25], ["seen", 108, "Tous réunis", 80],
  ["six", 1, "Première forme ultime", 20], ["hab", 50, "Un vrai foyer", 15], ["hab", 100, "La Tanière", 40],
  ["boss", 10, "Chasseur de boss", 10], ["dj", 50, "Habitué des donjons", 15], ["harvest", 30, "Bonne gestion", 10]
];
const achVal = k => k === "seen" ? Object.keys(S.seen).length : k === "six" ? S.units.filter(u => u.s >= 6).length : k === "hab" ? Math.floor(habit()) : (S.st[k] || 0);
const claimable = () => dailyQuests().filter(q => q.p >= q.n && !q.done).length + (dailyQuests().every(q => q.done) && !S.q.bonus ? 1 : 0) + ACH.filter((a, i) => !S.ach[i] && achVal(a[0]) >= a[1]).length;
function render() { const y = $("#view").scrollTop; (VIEWS[VIEW] || VIEWS.monde)(VARG); $("#view").scrollTop = y; }
function fmtDur(ms) { const m = Math.max(0, Math.ceil(ms / 60000)); return m >= 60 ? Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0") : m + " min"; }
function renderTop() {
  const need = 60 + S.lvl * 35;
  $("#top").innerHTML = `<div class="lv"><b>Niveau ${S.lvl}</b><div class="xpbar"><i style="width:${clamp(S.xp / need * 100, 0, 100)}%"></i></div></div><span class="res en">⚡ ${enNow()}/${enMax()}</span><span class="res" data-a="gemtap"><span class="gem"></span>${fmt(S.gems)}</span><span class="res"><span class="zel"></span>${fmt(S.zel)}</span><button class="gear qbtn" data-a="nav" data-x="quetes" aria-label="Quêtes">📜${claimable() ? `<i>${claimable()}</i>` : ""}</button><button class="gear" data-a="nav" data-x="plus" aria-label="Réglages">⚙</button>`;
}
// Bouton « retour » du téléphone : on garde un historique des écrans du jeu et une entrée piège dans l'historique du navigateur.
// Retour = ferme la fenêtre ouverte, sinon revient à l'écran précédent ; à l'accueil, il faut appuyer deux fois pour quitter.
const NAVH = []; let navBack = false, navQuit = 0;
function navInit() { // le piège est posé au premier toucher : Chrome ignore les entrées ajoutées sans interaction
  addEventListener("pointerdown", () => { try { history.pushState({ hds: 1 }, ""); } catch (e) {} }, { once: true, capture: true });
  addEventListener("popstate", () => {
    if (Date.now() - navQuit < 2000) { try { history.back(); } catch (e) {} return; }
    try { history.pushState({ hds: 1 }, ""); } catch (e) {}
    const pro = document.querySelector(".pro"); if (pro) return;
    if (!$("#modal").hidden) return closeModal();
    if (!$("#battle").hidden) return toast("En combat : utilise « Fuir » pour partir");
    const p = NAVH.pop(); if (p) { navBack = true; go(p.v, p.a); navBack = false; return; }
    navQuit = Date.now(); toast("Appuie encore sur retour pour quitter le jeu");
  });
}
function go(v, arg) { if (!navBack && (v !== VIEW || (arg ?? null) !== (VARG ?? null))) { NAVH.push({ v: VIEW, a: VARG }); if (NAVH.length > 30) NAVH.shift(); } VIEW = v; VARG = arg; try { music(v === "havre" ? "taniere" : v === "noel" ? "noel" : "menu"); } catch (e) {} document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("on", b.dataset.v === v || (v === "zones" && b.dataset.v === (isDj(arg) ? "donj" : "monde")) || (v === "raid" && b.dataset.v === "donj"))); renderTop(); (VIEWS[v] || VIEWS.monde)(arg); $("#view").scrollTop = 0; }
function modal(html) { $("#sheet").innerHTML = html; $("#modal").hidden = false; $("#sheet").scrollTop = 0; $("#modal").scrollTop = 0; }
function closeModal() { $("#modal").hidden = true; }

// ================= Vues =================
const VIEWS = {};
VIEWS.monde = () => {
  const ACTS = { 1: ["Acte I · Héritage du Dernier Soleil", "Syntara"], 2: ["Acte II · L'Empire des Cendres", "Elya"], 3: ["Acte III · Le Dernier Vestige", "la Meute"] };
  let curA = 0;
  const wl = WORLDS.map((w, i) => {
    const hd = (w.act || 1) !== curA ? (curA = w.act || 1, `<div class="sec">${esc(ACTS[curA][0])} <small style="opacity:.7;font-weight:400">· guide : ${esc(ACTS[curA][1])}</small></div>`) : "";
    const done = w.zones.filter((_, z) => S.clr[w.id + z]).length, lock = i > 0 && !S.clr[WORLDS[i - 1].id + BZ(WORLDS[i - 1])] && !S.clr[w.id + 0];
    return hd + `<button class="world ${lock ? "lock" : ""}" data-a="${lock ? "locked" : "world"}" data-x="${w.id}">${(window.PLANET || {})[w.id] ? `<img class="planet" src="${PLANET[w.id]}" alt="">` : `<span class="ball" style="background:radial-gradient(circle at 35% 35%,${w.sky[1]},${w.sky[0]})"></span>`}<span class="grow"><h3>${esc(w.n)}</h3><small>${esc(w.sub)} · niv. ${w.lv}+</small></span><span class="prog">${lock ? "Verrouillé" : done + "/" + w.zones.length}</span></button>`;
  }).join("");
  $("#view").innerHTML = `<div class="hero"><canvas id="heroc"></canvas><div class="t"><h1>Braves du Voile</h1><p>Héritage du Dernier Soleil · ${cdxSeen()}/${CDX().length} héros rencontrés</p></div></div>
  <div class="soon"><b>Scènes d'histoire</b><span>Prochainement</span><p>Des dialogues entre les personnages avant et après chaque boss, tirés des tomes, façon Tales of Berseria.</p></div>
  ${wl}<div class="sec">Acte IV · La Réalité fracturée</div><button class="world lock" data-a="locked" data-x="">${ballOf("acte4", "#5a3a8a", "#0a0612")}<span class="grow"><h3>La faille ne se referme pas</h3><small>Le Rhein totalitaire est trop puissant. La Meute et Syntara tiennent bon… en attendant de l'aide.</small></span><span class="prog">Arrive bientôt</span></button>`;
};
const ballOf = (id, c1, c2) => ((window.PLANET || {})[id = id.startsWith("dj-eclats-") ? "dj-eclats" : id]) ? `<img class="planet" src="${PLANET[id]}" alt="">` : `<span class="ball" style="background:radial-gradient(circle at 35% 35%,${c1},${c2})"></span>`;
const djBtn = (dj, tag) => { const done = dj.tiers.filter((_, z) => S.clr[dj.id + z]).length; return `<button class="world" data-a="world" data-x="${dj.id}">${ballOf(dj.id, dj.ball[0], dj.ball[1])}<span class="grow"><h3>${esc(dj.n)}${tag ? ` <span class="evt">${tag}</span>` : ""}</h3><small>${esc(dj.sub)} · ${esc(dj.desc)}</small></span><span class="prog">${done}/${dj.tiers.length}</span></button>`; };
// Donjons rangés en sous-pages : Événements, Mékhans (expérience), Trésors (zels, éclats, larmes), Combats (raid, épreuves, défis).
const DJTABS = [["evt", "✦", "Événements"], ["mek", "⚙", "Mékhans"], ["tre", "◆", "Trésors"], ["cbt", "⚔", "Combats"]];
VIEWS.donj = () => {
  const ev = eventDj(), f = S.faille && S.faille.exp > Date.now() ? S.faille : null, tab = UI.dtab || "evt";
  const x2 = id => id === ev ? "Butin ×2 aujourd'hui" : "";
  const mek = DONJONS.filter(d => d.id.startsWith("dj-xp")), tre = DONJONS.filter(d => !d.id.startsWith("dj-xp"));
  const tabs = `<div class="utabs djtabs">${DJTABS.map(([k, ic, n]) => `<button class="${tab === k ? "on" : ""}" data-a="dtab" data-x="${k}"><i>${ic}</i>${n}</button>`).join("")}</div>`;
  let body = "";
  if (tab === "evt") body = `${noelOn() ? `<button class="world noelb" data-a="nav" data-x="noel">${ballOf("dj-noel", "#ffffff", "#c43a3a")}<span class="grow"><h3>Noël à Morn'zaar <span class="evt">Limité</span></h3><small>Calendrier de l'Avent, donjon festif et boutique de Flocons</small></span><span class="prog">${fmt(S.ev.flo)} ❄</span></button>` : ""}
    <div class="sec">Butin du jour</div>${djBtn(DONJONS.find(d => d.id === ev), "Butin ×2 aujourd'hui")}
    <div class="sec">Week-end</div>${isWeekend() ? djBtn(PARADE, "Week-end") : `<div class="panel muted">La <b>Parade dorée</b> revient le week-end : des mékhans dorés par dizaines.</div>`}
    <div class="sec">Failles temporaires</div>${f ? `${djBtn(failleW(), "Expire dans " + fmtDur(f.exp - Date.now()))}` : `<div class="panel muted">Aucune faille ouverte. Aménage le <b>Poste de guet</b> de la Tanière pour en repérer (${keysNow()} clé${keysNow() > 1 ? "s" : ""} de faille).</div>`}`;
  else if (tab === "mek") body = `<p class="muted djhint">De quoi nourrir tes héros : les mékhans se fusionnent pour donner de l'expérience.</p>${mek.map(dj => djBtn(dj, x2(dj.id))).join("")}${isWeekend() ? djBtn(PARADE, "Week-end") : ""}`;
  else if (tab === "tre") body = `<p class="muted djhint">Zels, éclats d'évolution et Larmes du Souffle.</p>${tre.map(dj => djBtn(dj, x2(dj.id))).join("")}`;
  else body = `<div class="sec">Raid</div><button class="world raidb" data-a="nav" data-x="raid">${ballOf("dj-raid", "#e0b0ff", "#3a0a4a")}<span class="grow"><h3>Raid · Destructeur</h3><small>Increvable · classement des Braves · ${RAID_TRIES - raidS().n}/${RAID_TRIES} essais</small></span><span class="prog">${raidS().best ? fmt(raidS().best) : "—"}</span></button>
    <div class="sec">Fin de jeu</div><button class="world" data-a="nav" data-x="tour">${ballOf("dj-tour", "#ffd76a", "#2a1040")}<span class="grow"><h3>La Tour du Voile <span class="evt">Nouveau</span></h3><small>50 étages · une règle par étage · remise à zéro chaque mois</small></span><span class="prog">${tourS().f}/${TOUR_N}</span></button>
    <div class="sec">Épreuves</div>${djBtn(RALEW, "Nouveau")}
    <div class="sec">Entraînement</div>${djBtn(MANNW, "Nouveau")}
    <div class="sec">Défis</div><div class="soon"><b>Mode Défi</b><span>Prochainement</span><p>Des équipes fixes de plus en plus coriaces, un classement personnel, et peut-être les équipes de tes amis à affronter.</p></div>`;
  $("#view").innerHTML = `<div class="hero" style="height:130px"><canvas id="heroc" data-w="dj-xp"></canvas><div class="t"><h1 style="font-size:26px">Donjons</h1><p>Entraînement, butin et événements</p></div></div>${tabs}${body}`;
};
// ---- Raid : le Destructeur ranimé par le Râle ----
function raidS() { const t = today(); let R = S.raid; if (!R) R = S.raid = { day: t, n: 0, best: 0, pal: {}, id: Math.random().toString(36).slice(2, 12), nm: "" }; if (R.day !== t) { R.day = t; R.n = 0; } return R; }
let RDB = null;
const rdb = () => RDB || (RDB = (async () => { try { const c = window.claude; if (!c || !c.use) return null; return await c.use("db"); } catch (e) { return null; } })());
async function raidTop(el) {
  if (!el) return; el.textContent = "Chargement du classement…"; let done = false;
  const tm = setTimeout(() => { if (!done) el.textContent = "Classement indisponible pour l'instant."; }, 10000);
  try {
    if (cloudOn()) { // GitHub Pages : le classement vient des comptes en ligne (table scores)
      const rows = (await sb("scores?select=user_id,pseudo,raid&raid=gt.0&order=raid.desc&limit=5") || []).map(r => ({ n: String(r.pseudo || "Chef sans nom").slice(0, 16), s: Math.max(0, Math.round(+r.raid || 0)), u: 0, me: !!(CS && r.user_id === CS.uid) }));
      done = true; clearTimeout(tm); el.textContent = "";
      if (!rows.length) el.textContent = "Personne n'a encore affronté le Destructeur. La place est libre !";
      rows.forEach((r, i) => { const d = document.createElement("div"); d.className = "rtop" + (r.me ? " me" : ""); const rk = document.createElement("b"); rk.className = "rk"; rk.textContent = ["🥇", "🥈", "🥉", "4", "5"][i]; const n = document.createElement("span"); n.className = "grow"; n.textContent = r.n + (r.me ? " (toi)" : ""); const sc = document.createElement("b"); sc.className = "sc"; sc.textContent = fmt(r.s); d.append(rk, n, sc); el.appendChild(d); });
      if (!CS) { const p = document.createElement("p"); p.className = "rates"; p.style.margin = "8px 0 0"; p.textContent = "Connecte-toi (Réglages, compte en ligne) pour apparaître au classement."; el.appendChild(p); }
      return;
    }
    const db = await rdb(); if (!db) { done = true; clearTimeout(tm); el.textContent = "Classement indisponible ici : ouvre le jeu sur GitHub Pages et connecte-toi."; return; }
    let snap; try { snap = await db.collection("raid").orderBy("s", "desc").limit(5).get(); } catch (e) { snap = await db.collection("raid").get(); }
    done = true; clearTimeout(tm);
    const me = raidS().id, rows = (snap.docs || []).map(d => { const v = d.data ? d.data() : null; return v && typeof v.s === "number" && isFinite(v.s) ? { n: String(v.n || "Chef sans nom").slice(0, 16), s: Math.max(0, Math.round(v.s)), u: +v.u || 0, me: d.id === me } : null; }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 5);
    el.textContent = ""; if (!rows.length) { el.textContent = "Personne n'a encore affronté le Destructeur. La place est libre !"; return; }
    rows.forEach((r, i) => { const d = document.createElement("div"); d.className = "rtop" + (r.me ? " me" : ""); const rk = document.createElement("b"); rk.className = "rk"; rk.textContent = ["🥇", "🥈", "🥉", "4", "5"][i];
      d.appendChild(rk); if (r.u && DEF[r.u]) { const im = document.createElement("img"); im.className = "pix"; im.width = 30; im.alt = ""; im.src = unitURL(r.u); d.appendChild(im); }
      const n = document.createElement("span"); n.className = "grow"; n.textContent = r.n + (r.me ? " (toi)" : ""); const sc = document.createElement("b"); sc.className = "sc"; sc.textContent = fmt(r.s); d.append(n, sc); el.appendChild(d); });
  } catch (e) { done = true; clearTimeout(tm); el.textContent = "Classement indisponible pour l'instant."; }
}
async function raidPush() {
  const R = raidS(); if (!R.best) return;
  if (cloudOn()) { if (CS) { CLOUD_DIRTY = 1; await cloudPush(true); R.sent = R.best; R.perr = 0; save(); } if (VIEW === "raid" && $("#modal").hidden) go("raid"); return; }
  try { const db = await rdb(); if (!db) return; const lead = byUid(S.squad[0]); await db.doc("raid/" + R.id).set({ n: (R.nm || "Chef sans nom").slice(0, 16), s: R.best, u: lead ? lead.id : 0, t: Date.now() }); R.sent = R.best; R.perr = 0; save(); } catch (e) { R.perr = 1; save(); }
  if (VIEW === "raid" && $("#modal").hidden) go("raid");
}
function raidNameSheet(then) {
  modal(`<h2 class="f">Ton nom au classement</h2><p style="color:var(--mute)">Visible par tous ceux qui jouent avec le lien. 16 caractères maximum.</p><input id="rnm" class="txtin" maxlength="16" autocomplete="off" placeholder="Chef sans nom"><div class="btns"><button class="gold" data-a="rnmok" data-x="${then ? 1 : 0}">Valider</button><button class="ghost" data-a="close">Annuler</button></div>`);
  $("#rnm").value = raidS().nm || ""; setTimeout(() => { try { $("#rnm").focus(); } catch (e) {} }, 50);
}
VIEWS.raid = () => {
  const R = raidS(), left = Math.max(0, RAID_TRIES - R.n), p = EART[RAID_N[1]], src = p ? (window.EDATA || {})[p] || p : "";
  $("#view").innerHTML = `<button class="ghost" data-a="nav" data-x="donj">← Donjons</button>
  <div class="hero raidh" style="height:170px;margin-top:10px"><canvas id="heroc" data-w="dj-raid"></canvas>${src ? `<img class="pix raidimg" src="${src}" alt="">` : ""}<div class="t"><h1 style="font-size:21px">Destructeur<br>ranimé par le Râle</h1><p>Raid · Increvable</p></div></div>
  <div class="panel"><p class="lore" style="margin-top:0">Une machine de siège qu'on croyait éteinte depuis des siècles. Le Râle, l'anti-Souffle, la fait marcher quand même : chaque plaque qui tombe découvre des cristaux Nihil. Le Râle répare chaque blessure à mesure qu'on la lui inflige : personne ne peut l'abattre. On peut seulement lui faire mal.</p>
  <p style="margin-bottom:0">Impossible de le vaincre : seuls comptent les dégâts. À chaque tour il <b style="color:#ff8a4a">surchauffe</b> et frappe 15 % plus fort. Inflige un maximum de dégâts avant que ton équipe tombe. Son blindage cède à <b>150 000</b> puis à <b>500 000</b> dégâts, et il devient plus violent.</p></div>
  <div class="row raidst"><div class="panel grow"><small>Ton record</small><b>${R.best ? fmt(R.best) : "—"}</b></div><div class="panel grow"><small>Essais du jour</small><b>${left}/${RAID_TRIES}</b></div></div>
  <button class="gold raidgo" data-a="raidgo" ${left <= 0 ? "disabled" : ""}>${left > 0 ? "Lancer le raid · gratuit" : "Plus d'essai, reviens demain"}</button>
  <div class="sec">Classement des Braves · top 5</div><div class="panel" id="raidtop"></div>
  <div class="row" style="justify-content:space-between;margin:-4px 2px 6px"><small id="raidme" style="color:var(--mute)"></small><button class="ghost sm" data-a="raidnm">Changer de nom</button></div>
  <div class="sec">Paliers · récompense unique</div><div class="panel">${RAID_PAL.map((q, i) => `<div class="row rpal${R.pal[i] ? " ok" : ""}"><span class="grow">${fmt(q[0])} dégâts</span><span class="mat"><span class="gem"></span>${q[1]}</span><span class="mat"><span class="zel"></span>${fmt(q[2])}</span><span class="ck">${R.pal[i] ? "✓" : ""}</span></div>`).join("")}</div>`;
  $("#raidme").textContent = cloudOn() ? (CS ? "Ton nom au classement : " + CS.pseudo + " (ton pseudo de compte)" : "Non connecté : ton score reste dans ce navigateur") : "Ton nom : " + (R.nm || "Chef sans nom") + (R.perr ? " · score non envoyé : le classement de cette version est en lecture seule. Envoie une capture de ton score à Berzy, il l'ajoutera." : "");
  raidTop($("#raidtop"));
};
VIEWS.noel = () => {
  const today = new Date(), dnow = today.getMonth() === 11 ? today.getDate() : 0, done = NOELDJ.tiers.filter((_, z) => S.clr["dj-noel" + z]).length;
  $("#view").innerHTML = `<button class="ghost" data-a="nav" data-x="donj">← Donjons</button><div class="hero noel" style="height:140px;margin-top:10px"><canvas id="heroc" data-w="dj-noel"></canvas><div class="t"><h1 style="font-size:26px">Noël à Morn'zaar</h1><p>Jusqu'au 6 janvier · ${fmt(S.ev.flo)} ❄ Flocons</p></div></div>
  <p class="story">Corvin a installé un marché de Noël au milieu des docks. Ses mékhans livreurs ont un peu trop bu d'huile de moteur, et tout ce petit monde se bat pour les cadeaux. La Meute compte bien en récupérer sa part.</p>
  <div class="sec">Calendrier de l'Avent</div><div class="adv">${Array.from({ length: 25 }, (_, i) => { const d = i + 1, got = S.ev.adv[d], can = d === dnow && !got, past = d < dnow && !got, r = ADVENT(d); return `<button class="advd ${got ? "got" : can ? "can" : past ? "past" : ""} ${d >= 24 ? "big" : ""}" data-a="adv" data-x="${d}" ${can ? "" : "disabled"}><b>${d}</b><small>${got ? "✓" : esc(r.txt)}</small></button>`; }).join("")}</div>
  <p class="muted" style="font-size:13px;margin:4px 2px 0">Une case par jour, à ouvrir le jour même.</p>
  <div class="sec">Donjon d'événement · ${done}/${NOELDJ.tiers.length}</div>
  ${NOELDJ.tiers.map((z, i) => { const lock = i > 0 && !S.clr["dj-noel" + (i - 1)]; return `<button class="zone" data-a="${lock ? "locked" : "zone"}" data-x="dj-noel|${i}" ${lock ? 'style="opacity:.45"' : ""}><span><span class="f" style="font-size:16px">${z.n}</span><br><small style="font:400 13px Barlow;color:var(--mute)">${DJREW["dj-noel"](i)} · ${enCost("dj-noel", i)} ⚡</small></span><span class="ok">${lock ? "Verrouillé" : "Niv. " + z.lv}</span></button>`; }).join("")}
  <div class="sec">Boutique de Corvin · ${fmt(S.ev.flo)} ❄</div>
  ${SHOP.filter(it => !it.hero || (window.ARTX || {})[it.hero]).map(it => { const n = S.ev.shop[it.k] || 0, out = n >= it.st; return `<div class="bld row">${it.hero ? `<img class="pix" style="height:56px;margin-right:8px" src="${unitURL(it.hero)}" alt="">` : ""}<span class="grow">${esc(it.n)}<br><small class="muted">${out ? "Épuisé" : "Reste " + (it.st - n)}</small></span><button class="gold" data-a="buy" data-x="${it.k}" ${out || S.ev.flo < it.p ? "disabled" : ""}>${it.p} ❄</button></div>`; }).join("")}
  ${noelReady() ? `<button class="gold wide" data-a="nav" data-x="invoc" style="margin-top:12px">🎄 Appel de Noël : Kael, Mira, Alesha, Grelot, Boulon et Frimas</button>` : ""}${!noelReady() ? `<div class="soon"><b>Héros de Noël</b><span>Prochainement</span><p>Des versions festives de la Meute, à invoquer avec des Flocons et des gemmes dès que leurs illustrations seront prêtes.</p></div>` : ""}`;
};
VIEWS.havre = () => {
  const h = habit(), f = S.faille && S.faille.exp > Date.now() ? S.faille : null, keys = keysNow();
  const room = r => { const l = roomLv(r.k), c = roomCost(r, l), lock = h < r.need, mx = l >= RMAX, st = stock(r.k), ok = !lock && !mx && S.zel >= c.zel && S.res.fer >= c.fer && S.res.comp >= c.comp;
    const cost = `${fmt(c.zel)} zels · ${c.fer} ferraille${c.comp ? " · " + c.comp + " composants" : ""}`;
    return `<div class="bld ${l ? "" : "ruin"} ${lock ? "locked" : ""}"><div class="row"><img class="pix occ" src="${unitURL(r.who)}" alt=""><div class="grow"><div class="row"><h3 class="grow">${r.n}</h3><span class="lvb">${l ? "Niv. " + l : lock ? h.toFixed(0) + " / " + r.need + " %" : "En ruine"}</span></div><p class="muted" style="margin:2px 0 0;font-size:13.5px">${r.d}</p></div></div>
    ${l ? `<div class="row" style="justify-content:space-between;font-size:13.5px;margin-top:8px"><span>${r.eff(l)}</span>${r.prod ? `<span>Stock : <b>${r.prod.r === "zel" ? fmt(Math.floor(st)) : Math.floor(st)}</b></span>` : ""}</div>` : ""}
    <div class="btns">${l && r.prod && r.prod.r !== "key" ? `<button class="gold" data-a="hcol" data-x="${r.k}" ${st < 1 ? "disabled" : ""}>Récolter</button>` : ""}${l && r.k === "guet" ? `<button class="gold" data-a="faille" ${keys < 1 || f ? "disabled" : ""}>${f ? "Faille ouverte" : "Ouvrir une faille · " + keys + " clé" + (keys > 1 ? "s" : "")}</button>` : ""}
    <button data-a="build" data-x="${r.k}" ${ok ? "" : "disabled"}>${mx ? "Niveau max" : lock ? "Habitabilité " + r.need + " % requise" : (l ? "Améliorer · " : "Aménager · ") + cost}</button></div></div>`; };
  $("#view").innerHTML = `<div class="hero" style="height:150px"><canvas id="heroc" data-bg="havre" data-ay="0.22" data-dim="${(0.45 * (1 - h / 100)).toFixed(2)}"></canvas><div class="t"><h1 style="font-size:26px">La Tanière</h1><p>Le hangar de la Meute, à Morn'zaar</p></div></div>
  <p class="story">Un hangar délabré, des courants d'air, vingt gamins. Ramène des marchandises de tes combats pour l'aménager pièce par pièce. Plus il est habitable, plus il produit.</p>
  <div class="panel"><div class="row" style="justify-content:space-between"><b class="f">Habitabilité</b><b>${h.toFixed(0)} %</b></div><div class="xpbar hab" style="margin:8px 0"><i style="width:${h}%"></i></div>
  <div class="row" style="justify-content:space-between;font-size:14px"><span>Ferraille : <b>${fmt(S.res.fer)}</b></span><span>Composants : <b>${fmt(S.res.comp)}</b></span><span>Production ×${habMul().toFixed(2).replace(".", ",")}</span></div></div>
  ${f ? `<div class="panel">Une <b>faille ${EL[f.el].n}</b> est ouverte : elle se referme dans ${fmtDur(f.exp - Date.now())}. <button class="gold" data-a="nav" data-x="donj" style="margin-top:8px;width:100%">Y aller</button></div>` : ""}
  ${ROOMS.some(r => r.prod && r.prod.r !== "key" && roomLv(r.k) && stock(r.k) >= 1) ? `<button class="gold wide" data-a="hall">Tout récolter</button>` : ""}
  ${ROOMS.map(room).join("")}
  <div class="soon"><b>Havre Amedda</b><span>Prochainement · V2</span><p>Quand l'histoire le permettra, la Meute s'installera au Havre : un vrai territoire à développer… et à défendre. Les attaques gèleront la production : à toi d'équilibrer ton appétit de ressources et la fragilité de la Meute.</p></div>`;
};
VIEWS.quetes = () => {
  const qs = dailyQuests(), all = qs.every(q => q.done);
  $("#view").innerHTML = `${claimable() ? `<button class="gold wide" data-a="qall">Tout récupérer (${claimable()})</button>` : ""}<div class="sec">Quêtes du jour</div>${qs.map((q, i) => `<div class="bld"><div class="row"><span class="grow">${q.t}</span><b>${q.p} / ${q.n}</b></div><div class="xpbar" style="margin:8px 0"><i style="width:${q.p / q.n * 100}%"></i></div><div class="btns"><button class="gold" data-a="qclaim" data-x="${i}" ${q.done || q.p < q.n ? "disabled" : ""}>${q.done ? "Récupérée" : "+3 gemmes · +30 ferraille"}</button></div></div>`).join("")}
  <div class="btns"><button class="gold" data-a="qbonus" ${all && !S.q.bonus ? "" : "disabled"}>${S.q.bonus ? "Bonus du jour récupéré" : "Bonus : les 3 quêtes · +5 gemmes, +2 composants"}</button></div>
  <div class="sec">Succès</div>${ACH.map((a, i) => { const v = achVal(a[0]), ok = v >= a[1]; return `<div class="bld ${S.ach[i] ? "int" : ""}"><div class="row"><span class="grow"><b>${a[2]}</b><br><small class="muted">${{ wins: "Victoires", sparks: "Sparks", seen: "Héros rencontrés", six: "Héros 6★", hab: "Habitabilité de la Tanière (%)", boss: "Boss vaincus", dj: "Combats de donjon", harvest: "Récoltes à la Tanière" }[a[0]]} : ${fmt(Math.min(v, a[1]))} / ${fmt(a[1])}</small></span><button class="gold" data-a="aclaim" data-x="${i}" ${S.ach[i] || !ok ? "disabled" : ""}>${S.ach[i] ? "✓" : "+" + a[3]}</button></div></div>`; }).join("")}`;
};
// La Tour : la liste des étages, du plus haut au plus bas, l'étage en cours mis en avant.
VIEWS.tour = () => {
  const T = tourS(), d = new Date(), nx = new Date(d.getFullYear(), d.getMonth() + 1, 1), left = Math.ceil((nx - d) / 864e5) + " j";
  const fl = i => { const M = tourMod(i), done = i < T.f, cur = i === T.f, lock = i > T.f, b = tourBoss(i);
    return `<button class="zone tfl${cur ? " cur" : ""}${b ? " tboss" : ""}" data-a="${lock ? "tlock" : "zone"}" data-x="dj-tour|${i}" ${lock ? 'style="opacity:.5"' : ""}><span><span class="f" style="font-size:16px">Étage ${i + 1}${b ? " · " + esc(M.d) : ""}</span><br><small style="font:400 13px Barlow;color:var(--mute)">${b ? "Gardien de la Tour" : esc(M.n) + " · " + esc(M.d)} · Niv. ${TOURW.tiers[i].lv}</small></span><span class="ok">${done ? "✓" : `<span class="nih"></span>${tourNihil(i)}`}</span></button>`; };
  $("#view").innerHTML = `<div class="hero" style="height:150px"><canvas id="heroc" data-bg="tour" data-ay="0.3"></canvas><div class="t"><h1 style="font-size:24px">La Tour du Voile</h1><p>Fin de jeu · remise à zéro dans ${left}</p></div></div>
  <p class="story">Chaque étage a sa règle. Pas de relance aux gemmes : si tu tombes, tu retentes l'étage. Les cristaux de Nihil se gagnent au premier passage de chaque mois.</p>
  <div class="row raidst"><div class="panel grow"><small>Étage atteint</small><b>${T.f}/${TOUR_N}</b></div><div class="panel grow"><small>Cristaux de Nihil</small><b><span class="nih"></span> ${fmt(S.nihil || 0)}</b></div></div>
  ${T.f < TOUR_N ? `<button class="gold wide" data-a="zone" data-x="dj-tour|${T.f}">Monter à l'étage ${T.f + 1}</button>` : `<div class="panel" style="text-align:center"><b>Sommet atteint !</b> La Tour se reforme le mois prochain.</div>`}
  <div class="sec">Étages</div>${Array.from({ length: TOUR_N }, (_, i) => TOUR_N - 1 - i).map(fl).join("")}
  <div class="btns"><button class="ghost" data-a="nav" data-x="donj">Retour aux donjons</button></div>`;
  const cur = $("#view .tfl.cur"); if (cur) setTimeout(() => cur.scrollIntoView({ block: "center" }), 60);
};
VIEWS.zones = wid => {
  if (wid === "dj-tour") return VIEWS.tour();
  const isD = isDj(wid), W = getW(wid);
  const zl = (isD ? W.tiers : W.zones).map((z, i) => {
    const nm = isD ? "Palier " + (i + 1) + " · " + z.n : z, lv = isD ? z.lv : zLv(W, i), lock = i > 0 && wid !== "dj-mann" && !S.clr[wid + (i - 1)], ok = S.clr[wid + i];
    const sub = isD ? DJREW[wid](i) + (ok || wid === "dj-mann" ? "" : " · 1er passage : +" + (2 + i) + " gemmes") : (i === BZ(W) ? (SCRIPTED.has(wid) ? "Boss · " : "Boss · combat unique · ") : "") + (ok ? "Terminé" : "Premier passage : +" + (i === BZ(W) ? 10 : 2) + " gemmes");
    return `<button class="zone" data-a="${lock ? "locked" : "zone"}" data-x="${wid}|${i}" ${lock ? 'style="opacity:.45"' : ""}><span><span class="f" style="font-size:16px">${esc(nm)}</span><br><small style="font:400 13px Barlow;color:var(--mute)">${esc(sub)}</small></span><span class="ok">${lock ? "Verrouillé" : "Niv. " + lv + "<br><small>" + enCost(wid, i) + " ⚡</small>"}</span></button>`;
  }).join("");
  $("#view").innerHTML = `<button class="ghost" data-a="nav" data-x="${wid === "dj-noel" ? "noel" : isD ? "donj" : "monde"}">${wid === "dj-noel" ? "← Noël" : isD ? "← Donjons" : "← Histoire"}</button><div class="hero" style="height:120px;margin-top:10px"><canvas id="heroc" data-w="${wid}"></canvas><div class="t"><h1 style="font-size:24px">${esc(W.n)}</h1><p>${esc(W.sub)}</p></div></div>${W.story ? `<p class="story">${esc(W.story)}</p>` : ""}${zl}`;
};
// ================= Équipements (fin de jeu) =================
// 3 emplacements par héros : arme (ATK), armure (PV, DEF), accessoire (REC + un effet). Effets aussi sur armes et armures 4★+.
// Trouvés dans la Tour du Voile et contre l'Écho du Râle, ou fabriqués à l'Atelier de Tariq avec des cristaux de Nihil.
const EQ_SLOTS = { arme: { n: "Arme", ic: "⚔" }, armure: { n: "Armure", ic: "⛨" }, acc: { n: "Accessoire", ic: "◈" } };
const EQ_NAMES = {
  arme: [, "Couteau de ferrailleur", "Vibrolame de contrebande", "Fusil à impulsion", "Lame ashkaari", "Fil-de-Souffle"],
  armure: [, "Veste rapiécée", "Gilet de cuir de Morn'zaar", "Plastron de milicien", "Cuirasse auren", "Manteau du Dernier Soleil"],
  acc: [, "Écrou porte-bonheur", "Bracelet de la Meute", "Pendentif de Nyssara", "Médaillon du conseil", "Éclat de Nihil serti"] };
const EQ_ST = { atk: [0, 50, 110, 200, 330, 520], hp: [0, 250, 550, 1000, 1650, 2600], def: [0, 30, 70, 130, 210, 330], rec: [0, 30, 70, 130, 210, 330] };
const EQ_MAIN = { arme: ["atk"], armure: ["hp", "def"], acc: ["rec"] };
const EQ_PAS = {
  crit: { n: r => `Critiques +${4 * r} %`, v: r => 0.04 * r }, spark: { n: r => `Dégâts des Sparks +${4 * r} %`, v: r => 0.04 * r },
  mit: { n: r => `Dégâts reçus -${2 * r} %`, v: r => 0.02 * r }, regen: { n: r => `Régénère ${(0.6 * r).toFixed(1).replace(".", ",")} % des PV par tour`, v: r => 0.006 * r },
  atk: { n: r => `ATK +${3 * r} %`, v: r => 0.03 * r }, def: { n: r => `DEF +${3 * r} %`, v: r => 0.03 * r }, bcf: { n: () => "Jauge BB +1 par tour", v: () => 1, min: 4 } };
const EQ_MAX = 10, EQ_INV = 120, EQ_LV = 0.08;
const EQSTN = { atk: "ATK", hp: "PV", def: "DEF", rec: "REC" };
function mkItem(slot, r) {
  const it = { i: (S.eqN = (S.eqN || 0) + 1), s: slot, r, k: 0, st: {}, on: 0 };
  EQ_MAIN[slot].forEach(k => it.st[k] = Math.round(EQ_ST[k][r] * rnd(0.9, 1.1)));
  if (slot === "acc" || r >= 4) { const ps = Object.keys(EQ_PAS).filter(k => !EQ_PAS[k].min || r >= EQ_PAS[k].min); it.p = pick(ps); }
  return it;
}
const itemSt = it => { const o = {}; for (const k in it.st) o[k] = Math.round(it.st[k] * (1 + EQ_LV * it.k)); return o; };
const itemName = it => EQ_NAMES[it.s][it.r] + (it.k ? " +" + it.k : "");
const itemPas = it => it.p ? EQ_PAS[it.p].n(it.r) : "";
const eqWho = it => { const u = it.on && byUid(it.on); return u ? "chez " + uname(u) : ""; };
const eqOn = uid => (S.eq || []).filter(it => it.on === uid);
const eqUpCost = it => ({ n: it.r * (it.k + 1) * 2, z: 2000 * it.r * (it.k + 1) });
const eqScrap = it => it.r * it.r + Math.floor(Array.from({ length: it.k }, (_, k) => it.r * (k + 1) * 2).reduce((a, b) => a + b, 0) / 2);
function giveItem(slot, r) { S.eq = S.eq || []; if (S.eq.length >= EQ_INV) { S.nihil = (S.nihil || 0) + r * r; return null; } const it = mkItem(slot || pick(Object.keys(EQ_SLOTS)), Math.max(1, Math.min(5, r))); S.eq.push(it); return it; }
// Bonus d'équipement d'un héros : stats à plat et effets (cumulés par type).
function eqBonus(uid) { const b = { st: { atk: 0, hp: 0, def: 0, rec: 0 }, p: {} }; for (const it of eqOn(uid)) { const s = itemSt(it); for (const k in s) b.st[k] += s[k]; if (it.p) b.p[it.p] = (b.p[it.p] || 0) + EQ_PAS[it.p].v(it.r); } return b; }
const eqImg = (s, r) => `<img class="pix" src="eq/${s}-${r}.png" alt="${EQ_SLOTS[s].ic}">`;
const ichip = it => `<span class="eqi r${it.r}">${eqImg(it.s, it.r)}</span>`;
const itemLine = (it, act, x, extra) => { const s = itemSt(it); return `<button class="eqrow r${it.r}" data-a="${act}" data-x="${x}">${ichip(it)}<span class="grow"><b>${esc(itemName(it))}</b> <small>${"★".repeat(it.r)}</small><br><small>${Object.keys(s).map(k => EQSTN[k] + " +" + fmt(s[k])).join(" · ")}${it.p ? " · " + itemPas(it) : ""}</small></span>${extra || ""}</button>`; };
// La fiche d'un objet : qui le porte, l'améliorer, le démanteler.
function itemSheet(id) {
  const it = (S.eq || []).find(x => x.i === +id); if (!it) return closeModal(); const c = eqUpCost(it), w = it.on ? byUid(it.on) : null, ok = it.k < EQ_MAX && (S.nihil || 0) >= c.n && S.zel >= c.z;
  modal(`<h2 class="f">${ichip(it)} ${esc(itemName(it))}</h2><p style="margin:4px 0">${"★".repeat(it.r)} · ${EQ_SLOTS[it.s].n}${w ? " · porté par <b>" + esc(uname(w)) + "</b>" : ""}</p>
  <div class="panel">${Object.entries(itemSt(it)).map(([k, v]) => `<div class="row"><span class="grow">${EQSTN[k]}</span><b>+${fmt(v)}</b></div>`).join("")}${it.p ? `<div class="row"><span class="grow">Effet</span><b>${itemPas(it)}</b></div>` : ""}</div>
  <div class="btns"><button class="gold" data-a="equp" data-x="${it.i}" ${ok ? "" : "disabled"}>${it.k >= EQ_MAX ? "Amélioration max (+10)" : `Améliorer +${it.k + 1} · <span class="nih"></span>${c.n} · ${fmt(c.z)} zels`}</button>
  ${it.on ? `<button data-a="equnset" data-x="${it.i}">Retirer</button>` : `<button class="ghost" data-a="eqscrap" data-x="${it.i}">Démanteler · <span class="nih"></span>+${eqScrap(it)}</button>`}<button class="ghost" data-a="close">Fermer</button></div>`);
}
// Choisir un objet pour l'emplacement d'un héros.
function eqPick(uid, slot) {
  const u = byUid(uid), cur = eqOn(uid).find(it => it.s === slot), list = (S.eq || []).filter(it => it.s === slot && it.on !== uid).sort((a, b) => b.r - a.r || b.k - a.k);
  modal(`<h2 class="f">${EQ_SLOTS[slot].ic} ${EQ_SLOTS[slot].n} · ${esc(uname(u))}</h2>${cur ? `<div class="sec">Équipé</div>${itemLine(cur, "eqinfo", cur.i)}<div class="btns"><button data-a="equnset" data-x="${cur.i}|${uid}">Retirer</button></div>` : ""}
  <div class="sec">Ton inventaire (${list.length})</div>${list.length ? list.map(it => itemLine(it, "eqset", it.i + "|" + uid, it.on ? `<small class="muted">chez ${esc(eqWho(it))}</small>` : "")).join("") : `<p class="muted">Aucun objet de ce type. Gagne-en dans la Tour du Voile ou fabrique-en à l'Atelier de Tariq (Unités → Équipement).</p>`}
  <div class="btns"><button class="ghost" data-a="unit" data-x="${uid}">Retour au héros</button></div>`);
}
const FORGE = [
  { k: "simple", n: "Façonnage", d: "2★ ou 3★", c: { n: 15, fer: 200, comp: 0 }, roll: () => Math.random() < 0.6 ? 2 : 3 },
  { k: "fin", n: "Travail soigné", d: "3★ ou 4★", c: { n: 40, fer: 500, comp: 2 }, roll: () => Math.random() < 0.65 ? 3 : 4 },
  { k: "chef", n: "Chef-d'œuvre", d: "4★, et 30 % de chances de 5★", c: { n: 100, fer: 1000, comp: 5 }, roll: () => Math.random() < 0.3 ? 5 : 4 }];
function eqView(tabs) {
  UI.eqs = UI.eqs || "arme"; UI.eqf = UI.eqf || "all";
  const inv = (S.eq || []).filter(it => UI.eqf === "all" || it.s === UI.eqf).sort((a, b) => b.r - a.r || b.k - a.k || a.s.localeCompare(b.s));
  $("#view").innerHTML = `${tabs}<div class="row raidst"><div class="panel grow"><small>Cristaux de Nihil</small><b><span class="nih"></span> ${fmt(S.nihil || 0)}</b></div><div class="panel grow"><small>Ferraille · Composants</small><b>${fmt(S.res.fer)} · ${fmt(S.res.comp)}</b></div></div>
  <div class="sec">Atelier de Tariq · fabriquer</div><p class="rates" style="margin:0 0 8px">Tariq transforme les cristaux de Nihil en équipement. Choisis le type d'objet, puis la qualité.</p>
  <div class="tools">${Object.entries(EQ_SLOTS).map(([k, v]) => `<button class="${UI.eqs === k ? "on" : ""}" data-a="eqslot" data-x="${k}">${v.ic} ${v.n}</button>`).join("")}</div>
  ${FORGE.map((f, i) => { const ok = (S.nihil || 0) >= f.c.n && S.res.fer >= f.c.fer && S.res.comp >= f.c.comp; return `<button class="zone" data-a="forge" data-x="${i}" ${ok ? "" : 'style="opacity:.55"'}><span><span class="f" style="font-size:15px">${f.n} · ${f.d}</span><br><small style="font:400 13px Barlow;color:var(--mute)"><span class="nih"></span>${f.c.n} · ${f.c.fer} ferraille${f.c.comp ? " · " + f.c.comp + " composants" : ""}</small></span><span class="ok">${EQ_SLOTS[UI.eqs].ic}</span></button>`; }).join("")}
  <div class="sec">Inventaire (${(S.eq || []).length}/${EQ_INV})</div>
  <div class="tools">${[["all", "Tout"], ...Object.entries(EQ_SLOTS).map(([k, v]) => [k, v.ic + " " + v.n])].map(([k, n]) => `<button class="${UI.eqf === k ? "on" : ""}" data-a="eqfil" data-x="${k}">${n}</button>`).join("")}</div>
  ${inv.length ? inv.map(it => itemLine(it, "eqinfo", it.i, it.on ? `<small class="muted">${esc(eqWho(it))}</small>` : "")).join("") : `<p class="muted">Pas encore d'équipement. Grimpe dans la Tour du Voile (Donjons → Combats) ou fabrique ton premier objet ci-dessus.</p>`}`;
}
// Équipes : glisser pour réordonner, et « Gérer l'équipe » (toucher un héros → choisir sa place)
function teamPut(T, u, i) { const j = T.indexOf(u); if (j >= 0) T[j] = T[i]; T[i] = u; const nt = T.filter(Boolean); T.length = 0; T.push(...nt); }
function sqDrag() {
  const box = $("#view .squad"); if (!box) return;
  const cells = [...box.children];
  cells.forEach((c, i) => {
    c.style.touchAction = "pan-y"; c.addEventListener("dragstart", e => e.preventDefault()); c.addEventListener("contextmenu", e => e.preventDefault());
    c.addEventListener("pointerdown", e => {
      const T = teamArr(UI.tview); if (!T[i] || e.button > 0) return;
      const x0 = e.clientX, y0 = e.clientY, id = e.pointerId; let g = null, over = -1, lx = x0, ly = y0;
      const at = (x, y) => cells.findIndex(k => { const r = k.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
      const mv = ev => {
        if (ev.pointerId !== id) return;
        if (!g) {
          if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 10) return;
          if (Math.abs(ev.clientY - y0) > Math.abs(ev.clientX - x0) * 1.6 && ev.pointerType === "touch") return end(); // geste vertical = défilement
          const r = c.getBoundingClientRect(); g = c.cloneNode(true); g.className = "sqghost";
          Object.assign(g.style, { position: "fixed", left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", pointerEvents: "none", zIndex: 90, opacity: .92, transform: "scale(1.08)", filter: "drop-shadow(0 6px 12px #000a)" });
          document.body.appendChild(g); c.classList.add("sqfrom"); g.dx = x0 - r.left; g.dy = y0 - r.top;
          try { c.setPointerCapture(id); } catch (er) {}
        }
        ev.preventDefault(); lx = ev.clientX; ly = ev.clientY;
        g.style.left = ev.clientX - g.dx + "px"; g.style.top = ev.clientY - g.dy + "px";
        const o = at(ev.clientX, ev.clientY); if (o !== over) { if (over >= 0) cells[over].classList.remove("sqover"); over = o; if (o >= 0 && o !== i) cells[o].classList.add("sqover"); }
      };
      const up = ev => {
        if (ev.pointerId !== id) return; const was = !!g; end();
        if (!was) return;
        const eat = k => { k.stopPropagation(); k.preventDefault(); }; addEventListener("click", eat, { capture: true, once: true }); setTimeout(() => removeEventListener("click", eat, true), 350);
        const j = at(lx, ly); if (j < 0 || j === i) return;
        const T2 = teamArr(UI.tview), u = T2[i];
        if (j >= T2.length) { T2.splice(i, 1); T2.push(u); } else { T2[i] = T2[j]; T2[j] = u; }
        UI.pickSlot = -1; save(); sfx("tap"); const y = $("#view").scrollTop; go("unites"); $("#view").scrollTop = y;
      };
      const end = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); if (g) g.remove(); c.classList.remove("sqfrom"); cells.forEach(k => k.classList.remove("sqover")); };
      addEventListener("pointermove", mv, { passive: false }); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    });
  });
}
function placeAsk(uid) {
  const u = byUid(uid); if (!u) return; const T = teamArr(UI.tview), k = T.indexOf(uid);
  const cell = i => { const o = byUid(T[i]); return `<button class="pl${i === k ? " on" : ""}" data-a="tplace" data-x="${uid}:${i}">${o ? `<img class="pix" src="${unitURL(o.id, o.s)}" alt="">` : `<span class="pv">Vide</span>`}<small>${i === 0 ? "Chef" : "Place " + (i + 1)}</small></button>`; };
  modal(`<h3 style="margin:0 0 4px">${esc(uname(u))}</h3><p class="rates" style="margin:0 0 10px">${k >= 0 ? "Déjà à la place " + (k + 1) + ". Touche une autre place pour l'y déplacer." : "À quelle place le mettre ? " + (T.length < 5 ? "Les autres se décalent." : "Il prendra la place du héros choisi.")} La place 1 est celle du chef.</p>
  <div class="plgrid">${[0, 1, 2, 3, 4].map(cell).join("")}</div>
  <div class="btns" style="margin-top:12px">${k >= 0 ? `<button data-a="tunset" data-x="${uid}">Retirer de l'équipe</button>` : ""}<button data-a="tsheet" data-x="${uid}">Voir la fiche</button><button class="ghost" data-a="close">Annuler</button></div>`);
}
VIEWS.unites = () => {
  if (UI.tview < 0 || UI.tview >= NTEAMS) UI.tview = S.tsel || 0;
  const tab = UI.utab === "coll" || UI.utab === "eq" ? UI.utab : "equipes", so = UI.sort;
  const tabs = `<div class="utabs"><button class="${tab === "equipes" ? "on" : ""}" data-a="utab" data-x="equipes">Équipes</button><button class="${tab === "coll" ? "on" : ""}" data-a="utab" data-x="coll">Collection · ${S.units.length}</button><button class="${tab === "eq" ? "on" : ""}" data-a="utab" data-x="eq">Équipement</button></div>`;
  if (tab === "eq") return eqView(tabs);
  let list = S.units.filter(u => rfOk(u.s) && efOk(u));
  if (tab === "equipes") list = list.filter(u => !DEF[u.id].fodder);
  list.sort((a, b) => so === "lvl" ? b.lvl - a.lvl : so === "el" ? "FETDLO".indexOf(DEF[a.id].el) - "FETDLO".indexOf(DEF[b.id].el) || b.s - a.s : so === "new" ? b.u - a.u : so === "perso" ? (DEF[a.id].fodder ? 1 : 0) - (DEF[b.id].fodder ? 1 : 0) || DEF[a.id].n.localeCompare(DEF[b.id].n, "fr") || a.id - b.id || b.s - a.s || b.lvl - a.lvl : b.s - a.s || b.lvl - a.lvl);
  const sortBar = `<div class="tools">${[["rar", "Rareté"], ["lvl", "Niveau"], ["el", "Élément"], ["perso", "Personnage"], ["new", "Récentes"]].map(([k, n]) => `<button class="${so === k ? "on" : ""}" data-a="sort" data-x="${k}">${n}</button>`).join("")}${tab === "equipes" && UI.pickSlot >= 0 ? '<button data-a="unslot">Vider l\'emplacement</button>' : ""}</div>${rfBar(6)}${efBar()}`;
  const T = teamArr(UI.tview);
  const cc = u => card(u, (T.includes(u.u) && tab === "equipes" ? "insq " : inTeam(u.u) && tab === "coll" ? "insq " : "") + (UI.multi && UI.msel.includes(u.u) ? "sel" : "") + (UI.multi && prot(u.u) ? " dim" : ""));
  const grid = () => { if (so !== "perso") return `<div class="ugrid">${list.map(cc).join("")}</div>`;
    const g = []; list.forEach(u => { const l = g[g.length - 1]; if (l && l.id === u.id) l.us.push(u); else g.push({ id: u.id, us: [u] }); });
    return g.map(x => `<div class="pgrp"><b>${esc(DEF[x.id].n)}</b>${x.us.length > 1 ? `<span class="pdup">×${x.us.length}</span>` : ""}<span class="pst">max ${Math.max(...x.us.map(u => u.s))}★</span></div><div class="ugrid">${x.us.map(cc).join("")}</div>`).join(""); };
  if (tab === "equipes") {
    const tsw = `<div class="tools tsw">${[...Array(NTEAMS).keys()].map(i => `<button class="${UI.tview === i ? "on" : ""}" data-a="tview" data-x="${i}">${i === S.tsel ? "★ " : ""}Équipe ${i + 1}${teamArr(i).length ? "" : " · vide"}</button>`).join("")}</div>`;
    const sq = [0, 1, 2, 3, 4].map(i => { const u = byUid(T[i]); return u ? `<div style="position:relative">${card(u, UI.pickSlot === i ? "sel" : "").replace('data-a="unit"', 'data-a="slot" data-i="' + i + '"').replace(`data-x="${u.u}"`, `data-x="${i}"`)}${i === 0 ? '<span class="lead">CHEF</span>' : ""}</div>` : `<div class="slot ${UI.pickSlot === i ? "sel" : ""}" data-a="slot" data-x="${i}">Vide</div>`; }).join("");
    const lead = byUid(T[0]), act = UI.tview === S.tsel;
    $("#view").innerHTML = `${tabs}${tsw}
    <div class="sec">Équipe ${UI.tview + 1} ${act ? "· active (c'est elle qui combat)" : ""}${UI.pickSlot >= 0 ? " · choisis une unité pour l'emplacement " + (UI.pickSlot + 1) : ""}</div><div class="squad">${sq}</div>
    <p class="rates" style="margin:6px 0 0">${UI.pickSlot >= 0 ? "Touche un héros de la liste pour le mettre à cette place." : "Glisse un héros de l'équipe sur une autre place pour changer l'ordre. Touche une place pour la changer."}</p>
    ${lead ? `<div class="skill" style="margin-top:10px"><span class="k">CHEF</span><b>${esc(uname(lead))}</b><p>${esc(lsOf(DEF[lead.id], lead.s).txt)}</p></div>` : ""}
    <div class="btns" style="margin-top:10px">${act ? `<button class="gold" disabled>Équipe active</button>` : `<button class="gold" data-a="tuse">Combattre avec cette équipe</button>${T.length ? "" : `<button data-a="tcopy">Copier l'équipe active</button>`}`}<button class="${UI.tman ? "on gold" : ""}" data-a="tman">${UI.tman ? "✓ Gérer l'équipe : activé" : "Gérer l'équipe"}</button></div>
    <div class="sec">${UI.pickSlot >= 0 ? "Choisis une unité" : UI.tman ? "Touche un héros pour choisir sa place" : "Tes héros"} (${list.length})</div>${sortBar}${grid()}`;
    sqDrag();
    return;
  }
  const nl = Object.keys(S.lock || {}).filter(k => byUid(+k)).length;
  $("#view").innerHTML = `${tabs}
  <div class="sec">Toutes les unités (${list.length}${list.length !== S.units.length ? "/" + S.units.length : ""}) · ${nl} verrouillée${nl > 1 ? "s" : ""}</div>
  ${UI.multi ? "" : `<div class="tools"><button class="${UI.fpick ? "on" : ""}" data-a="fupick">${UI.fpick ? "Touche l'unité à améliorer…" : "Améliorer (fusion)…"}</button><button data-a="multi">Vendre en lot…</button></div>`}
  <p class="rates" style="margin:0 0 8px">Touche une unité pour la voir, la verrouiller 🔒, la faire évoluer ou la fusionner. Une unité verrouillée ou placée dans une équipe ne peut être ni vendue ni utilisée en fusion.</p>
  ${sortBar}
  ${UI.multi ? `<div class="tools"><button data-a="mall">Tout sélectionner (hors protégées)</button><button data-a="mnone">Rien</button></div>` : ""}
  ${grid()}
  ${UI.multi ? multiBar() : ""}`;
};
VIEWS.invoc = () => {
  $("#view").innerHTML = `<div class="portal"><canvas id="portc"></canvas></div>
  <div class="btns"><button class="gold" data-a="pull" data-x="1">Appel du Voile ×1<br><small>5 gemmes</small></button><button class="gold" data-a="pull" data-x="11">Appel ×11<br><small>50 gemmes</small></button><button data-a="pull" data-x="lien">Appel du Lien<br><small>50 pts</small></button><button data-a="pull" data-x="lien10">Lien ×10<br><small>500 pts</small></button></div><p class="rates" style="margin:6px 0 0">Points de Lien : <b style="color:var(--ink)">${fmt(S.lp)}</b></p>
  ${noelReady() ? `<div class="sec">Appel de Noël · jusqu'au 6 janvier</div><div class="panel noelp"><div class="row" style="justify-content:center;gap:6px;margin-bottom:8px">${NOELH.map(([id]) => `<img class="pix" style="height:64px" src="${unitURL(id)}" alt="">`).join("")}</div>
  <button class="gold wide" data-a="pull" data-x="noel">Appel de Noël ×1<br><small>20 gemmes + 100 ❄ · tu as ${fmt(S.ev.flo)} ❄</small></button>
  <p class="rates" style="margin-top:8px">Kael de Noël 4★ 12 % · Mira de Noël 4★ 12 % · Alesha de Noël 3★ 30 % · Grelot de Noël 2★ 46 %.<br>Un 4★ garanti au plus tard au 10ᵉ appel (${10 - (S.ev.np || 0)} restant${10 - (S.ev.np || 0) > 1 ? "s" : ""}).</p></div>` : ""}
  <div class="sec">Marché noir de Corvin</div><div class="panel"><p style="margin:0 0 8px;font-size:14px">« Tout a un prix. » Corvin te déniche des héros 1★ et 2★ contre des crédits. Ceux que tu n'as pas encore ont 4 fois plus de chances de sortir.</p><div class="btns" style="margin-top:0"><button data-a="pull" data-x="cor">Appel de Corvin<br><small>3 000 crédits</small></button><button data-a="pull" data-x="cor10">Corvin ×10<br><small>30 000 crédits</small></button></div><p class="rates" style="margin:6px 0 0">1★ 70 % · 2★ 30 %</p></div>
  <p class="rates">Appel du Voile : 4★ 12 % · 3★ 38 % · 2★ 50 %. L'appel ×11 garantit au moins un 4★.<br><b style="color:var(--cyan)">Complétion du Codex :</b> un héros jamais obtenu a 4 fois plus de chances d'être tiré. Chance qu'un tirage donne un nouveau héros : <span id="odds">${oddsTxt()}</span>.<br>Appel du Lien : 3★ 8 % · 2★ 37 % · 1★ 55 %. C'est la source principale des héros 1★. Points de Lien : +25 par victoire avec un ami, +8 sans.</p>
  <div id="revealbox"></div>`;
};
const CDX = () => UNITS.filter(u => !u.wip && (!u.lim || (window.ARTX || {})[u.id])), cdxSeen = () => CDX().filter(u => S.seen[u.id]).length;
VIEWS.codex = () => {
  const f = UI.codexEl, list = CDX().filter(u => (!f || u.el === f) && rfOk(u.r));
  $("#view").innerHTML = `<div class="sec">Codex · ${cdxSeen()}/${CDX().length} héros</div>
  <div class="tools"><button class="${!f ? "on" : ""}" data-a="cel" data-x="">Tous</button>${Object.keys(EL).map(k => `<button class="${f === k ? "on" : ""}" data-a="cel" data-x="${k}">${EL[k].n}</button>`).join("")}</div>${rfBar(4)}
  <div class="ugrid">${list.map(d => S.seen[d.id] ? `<div class="uc r${d.r}" data-a="codex" data-x="${d.id}"><span class="rb">${d.r}★</span>${chip(d.el)}<img class="pix${artPath(d.id) ? " asp" : ""}" src="${unitURL(d.id)}" alt="">${stars(d.r)}<span class="lv">n° ${d.id}</span></div>` : `<div class="uc dim" data-a="codex" data-x="${d.id}"><img class="pix" src="${unitURL(d.id)}" style="filter:brightness(0)" alt=""><span class="lv">n° ${d.id} · ???</span></div>`).join("")}</div>`;
};
VIEWS.plus = () => {
  $("#view").innerHTML = `<div class="sec">Comment jouer</div><div class="panel" style="font-size:15px">
  <p style="margin:0 0 8px"><b class="f">Combat.</b> Touche la carte d'une unité pour qu'elle attaque. Quand sa jauge bleue est pleine, <b>glisse vers le haut</b> pour lancer son Brave Burst (BB). À 5★ et plus, une jauge dorée pleine déclenche le Super BB. Glisse vers le bas pour te mettre en garde.</p>
  <p style="margin:0 0 8px"><b class="f">Sparks.</b> Si les coups de deux unités touchent le même ennemi presque en même temps, c'est un SPARK : +50 % de dégâts et des cristaux en bonus. Enchaîne tes tapes vite !</p>
  <p style="margin:0 0 8px"><b class="f">Éléments.</b> Brasier › Sylve › Foudre › Marée › Brasier. Lucens et Umbrens se blessent mutuellement.</p>
  <p style="margin:0"><b class="f">Progression.</b> Les unités gagnent de l'XP en combat et en fusion. Au niveau max, fais-les évoluer avec des Éclats de leur élément (et des Larmes du Souffle pour 5★ et 6★). Pour passer en 5★ puis en 6★, il faut en plus un doublon du même héros (peu importe ses étoiles) : invoque et farme ! Les héros principaux et les natifs 3★ et plus montent jusqu'à 6★ ; les plus modestes plafonnent plus tôt (leur fiche l'indique).</p></div>
  <div class="sec">Réglages</div>
  <div class="panel vol"><label><span>Musique</span><input type="range" id="vm" min="0" max="100" step="5" value="${S.vm ?? 70}"><b id="vmo">${S.vm ?? 70} %</b></label><label><span>Bruitages</span><input type="range" id="vs" min="0" max="100" step="5" value="${S.vs ?? 70}"><b id="vso">${S.vs ?? 70} %</b></label></div>
  <div class="btns"><button data-a="sfxt">Bruitages : ${S.sfx ? "activés" : "coupés"}</button><button data-a="must">Musique : ${S.mus ? "activée" : "coupée"}</button><button data-a="menumus">Musique d'accueil : ${esc(MUSNAME[S.menuMus] || MUSNAME.menu)}</button><button data-a="fxt">Effets de combat : ${S.fx === "lite" ? "légers" : "complets"}</button><button data-a="flasht">Flashs lumineux : ${flashK() ? "atténués" : "coupés"}</button><button data-a="animt">Animations : ${S.anim === "on" ? "toujours" : "auto (selon l'appareil)"}</button><button data-a="prolo">Revoir le prologue</button><button data-a="patch">Notes de mise à jour</button><button data-a="export">Exporter la sauvegarde</button><button data-a="import">Importer</button><button class="ghost" data-a="reset">Recommencer</button></div>
  ${cloudHTML()}
  <div id="plusbox" style="margin-top:12px"></div>
  <p class="rates" style="margin-top:16px">Univers, personnages et lore : Héritage du Dernier Soleil, par Alkatom. ${cloudOn() && CS ? "Sauvegarde locale et en ligne." : "Sauvegarde locale dans ce navigateur."} ${S.wins} victoires · ${S.pulls} invocations.</p>`;
};

// ================= Fiche d'unité =================
function multiBar() { const sel = UI.msel.map(byUid).filter(Boolean), z = sel.reduce((t, u) => t + sellVal(u), 0); return `<div class="mbar"><span class="grow"><b class="f">${sel.length}</b> sélectionnée${sel.length > 1 ? "s" : ""}</span><button class="ghost" data-a="multi">Annuler</button><button class="gold" data-a="msell" ${sel.length ? "" : "disabled"}>Vendre (${fmt(z)})</button></div>`; }
function unitSheet(uid) {
  const u = byUid(uid); if (!u) return closeModal();
  const d = DEF[u.id], s = st(u), fod = d.fodder, eb = eqBonus(u.u);
  const ls = lsOf(d, u.s), bb = bbFx(d, u.s, false), sbb = bbFx(d, u.s, true);
  const insq = S.squad.includes(u.u);
  modal(`${fod ? "" : artPanel(u.id, u.s, false, stars(u.s, d.mx || 6))}<div class="det"><div class="por r${u.s}" style="background:radial-gradient(circle,${EL[d.el].c}44,#0a0818)">${artImg(u.id, u.s)}</div>
  <div><h2>${esc(uname(u))}</h2><div class="row" style="margin:6px 0">${chip(d.el)}<span>${EL[d.el].n} · ${fod ? "Matériau" : ROLES[d.role].n}</span></div>${stars(u.s, fod ? u.s : (d.mx || 6))} <small style="color:var(--mute)">${fod ? "" : TIER[u.s]}</small>
  <div style="font:600 14px 'Chakra Petch';margin-top:6px">Niv. ${u.lvl}/${CAP[u.s]}</div><div class="xpbar"><i style="width:${u.lvl >= CAP[u.s] ? 100 : u.xp / xpNeed(u) * 100}%"></i></div></div></div>
  ${fod ? `<p class="lore">${esc(d.lore)}</p><p>Valeur en fusion : <b>${fmt(d.xp)} XP</b> (×1,5 si même élément).</p>` : `
  <div class="stat">${["hp", "atk", "def", "rec"].map(k => `<div>${fmt(s[k])}${eb.st[k] ? `<em class="eqb">+${fmt(eb.st[k])}</em>` : ""}<small>${EQSTN[k]}</small></div>`).join("")}</div>
  <div class="eqslots">${Object.entries(EQ_SLOTS).map(([k, v]) => { const it = eqOn(u.u).find(x => x.s === k); return `<button class="eqs${it ? " r" + it.r : ""}" data-a="eqpick" data-x="${u.u}|${k}"><span class="eqi${it ? " r" + it.r : ""}">${it ? eqImg(k, it.r) : v.ic}</span><span><small>${v.n}</small><b>${it ? esc(itemName(it)) : "Vide"}</b>${it && it.p ? `<small>${itemPas(it)}</small>` : ""}</span></button>`; }).join("")}</div>
  <div class="skill"><span class="k">RYTHME</span><p><b>${comboOf(u.id, u.s).n}</b> · ${comboOf(u.id, u.s).x} · <b>${rangeOf(u.id, u.s).n}</b>${rzStrip(comboOf(u.id, u.s), EL[d.el].c)}</p></div>
  <div class="skill"><span class="k">CHEF</span><p>${esc(ls.txt)}</p></div>${d.id === 124 ? `<div class="skill"><span class="k">BANQUE</span><p>Dans l'équipe (ou en ami) : chances de butin ×${VANIKA_LOOT[u.s] || 1.3} (éclats, héros, mékhans, gemmes et recrues de boss).${u.s >= 5 ? " Son SBB « Garantie totale » double en plus, pour tout le combat, les chances de recruter le boss et le butin du boss." : " À 5★, son SBB doublera en plus les chances de recruter le boss."} Le seul héros à le faire.</p></div>` : ""}${d.id === 125 ? `<div class="skill"><span class="k">NUIT BLANCHE</span><p>Dans l'équipe (ou en ami) : XP gagnée par les héros ×${POMME_XP[u.s] || 1.2}. Le seul héros à le faire : il ne sait pas s'arrêter, et il entraîne tout le monde avec lui.</p></div>` : ""}
  ${skillHTML(d, u.s)}
  <p class="lore">${esc(d.lore)}</p>`}
  <div class="btns ubtns">${fod ? "" : `<button data-a="fuse" data-x="${u.u}">Fusion</button><button class="gold" data-a="evo" data-x="${u.u}" ${u.s >= (d.mx || 6) ? "disabled" : ""}>${u.s >= (d.mx || 6) ? "Forme ultime" : "Évolution"}</button><button data-a="toggleSq" data-x="${u.u}">${insq ? "Retirer de l'équipe" : "Ajouter à l'équipe"}</button>`}
  ${fod ? "" : `<button data-a="lockt" data-x="${u.u}">${S.lock[u.u] ? "🔓 Déverrouiller" : "🔒 Verrouiller"}</button>`}<button class="ghost" data-a="sell" data-x="${u.u}" ${prot(u.u) ? "disabled" : ""}>${S.lock[u.u] ? "Verrouillée" : inTeam(u.u) && !insq ? "Dans une équipe" : "Vendre (" + fmt(sellVal(u)) + ")"}</button><button class="ghost" data-a="close">Fermer</button></div>`);
}
const sellVal = u => DEF[u.id].fodder ? 200 * u.s : 100 * u.s * u.s + 10 * u.lvl;
function fuseVal(m, base) { const d = DEF[m.id]; let v = d.fodder ? d.xp : [0, 300, 800, 2000, 5000, 12000, 30000][m.s] * (1 + m.lvl / 20); if (d.el === DEF[base.id].el) v *= 1.5; return Math.round(v); }
function fuseSheet(keep) {
  const base = byUid(UI.fuseBase); if (!base) return closeModal(); const sy = keep ? $("#sheet").scrollTop : 0;
  const cands = S.units.filter(u => u.u !== base.u && !prot(u.u) && rfOk(u.s)).sort((a, b) => (DEF[b.id].fodder ? 1 : 0) - (DEF[a.id].fodder ? 1 : 0) || a.s - b.s);
  const xp = UI.fuseSel.reduce((t, uid) => t + fuseVal(byUid(uid), base), 0), cost = 15 * base.lvl * UI.fuseSel.length;
  const sim = Object.assign({}, base); const ups = UI.fuseSel.length ? gainXp(sim, xp) : 0;
  const d = DEF[base.id], maxed = base.lvl >= CAP[base.s], canEvo = base.s < (d.mx || 6), slots = [0, 1, 2, 3, 4].map(k => { const m = byUid(UI.fuseSel[k]); return m ? `<button class="fslot on" data-a="fsel" data-x="${m.u}" aria-label="Retirer"><img class="pix" src="${unitURL(m.id, m.s)}" alt=""><i>×</i></button>` : '<span class="fslot"></span>'; }).join("");
  modal(`<h2 class="f">Fusion · ${esc(uname(base))}</h2><p class="muted" style="margin:6px 0">Niv. <b>${base.lvl}</b> / ${CAP[base.s]} · touche une unité pour l'ajouter (5 max), touche-la encore pour la retirer.</p>
  ${maxed ? `<div class="panel" style="border-color:var(--gold)"><b>Niveau max atteint.</b> ${canEvo ? "Prochaine étape : l'évolution." : "Forme ultime : plus rien à absorber."}</div>` : ""}
  ${rfBar(6).replace(/data-a="rf"/g, 'data-a="rff"')}<div class="tools"><button data-a="fall">Ajouter les 5 premiers</button><button data-a="fnone">Vider</button></div><div class="ugrid" style="margin-top:10px">${cands.length ? cands.map(u => card(u, UI.fuseSel.includes(u.u) ? "sel" : "").replace('data-a="unit"', 'data-a="fsel"')).join("") : '<p style="color:var(--mute)">Aucune unité disponible hors équipe. Le Donjon donne des mékhans d\'exercice.</p>'}</div>
  <div class="fbar"><div class="fslots">${slots}</div><div class="row" style="margin:6px 0 8px"><span class="grow">${UI.fuseSel.length}/5 · +${fmt(xp)} XP${ups ? ` · <span class="lvup">+${ups} niv. → ${sim.lvl}</span>` : ""}</span><span class="res"><span class="zel"></span>${fmt(cost)}</span></div>
  <div class="btns" style="margin:0">${maxed && canEvo ? `<button class="gold" data-a="evo" data-x="${base.u}">Évolution</button>` : `<button class="gold" data-a="fuseGo" ${!UI.fuseSel.length || maxed || S.zel < cost ? "disabled" : ""}>Fusionner</button>`}<button class="ghost" data-a="unit" data-x="${base.u}">Retour</button></div></div>`);
  if (sy) $("#sheet").scrollTop = sy;
}
// doublon requis pour 4★→5★ et 5★→6★ : n'importe quel exemplaire du même héros, hors équipe (le plus faible est utilisé)
function dupFor(u) { return S.units.filter(v => v.id === u.id && v.u !== u.u && !prot(v.u)).sort((a, b) => a.s - b.s || a.lvl - b.lvl)[0]; }
function evoSheet(uid) {
  const u = byUid(uid), d = DEF[u.id], s = u.s, nx = { id: u.id, s: s + 1, lvl: 1 };
  const sh = EVO_SH[s], la = EVO_LA[s], z = EVO_Z[s], max = u.lvl >= CAP[s];
  const needDup = s >= 4, dup = needDup ? dupFor(u) : null;
  const ok = max && S.mats[d.el] >= sh && S.mats.larme >= la && S.zel >= z && (!needDup || dup);
  modal(`<h2 class="f">Évolution</h2><div class="row" style="justify-content:center;gap:16px;margin:14px 0"><div style="text-align:center"><img class="pix" src="${unitURL(u.id, s)}" width="72" alt=""><br>${stars(s)}</div><span style="font-size:28px;color:var(--gold)">→</span><div style="text-align:center"><img class="pix" src="${unitURL(u.id, s + 1)}" width="90" style="filter:drop-shadow(0 0 10px ${EL[d.el].c})" alt=""><br>${stars(s + 1)}</div></div>
  <p style="text-align:center;font:700 17px 'Chakra Petch'">${esc(uname(nx))}<br><small style="color:var(--mute)">${TIER[s + 1]}${s + 1 >= 5 ? " · débloque le Super BB" : ""}</small></p>
  <div class="mats"><span class="mat ${max ? "have" : "need"}">Niveau max ${u.lvl}/${CAP[s]}</span><span class="mat"><span class="shard" style="background:${EL[d.el].c}"></span><span class="${S.mats[d.el] >= sh ? "have" : "need"}">${S.mats[d.el]}/${sh}</span> Éclats ${EL[d.el].n}</span>${la ? `<span class="mat"><span class="shard" style="background:#5ee6d0;border-radius:50% 0 50% 50%"></span><span class="${S.mats.larme >= la ? "have" : "need"}">${S.mats.larme}/${la}</span> Larmes</span>` : ""}<span class="mat"><span class="zel"></span><span class="${S.zel >= z ? "have" : "need"}">${fmt(z)}</span></span>${needDup ? `<span class="mat"><img class="pix" src="${unitURL(u.id)}" width="20" alt=""><span class="${dup ? "have" : "need"}">${dup ? "Doublon : " + dup.s + "★ niv. " + dup.lvl : "Doublon requis (0/1)"}</span></span>` : ""}</div>
  ${needDup ? `<p style="color:var(--mute);font-size:13px">À partir de 4★, l'évolution absorbe un autre exemplaire du même héros, quelles que soient ses étoiles${dup ? "" : " (il ne doit être ni dans une équipe, ni verrouillé)"}.</p>` : ""}
  <p style="color:var(--mute);font-size:13px">L'unité revient au niveau 1, mais avec de bien meilleures stats de base.</p>
  <div class="btns"><button class="gold" data-a="evoGo" data-x="${u.u}" ${ok ? "" : "disabled"}>Faire évoluer</button><button class="ghost" data-a="unit" data-x="${u.u}">Retour</button></div>`);
}

// ================= Invocation =================
let PORTAL = { spin: 1, col: "#5ee6d0", t: 0, burst: 0 };
function rollRar(lien, corvin) { const r = Math.random(); if (corvin) return r < 0.7 ? 1 : 2; return lien ? (r < 0.08 ? 3 : r < 0.45 ? 2 : 1) : (r < 0.12 ? 4 : r < 0.5 ? 3 : 2); }
const NEW_W = 4; // un héros jamais obtenu a 4 fois plus de chances d'être tiré dans sa rareté
function pickWeighted(pool) { let tot = 0; const w = pool.map(u => { const v = S.seen[u.id] ? 1 : NEW_W; tot += v; return v; }); let r = Math.random() * tot; for (let i = 0; i < pool.length; i++) { r -= w[i]; if (r <= 0) return pool[i]; } return pool[pool.length - 1]; }
const oddsTxt = () => [4, 3, 2, 1].map(r => r + "★ " + newOdds(r) + " %").join(" · ");
function newOdds(r) { const pool = UNITS_P.filter(u => u.r === r), n = pool.filter(u => !S.seen[u.id]).length; return n ? Math.round(n * NEW_W / (n * NEW_W + pool.length - n) * 100) : 0; }
function whereTxt(d) {
  if (d.id === 116) return `Héros inconnu (${d.r}★, ${EL[d.el].n}). Bats le Cauchemar de Noël : il finit toujours par changer de camp.`;
  for (const w in BOSS_REC) for (const [id, c] of BOSS_REC[w]) if (id === d.id) { const W = WORLDS.find(x => x.id === w); return `Héros inconnu (${d.r}★, ${EL[d.el].n}). Jamais dans les invocations : il peut rejoindre la Meute après une victoire contre le boss de ${W.n} (« ${W.zones[BZ(W)]} »), ${Math.round(c * 100)} % de chance à chaque victoire, garanti au bout de ${BOSS_PITY}.`; }
  if (d.lim) return `Héros inconnu (${d.r}★, ${EL[d.el].n}). Disponible pendant l'événement de Noël (Appel de Noël).`;
  const src = []; if (d.r <= 2) src.push("Marché noir de Corvin"); if (d.r <= 3) src.push("Appel du Lien"); if (d.r >= 2) src.push("Appel du Voile");
  const ws = WORLDS.filter((w, i) => w.els.includes(d.el) && (d.r <= 2 || (d.r === 3 && i >= 3))).map(w => w.n);
  return `Héros inconnu (${d.r}★, ${EL[d.el].n}). Où le trouver : ${src.join(", ")}${ws.length ? " · en mission sur " + ws.join(", ") : ""}.`;
}
UNITS.forEach(u => { if (u.wip && (window.ARTX || {})[u.id]) u.wip = false; }); UNITS_P.length = 0; UNITS.forEach(u => { if (!u.lim && !u.wip && !BOSSU.has(u.id)) UNITS_P.push(u); });
const NOELH = [[110, 12], [111, 12], [112, 22], [113, 20], [119, 20], [123, 20]];
const noelReady = () => noelOn() && NOELH.every(([id]) => (window.ARTX || {})[id]);
function pullNoel() {
  if (!noelReady()) return;
  if (S.gems < 20 || S.ev.flo < 100) return toast("Il faut 20 gemmes et 100 flocons");
  S.gems -= 20; S.ev.flo -= 100; S.ev.np = (S.ev.np || 0) + 1;
  let pool = NOELH; if (S.ev.np >= 10) pool = NOELH.filter(([id]) => DEF[id].r === 4);
  let r = Math.random() * pool.reduce((s, p) => s + p[1], 0), id = pool[0][0]; for (const [i, w] of pool) { r -= w; if (r <= 0) { id = i; break; } }
  if (DEF[id].r === 4) S.ev.np = 0;
  const isNew = !S.seen[id], u = addUnit(id); S.pulls++; bump("summon"); save(); renderTop();
  PORTAL.col = DEF[id].r === 4 ? "#f5b642" : "#e8f4ff"; PORTAL.spin = 9; PORTAL.burst = now(); sfx("sum");
  const box = $("#revealbox"); if (box) box.innerHTML = "";
  breachShow([{ u, isNew }], DEF[id].r, () => { PORTAL.spin = 1; const b = $("#revealbox"); if (!b) return; render();
    const b2 = $("#revealbox"); if (!b2) return;
    b2.innerHTML = `<div class="reveal">${card(u).replace("</div>", (isNew ? '<span class="new">NOUVEAU</span>' : "") + "</div>")}</div>`;
    if (DEF[id].r === 4) toast(DEF[id].n + " répond à l'appel ! 🎄");
    try { b2.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {} });
}
function pull(kind) {
  if (kind === "noel") return pullNoel();
  const corvin = kind === "cor" || kind === "cor10", lien = kind === "lien" || kind === "lien10";
  const n = kind === "11" ? 11 : kind === "lien10" || kind === "cor10" ? 10 : 1;
  const cost = corvin ? 3000 * n : kind === "lien10" ? 500 : lien ? 50 : n === 11 ? 50 : 5;
  const have = corvin ? S.zel : lien ? S.lp : S.gems;
  if (have < cost) return toast(corvin ? "Pas assez de crédits" : lien ? "Pas assez de points de Lien" : "Pas assez de gemmes — termine des zones pour en gagner");
  if (corvin) S.zel -= cost; else if (lien) S.lp -= cost; else S.gems -= cost;
  const res = []; for (let i = 0; i < n; i++) res.push(rollRar(lien, corvin));
  if (n === 11 && !res.includes(4)) res[ri(0, 10)] = 4;
  const got = res.map(r => { const pool = UNITS_P.filter(u => u.r === r); const d = pickWeighted(pool); const isNew = !S.seen[d.id]; const u = addUnit(d.id); return { u, isNew }; });
  S.pulls += n; bump("summon"); save(); renderTop(); const od = $("#odds"); if (od) od.textContent = oddsTxt();
  const best = Math.max(...res); PORTAL.col = ["", "#9aa3ad", "#c98b5a", "#cfd6e4", "#f5b642"][best]; PORTAL.spin = 9; PORTAL.burst = now(); sfx("sum");
  const box = $("#revealbox"); if (box) box.innerHTML = "";
  breachShow(got, best, () => {
    PORTAL.spin = 1; const b = $("#revealbox"); if (!b) return;
    b.innerHTML = `<div class="reveal">${got.map((g, i) => card(g.u).replace('class="uc', `style="animation-delay:${i * 0.08}s" class="uc`).replace("</div>", (g.isNew ? '<span class="new">NOUVEAU</span>' : "") + "</div>")).join("")}</div>`;
    if (best === 4) toast("Un héros 4★ répond à l'appel !");
    try { b.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {}
  });
}

// ================= Décors animés (accueil, portail) =================
const STARS = Array.from({ length: 90 }, () => [Math.random(), Math.random() * 0.7, Math.random() * 1.4 + 0.3, Math.random() * 6]);
function suns(x, W, H, t, sky) {
  const cx = W * 0.62, cy = H * 0.32, A = W * 0.16, Bv = H * 0.12, a = t * 0.00025;
  const p1 = [cx + A * Math.sin(a), cy + Bv * Math.sin(2 * a)], p2 = [cx + A * Math.sin(a + Math.PI), cy + Bv * Math.sin(2 * a + 2 * Math.PI)];
  [[p1, "#ffd27a", 22], [p2, "#ff9a5a", 15]].forEach(([p, c, rr]) => { const gr = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], rr * 4); gr.addColorStop(0, c); gr.addColorStop(0.25, c + "aa"); gr.addColorStop(1, "transparent"); x.fillStyle = gr; x.fillRect(p[0] - rr * 4, p[1] - rr * 4, rr * 8, rr * 8); x.fillStyle = "#fff8e0"; x.beginPath(); x.arc(p[0], p[1], rr * 0.55 * (H / 300 + 0.4), 0, 7); x.fill(); });
}
// ================= Décors, musique, poses d'attaque (prêts à recevoir les fichiers) =================
const BGIMG = {}; for (const k in (window.BGART || {})) { const im = new Image(); im.src = window.BGART[k]; BGIMG[k] = im; }
const bgOk = im => im && im.complete && im.naturalWidth ? im : null;
// décor : variante « -b » pour la seconde moitié des zones (et le boss) quand elle existe
// décors : base, puis variantes « -m », « -n » (milieu) et « -b » (fin et boss) si elles existent, réparties sur les zones
const BGALIAS = { orya2: "aurora" }; // leur propre décor d'abord, puis les variantes du monde lié
const bgFor = (wid, zi) => { const W = zi != null && !isDj(wid) && WORLDS.find(w => w.id === wid); if (W) { const bk = BGALIAS[wid] || wid; if (zi === W.zones.length - 1 && bgOk(BGIMG[bk + "-z"])) return bgOk(BGIMG[bk + "-z"]); /* décor dédié au combat final */ const vs = [BGIMG[wid] ? wid : bk, bk + "-m", bk + "-n", bk + "-b"].map(k => bgOk(BGIMG[k])).filter(Boolean); if (vs.length) return vs[Math.min(vs.length - 1, Math.floor(zi * vs.length / W.zones.length))]; } if (wid === "dj-rale") return bgOk(BGIMG["voile-n"]) || bgOk(BGIMG.voile); if (wid === "dj-tour") { const ks = ["vydos-b", "eralith-b", "coeur", "s82-b", "voile-b"]; return bgOk(BGIMG[ks[Math.min(4, Math.floor((zi || 0) / 10))]]) || bgOk(BGIMG.voile); } return bgOk(BGIMG[wid] || (isDj(wid) && BGIMG.donjon)); };
function drawCover(x, im, W, H, t, ay = 0.6) { const s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * 1.04, w = im.naturalWidth * s, h = im.naturalHeight * s; x.imageSmoothingEnabled = false; x.drawImage(im, (W - w) / 2 + Math.sin(t * 0.0002) * W * 0.01, (H - h) * ay, w, h); }
const ATKIMG = {}; for (const k in (window.ATKART || {})) { const im = new Image(); im.src = window.ATKART[k]; ATKIMG[k] = im; }
let MUS = null, MUSK = "";
let MUSPEND = "";
// volumes réglables (0 à 100) : musique et bruitages
const volM = () => 0.65 * (S.vm ?? 70) / 100, volS = () => 1.4 * (S.vs ?? 70) / 100;
document.addEventListener("input", e => { const el = e.target; if (el.id !== "vm" && el.id !== "vs") return; S[el.id] = +el.value; const o = document.getElementById(el.id + "o"); if (o) o.textContent = el.value + " %"; if (el.id === "vm" && MUS) MUS.volume = volM(); });
document.addEventListener("change", e => { const el = e.target; if (el.id === "vm" || el.id === "vs") { save(); if (el.id === "vs") sfx("tap"); } });
// Musique d'accueil au choix : une musique de monde se débloque quand on a atteint ce monde
const MUSNAME = { menu: "Accueil (d'origine)", taniere: "La Tanière", "battle-morn": "Combat · Morn'zaar", "battle-vydos": "Combat · Vydos", "battle-eralith": "Combat · Eralith", "battle-nyssara": "Combat · Nyssara", "battle-fyrath": "Combat · Fyrath", "boss-fyrath": "Boss · Fyrath", "battle-aurora": "Combat · Orya", "battle-voile": "Combat · Mal'tar", "boss-voile": "Boss · Mal'tar", battle: "Combat", boss: "Boss" };
const MUSWORLD = { "battle-morn": "morn", "battle-vydos": "vydos", "battle-eralith": "eralith", "battle-nyssara": "nyssara", "battle-fyrath": "fyrath", "boss-fyrath": "fyrath", "battle-aurora": "aurora", "battle-voile": "voile", "boss-voile": "voile" };
const musOpen = k => !MUSWORLD[k] || Object.keys(S.clr || {}).some(c => c.startsWith(MUSWORLD[k]) && !c.startsWith("dj-"));
function menuMusSheet() {
  const M = window.MUSIC || {}, ks = Object.keys(MUSNAME).filter(k => M[k]);
  modal(`<h2 class="f">Musique d'accueil</h2><p style="color:var(--mute);margin:6px 0 10px">Choisis la musique des menus. Celle d'un monde se débloque quand tu l'as atteint.</p>
  ${ks.map(k => musOpen(k) ? `<button class="zone${(S.menuMus || "menu") === k ? " on" : ""}" data-a="menumusSet" data-x="${k}" style="text-align:left">${(S.menuMus || "menu") === k ? "♪ " : ""}${esc(MUSNAME[k])}</button>` : `<button class="zone" disabled style="text-align:left;opacity:.45">??? (monde pas encore atteint)</button>`).join("")}
  <div class="btns"><button class="ghost" data-a="close">Fermer</button></div>`);
}
function music(key) {
  const M = window.MUSIC || {}, bt = M.battle2 && Math.random() < 0.5 ? M.battle2 : M.battle, bs = M.boss2 && Math.random() < 0.5 ? M.boss2 : M.boss; // deux versions, tirées au hasard
  const MALIAS = { "battle-strates": "battle-morn", "battle-s82": "battle-morn", "battle-coeur": "battle-irkan", "boss-coeur": "boss", "battle-orya2": "battle-aurora", "battle-dsoleil": "battle-voile", "boss-dsoleil": "boss-voile" }; // mondes qui partagent une musique
  const pick = k => M[k + "2"] && Math.random() < 0.5 ? M[k + "2"] : M[k], wk = M[key] ? key : MALIAS[key] && M[MALIAS[key]] ? MALIAS[key] : key;
  const home = key === "menu" && S.menuMus && M[S.menuMus] ? M[S.menuMus] : null; // musique d'accueil choisie par le joueur
  const src = home || (key === "boss" ? bs : pick(wk)) || (key === "battle" || key.startsWith("battle-") || key === "boss" ? bt : null);
  const isB = key === "battle" || key.startsWith("battle-"), same = M[wk] ? [M[wk], M[wk + "2"]] : [M.battle, M.battle2];
  if (S.mus && MUSK && ((isB && same.includes(MUSK)) || (key === "boss" && (MUSK === M.boss || MUSK === M.boss2)))) return; // on ne coupe pas le combat en cours
  // la fanfare de victoire va jusqu'au bout : la musique des menus attend sa fin (un nouveau combat, lui, la coupe)
  const fight = key === "battle" || key.startsWith("battle-") || key === "boss" || key === "noel" || key === "defeat";
  if (S.mus && M.victory && MUSK === M.victory && MUS && !MUS.ended && !MUS.paused && !fight && key !== "victory") { MUSPEND = key; return; }
  MUSPEND = "";
  if (!S.mus || !src) { if (MUS) { MUS.pause(); MUSK = ""; } return; }
  if (MUSK === src) return; MUSK = src; if (MUS) MUS.pause(); MUS = new Audio(src); MUS.loop = key !== "victory"; MUS.volume = volM(); MUS.play().catch(() => {});
  if (key === "victory") MUS.onended = () => { if (MUSK === M.victory) { MUSK = ""; music(MUSPEND || "menu"); } };
}
function sky(x, W, H, t, s) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, s[0]); g.addColorStop(1, s[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (const st of STARS) { x.globalAlpha = 0.4 + 0.4 * Math.sin(t * 0.002 + st[3]); x.fillStyle = "#fff"; x.fillRect(st[0] * W, st[1] * H, st[2], st[2]); }
  x.globalAlpha = 1;
}
function fit(c) { const dpr = Math.min(2, window.devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight; if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); } const x = c.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.imageSmoothingEnabled = false; return [x, W, H]; }
function drawHero(c, t) {
  const [x, W, H] = fit(c); const wid = c.dataset.w; const w = wid ? getW(wid) : null;
  const bk = c.dataset.bg, bi = bk && BGIMG[bk] && BGIMG[bk].complete && BGIMG[bk].naturalWidth ? BGIMG[bk] : null;
  if (bi) { drawCover(x, bi, W, H, t, +(c.dataset.ay || 0.6)); const d = +(c.dataset.dim || 0); if (d > 0) { x.fillStyle = `rgba(14,10,24,${d})`; x.fillRect(0, 0, W, H); } return; }
  const hb = w && bgFor(wid); if (hb) { drawCover(x, hb, W, H, t); } else { sky(x, W, H, t, w ? w.sky : ["#0c0a1d", "#3a2270"]); suns(x, W, H, t); }
  const gl = w ? 0.74 : 0.56; if (!hb) { x.fillStyle = w ? w.ground : "#1a1236"; x.beginPath(); x.moveTo(0, H); x.lineTo(0, H * gl); for (let i = 0; i <= 10; i++) x.lineTo(W * i / 10, H * (gl - 0.03 + 0.04 * Math.sin(i * 1.7))); x.lineTo(W, H); x.fill(); }
  const sh = x.createLinearGradient(0, H * 0.6, 0, H); sh.addColorStop(0, "transparent"); sh.addColorStop(1, "#000c"); x.fillStyle = sh; x.fillRect(0, H * 0.6, W, H * 0.4);
  if (!w) { const sq = S.squad.map(byUid).filter(Boolean); const sc = Math.max(2, Math.floor(H / 75)); sq.forEach((u, i) => { const sp = unitSpr(u.id, u.s), sk = (sp.height > 30 ? 27 : 21) / sp.height, bx = W * 0.06 + i * (18 * sc + 8), by = H * 0.56 - sp.height * sc * sk + Math.sin(t * 0.004 + i) * 2; x.drawImage(sp, bx, by, sp.width * sc * sk, sp.height * sc * sk); }); }
}
function drawPortal(c, t) {
  const [x, W, H] = fit(c); x.fillStyle = "#07051a"; x.fillRect(0, 0, W, H); const cx = W / 2, cy = H / 2, b = now() - PORTAL.burst;
  PORTAL.t += 0.016 * PORTAL.spin;
  for (let i = 0; i < 6; i++) { x.save(); x.translate(cx, cy); x.rotate(PORTAL.t * (i % 2 ? 1 : -1) * (0.3 + i * 0.1)); x.strokeStyle = i % 2 ? PORTAL.col : "#5ee6d0"; x.globalAlpha = 0.25 + i * 0.1; x.lineWidth = 2; x.beginPath(); x.ellipse(0, 0, 40 + i * 16, 18 + i * 9, 0, 0, 7); x.stroke(); x.restore(); }
  x.globalAlpha = 1; const gr = x.createRadialGradient(cx, cy, 0, cx, cy, 70); gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.3, PORTAL.col); gr.addColorStop(1, "transparent"); x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, 70, 0, 7); x.fill();
  if (b < 1300) { const k = b / 1300; x.fillStyle = PORTAL.col; x.globalAlpha = k > 0.85 ? (1 - k) * 6 : 0; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
  x.fillStyle = "#e9e4ff"; x.font = "600 13px 'Chakra Petch'"; x.textAlign = "center"; x.fillText("Le Voile écoute…", cx, H - 16);
}

// ================= Rythmes de frappe (combos) =================
// app = temps d'approche avant le premier impact, d = instants des impacts (ms à ×1), w = poids de chaque coup
const COMBO = {
  rafale: { n: "Rafale", x: "3 tirs rapides et légers", app: 300, d: [0, 150, 300], w: [1, 1, 1] },
  lourd: { n: "Coup lourd", x: "une seule frappe, très puissante", app: 380, d: [160], w: [1] },
  double: { n: "Double frappe", x: "2 coups posés", app: 360, d: [0, 300], w: [1, 1] },
  salve: { n: "Salve", x: "4 coups réguliers", app: 340, d: [0, 140, 280, 420], w: [1, 1, 1, 1] },
  deluge: { n: "Déluge", x: "8 petits coups en cascade", app: 340, d: [0, 100, 200, 300, 400, 500, 600, 700], w: [1, 1, 1, 1, 1, 1, 1, 1] },
  crescendo: { n: "Crescendo", x: "5 coups de plus en plus forts", app: 340, d: [0, 200, 380, 530, 660], w: [1, 1.5, 2, 2.5, 3] },
  echo: { n: "Écho", x: "4 coups très espacés", app: 340, d: [0, 330, 660, 990], w: [1, 1, 1, 1] },
  eclair: { n: "Éclair", x: "frappe immédiate, avant tout le monde", app: 110, d: [0, 90], w: [2, 1] },
  charge: { n: "Charge", x: "longue préparation, impact tardif et massif", app: 380, d: [640], w: [1] }
};
const COMBO_ID = { 1: "rafale", 2: "double", 3: "double", 5: "echo", 6: "charge", 7: "salve", 8: "crescendo", 12: "lourd", 13: "eclair", 14: "echo", 101: "charge", 102: "rafale", 103: "deluge" };
const COMBO_ROLE = { ATK: ["rafale", "lourd", "crescendo"], DEF: ["double", "lourd", "charge"], SOIN: ["double", "echo"], EQU: ["salve", "rafale", "echo"], BRK: ["salve", "deluge", "crescendo"] };
function comboOf(id, s) {
  if (id === 1 && s >= 6) return COMBO.deluge; // Jared Amedda : les lames de lumière
  const d = DEF[id]; if (!d || d.fodder) return COMBO.double;
  const k = COMBO_ID[id] || COMBO_ROLE[d.role][hash("cb" + id) % COMBO_ROLE[d.role].length]; return COMBO[k];
}
// Portée : jusqu'où le héros avance et comment ses coups arrivent
const RANGE = { cac: { n: "Corps à corps", adv: 0.9 }, mid: { n: "Mi-distance", adv: 0.45, fly: 170 }, long: { n: "Longue distance", adv: 0, step: 24, fly: 210 } };
const RANGE_ID = { 1: "long", 2: "long", 3: "cac", 5: "long", 6: "cac", 7: "mid", 8: "mid", 12: "cac", 13: "cac", 14: "mid", 101: "cac", 102: "long", 103: "long" };
const RANGE_ROLE = { ATK: ["cac", "long"], DEF: ["cac"], SOIN: ["long", "mid"], EQU: ["mid", "cac"], BRK: ["cac", "mid"] };
const PROJ_ID = { 14: "onde", 8: "onde", 7: "orbe", 103: "orbe" };
function rangeOf(id, s) {
  if (id === 1) return RANGE[s <= 2 || s >= 6 ? "cac" : "long"];
  if (id === 1 && s >= 6) return RANGE.cac;
  const d = DEF[id]; if (!d || d.fodder) return RANGE.cac;
  return RANGE[RANGE_ID[id] || RANGE_ROLE[d.role][hash("rg" + id) % RANGE_ROLE[d.role].length]];
}
const projOf = (id, r) => PROJ_ID[id] || (r === RANGE.long ? "tir" : "orbe");
function spawnProj(a, tg, ms, kind) { const c = EL[a.el].c; B.proj.push({ a, tg, t0: now(), dur: Math.max(40, ms) / SPEED, kind, c }); a.pose = { k: "shot", t: now() }; sfx("tap"); }
function slash(e, c, big) { B.slashes.push({ x: e.x, y: e.y - e.h * 0.55, r: Math.max(18, e.w * 0.45) * (big ? 1.3 : 1), c, t0: now(), rot: rnd(-0.6, 0.6) }); }
function poseOf(e, t) {
  if (!e.pose) return null; const D = (e.pose.k === "shot" ? 170 : 230) / SPEED, p = (t - e.pose.t) / D; if (p >= 1 || p < 0) return null;
  if (e.pose.k === "shot") return { rot: -0.06 * (1 - p), dx: -6 * (1 - p) * (1 - p), p };
  const q = p < 0.3 ? p / 0.3 : (p - 0.3) / 0.7;
  return { rot: p < 0.3 ? -0.24 * q : 0.36 * Math.sin(q * Math.PI) - 0.24 * (1 - q), dx: p < 0.3 ? -3 * q : 7 * Math.sin(q * Math.PI), p };
}
const RZ_SPAN = 1400;
function rzStrip(cb, col) { const ws = Math.max(...cb.w); return `<span class="rz">${cb.d.map((dl, i) => `<i style="left:${(cb.app + dl) / RZ_SPAN * 100}%;width:${2 + 3 * cb.w[i] / ws}px;background:${col}"></i>`).join("")}</span>`; }
// ================= Combat =================
let B = null, SPEED = 1, BID = 0;
// Pause quand on quitte la page (autre onglet, téléphone en veille) : les étapes du combat attendent le retour
let PAUSED = false, PQ = [], MUSWAS = false;
const later = (ms, fn) => { const id = BID; const run = () => { if (!(B && B.id === id)) return; if (PAUSED) PQ.push(run); else fn(); }; setTimeout(run, ms / SPEED); };
function pauseGame(on) {
  if (on === PAUSED) return; PAUSED = on;
  if (on) {
    MUSWAS = !!(MUS && !MUS.paused && !MUS.ended); if (MUS) MUS.pause();
    try { if (AC && AC.state === "running") AC.suspend(); } catch (e) {}
  } else {
    if (MUSWAS && MUS && S.mus) MUS.play().catch(() => {}); MUSWAS = false;
    try { if (AC && AC.state === "suspended") AC.resume(); } catch (e) {}
    const q = PQ; PQ = []; q.forEach((r, i) => setTimeout(r, 30 * i));
  }
}
document.addEventListener("visibilitychange", () => pauseGame(document.hidden));
window.addEventListener("pagehide", () => pauseGame(true));
window.addEventListener("pageshow", () => { if (!document.hidden) pauseGame(false); });
function mkAlly(u, fr, ls, idx) {
  const d = DEF[u.id], s = st(u);
  const eb = fr || !(u.u > 0) ? null : eqBonus(u.u); if (eb) { for (const k in eb.st) s[k] += eb.st[k]; if (eb.p.atk) s.atk *= 1 + eb.p.atk; if (eb.p.def) s.def *= 1 + eb.p.def; }
  for (const l of ls) { if (l.atk && l.atk.el === d.el) s.atk *= 1 + l.atk.v; if (l.hp) s.hp *= 1 + l.hp; if (l.def) s.def *= 1 + l.def; if (l.rec) s.rec *= 1 + l.rec; if (l.all) { s.hp *= 1 + l.all; s.atk *= 1 + l.all; s.def *= 1 + l.all; s.rec *= 1 + l.all; } }
  { const cv = Math.max(0, ...ls.map(l => l.conv || 0)); if (cv) s.atk += s.def * cv; }
  return { eqp: eb ? eb.p : {}, side: "a", idx, u, d, fr, el: d.el, name: uname(u), max: Math.round(s.hp), hp: Math.round(s.hp), atk: s.atk, def: s.def, rec: s.rec, bb: 0, cost: bbCost(d, u.s), sbbOk: u.s >= sbbAt(d), acted: false, guard: false, buf: {}, st: {}, deb: {}, dead: false, spr: unitSpr(u.id, u.s), art: !!artSpr(u.id, u.s), ch: !artSpr(u.id, u.s) && chKey(u.id, u.s) ? CHIBI.frames(chKey(u.id, u.s)) : null, x: 0, y: 0, fl: 0, sh: 0 };
}
const vkStage = n => n.includes("Monstre") ? 6 : n.includes("Poète") ? 4 : 3;
// Difficulté : multiplicateurs appliqués à tous les ennemis (réglés par simulation de combats auto, tests/sim.py).
// early : rampe douce sur les premiers niveaux (DIFF.ramp) pour ne pas brusquer les débutants.
const DIFF = { hp: 1.3, atk: 1.1, def: 1, ramp: 12, late: { hp: 0.2, atk: 0.1 } }; // late : renfort progressif du niveau 50 au niveau 120 (liens et équipements)
function mkEnemy(name, el, lv, boss, kind, sp) {
  const f = 1 + (lv - 1) * 0.07 + 0.0006 * (lv - 1) ** 2, fa = f ** 0.9, seed = hash(name + el), ea = enemyArt(name);
  const g = Math.min(1, (lv - 1) / (DIFF.ramp - 1)), g2 = Math.max(0, Math.min(1, (lv - 50) / 70)), mh = (1 + (DIFF.hp - 1) * g) * (1 + DIFF.late.hp * g2), ma = (1 + (DIFF.atk - 1) * g) * (1 + DIFF.late.atk * g2), md = 1 + (DIFF.def - 1) * g;
  const hp = Math.round((boss ? 10500 : 1700) * f * (1 + lv / 250) * mh * (boss ? 1 : rnd(0.85, 1.15)));
  return { side: "e", name, el, lv, max: hp, hp, atk: Math.round((boss ? 430 : 300) * fa * ma), def: Math.round(110 * f * md), rec: 0, boss, buf: {}, st: {}, deb: {}, dead: false, deadT: 0, last: { t: -1e9, by: -1 }, ai: 0, sh: 0, fl: 0,
    art: (name.startsWith("Vekar") && !!artSpr(8, vkStage(name))) || !!ea, feral: name.includes("Monstre"),
    ch: kind === "n" && window.CHIBI ? CHIBI.frames("noctis") : null,
    spr: name.startsWith("Vekar") && artSpr(8, vkStage(name)) ? artSpr(8, vkStage(name)) : ea ? ea : kind === "n" && window.CHIBI ? CHIBI.frames("noctis").idle[0] : SPR["e" + name] || (SPR["e" + name] = kind === "n" ? humanoid(seed, "noctis", el, "BRK") : kind === "h" ? humanoid(seed, sp || "humain", el, boss ? "BRK" : pick(["ATK", "DEF", "BRK"])) : creature(seed, el, boss ? 26 : 18)), hum: kind === "h" };
}
// Tous les boss ont des phases : 3 pour le boss final d'un acte, 2 pour les autres (Vekar : 2 par forme, il en a déjà plusieurs).
// Les boss de BOSS_PH ont leurs propres phases (et sprites) ; les autres prennent une teinte de plus en plus sombre.
const PH_GEN = [
  { filt: "saturate(1.35) brightness(0.9)", atk: 1.15, def: 1.05, s: "Il se relève, plus enragé que jamais.", c: "#ff9a3c" },
  { filt: "saturate(1.6) brightness(0.72) contrast(1.2)", atk: 1.2, def: 1.05, aoe: 2, s: "Il jette ses dernières forces dans la bataille.", c: "#ff4d6a" }
];
const actFinal = wid => { const i = WORLDS.findIndex(w => w.id === wid); return i >= 0 && (!WORLDS[i + 1] || WORLDS[i + 1].act !== WORLDS[i].act); };
function withPh(e, wid) {
  if (!e || !e.boss || e.raid || e.static) return e;
  if (BOSS_PH[e.name]) e.phs = BOSS_PH[e.name];
  else { const n = actFinal(wid) && !e.name.startsWith("Vekar") ? 3 : 2; e.phs = PH_GEN.slice(0, n - 1).map((P, i) => Object.assign({}, P, { t: e.name + (i === n - 2 ? " : dernière phase" : " : phase " + (i + 2)) })); }
  e.ph = 0; return e;
}
function makeWave(wid, zi, k, lv) {
  if (wid === "dj-tour") {
    const M = tourMod(zi), last = k === nWaves(wid, zi) - 1, elOf = j => M.k === "el" ? tourEl(zi) : Object.keys(EL)[Math.floor(tourR(zi, "e" + k + j) * 6) % Object.keys(EL).length];
    const mob = j => mkEnemy(TOUR_POOL[Math.floor(tourR(zi, "m" + k + j) * TOUR_POOL.length)], elOf(j), lv, false, "h", "humain");
    let w = Array.from({ length: 3 }, (_, j) => mob(j));
    if (last && M.k === "boss") { const b = mkEnemy(TOUR_BOSS[Math.floor(zi / 10)], tourEl(zi), lv + 3, true, "h", "humain"); b.max = b.hp = Math.round(b.max * 1.5); w = [mob(0), b, mob(2)]; }
    else if (last) { const e = w[1]; e.max = e.hp = Math.round(e.max * 1.8); e.atk = Math.round(e.atk * 1.15); e.elite = 1; }
    w.forEach(e => { if (M.k === "atk") e.atk = Math.round(e.atk * 1.3); if (M.k === "def") e.def = Math.round(e.def * 1.6); if (M.k === "hp") e.max = e.hp = Math.round(e.max * 1.4); });
    return w;
  }
  if (wid === "dj-rale") { const e = mkEnemy(RALE_N, "O", lv, true, "c"); e.max = e.hp = Math.round(e.max * 5); if (zi === 2) e.atk = Math.round(e.atk * 1.15); Object.assign(e, { rale: 1, rc: 0, rn: 2, charge: false }); return [e]; }
  if (wid === "dj-mann") { const k = MANNW.tiers[zi] ? MANNW.tiers[zi].el : "T", e = mkEnemy("Mannequin d'entraînement", k, 60, true, "h", "mekhan"); Object.assign(e, { mann: 1, atk: 0, def: 600, max: 1e9, hp: 1e9, static: 1, boss: false }); return [e]; }
  if (wid === "dj-raid") { const e = mkEnemy(RAID_N[1], "O", 50, true, "h", "mekhan"); Object.assign(e, { raid: 1, ph: 1, pm: 1, a0: 1250, atk: 1250, def: 600, max: 1e9, hp: 1e9, static: 1 }); return [e]; }
  if (wid === "dj-noel") { const n = ri(2, Math.min(5, 3 + zi)); if (k === 2 && zi === 3) { const b = mkEnemy("Père Néon", "D", lv + 5, true, "h", "humain"); return [mkEnemy("Renne mécanique", "F", lv + 2, false, "h", "mekhan"), b, mkEnemy("Livreur pressé", "D", lv + 2, false, "h", "humain")]; } if (k === 2) { const b = mkEnemy("Mékhan-traîneau de Corvin", "L", lv + 3, true, "h", "mekhan"); return [mkEnemy("Lutin de ferraille", "T", lv, false, "h", "mekhan"), b, mkEnemy("Bonhomme de neige mékhan", "E", lv, false, "h", "mekhan")]; } return Array.from({ length: n }, () => mkEnemy(pick(["Lutin de ferraille", "Bonhomme de neige mékhan", "Renne mécanique", "Livreur pressé"]), pick(["E", "L", "T", "F"]), lv, false, pick(["h", "c"]), pick(["mekhan", "humain"]))); }
  if (wid === "dj-parade") { const n = ri(3, 4); return Array.from({ length: n }, () => { const e = mkEnemy("Mékhan doré", "L", lv, false, "h", "mekhan"); e.def *= 3; e.max = e.hp = Math.round(e.max * 0.5); return e; }); }
  if (wid === "dj-faille") { const el = (S.faille || { el: "O" }).el; if (k === 2) { const b = mkEnemy("Gardien de la faille", el, lv + 3, true, "c"); return [mkEnemy("Écho de faille", el, lv, false, "c"), b]; } return Array.from({ length: ri(2, 3) }, () => mkEnemy("Écho de faille", el, lv, false, "c")); }
  if (isDj(wid)) {
    const t = zi, el = () => pick(Object.keys(EL)), n = ri(2, 3 + (t >= 2 ? 1 : 0));
    const boss = (nm, e, sp, k2) => { const b = mkEnemy(nm, e, lv + 2 + t, true, sp ? "h" : "c", sp); b.max = b.hp = Math.round(b.max * (0.8 + 0.15 * t)); return b; };
    if (wid.startsWith("dj-xp-")) { const el = wid.slice(6); return k === 2 ? [mkEnemy("Mékhan d'exercice", el, lv, false, "h", "mekhan"), boss("Mékhan instructeur", el, "mekhan"), mkEnemy("Mékhan d'exercice", el, lv, false, "h", "mekhan")] : Array.from({ length: n }, () => mkEnemy(t >= 3 && Math.random() < 0.05 ? "Mékhan doré" : "Mékhan d'exercice", el, lv, false, "h", "mekhan")); }
    if (wid === "dj-xp") return k === 2 ? [mkEnemy("Mékhan d'exercice", "T", lv, false, "h", "mekhan"), boss("Mékhan instructeur", "L", "mekhan"), mkEnemy("Mékhan d'exercice", "D", lv, false, "h", "mekhan")] : Array.from({ length: n }, () => mkEnemy(t >= 3 && Math.random() < 0.05 ? "Mékhan doré" : "Mékhan d'exercice", pick(["T", "D", "L"]), lv, false, "h", "mekhan"));
    if (wid === "dj-or") return k === 2 ? [boss("Coffre-fort ambulant", "L", "mekhan")] : Array.from({ length: n }, () => mkEnemy(pick(["Pilleur de coffres", "Mékhan comptable", "Garde de Corvin"]), el(), lv, false, "h", pick(["humain", "mekhan", "vashari"])));
    if (wid.startsWith("dj-eclats-")) { const e = wid.slice(10); return k === 2 ? [boss("Forgeron mékhan", e, "mekhan")] : Array.from({ length: n }, () => mkEnemy("Golem d'éclats " + EL[e].n, e, lv, false, "c")); }
    if (wid === "dj-eclats") return k === 2 ? [boss("Forgeron mékhan", "F", "mekhan")] : Array.from({ length: n }, () => { const e = el(); return mkEnemy("Golem d'éclats " + EL[e].n, e, lv, false, "c"); });
    return k === 2 ? [boss("Gardien des Larmes", "E")] : Array.from({ length: Math.min(n, 3) }, () => mkEnemy("Larme errante", pick(["E", "O", "L"]), lv, false, "c"));
  }
  const W = WORLDS.find(w => w.id === wid);
  const elite = (nm, el, sp, hpk, atkk, l) => { const e = mkEnemy(nm, el, l || lv + 1, false, "h", sp); e.max = e.hp = Math.round(e.max * hpk); e.atk = Math.round(e.atk * atkk); e.elite = 1; return e; };
  // Morn'zaar, la ruelle sous la pluie : les trois trafiquants du chapitre 5
  if (wid === "morn" && zi === BZ(W)) {
    if (k === 0) return [mkEnemy("Malfrat", "T", lv, false, "h", "humain"), mkEnemy("Guetteur des trafiquants", "D", lv, false, "h", "cyralis"), mkEnemy("Malfrat", "F", lv, false, "h", "humain")];
    if (k === 1) return [elite("Brute aux chaînes", "T", "vashari", 1.8, 1.1), mkEnemy("Chien de garde", "D", lv + 1, false, "c")];
    return [elite("Brute aux chaînes", "T", "vashari", 1.8, 1.1, lv + 2), mkEnemy("Colosse de la ruelle", "F", lv + 3, true, "h", "humain"), elite("Égorgeur à la vibrolame", "D", "cyralis", 1.5, 1.35, lv + 2)];
  }
  // Morn'zaar, le Blue Moon : Sorn s'enfuit, puis Zulech
  if (wid === "strates" && zi === BZ(W)) {
    if (k === 0) return [mkEnemy("Garde du Blue Moon", "O", lv, false, "h", "humain"), mkEnemy("Croupier véreux", "E", lv, false, "h", "nelvari"), mkEnemy("Garde du Blue Moon", "D", lv, false, "h", "humain")];
    if (k === 1) { const s = mkEnemy("Sorn", "T", lv + 2, true, "h", "lynthera"); s.max = s.hp = Math.round(s.max * 0.8); s.atk = Math.round(s.atk * 1.15); s.flee = 0.35; return [s, mkEnemy("Garde du Blue Moon", "O", lv + 1, false, "h", "humain")]; }
    const z = mkEnemy("Zulech", "T", lv + 3, true, "h", "inconnu"); z.static = 1; return [mkEnemy("Homme de main de Zulech", "O", lv + 2, false, "h", "vashari"), z, mkEnemy("Homme de main de Zulech", "E", lv + 2, false, "h", "humain")];
  }
  // Fyrath, la scène du maestro : Vekar en trois actes
  if (wid === "fyrath" && zi === BZ(W)) {
    const vk = (nm, hpk, atkk) => { const e = mkEnemy(nm, "O", lv + 1 + k, true, "h", "humain"); e.max = e.hp = Math.round(e.max * hpk); e.atk = Math.round(e.atk * atkk); return e; };
    if (k === 0) return [mkEnemy("Sbire de Vekar", "F", lv, false, "h", "humain"), vk("Vekar, le Virtuose", 0.45, 0.85), mkEnemy("Sbire de Vekar", "O", lv, false, "h", "humain")];
    if (k === 1) return [vk("Vekar, le Poète funèbre", 0.65, 0.95), mkEnemy("Choriste macabre", "O", lv + 1, false, "c")];
    return [vk("Vekar, le Monstre chantant", 1, 1.15)];
  }
  const foe = () => { const i = ri(0, W.foes.length - 1), nm = W.foes[i]; if (nm.startsWith("Noctis")) return mkEnemy(nm, "O", lv + ri(0, 1), false, "n"); return mkEnemy(nm, W.els[i % W.els.length], lv + ri(0, 1), false, hash(nm) % 3 === 0 ? "h" : "c", pick(["humain", "vashari", "cyralis", "brasiard"])); };
  if (zi === BZ(W)) {
    const nw = nWaves(wid, zi);
    if (k === nw - 1) { const b = W.boss, e = mkEnemy(b[0], b[1], lv + 3, true, b[2], b[3]); e.max = e.hp = Math.round(e.max * 3); e.atk = Math.round(e.atk * 1.15); e.solo = 1; return [e]; } // le boss, seul, à la dernière vague
    if ((k + 1) % 3 === 0) { const i = ri(0, W.foes.length - 1), lt = elite(W.foes[i] + ", lieutenant", W.els[i % W.els.length], "humain", 2.6, 1.2, lv + 2); lt.mini = 1; return [foe(), lt, foe()]; } // un lieutenant toutes les 3 vagues
    return Array.from({ length: ri(3, 4) }, foe);
  }
  return Array.from({ length: ri(2, zi >= 2 ? 4 : 3) }, foe);
}
function startBattle(wid, zi, friend) {
  if (wid === "dj-raid") { const R = raidS(); if (R.n >= RAID_TRIES) return toast("Plus d'essai aujourd'hui. Le Destructeur t'attend demain."); if (!S.squad.map(byUid).filter(Boolean).length) return toast("Ton équipe est vide !"); R.n++; save(); }
  const ec = enCost(wid, zi); if (enNow() < ec) { save(); return modal(`<h2 class="f">Plus assez d'énergie</h2><p>Ce combat coûte <b>${ec} ⚡</b>, il t'en reste ${enNow()}. Prochain point dans ${enNext()} (1 point toutes les ${EN_MIN} minutes).</p><div class="btns"><button class="gold" data-a="enbuy" ${S.gems < 5 ? "disabled" : ""}>Recharger · 5 gemmes</button><button class="ghost" data-a="close">Plus tard</button></div>`); }
  S.en.v -= ec; save(); try { music(wid === "dj-noel" ? "noel" : isBossZ(wid, zi) ? (window.MUSIC || {})["boss-" + wid] ? "boss-" + wid : "boss" : "battle-" + wid); } catch (e) {}
  if (wid === "dj-faille" && !(S.faille && S.faille.exp > Date.now())) { toast("La faille s'est refermée"); return go("donj"); }
  const isD = isDj(wid), W = getW(wid);
  const lv = isD ? W.tiers[zi].lv : zLv(W, zi);
  const party = S.squad.map(byUid).filter(Boolean); if (!party.length) return toast("Ton équipe est vide !");
  const ls = [lsOf(DEF[party[0].id], party[0].s)]; if (friend) ls.push(lsOf(DEF[friend.id], friend.s));
  BID++; const LOOT = lootMul([...party, friend]);
  B = { id: BID, W, wid, zi, lv, wave: 0, turn: 1, phase: "player", allies: [], enemies: [], pops: [], parts: [], proj: [], slashes: [], busy: 0, auto: false, tgt: null, flash: null, ls, zel: 0, drops: [], sparks: 0, friend, boss: null, loot: LOOT, xpm: xpMul([...party, friend]) };
  if (S.fx !== "lite" && party.some(u => u && EFK[u.id])) efkLoad();
  B.lsSpark = ls.reduce((t, l) => t + (l.spark || 0), 0); B.lsBc = Math.min(LSK.bcCap, ls.reduce((t, l) => t + (l.bc || 0), 0)); B.lsRegen = ls.reduce((t, l) => t + (l.regen || 0), 0);
  B.lsOvh = Math.max(0, ...ls.map(l => l.ovh || 0)); B.lsTbc = ls.reduce((t, l) => t + (l.tbc || 0), 0);
  party.forEach((u, i) => B.allies.push(mkAlly(u, false, ls, i)));
  if (friend) B.allies.push(mkAlly({ u: -1, id: friend.id, s: friend.s, lvl: friend.lvl }, true, ls, B.allies.length));
  { const els = new Set(B.allies.map(a => a.el)); B.cmpK = 1; B.cmp = "";
    if (els.size === 1 && ls.some(l => l.mono === B.allies[0].el)) { B.cmpK = 1 + LSK.mono; B.cmp = "Mono " + EL[B.allies[0].el].n; }
    else if (els.size >= 6) { B.cmpK = 1 + LSK.rainbow; B.cmp = "Arc-en-ciel"; B.lsBc += 0.1; }
    if (B.cmp) later(1200, () => bannerTxt("Équipe " + B.cmp, "#ffd76a", "Dégâts +" + Math.round((B.cmpK - 1) * 100) + " %")); }
  applyLiens();
  const solo = wid === "dj-raid", nw = nWaves(wid, zi), gaunt = isBossZ(wid, zi) && !SCRIPTED.has(wid);
  B.waves = Array.from({ length: nw }, (_, k) => makeWave(wid, zi, k, lv + (nw > 3 ? Math.round(2 * k / (nw - 1)) : k)));
  B.waves.forEach(w => w.forEach(e => withPh(e, wid)));
  B.enemies = B.waves[0];
  $("#battle").hidden = false; $("#bauto").classList.toggle("on", false); $("#bspd").textContent = "×" + SPEED; $("#bw").textContent = solo ? "Boss" : "Vague 1/" + nw;
  buildCards(); if (gaunt) bannerTxt("Zone de boss · " + nw + " vagues", "#ff5a6a", "Un lieutenant toutes les 3 vagues, puis " + W.boss[0] + "."); else bannerTxt("Vague 1", "#f5b642");
  if (wid === "dj-rale") { B.rale = true; $("#bw").textContent = "Épreuve"; bannerTxt(RALE_N, "#d8c8ff", "Quand il parle de souffle ou de silence : tous en Garde (glisse vers le bas) !"); raleSay(B.enemies[0], "Approche, Tisseur. Montre-moi ce que valent tes liens.", false); try { music("boss"); } catch (e) {} }
  else raleSay(null);
  if (wid === "dj-mann") { B.mann = true; B.mannDmg = 0; B.mannLog = []; $("#bw").textContent = "Tour 1/" + MANN_T; bannerTxt("Salle d'entraînement", "#9fe0ff", MANN_T + " tours, il ne riposte pas. Frappe comme tu veux."); }
  if (wid === "dj-raid") { B.raid = true; B.raidDmg = 0; B.raidPal = 0; $("#bw").textContent = "Raid"; bannerTxt(RAID_N[1], "#c58bff", "Le Râle le répare à chaque coup. Frappe fort, tiens longtemps."); try { music("boss"); } catch (e) {} }
}
function buildCards() {
  $("#cards").innerHTML = B.allies.map((a, i) => `<div class="bc ${a.fr ? "friend" : ""}" data-i="${i}">${artImg(a.u.id, a.u.s)}<div><div class="nm">${esc(a.name)}</div>${rzStrip(comboOf(a.u.id, a.u.s), EL[a.el].c)}<div class="bar hp"><i></i></div><div class="bar bbb"><i></i></div></div><span class="tag"></span><span class="st"></span></div>`).join("");
  B.cards = [...document.querySelectorAll("#cards .bc")].map(el => ({ el, hp: el.querySelector(".hp i"), hpb: el.querySelector(".hp"), bb: el.querySelector(".bbb i"), tag: el.querySelector(".tag"), st: el.querySelector(".st"), k: "" }));
  B.cards.forEach((c, i) => {
    let y0 = 0;
    let lp = null, shown = false;
    c.el.addEventListener("pointerdown", e => { y0 = e.clientY; shown = false; c.el.classList.add("press"); e.preventDefault(); lp = setTimeout(() => { const a = B && B.allies[i]; if (a) { shown = true; infoShow(a); } }, 450); });
    c.el.addEventListener("pointermove", e => { if (lp && Math.abs(e.clientY - y0) > 14) { clearTimeout(lp); lp = null; } });
    c.el.addEventListener("pointerup", e => { clearTimeout(lp); c.el.classList.remove("press"); if (shown) { shown = false; return infoHide(); } const dy = e.clientY - y0, a = B && B.allies[i]; if (!a) return; if (dy < -22) act(a, canSBB(a) ? "sbb" : canBB(a) ? "bb" : "atk"); else if (dy > 22) act(a, "guard"); else act(a, "atk"); });
    c.el.addEventListener("pointercancel", () => { clearTimeout(lp); shown = false; infoHide(); c.el.classList.remove("press"); });
  });
}
function updCards() {
  B.allies.forEach((a, i) => {
    const c = B.cards[i]; if (!c) return; const full = canBB(a), sf = canSBB(a);
    const shp = a.buf.shd ? Math.ceil(a.buf.shd.p / a.max * 10) : 0, k = [a.dead, a.acted, full, sf, a.guard, Object.keys(a.st).join(), shp, !!a.buf.ange].join();
    c.hp.style.width = (a.hp / a.max * 100) + "%"; c.hpb.classList.toggle("low", a.hp / a.max < 0.3);
    const m = a.sbbOk ? a.cost * 2 : a.cost; c.bb.style.width = (a.bb / m * 100) + "%"; c.bb.classList.toggle("s", a.sbbOk && a.bb > a.cost);
    if (k === c.k) return; c.k = k;
    c.el.classList.toggle("dead", a.dead); c.el.classList.toggle("acted", a.acted && !a.dead); c.el.classList.toggle("full", full && !sf); c.el.classList.toggle("sfull", sf);
    c.tag.className = "tag " + (a.dead ? "" : sf ? "sbb" : full ? "bb" : a.guard ? "g" : ""); c.tag.textContent = a.dead ? "KO" : sf ? "SBB ↑" : full ? "BB ↑" : a.guard ? "GARDE" : "";
    c.st.innerHTML = (a.buf.ange ? `<span class="bon">SUR</span>` : "") + (a.buf.shd ? `<span class="bon">BOU</span>` : "") + Object.keys(a.st).map(s => `<span>${STS[s]}</span>`).join(""); c.hpb.style.boxShadow = a.buf.shd && !a.dead ? "0 0 0 2px #7fd8ff" : "";
  });
}
const canBB = a => !a.dead && a.bb >= a.cost, canSBB = a => !a.dead && a.sbbOk && a.bb >= a.cost * 2;
const alive = arr => arr.filter(e => !e.dead);
const bufv = (e, k) => (e.buf[k] ? e.buf[k].v : 0) + (e.eqp && (k === "crit" || k === "spark" || k === "mit") ? e.eqp[k] || 0 : 0);
function ovh(m, x) { if (!B || !B.lsOvh || x <= 0 || m.dead) return; gainBC(m, Math.min(8, LSK.ovhBC * B.lsOvh * x / m.max)); }
function gainBC(a, n) { if (a.dead) return; a.bb = Math.min(a.sbbOk ? a.cost * 2 : a.cost, a.bb + n * (1 + B.lsBc + (a.lk ? a.lk.bc : 0))); }
function elMod(a, t) { if ((a === "L" && t === "O") || (a === "O" && t === "L")) return 1.5; if (ADV[a] === t) return 1.5; if (ADV[t] === a) return 0.75; return 1; }
function dmgCalc(att, tgt, mult) {
  const atk = att.atk * (1 + bufv(att, "atk")) * (att.st.atkd ? 0.6 : 1) * (1 - (att.deb && att.deb.atkr ? att.deb.atkr.v : 0));
  const def = tgt.def * Math.max(0.2, 1 + bufv(tgt, "def") - (tgt.deb.defd ? tgt.deb.defd.v * (tgt.boss && !tgt.raid ? 0.5 : 1) : 0)); // les boss encaissent mieux la baisse de DEF (moitié moins)
  if (att.st && att.st.blind && Math.random() < 0.3) { pop(tgt, "Raté", "#c8c8d8"); return 0; } // aveuglé : 30 % de coups ratés
  return Math.max(atk * 0.12, atk - def / 3) * mult * elMod(att.el, tgt.el) * rnd(0.93, 1.07) * (tgt.st && tgt.st.frag ? 1.25 : 1); // fragilité : +25 % de dégâts subis
}
function pop(e, txt, c, big) { B.pops.push({ x: e.x + rnd(-26, 26), y: e.y - e.h * 0.7 + rnd(-14, 10), txt, c, t0: now(), big }); }
function burst(x, y, c, n, home) { for (let i = 0; i < n; i++) B.parts.push({ x, y, vx: rnd(-2.6, 2.6), vy: rnd(-3.4, -0.6), c, t0: now(), life: rnd(400, 800), home }); }
function bannerTxt(t, c, sub) { const d = $("#cutin"); d.innerHTML = `<div><b style="color:${c}">${esc(t)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</div>`; }
function targetOf() { if (B.tgt && !B.tgt.dead) return B.tgt; return alive(B.enemies)[0]; }

function act(a, mode) {
  if (!B || B.phase !== "player" || a.acted || a.dead) return;
  if (mode === "guard") { a.acted = true; a.guard = true; gainBC(a, 3); pop(a, "Garde", "#b8c0ff"); sfx("tap"); return checkEnd(); }
  const tg = targetOf(); if (!tg) return;
  a.acted = true; B.busy++;
  if (mode === "atk") {
    const cb = comboOf(a.u.id, a.u.s), last = cb.d[cb.d.length - 1], ws = cb.w.reduce((x, y) => x + y, 0);
    const rg = rangeOf(a.u.id, a.u.s), pk = projOf(a.u.id, rg);
    a.dash = { t0: now(), tgt: tg, app: cb.app / SPEED, ret: 240 / SPEED, dur: (cb.app + last + 200 + 240) / SPEED, rg };
    cb.d.forEach((dl, h) => {
      const T = cb.app + dl, big = cb.w[h] / ws > 0.45;
      if (rg.fly) { const s0 = Math.max(Math.min(cb.app * 0.7, T), T - rg.fly); later(s0, () => { if (!tg.dead) spawnProj(a, tg, T - s0, pk); }); }
      else later(Math.max(0, T - 70), () => { a.pose = { k: "swing", t: now() }; });
      later(T, () => { if (!tg.dead) { if (fxOn(a)) fxHit(a, tg, big, !!rg.fly); else if (!rg.fly) slash(tg, EL[a.el].l, big); } hitEnemy(a, tg, cb.w[h] / ws, false); });
    });
    later(cb.app + last + 460, () => { B.busy--; checkEnd(); });
  } else {
    const sb = mode === "sbb"; if (sb) a.bb = 0; else a.bb -= a.cost; bump("bb");
    if (a.lk) for (const ec of a.lk.echo) { const p = B.allies.find(m => (perso(m.u.id) === ec.to || m.u.id === ec.to) && m !== a && !m.dead); if (p) { gainBC(p, ec.n); pop(p, "Lien +" + ec.n + " BC", "#5ee6d0"); } }
    const fx = bbFx(a.d, a.u.s, sb); a.aura = now(); B.flash = { c: EL[a.el].c, t0: now() }; sfx("bb");
    const cut = fxCut(a, sb), CD = Math.max(0, cut); // coupure de SBB : les effets partent quand elle se termine ; le bandeau de BB ne retarde rien
    if (CD) { shake(5, 260); later(CD, () => { a.aura = now(); B.flash = { c: "#ffffff", t0: now() }; shake(7, 320); }); }
    else if (cut === 0) shake(3, 180);
    else bannerTxt(sb ? a.d.sbb : a.d.bb, EL[a.el].c === "#f4f1ff" ? "#fff4c0" : EL[a.el].c, a.name + (sb ? " · Super Brave Burst " : " · Brave Burst ") + ROMAN[a.u.s]);
    later(500 + CD, () => {
      const team = alive(B.allies);
      const mekK = m => fx.mek && m.d && m.d.sp === "mekhan" ? fx.mek : 1;
      if (fx.buf) for (const k in fx.buf) for (const m of team) { const [v0, t] = fx.buf[k], v = (k === "shd" || k === "def") ? v0 * mekK(m) : v0; if (k === "shd") { const p = Math.round(m.max * v); if (!m.buf.shd || m.buf.shd.p <= p) m.buf.shd = { v, t, p }; } else if (!m.buf[k] || m.buf[k].v <= v) m.buf[k] = { v, t }; }
      const oups = fx.oups && Math.random() < fx.oups; if (oups) B.pops.push({ x: a.x, y: a.y - a.h - 14, txt: "Oups ! Soin +50 %", c: "#9fe0ff", t0: now(), big: 1 });
      if (fx.heal) { sfx("heal"); for (const m of team) { const h = Math.round((a.rec * fx.heal[0] + m.max * fx.heal[1]) * (oups ? 1.5 : 1) * mekK(m)); a.heal = (a.heal || 0) + Math.min(h, m.max - m.hp); ovh(m, h - (m.max - m.hp)); m.hp = Math.min(m.max, m.hp + h); pop(m, "+" + fmt(h), "#7dff9a"); burst(m.x, m.y - m.h / 2, "#7dff9a", 6); } }
      if (fx.cure) for (const m of team) m.st = {};
      if (fx.bcGain) for (const m of team) if (m !== a) gainBC(m, fx.bcGain);
      if (fx.steal) { const z = Math.round((200 + B.lv * 25) * rnd(0.8, 1.2)); B.zel += z; pop(a, "Chapardé ! +" + fmt(z) + " zels", "#ffd25e"); }
      if (fx.jack && !(B.jack >= fx.jack)) { B.jack = fx.jack; B.pops.push({ x: a.x, y: a.y - a.h - 14, txt: "JACKPOT ×" + fx.jack + " !", c: "#ffd25e", t0: now(), big: 1 }); burst(a.x, a.y - a.h / 2, "#ffd25e", 18); }
      if (fx.buf) { const names = { atk: "ATK ↑", def: "DEF ↑", mit: "Protection", regen: "Régén.", bcf: "Flux BC", crit: "Crit ↑", spark: "Spark ↑", shd: "Bouclier", ange: "Sursis" }, ks = Object.keys(fx.buf), k0 = ks.includes("ange") ? "ange" : ks.includes("shd") ? "shd" : ks[0]; team.forEach(m => pop(m, names[k0], k0 === "ange" ? "#fff4c0" : "#9fe8ff")); }
      if (fx.deb && fx.deb.atkr) { const tg2 = fx.dmg && !fx.dmg.aoe ? [tg] : alive(B.enemies); tg2.forEach(e => { if (!e.dead) pop(e, "ATK ↓", "#d9b8ff"); }); }
    });
    let end = 700 + CD;
    if (fx.dmg) {
      const targets = fx.dmg.aoe ? alive(B.enemies) : [B.tgt && !B.tgt.dead ? B.tgt : alive(B.enemies).sort((p, q) => (q.boss - p.boss) || (q.hp - p.hp))[0] || tg];
      for (let h = 0; h < fx.dmg.h; h++) later(700 + CD + h * 140, () => { for (const e of targets) { if (h === 0 && fxOn(a) && !e.dead) efkPlay(a, e); if (fxOn(a) && !e.dead) fxHit(a, e, h === fx.dmg.h - 1); hitEnemy(a, e, fx.dmg.m / fx.dmg.h, true, h === 0 ? fx.deb : null); } });
      end = 700 + CD + fx.dmg.h * 140;
      if (fx.encore) { const before = targets.filter(e => !e.dead); later(end + 80, () => { const k = before.filter(e => e.dead).length; if (k && !a.dead) { gainBC(a, fx.encore * k); B.pops.push({ x: a.x, y: a.y - a.h - 14, txt: "Encore une partie ! +" + fx.encore * k + " BC", c: "#ff7ad9", t0: now(), big: 1 }); } }); }
    }
    later(end + 450, () => { B.busy--; checkEnd(); });
  }
  updCards();
}
// Spark : ×1,5 en attaque normale, ×1,2 sur les coups de BB/SBB (sinon une salve de SBB synchronisés rase un boss final),
// et les bonus de Spark (chef + buffs) sont plafonnés à +40 %.
const SPARK_CAP = 1.0, RAID_SPARK_CAP = 2.4; // 20/12 : un chef Brise 6★ tient sous le plafond ; dans le raid, plafond +240 % (avant : +900 %)
function hitEnemy(a, e, mult, isBB, deb) {
  if (!B || B.phase === "done") return;
  if (!e || e.dead) { if (isBB) return; e = targetOf(); if (!e) return; }
  const t = now(); let spark = false;
  if (e.last.by !== a.idx && t - e.last.t < 200 / SPEED) spark = true;
  e.last = { t, by: a.idx };
  if (e.inv === B.turn && e.phs) { if (t - (e.ip || 0) > 400) { e.ip = t; pop(e, "Intouchable", "#c8c8d8"); } return; }
  let d = dmgCalc(a, e, mult);
  const crit = Math.random() < 0.08 + bufv(a, "crit") + (a.lk ? a.lk.crit : 0); if (crit) d *= 1.5;
  if (spark) { d *= (isBB && !B.raid ? 1.2 : 1.5) * (1 + Math.min(B.raid ? RAID_SPARK_CAP : SPARK_CAP, B.lsSpark + bufv(a, "spark"))); B.sparks++; }
  d *= B.cmpK || 1;
  d = Math.round(d); a.dmg = (a.dmg || 0) + Math.min(d, Math.max(0, e.hp)); a.hits = (a.hits || 0) + 1; if (spark) a.sparks = (a.sparks || 0) + 1; e.hp -= d; e.sh = 1; e.fl = 1;
  e.lastA = a;
  if (fxOn(a)) { B.pops.push({ x: e.x + rnd(-22, 22), y: e.y - e.h * 0.7 + rnd(-12, 8), txt: fmt(d), c: spark ? "#ffb800" : crit ? "#ff5a2a" : EL[a.el].c, c2: spark ? "#fff36a" : crit ? "#ffb08a" : EL[a.el].l, t0: t, big: crit || spark, fancy: 1, rot: rnd(-0.12, 0.08) }); shake(isBB ? 3 : crit || spark ? 5 : 2, crit || spark ? 220 : 140); if (crit || spark) B.flash = { c: "#ffffff", t0: t - 300 }; }
  else pop(e, fmt(d), spark ? "#fff36a" : crit ? "#ff9a5a" : "#ffffff", crit);
  if (spark && t - (e.sl || 0) > 350) { e.sl = t; B.pops.push({ x: e.x, y: e.y - e.h - 8, txt: "SPARK !", c: "#fff36a", t0: t, big: 1 }); }
  if (crit && !spark) B.pops.push({ x: e.x + 18, y: e.y - e.h, txt: "CRIT", c: "#ff9a5a", t0: t });
  burst(e.x, e.y - e.h / 2, spark ? "#fff36a" : EL[a.el].c, spark ? 5 : 3);
  const bc = (isBB ? 0.5 : 1.1 * ROLES[a.d.role].hits * mult) * (spark ? 2 : 1) * rnd(0.8, 1.3);
  gainBC(a, bc); B.parts.push({ x: e.x, y: e.y - e.h / 2, vx: 0, vy: 0, c: "#5ee6d0", t0: now(), life: 600, home: a });
  sfx(spark ? "spark" : "hit");
  if (deb) for (const k in deb) { const [v, tt] = deb[k]; if (k === "defd" || k === "atkr") { if (!e.deb[k] || e.deb[k].v <= v) e.deb[k] = { v, t: tt }; } else if (Math.random() < v + (a.lk ? a.lk.stp : 0) && !(e.boss && (k === "para" || k === "gel") && Math.random() < 0.5)) { e.st[k] = tt; pop(e, STN[k], "#d9b8ff"); } }
  if (e.mann) { B.mannDmg += Math.max(0, e.max - e.hp); e.hp = e.max; return; }
  if (e.raid) return raidTick(e);
  if (e.phs && e.ph < e.phs.length && e.hp <= phTh(e)) { e.hp = Math.max(1, Math.round(phTh(e))); bossPhase(e); }
  if (e.flee && !e.dead && e.hp <= e.max * e.flee) return flee(e);
  if (e.hp <= 0) kill(e);
}
function raidTick(e) {
  const d = e.max - e.hp; if (d <= 0) return; B.raidDmg += d; e.hp = e.max;
  while (B.raidPal < RAID_PAL.length && B.raidDmg >= RAID_PAL[B.raidPal][0]) { B.pops.push({ x: e.x, y: e.y - e.h - 30, txt: "PALIER " + fmt(RAID_PAL[B.raidPal][0]) + " !", c: "#5ee6d0", t0: now(), big: 1 }); B.raidPal++; }
  const ph = B.raidDmg >= RAID_PH[3] ? 3 : B.raidDmg >= RAID_PH[2] ? 2 : 1;
  if (ph > e.ph) {
    e.ph = ph; e.pm = ph === 3 ? 1.45 : 1.2; if (ph === 3) e.feral = true;
    const im = ARTIMG[EART[RAID_N[ph]]]; if (im && im.complete && im.naturalWidth) e.spr = im;
    e.atk = Math.round(e.a0 * Math.pow(RAID_HEAT, B.turn - 1) * e.pm); e.sh = 1; e.fl = 1;
    B.flash = { c: EL.O.c, t0: now() }; burst(e.x, e.y - e.h / 2, EL.O.c, 30); sfx("ko");
    bannerTxt(ph === 2 ? "Le blindage cède !" : "Le Râle à nu !", "#c58bff", ph === 2 ? "Les cristaux Nihil percent sous les plaques" : "Il ne reste qu'un squelette et un cœur violet. Il frappe plus vite.");
  }
}
function mannEnd() {
  if (!B || !B.mann || B.phase === "done") return; B.phase = "done";
  const tot = Math.round(B.mannDmg), log = B.mannLog.slice(0, MANN_T), n = Math.max(1, log.length), mx = Math.max(1, ...log), best = Math.max(...B.allies.map(a => a.dmg || 0)), wid = B.wid, zi = B.zi, el = MANNW.tiers[zi].el;
  const rows = B.allies.map(a => { const dm = Math.round(a.dmg || 0); return `<div class="dmrow"><img class="pix" src="${unitURL(a.u.id, a.u.s)}" width="34" alt=""><div class="grow"><div class="row"><span class="grow nm">${dm === best && dm > 0 ? '<span class="mvp">MVP</span> ' : ""}${esc(a.name)}${a.fr ? ' <span class="amitag">AMI</span>' : ""}</span><b>${fmt(dm)}</b></div><div class="dmbar"><i style="width:${Math.round(100 * dm / Math.max(1, best))}%;background:${EL[a.el].c}"></i></div><small class="muted">${Math.round(100 * dm / Math.max(1, tot))} % · ${fmt(Math.round(dm / n))} par tour${a.sparks ? " · " + a.sparks + " Sparks" : ""}</small></div></div>`; }).join("");
  const bars = `<div class="mannbars">${log.map((v, i) => `<div title="Tour ${i + 1}"><i style="height:${Math.round(100 * v / mx)}%"></i><small>${i + 1}</small></div>`).join("")}</div>`;
  const ls = B.ls.map(l => l.txt).join(" + "), lk = [...new Set(B.allies.flatMap(a => a.lkn || []))];
  setTimeout(() => modal(`<div class="res-sheet"><h2 class="f" style="text-align:center">Entraînement terminé</h2><p class="muted" style="text-align:center;margin:0">Mannequin ${EL[el].n} · ${n} tour${n > 1 ? "s" : ""}</p>
    <div class="raidtot" style="text-align:center;font:700 34px 'Chakra Petch';color:#9fe0ff;margin:8px 0 0">${fmt(tot)}</div><p style="text-align:center;margin:0">dégâts · <b>${fmt(Math.round(tot / n))}</b> par tour en moyenne · ${B.sparks} Sparks</p>
    <div class="sec">Dégâts par tour</div>${bars}
    <div class="sec">Par héros</div><div class="panel">${rows}</div>
    <p class="rates" style="margin-top:8px">Chefs : ${esc(ls)}${B.cmp ? "<br>Équipe " + esc(B.cmp) + " : dégâts +" + Math.round((B.cmpK - 1) * 100) + " %" : ""}${lk.length ? "<br>Liens actifs : " + lk.map(esc).join(", ") : ""}<br>Le mannequin ne riposte pas : la survie n'est pas mesurée ici.</p>
    <div class="btns"><button class="gold" data-a="mannAgain" data-x="${wid}|${zi}">Recommencer</button><button data-a="mannQuit">Quitter</button></div></div>`), 500);
}
function raidEnd() {
  if (!B || !B.raid || B.phase === "done") return; B.phase = "done"; try { music("defeat"); } catch (e) {}
  const R = raidS(), dmg = Math.round(B.raidDmg), rec = dmg > R.best; if (rec) R.best = dmg;
  const pals = []; RAID_PAL.forEach((q, i) => { if (dmg >= q[0] && !R.pal[i]) { R.pal[i] = 1; S.gems += q[1]; S.zel += q[2]; pals.push(q); } });
  const zel = Math.round(1500 + dmg / 25), lar = Math.floor(dmg / 150000), xp = Math.round(Math.min(6000, 300 + dmg / 300));
  S.zel += zel; S.mats.larme += lar; B.allies.forEach(a => { if (!a.fr) { const u = byUid(a.u.u); if (u) gainXp(u, xp); } });
  save(); if (rec || (R.sent || 0) < R.best) raidPush();
  const tu = B.turn, tot = B.allies.reduce((t, a) => t + (a.dmg || 0), 0) || 1, best = Math.max(...B.allies.map(a => a.dmg || 0));
  const lines = B.allies.map(a => { const dm = a.dmg || 0; return `<div class="dmrow"><img class="pix" src="${unitURL(a.u.id, a.u.s)}" width="34" alt=""><div class="grow"><div class="row"><span class="grow nm">${dm === best && dm > 0 ? '<span class="mvp">MVP</span> ' : ""}${esc(a.name)}${a.fr ? ' <span class="amitag">AMI</span>' : ""}</span><b>${fmt(dm)}</b></div><div class="dmbar"><i style="width:${dm / (best || 1) * 100}%;background:${EL[a.el].c}"></i></div><div class="dmsub"><span>${Math.round(dm / tot * 100)} % des dégâts</span></div></div></div>`; }).join("");
  setTimeout(() => {
    endBattle(); go("raid");
    modal(`<div class="res-sheet"><h2 class="f" style="color:#c58bff">Fin du raid</h2><p style="text-align:center;color:var(--mute);margin:4px 0 6px">${tu} tour${tu > 1 ? "s" : ""} tenu${tu > 1 ? "s" : ""} face au Destructeur</p>
    <div class="raidscore">${fmt(dmg)}<small>dégâts infligés</small></div>${rec ? `<p style="text-align:center;color:var(--gold);margin:2px 0 10px"><b>Nouveau record !</b></p>` : `<p style="text-align:center;color:var(--mute);margin:2px 0 10px">Record : ${fmt(R.best)}</p>`}
    <div class="mats" style="justify-content:center"><span class="mat"><span class="zel"></span>+${fmt(zel)}</span>${lar ? `<span class="mat"><span class="shard" style="background:#5ee6d0;border-radius:50% 0 50% 50%"></span>+${lar} Larme${lar > 1 ? "s" : ""}</span>` : ""}<span class="mat">+${fmt(xp)} XP / unité</span></div>
    ${pals.length ? `<div class="sec">Paliers atteints</div><div class="mats" style="justify-content:center">${pals.map(q => `<span class="mat">${fmt(q[0])} · <span class="gem"></span>+${q[1]} · <span class="zel"></span>+${fmt(q[2])}</span>`).join("")}</div>` : ""}
    <div class="sec">Dégâts par unité</div><div class="panel" style="margin:0 0 10px">${lines}</div>
    <div class="btns"><button data-a="close">Continuer</button></div></div>`);
  }, 900);
}
function flee(e) {
  e.dead = true; e.fled = true; e.deadT = now(); if (B.tgt === e) B.tgt = null; sfx("ko");
  B.pops.push({ x: e.x, y: e.y - e.h - 10, txt: "S'ENFUIT !", c: "#ffd25e", t0: now(), big: 1 }); bannerTxt(e.name + " s'enfuit !", "#ffd25e", "Elle disparaît dans la fumée");
  for (const a of alive(B.allies)) gainBC(a, 3); B.zel += Math.round((100 + e.lv * 50) * 2);
}
// Boss à phases : une barre de vie par phase. Les dégâts ne débordent pas d'une barre sur l'autre,
// et le boss est intouchable jusqu'à la fin du tour où il change de phase (pas de boss rasé en un tour).
// art : sprite de la phase (sinon filt, une teinte en attendant l'image), atk/def : multiplicateurs, aoe : attaque de zone tous les N tours.
const BOSS_PH = {
  "Le Héraut du Dominion": [{ art: "Le Héraut du Dominion, phase 2", filt: "saturate(1.3) brightness(0.75) hue-rotate(-40deg)", atk: 1.35, def: 0.75, aoe: 2, t: "Le Héraut : la bête dessous", s: "Il jette son marteau et son armure. Des piques violettes lui percent le dos : le Dominion ne lui a rien laissé d'humain.", c: "#b14dff" }],
  "Le Traître du conseil": [{ art: "Le Traître du conseil, phase 2", filt: "saturate(1.5) brightness(0.8) contrast(1.2)", atk: 1.3, def: 0.85, aoe: 3, t: "Le Traître : sans masque", s: "Il arrache sa robe de conseiller. Fini les sourires : il ne reste que la brute du Dominion.", c: "#c77dff" }],
  "Protocole du Seuil": [{ art: "Protocole du Seuil, phase 2", atk: 1.25, def: 0.85, t: "Protocole du Seuil : phase 2", s: "Les sceaux tombent. Ses lames s'allument, il frappe plus fort mais sa coque se fend.", c: "#ffcf5a" }],
  "Xethir, dans le corps de Rhein": [
    { art: "Xethir, phase 2", filt: "saturate(1.4) brightness(0.8) hue-rotate(-15deg)", atk: 1.2, def: 1.1, t: "Xethir : deuxième phase", s: "Le corps de Rhein se fissure. Le Souffle noir déborde de chaque plaie.", c: "#b77cff" },
    { art: "Xethir, phase 3", sc: 1.35, filt: "brightness(0.6) contrast(1.4) saturate(1.7)", atk: 1.25, def: 1.1, aoe: 2, t: "Xethir : forme finale", s: "Il n'y a plus de Rhein. Seulement Xethir, et sa soif sans fond.", c: "#ff4d8a" }
  ]
};
const phN = e => e.phs ? e.phs.length + 1 : 1;
const phTh = e => e.max * (1 - (e.ph + 1) / phN(e)); // PV où s'arrête la barre en cours
function bossPhase(e) {
  const P = e.phs[e.ph]; e.ph++; e.inv = B.turn; e.hp = Math.round(e.hp);
  const im = P.art && enemyArt(P.art); if (im) { e.spr = im; e.psc = P.sc || 1; e.w = im.width * e.sc * e.psc; e.h = im.height * e.sc * e.psc; e.filt = null; } else if (P.filt) e.filt = P.filt;
  e.atk = Math.round(e.atk * (P.atk || 1)); e.def = Math.round(e.def * (P.def || 1)); if (P.aoe) e.aoeK = P.aoe;
  e.deb = {}; e.st = {}; e.sh = 1; e.fl = 1;
  B.flash = { c: P.c || EL[e.el].c, t0: now() }; burst(e.x, e.y - e.h / 2, P.c || EL[e.el].c, 30); shake(8, 400); sfx("ko");
  bannerTxt(P.t, P.c || "#ffcf5a", P.s + " (intouchable jusqu'à la fin du tour)");
}
function kill(e) {
  if (e.dead) return; e.dead = true; e.hp = 0; e.deadT = now(); sfx("ko");
  if (fxOn(e.lastA)) { dropLoot(e, e.boss ? 9 : 4, ["zel", "zel", "sh"]); shake(e.boss ? 9 : 4, e.boss ? 450 : 200); }
  if (B.tgt === e) B.tgt = null;
  burst(e.x, e.y - e.h / 2, EL[e.el].c, 14);
  for (const a of alive(B.allies)) { gainBC(a, 2.2); a.hp = Math.min(a.max, a.hp + Math.round(a.max * 0.04)); B.parts.push({ x: e.x, y: e.y - 10, vx: 0, vy: 0, c: "#ff9ad0", t0: now() + rnd(0, 200), life: 700, home: a }); }
  const RF = (isDj(B.wid) ? 1 : 3 / B.waves.length) * (B.loot || 1); // plus de vagues = butin réparti : le gain par combat reste le même
  B.zel += Math.round((100 + e.lv * 50) * (e.boss ? 5 : RF) * rnd(0.8, 1.2));
  // gemme rare : 0,001 % au premier stage → 1 % au dernier (par ennemi vaincu, ×5 sur un boss)
  const gp = 0.00001 + (0.01 - 0.00001) * clamp((e.lv - 1) / (GEM_LV - 1), 0, 1);
  if (Math.random() < gp * (e.boss ? 5 * (B.loot || 1) * (B.jack || 1) : RF)) { B.drops.push("gem"); pop(e, "GEMME !", "#9ff", true); }
  // butin
  if (B.wid === "dj-noel") { const t = B.zi; B.flo = (B.flo || 0) + ri([1, 2, 3, 5][t], [2, 4, 6, 10][t]) * (e.boss ? (t === 3 ? 6 : 3) : 1); if (Math.random() < 0.25) B.drops.push("sh:" + e.el);  if (e.boss && e.name === "Père Néon") { S.ev.pn = (S.ev.pn || 0) + 1; if (Math.random() < 0.04 || S.ev.pn >= 25) { S.ev.pn = 0; B.drops.push("u:116"); pop(e, "IL REJOINT LA MEUTE !", "#ff5ec8", true); } } }
  else if (B.wid === "dj-parade") { const r = Math.random(); if (r < 0.03) B.drops.push(MK(3)); else if (r < 0.5) B.drops.push(MK(2)); }
  else if (B.wid === "dj-rale") { if (e.boss) { const t = B.zi, n = (k, a) => { for (let i = 0; i < a; i++) B.drops.push(k); };
    n("larme", [2, 3, 5][t]); n("sh:O", [4, 6, 9][t]); for (let i = 0; i < [2, 3, 4][t]; i++) B.drops.push("sh:" + pick(Object.keys(EL))); n("gem", [2, 4, 6][t]); } }
  else if (B.wid === "dj-faille") { const el = (S.faille || { el: "O" }).el; B.drops.push("sh:" + el); if (Math.random() < (e.boss ? 1 : 0.3)) B.drops.push("larme"); if (e.boss) { B.drops.push("gem", "gem"); if (Math.random() < 0.5) B.drops.push("gem"); const pool = UNITS_P.filter(u => u.el === el && u.r >= 3); if (pool.length && Math.random() < 0.25) B.drops.push("u:" + pickWeighted(pool).id); } }
  else if (isDj(B.wid)) {
    const t = B.zi, r = Math.random;
    if (B.wid.startsWith("dj-xp")) { const mel = B.wid.length > 5 ? B.wid.slice(6) : null; const P = [[0.3, 0, 0], [0.6, 0.02, 0], [0.7, 0.15, 0], [0.5, 0.4, 0.008], [0.2, 0.6, 0.02]][t], k = e.boss ? 2 : 1; for (let i = 0; i < k; i++) { const L = B.loot || 1; if (r() < P[0] * L) B.drops.push(MK(1, mel)); if (r() < P[1] * L) B.drops.push(MK(2, mel)); if (r() < (P[2] + (e.name === "Mékhan doré" ? 0.08 : 0)) * L) B.drops.push(MK(3, mel)); } }
    else if (B.wid === "dj-or") { B.zel += Math.round((100 + e.lv * 50) * [2, 3, 4, 6, 8][t] * (e.boss ? 3 : 1)); }
    else if (B.wid.startsWith("dj-eclats-")) { const e2 = B.wid.slice(10), nb = e.boss ? 1 + t : (r() < 0.5 ? 1 : 0) + (t >= 2 ? 1 : 0); for (let i = 0; i < nb; i++) B.drops.push("sh:" + e2); if (t >= 3 && e.boss) B.drops.push("larme"); }
    else if (B.wid === "dj-eclats") { const nb = e.boss ? 2 + t : (r() < 0.5 ? 1 : 0) + (t >= 2 ? 1 : 0); for (let i = 0; i < nb; i++) B.drops.push("sh:" + (r() < 0.5 ? e.el : pick(Object.keys(EL)))); if (t >= 3 && e.boss) B.drops.push("larme"); }
    else { const nb = e.boss ? [1, 2, 2, 3, 4][t] : (r() < [0.3, 0.5, 0.7, 0.9, 1][t] ? 1 : 0) + (t >= 3 && r() < 0.5 ? 1 : 0); for (let i = 0; i < nb; i++) B.drops.push("larme"); }
  } else {
    if (e.boss) B.drops.push("sh:" + e.el, "sh:" + e.el, "sh:" + e.el); else if (Math.random() < 0.6 * RF) B.drops.push("sh:" + e.el);
    if (e.boss) B.drops.push("larme");
    if (Math.random() < 0.15 * (e.boss ? (B.loot || 1) * (B.jack || 1) : RF)) { const wi = WORLDS.findIndex(w => w.id === B.wid), maxR = wi >= 3 ? 3 : 2; const pool = UNITS_P.filter(u => u.r <= maxR && B.W.els.includes(u.el) && (u.r < 3 || Math.random() < 0.3)); if (pool.length) B.drops.push("u:" + pickWeighted(pool).id); }
    if (Math.random() < 0.15 * RF) B.drops.push(MK(Math.random() < 0.1 ? 2 : 1));
  }
}
function checkEnd() {
  if (!B || B.phase !== "player") return;
  if (!alive(B.enemies).length) { if (B.busy === 0) waveClear(); return; }
  if (B.busy === 0 && alive(B.allies).every(a => a.acted)) enemyPhase();
}
function waveClear() {
  B.phase = "trans";
  if (B.wave >= B.waves.length - 1) return later(1100, victory);
  later(1300, () => {
    B.wave++; B.enemies = B.waves[B.wave]; B.tgt = null; $("#bw").textContent = `Vague ${B.wave + 1}/${B.waves.length}`;
    const boss = B.enemies.find(e => e.boss), mini = B.enemies.find(e => e.mini); bannerTxt(boss ? "Boss : " + boss.name : mini ? "Lieutenant : " + mini.name.replace(", lieutenant", "") : "Vague " + (B.wave + 1), boss ? "#ff5a6a" : mini ? "#ff9a3c" : "#f5b642");
    B.allies.forEach(a => { a.acted = !!(a.st.para || a.st.gel) && !a.dead; a.guard = false; });
    B.phase = "player"; if (B.auto) autoPlay(); updCards();
  });
}
function enemyPhase() {
  B.phase = "enemy"; const es = alive(B.enemies).filter(e => !e.mann); let t = 450;
  es.forEach(e => { later(t, () => enemyAct(e)); t += e.boss ? 1150 : 820; });
  later(t + 350, endTurn);
}
function enemyAct(e) {
  if (e.dead || !B) return;
  if (e.st.para || e.st.gel) { pop(e, e.st.gel ? "Gelé" : "Paralysé", e.st.gel ? "#9fe0ff" : "#ffd93d"); return; }
  const team = alive(B.allies); if (!team.length) return;
  if (e.rale && e.charge) return raleBreath(e, team);
  e.ai++;
  if (e.rale) later(900, () => raleNext(e));
  const aoe = e.boss && !e.rale && e.ai % (e.aoeK || (e.feral ? 2 : 3)) === 0;
  if (aoe) { bannerTxt(e.name, "#ff5a6a", "Attaque de zone"); B.flash = { c: EL[e.el].c, t0: now() }; }
  const targets = aoe ? team : [pick(team)], hits = aoe ? 1 : ri(1, 2);
  e.dash = { t0: now(), tgt: targets[0], dur: (aoe ? 760 : 660) / SPEED, enemy: 1, aoe: aoe || !!e.static };
  for (let h = 0; h < hits; h++) later(330 + h * 170, () => { if (!aoe) e.pose = { k: "swing", t: now() - 70 / SPEED };
    for (const a of targets) {
      if (a.dead) continue;
      let d = dmgCalc(e, a, (aoe ? 0.8 : 1) / hits); if (a.guard) d *= 0.5; d *= 1 - bufv(a, "mit");
      d = Math.round(d);
      if (a.buf.shd && d > 0) { const ab = Math.min(d, a.buf.shd.p); a.buf.shd.p -= ab; d -= ab; pop(a, "−" + fmt(ab), "#7fd8ff"); if (a.buf.shd.p <= 0) { delete a.buf.shd; pop(a, "Bouclier brisé", "#7fd8ff"); } }
      a.hp -= d; a.sh = 1; a.fl = 1; if (d > 0) pop(a, fmt(d), "#ff7a8a"); gainBC(a, 0.8); sfx("hit");
      if (a.hp <= 0 && a.buf.ange) { a.hp = 1; delete a.buf.ange; pop(a, "SURSIS !", "#fff4c0", true); burst(a.x, a.y - a.h / 2, "#fff4c0", 12); }
      if (Math.random() < (e.boss ? 0.2 : 0.07) && !a.st[STEL[e.el]]) { const k = STEL[e.el]; a.st[k] = k === "para" || k === "gel" ? 1 : 2; pop(a, STN[k], "#d9b8ff"); }
      if (a.hp <= 0) { a.hp = 0; a.dead = true; a.bb = 0; pop(a, "KO", "#ff3d4f", true); }
    }
    updCards();
  });
}
function raleSay(e, txt, warn) {
  const d = $("#rsay"); if (!d) return;
  if (!e || !txt) { d.hidden = true; d.innerHTML = ""; return; }
  d.hidden = false; d.className = warn ? "warn" : ""; d.innerHTML = `<b>${esc(e.name)}</b><span>« ${esc(txt)} »</span>${warn ? `<i>Il prend une grande inspiration… mets ton équipe en Garde !</i>` : ""}`;
}
// Choisit la prochaine phrase : charge (souffle / silence) ou phrase sans danger (feinte possible à partir de l'Épreuve).
function raleNext(e) {
  if (!B || e.dead) return;
  e.rc++; const tier = B.zi;
  if (e.rc >= e.rn) { e.charge = true; e.rc = 0; e.rn = tier === 0 ? 2 : tier === 1 ? ri(1, 2) : ri(1, 3); raleSay(e, pick(RALE_CH), tier === 0); sfx("bb"); }
  else raleSay(e, tier > 0 && Math.random() < (tier === 2 ? 0.5 : 0.3) ? pick(RALE_FT) : pick(RALE_OK), false);
}
function raleBreath(e, team) {
  e.charge = false; bannerTxt("Souffle noir", "#d8c8ff", "Le Râle expire, et tout ce qui respire s'éteint."); B.flash = { c: "#d8c8ff", t0: now() }; sfx("bb");
  e.dash = { t0: now(), tgt: team[0], dur: 900 / SPEED, enemy: 1, aoe: true };
  later(450, () => {
    for (const a of team) {
      if (a.dead) continue;
      let d;
      if (a.guard) { d = Math.round(a.max * (B.zi === 2 ? 0.6 : 0.5) * (1 - bufv(a, "mit")));
        if (a.buf.shd && d > 0) { const ab = Math.min(d, a.buf.shd.p); a.buf.shd.p -= ab; d -= ab; pop(a, "−" + fmt(ab), "#7fd8ff"); if (a.buf.shd.p <= 0) { delete a.buf.shd; pop(a, "Bouclier brisé", "#7fd8ff"); } } }
      else d = a.hp + a.max;
      a.hp -= d; a.sh = 1; a.fl = 1; pop(a, a.guard ? fmt(d) : "Souffle éteint", a.guard ? "#ff7a8a" : "#d8c8ff", !a.guard); gainBC(a, 1.5); sfx("hit");
      if (a.hp <= 0 && a.buf.ange) { a.hp = 1; delete a.buf.ange; pop(a, "SURSIS !", "#fff4c0", true); burst(a.x, a.y - a.h / 2, "#fff4c0", 12); }
      if (a.hp <= 0) { a.hp = 0; a.dead = true; a.bb = 0; pop(a, "KO", "#ff3d4f", true); }
    }
    updCards();
    later(700, () => raleSay(e, alive(B.allies).length ? pick(["Encore debout ? Intéressant.", "Tu as écouté. Bien.", "Vos liens tiennent… pour l'instant."]) : "Silence.", false));
  });
}
function tickStatus(e, isAlly) {
  for (const k of ["burn", "pois"]) if (e.st[k] && !e.dead) { const d = Math.round(Math.min(e.max * (k === "burn" ? 0.06 : 0.05), isAlly ? 1e9 : (e.boss ? 3000 : 1e9))); e.hp -= d; pop(e, fmt(d), "#c58bff"); if (e.mann) { B.mannDmg += d; e.hp = e.max; } else if (e.raid) raidTick(e); else if (e.hp <= 0) { if (isAlly) { e.hp = 1; } else kill(e); } }
  for (const k in e.st) { e.st[k]--; if (e.st[k] <= 0) delete e.st[k]; }
  for (const k in e.buf) { e.buf[k].t--; if (e.buf[k].t <= 0) delete e.buf[k]; }
  for (const k in e.deb) { e.deb[k].t--; if (e.deb[k].t <= 0) delete e.deb[k]; }
}
function endTurn() {
  if (!B) return;
  if (!alive(B.allies).length) return defeat();
  for (const a of B.allies) {
    if (a.dead) continue;
    if (B.lsTbc) gainBC(a, B.lsTbc);
    const rg = (a.buf.regen ? a.buf.regen.v : 0) + B.lsRegen + ((a.eqp && a.eqp.regen) || 0); if (rg) { const h = Math.round(a.max * rg + a.rec * 0.1); ovh(a, h - (a.max - a.hp)); a.hp = Math.min(a.max, a.hp + h); pop(a, "+" + fmt(h), "#7dff9a"); }
    if (a.buf.bcf || (a.eqp && a.eqp.bcf)) gainBC(a, (a.buf.bcf ? a.buf.bcf.v : 0) + ((a.eqp && a.eqp.bcf) || 0));
    const para = a.st.para ? "Paralysé" : a.st.gel ? "Gelé" : ""; tickStatus(a, true); a.guard = false; a.acted = false;
    if (para) { a.acted = true; pop(a, para, para === "Gelé" ? "#9fe0ff" : "#ffd93d"); }
  }
  for (const e of alive(B.enemies)) tickStatus(e, false);
  B.turn++;
  if (B.mann) { B.mannLog.push(B.mannDmg - B.mannLog.reduce((t, v) => t + v, 0)); if (B.turn > MANN_T) return mannEnd(); $("#bw").textContent = "Tour " + B.turn + "/" + MANN_T; }
  if (B.raid) { const e = B.enemies[0]; e.atk = Math.round(e.a0 * Math.pow(RAID_HEAT, B.turn - 1) * e.pm); if (B.turn % 3 === 1) bannerTxt("Surchauffe ×" + (Math.pow(RAID_HEAT, B.turn - 1) * e.pm).toFixed(2).replace(".", ","), "#ff8a4a", "Le Destructeur s'emballe"); }
  if (!alive(B.enemies).length) { B.phase = "player"; return checkEnd(); }
  B.phase = "player"; updCards();
  if (alive(B.allies).every(a => a.acted)) return later(500, () => { if (B.phase === "player" && B.busy === 0) enemyPhase(); });
  if (B.auto) autoPlay();
}
function autoPlay() {
  if (!B || B.phase !== "player") return; let t = 0;
  const todo = alive(B.allies).filter(a => !a.acted).map(a => ({ a, m: canSBB(a) ? "sbb" : canBB(a) ? "bb" : "atk" }));
  todo.forEach((o, i) => { const cb = comboOf(o.a.u.id, o.a.u.s); o.imp = o.m === "atk" ? cb.app + cb.d[0] : 700; o.ord = i; });
  const base = Math.max(...todo.map(o => o.imp)); todo.forEach(o => later(base - o.imp + o.ord * 90, () => act(o.a, o.m)));
}
function endBattle() { B = null; $("#battle").hidden = true; $("#cutin").innerHTML = ""; raleSay(null); }
function victory() {
  try { music("victory"); } catch (e) {}
  B.phase = "done"; sfx("win");
  const key = B.wid + B.zi, first = !S.clr[key];
  let gems = 0, nih = 0; if (B.wid === "dj-tour") { const T = tourS(); if (B.zi === T.f) { T.f++; T.best = Math.max(T.best || 0, T.f); nih = tourNihil(B.zi); if (tourBoss(B.zi)) gems = 5; } }
  else if (B.wid === "dj-rale") { nih = [2, 4, 7][B.zi]; if (Math.random() < 0.5) B.drops.push("eq:" + (B.zi === 2 && Math.random() < 0.25 ? 5 : [3, 4, 4][B.zi])); }
  if (B.wid === "dj-tour") { const r = Math.min(5, 2 + Math.floor(B.zi / 10) + (tourBoss(B.zi) ? 1 : 0)); if (nih) B.drops.push("eq:" + r); else if (Math.random() < 0.25) B.drops.push("eq:" + Math.max(1, r - 1)); }
  if (nih) { S.nihil = (S.nihil || 0) + nih; }
  if (B.wid === "dj-tour") {} else if (isDj(B.wid) && first) gems = 2 + B.zi; else if (first) gems = isBossZ(B.wid, B.zi) ? 10 : 2; else if (Math.random() < 0.12) gems = 1;
  S.clr[key] = (S.clr[key] || 0) + 1; S.wins++; bump("wins"); bump("sparks", B.sparks); if (B.enemies.some(e => e.boss) || B.waves[B.waves.length - 1].some(e => e.boss)) bump("boss"); if (isDj(B.wid)) bump("dj");
  const fer = Math.round(6 + B.lv * 0.6 * rnd(0.8, 1.2)), comp = Math.random() < (isBossZ(B.wid, B.zi) || isDj(B.wid) ? 0.5 : 0.15) ? 1 : 0; S.res.fer += fer; S.res.comp += comp;
  if (first && isBossZ(B.wid, B.zi)) B.drops.push("larme");
  const GIFT = { irkan: 103, s82: 13 }; if (first && isBossZ(B.wid, B.zi) && GIFT[B.wid]) B.drops.push("u:" + GIFT[B.wid]);
  if (isBossZ(B.wid, B.zi) && BOSS_REC[B.wid]) { S.bp = S.bp || {}; for (const [id, c] of BOSS_REC[B.wid]) { S.bp[id] = (S.bp[id] || 0) + 1; if (Math.random() < c * (B.loot || 1) * (B.jack || 1) || S.bp[id] >= BOSS_PITY) { S.bp[id] = 0; B.drops.push("u:" + id); toast(DEF[id].n + " rejoint la Meute !"); } } }
  const xp = Math.round((1 + 0.03 * roomLv("repos")) * (200 + 9 * Math.pow(B.lv, 1.5)) * (B.wid.startsWith("dj-xp") ? 1.5 : 1) * (B.xpm || 1));
  B.zel += Math.round(500 + B.lv * 60); B.zel = Math.round(B.zel * (1 + 0.04 * roomLv("infirmerie")));
  const tot = B.allies.reduce((t, a) => t + (a.dmg || 0), 0) || 1, best = Math.max(...B.allies.map(a => a.dmg || 0));
  const lines = B.allies.map(a => { const u = a.fr ? null : byUid(a.u.u); const ups = u ? gainXp(u, xp) : 0; const dm = a.dmg || 0, pc = Math.round(dm / tot * 100);
    return `<div class="dmrow"><img class="pix" src="${unitURL(a.u.id, a.u.s)}" width="34" alt=""><div class="grow"><div class="row"><span class="grow nm">${dm === best && dm > 0 ? '<span class="mvp">MVP</span> ' : ""}${esc(u ? uname(u) : a.name)}${a.fr ? ' <span class="amitag">AMI</span>' : ""}</span><span class="dmv">${fmt(dm)}</span></div>
    <div class="dmbar"><i style="width:${dm / (best || 1) * 100}%;background:${EL[a.el].c}"></i></div>
    <div class="dmsub"><span>${pc} % des dégâts${a.sparks ? " · " + a.sparks + " spark" + (a.sparks > 1 ? "s" : "") : ""}${a.heal ? " · " + fmt(a.heal) + " PV soignés" : ""}</span><span>${u ? "Niv. " + u.lvl : ""}${ups ? ` <span class="lvup">+${ups}</span>` : ""}</span></div></div></div>`; }).join("");
  S.zel += B.zel; S.gems += gems; const lp = B.friend ? 25 : 8; S.lp += lp;
  S.xp += 10 + B.lv * 3; let pl = 0; while (S.xp >= 60 + S.lvl * 35) { S.xp -= 60 + S.lvl * 35; S.lvl++; pl++; S.en.v = Math.max(enNow(), enMax()); S.en.t = Date.now(); S.gems += 2; }
  const got = [];
  if (B.wid === eventDj()) { B.drops = B.drops.concat(B.drops.filter(d => d !== "gem")); B.zel *= 2; }
  if (B.flo) { S.ev.flo += B.flo; B.drops.push("flo:" + B.flo); }
  for (const d of B.drops) {
    if (DEF[d] && DEF[d].fodder) { addUnit(d); got.push(`<div class="mat"><img class="pix" src="${unitURL(d)}" width="22" alt="">${esc(DEF[d].n)}</div>`); }
    else if (d.startsWith && d.startsWith("flo:")) { got.push(`<div class="mat"><span class="flo">❄</span>+${d.slice(4)} Flocons</div>`); }
    else if (d.startsWith && d.startsWith("eq:")) { const it = giveItem(null, +d.slice(3)); if (it) got.push(`<div class="mat">${ichip(it)}${esc(itemName(it))} ${"★".repeat(it.r)}</div>`); }
    else if (d === "gem") { S.gems++; got.push(`<div class="mat"><span class="gem"></span>Gemme trouvée !</div>`); }
    else if (d === "larme") { S.mats.larme++; got.push(`<div class="mat"><span class="shard" style="background:#5ee6d0;border-radius:50% 0 50% 50%"></span>Larme du Souffle</div>`); }
    else if (d.startsWith("sh:")) { const e = d.slice(3); S.mats[e]++; got.push(`<div class="mat"><span class="shard" style="background:${EL[e].c}"></span>Éclat ${EL[e].n}</div>`); }
    else if (d.startsWith("u:")) { const id = +d.slice(2), nw = !S.seen[id]; addUnit(id); got.push(`<div class="mat"><img class="pix" src="${unitURL(id)}" width="22" alt="">${esc(DEF[id].n)} ${stars(DEF[id].r)}${nw ? ' <span class="lvup">NOUVEAU</span>' : ""}</div>`); }
  }
  save();
  const wid = B.wid, zi = B.zi, sp = B.sparks, tu = B.turn;
  setTimeout(() => {
    endBattle(); go("zones", wid);
    modal(`<div class="res-sheet"><h2 class="f">Victoire !</h2><p style="text-align:center;color:var(--mute);margin:4px 0 12px">${tu} tour${tu > 1 ? "s" : ""} · ${sp} Spark${sp > 1 ? "s" : ""}${pl ? ` · <b style="color:var(--cyan)">Niveau ${S.lvl} !</b>` : ""}</p>
    <div class="mats" style="justify-content:center"><span class="mat"><span class="zel"></span>+${fmt(B_last.zel)}</span>${gems ? `<span class="mat"><span class="gem"></span>+${gems} gemmes</span>` : ""}${nih ? `<span class="mat"><span class="nih"></span>+${nih} Nihil</span>` : ""}${lp ? `<span class="mat">+${lp} pts de Lien</span>` : ""}<span class="mat">+${xp} XP / unité</span></div>
    <div class="sec">Dégâts par unité · total ${fmt(tot)}</div><div class="panel" style="margin:0 0 10px">${lines}</div>${got.length ? `<div class="sec">Butin</div><div class="mats">${got.join("")}</div>` : ""}
    <div class="btns">${wid === "dj-tour" ? (tourS().f < TOUR_N ? `<button class="gold" data-a="again" data-x="dj-tour|${tourS().f}">Étage ${tourS().f + 1}</button>` : "") : `<button class="gold" data-a="again" data-x="${wid}|${zi}">Rejouer</button>`}<button data-a="close">Continuer</button></div></div>`);
  }, 600);
  B_last = { zel: B.zel };
}
let B_last = { zel: 0 }, LAST_FRIEND = null;
function defeat() {
  if (B && B.raid) return raidEnd();
  try { music("defeat"); } catch (e) {}
  B.phase = "done";
  if (NORETRY.has(B.wid)) return modal(`<div class="res-sheet"><h2 class="f" style="color:var(--red)">Défaite…</h2><p style="text-align:center">${B.wid === "dj-tour" ? "La Tour te recrache. Un étage ne se rattrape pas : on le retente depuis le début." : "L'Écho se tait. Une épreuve ne se rattrape pas : on la recommence depuis le début."}</p>
  <div class="btns"><button class="gold" data-a="again" data-x="${B.wid}|${B.zi}">Recommencer</button><button class="ghost" data-a="giveup">Abandonner</button></div></div>`);
  modal(`<div class="res-sheet"><h2 class="f" style="color:var(--red)">Défaite…</h2><p style="text-align:center">Toute l'équipe est à terre. Mira te lancerait un caillou en te demandant pourquoi.</p>
  <div class="btns"><button class="gold" data-a="revive" ${S.gems < 1 ? "disabled" : ""}>Ranimer l'équipe (1 gemme)</button><button class="ghost" data-a="giveup">Abandonner</button></div></div>`);
}

// ---- rendu du champ de bataille ----
// Sol : les pieds sont ramenés dans la bande du sol des décors HD (le sol commence vers 55 % de la hauteur),
// pour que les rangs du fond ne « flottent » plus sur l'horizon. Les rangs du fond sont un peu plus petits (profondeur).
// FLOORY[id du monde] permet d'ajuster un monde dont le sol commence plus haut ou plus bas.
const FLOOR = 0.6, FLOORY = {}, FLOOR_LO = 0.42, FLOOR_HI = 0.97, FLOOR_END = 0.975;
const floorTop = () => FLOORY[B.wid] || FLOOR;
const floorY = y => floorTop() + (Math.min(FLOOR_HI, Math.max(FLOOR_LO, y)) - FLOOR_LO) * (FLOOR_END - floorTop()) / (FLOOR_HI - FLOOR_LO);
const depthSc = fy => 0.86 + 0.14 * (fy - floorTop()) / (FLOOR_END - floorTop());
function layout(W, H) {
  const sc = Math.max(2, Math.floor(Math.min(H / 95, W / 120)));
  const AP = [[0.33, 0.47], [0.15, 0.56], [0.33, 0.68], [0.15, 0.77], [0.33, 0.89], [0.15, 0.97]];
  B.allies.forEach((a, i) => { const fy = floorY(AP[i][1]); a.hx = W * AP[i][0]; a.hy = H * fy; a.sc = (a.art ? Math.max(1, Math.round(sc * 36 / 96)) / SPR_RES : a.ch ? Math.max(1, Math.round(sc * 0.9) / 2) : sc) * depthSc(fy); a.w = a.spr.width * a.sc; a.h = a.spr.height * a.sc; });
  const es = B.enemies, n = es.length, hasBoss = es.some(e => e.boss);
  const EP = n === 1 ? [[0.7, 0.72]] : n <= 2 ? [[0.72, 0.6], [0.86, 0.84]] : n === 3 ? [[0.74, 0.5], [0.88, 0.7], [0.72, 0.92]] : [[0.7, 0.48], [0.88, 0.58], [0.72, 0.78], [0.88, 0.94]];
  // boss au centre, sbires autour
  const BP = [[0.68, 0.74], [0.9, 0.48], [0.9, 0.95], [0.6, 0.42]];
  let mi = 1;
  es.forEach((e, i) => { const p = hasBoss ? (e.boss ? BP[0] : BP[mi++] || BP[1]) : (EP[i] || EP[0]); const fy = floorY(p[1]); e.hx = W * p[0]; e.hy = H * fy; e.sc = depthSc(fy) * (e.art ? Math.max(1, Math.round(sc * 36 / 96)) / SPR_RES : e.ch ? Math.max(1, Math.round(sc * 0.9) / 2) : sc) * (e.boss ? 1.4 : e.elite ? 1.2 : 1) * (e.psc || 1); e.w = e.spr.width * e.sc; e.h = e.spr.height * e.sc; });
}
function dashOff(e, t) {
  if (!e.dash) return [0, 0]; const k = (t - e.dash.t0) / e.dash.dur; if (k >= 1) { e.dash = null; return [0, 0]; }
  if (e.dash.app) { const el = t - e.dash.t0, D = e.dash; const f = el < D.app ? el / D.app : el > D.dur - D.ret ? Math.max(0, (D.dur - el) / D.ret) : 1; const ease = f * f * (3 - 2 * f), tg = D.tgt, rg = D.rg || RANGE.cac; if (rg.step) return [rg.step * ease, 0]; return [((tg.hx - tg.w * 0.7) - e.hx) * ease * rg.adv, (tg.hy - e.hy) * ease * rg.adv]; }
  if (e.dash.aoe) return [-14 * Math.sin(k * Math.PI), 0];
  const tg = e.dash.tgt, dx = (tg.hx + (e.side === "a" ? -tg.w * 0.7 : tg.w * 0.7)) - e.hx, dy = tg.hy - e.hy;
  const f = k < 0.25 ? k / 0.25 : k > 0.8 ? (1 - k) / 0.2 : 1; const ease = f * f * (3 - 2 * f);
  return [dx * ease * (e.side === "a" ? 0.9 : 0.85), dy * ease];
}
// ================= Effets de combat « façon Brave Frontier » (essai sur Kael) =================
// Coupure de SBB, ruée avec rémanences, arcs de lame par élément, chiffres stylés, butin au sol,
// flash d'impact, secousse de caméra, respiration / élan / rebond du sprite.
// Profils d'effets : tous les héros les reçoivent automatiquement.
// Le type d'impact vient de leur style de combat (KIT) ; FXP[id] permet de retoucher un héros
// sans rien recoder, ex. FXP[12] = { hit: "rune" } ou { off: 1 } pour le priver d'effets.
//   hit : "arc" (croissant de lame), "impact" (onde de choc + éclats), "rune" (cercle magique)
//   cut : coupure de SBB (défaut 1) · bbCut : petit bandeau de BB (défaut 1)
const FXHIT = { lame: "arc", traque: "arc", brise: "arc", rempart: "arc", sentinelle: "arc", salve: "impact", tactique: "impact", fleau: "impact", soin: "rune", aube: "rune", chant: "rune", lien: "rune" };
const FXP = {};
const fxProf = a => Object.assign({ hit: FXHIT[kitOf(a.d)] || "arc", cut: 1, bbCut: 1 }, FXP[a.u.id]);
// Flashs lumineux (épilepsie) : « doux » par défaut, « off » les coupe. Coupés d'office si l'appareil demande moins d'animations.
const flashK = () => S.flash === "off" || (S.flash !== "doux" && matchMedia("(prefers-reduced-motion: reduce)").matches) ? 0 : 1;
const fxOn = e => !!(e && e.side === "a" && e.u && e.d && S.fx !== "lite" && !(FXP[e.u.id] && FXP[e.u.id].off));
// un seul appel pour toucher un ennemi avec l'effet du héros (attaque normale ou BB)
function fxHit(a, e, big, ranged) { const k = ranged ? "impact" : fxProf(a).hit; if (k === "arc") bladeArc(e, a.el, big); else fxMark(e, a.el, big, k); }
function fxMark(e, el, big, k) {
  const r = Math.max(20, e.w * 0.45) * (big ? 1.35 : 1);
  B.slashes.push({ x: e.x, y: e.y - e.h * 0.55, r, c: EL[el].c, t0: now(), rot: rnd(0, 6.28), fx: el, big, k });
  const [c1, c2] = ELPART[el];
  for (let i = 0; i < (big ? 10 : 6); i++) { const a = rnd(-Math.PI, Math.PI), v = rnd(k === "rune" ? 0.8 : 2, k === "rune" ? 2.2 : 5); B.parts.push({ x: e.x, y: e.y - e.h * 0.55, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (k === "rune" ? 1.2 : 0), c: i % 2 ? c1 : c2, t0: now(), life: rnd(350, 700), kind: el }); }
}
// déclenche la coupure (SBB, grande) ou le bandeau (BB, petit) ; renvoie le délai avant les effets
function fxCut(a, sb) {
  if (!fxOn(a)) return -1; const P = fxProf(a);
  if (sb && P.cut) { B.cut = { a, t0: now(), dur: 1150 / SPEED, title: a.d.sbb, sub: "SUPER BRAVE BURST " + ROMAN[a.u.s] }; return 1150; }
  if (!sb && P.bbCut) { B.cut = { a, t0: now(), dur: 900 / SPEED, title: a.d.bb, sub: "BRAVE BURST " + ROMAN[a.u.s], small: 1 }; return 0; }
  return -1;
}
// ================= Effekseer (essai sur quelques héros) =================
// Lecteur EffekseerForWebGL (MIT) chargé à la demande au premier BB d'un héros listé dans EFK.
// Un canevas WebGL transparent par-dessus le combat, fusion « screen » : le noir disparaît.
// EFK[id] = { f: fichier .efk, s: échelle (× hauteur de la cible), y: hauteur (0 = pieds, 1 = tête), c: teinte, on: "tgt" | "self" }
const EFK = {
  1: { f: "Laser02", s: 0.11, y: 0.55, c: [255, 140, 60] },
  2: { f: "Laser02", s: 0.1, y: 0.55, c: [255, 225, 130] },
  7: { f: "Laser02", s: 0.12, y: 0.55 },
  13: { f: "Laser01", s: 0.15, y: 0.5 }
};
const EF = { st: 0, ctx: null, gl: null, cv: null, fx: {}, last: 0 };
function efkLoad() {
  if (EF.st) return; EF.st = 1;
  // les .efk/.efkmodel sont dans efkdata.js (base64) : l'artefact public ne sert pas ces extensions
  const js = src => new Promise((ok, ko) => { const sc = document.createElement("script"); sc.src = src; sc.onload = ok; sc.onerror = ko; document.head.appendChild(sc); });
  const redir = u => { const k = u.replace(/^.*fx\/efk\//, "").replace(/^\.?\//, ""), b = (window.EFKDATA || {})[k]; return b ? "data:application/octet-stream;base64," + b : /^(data:|https?:|fx\/)/.test(u) ? u : "fx/efk/" + k; };
  const buf = k => { const b = atob(EFKDATA[k]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
  Promise.all([js("fx/efk/effekseer.min.js"), js("fx/efk/efkdata.js")]).catch(() => { EF.st = -1; }).then(() => { if (EF.st < 0) return; try { effekseer.initRuntime("fx/efk/effekseer.wasm", () => {
    const cv = document.createElement("canvas"); cv.id = "efk"; const gl = cv.getContext("webgl", { alpha: true, antialias: false });
    if (!gl) { EF.st = -1; return; }
    const ctx = effekseer.createContext(); ctx.init(gl); EF.cv = cv; EF.gl = gl; EF.ctx = ctx;
    for (const id in EFK) { const f = EFK[id].f; if (!EF.fx[f]) EF.fx[f] = ctx.loadEffect(buf(f + ".efk"), 1, null, null, redir); }
    EF.st = 2;
  }, () => { EF.st = -1; }); } catch (e) { EF.st = -1; } });
}
function efkPlay(a, e) {
  const P = EFK[a.u.id]; if (!P || EF.st !== 2 || !e) return false; const f = EF.fx[P.f]; if (!f || !f.isLoaded) return false;
  const fw = $("#fldw"); if (EF.cv.parentNode !== fw) fw.insertBefore(EF.cv, $("#bhud"));
  const W = fw.clientWidth, H = fw.clientHeight, x = e.x - W / 2, y = H / 2 - (e.y - e.h * (P.y || 0.5));
  const h = EF.ctx.play(f, x, y, 0), k = (P.s || 0.1) * Math.max(60, e.h);
  h.setScale(k, k, k); if (P.c) h.setAllColor(P.c[0], P.c[1], P.c[2], 255); if (SPEED > 1) h.setSpeed(SPEED);
  return true;
}
function efkFrame(t) {
  if (EF.st !== 2 || !EF.cv.parentNode) return; const fw = EF.cv.parentNode, dpr = Math.min(2, devicePixelRatio || 1), W = fw.clientWidth, H = fw.clientHeight;
  if (EF.cv.width !== Math.round(W * dpr) || EF.cv.height !== Math.round(H * dpr)) { EF.cv.width = Math.round(W * dpr); EF.cv.height = Math.round(H * dpr); }
  const gl = EF.gl, dt = EF.last ? Math.min(4, (t - EF.last) / 16.67) : 1; EF.last = t;
  gl.viewport(0, 0, EF.cv.width, EF.cv.height); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  EF.ctx.setProjectionOrthographic(W, H, -2000, 2000); EF.ctx.setCameraLookAt(0, 0, 1000, 0, 0, 0, 0, 1, 0);
  if (!PAUSED) EF.ctx.update(dt); EF.ctx.draw();
}
function efkStop() { if (EF.st === 2) { EF.ctx.stopAll(); if (EF.cv.parentNode) EF.cv.remove(); } }
const CUTIMG = {};
function cutImg(a) { const p = hdPath(a.u.id, a.u.s) || portrait(a.u.id, a.u.s); if (!p) return null; if (!CUTIMG[p]) { const im = new Image(); im.src = p; CUTIMG[p] = im; } const im = CUTIMG[p]; return im.complete && im.naturalWidth ? im : null; }
function shake(amp, ms) { if (!B) return; if (!B.shk || amp >= B.shk.amp * (1 - (now() - B.shk.t0) / B.shk.ms)) B.shk = { amp, ms, t0: now() }; }
function shakeOff(t) { const s = B.shk; if (!s) return [0, 0]; const k = (t - s.t0) / s.ms; if (k >= 1) { B.shk = null; return [0, 0]; } const a = s.amp * (1 - k) * (1 - k); return [Math.sin(t * 0.13) * a, Math.cos(t * 0.17) * a * 0.6]; }
// coupure de SBB : fond assombri, bandeau diagonal à la couleur de l'élément, buste qui glisse, cartouche du nom
function drawCut(x, W, H, t) {
  const c = B.cut; if (!c) return; const D = c.dur, k = (t - c.t0) / D; if (k >= 1) { B.cut = null; return; } if (k < 0) return;
  const E = EL[c.a.el], sm = c.small, inn = Math.min(1, k / (sm ? 0.2 : 0.16)), out = k > 0.82 ? (k - 0.82) / 0.18 : 0, ease = v => 1 - (1 - v) ** 3;
  x.save(); x.globalAlpha = (sm ? 0.2 : 0.55) * (1 - out); x.fillStyle = "#05030c"; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
  const cy = H * (sm ? 0.2 : 0.4), bh = H * (sm ? 0.12 : 0.26), sl = W * (sm ? 0.18 : 0.28), dx = (1 - ease(inn)) * -W * 1.2 + out * W * 1.2;
  x.translate(dx, 0);
  // bandeau diagonal
  x.beginPath(); x.moveTo(-sl, cy - bh / 2 + sl * 0.35); x.lineTo(W + sl, cy - bh / 2 - sl * 0.35); x.lineTo(W + sl, cy + bh / 2 - sl * 0.35); x.lineTo(-sl, cy + bh / 2 + sl * 0.35); x.closePath();
  const g = x.createLinearGradient(0, cy - bh, W, cy + bh); g.addColorStop(0, E.c2); g.addColorStop(0.5, E.c); g.addColorStop(1, E.c2); x.fillStyle = g; x.fill();
  x.save(); x.clip();
  // lignes de vitesse
  x.globalCompositeOperation = "lighter"; x.strokeStyle = E.l; for (let i = 0; i < 26; i++) { const yy = cy - bh + ((i * 37.7) % (bh * 2)), len = 40 + (i * 53) % 120, xx = ((t * 1.6 + i * 97) % (W + 300)) - 150; x.globalAlpha = 0.25; x.lineWidth = 1 + (i % 3); x.beginPath(); x.moveTo(W - xx, yy - (W - xx) * 0.0); x.lineTo(W - xx + len, yy); x.stroke(); }
  x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
  // buste : portrait si disponible, sinon le haut du sprite
  const im = cutImg(c.a), drift = k * 18;
  if (im) { const hd = /art\//.test(im.src), sh0 = hd ? im.naturalHeight * 0.42 : im.naturalHeight, ih = bh * (hd ? 1.25 : 1.1), iw = ih * im.naturalWidth / sh0; x.drawImage(im, 0, 0, im.naturalWidth, sh0, W * 0.04 - drift, cy - ih * 0.5 + bh * 0.05, iw, ih); }
  else { const sp = c.a.spr, sw = sp.width, shh = sp.height * 0.5, ih = bh * 1.5, iw = ih * sw / shh; x.imageSmoothingEnabled = false; x.drawImage(sp, 0, 0, sw, shh, W * 0.05 - drift, cy - bh * 0.62, iw, ih); }
  x.restore();
  // liserés
  x.strokeStyle = "#fff"; x.lineWidth = 3; x.beginPath(); x.moveTo(-sl, cy - bh / 2 + sl * 0.35); x.lineTo(W + sl, cy - bh / 2 - sl * 0.35); x.moveTo(-sl, cy + bh / 2 + sl * 0.35); x.lineTo(W + sl, cy + bh / 2 - sl * 0.35); x.stroke();
  // cartouche du nom
  const tx = W - 14, ty = cy + bh * 0.18; x.textAlign = "right";
  x.font = `700 ${Math.round(Math.min(sm ? 17 : 26, W / (sm ? 22 : 15)))}px 'Chakra Petch'`; x.lineWidth = 5; x.strokeStyle = "#000"; x.strokeText(c.title, tx, ty); x.fillStyle = "#fff"; x.fillText(c.title, tx, ty);
  x.font = `700 ${sm ? 10 : 12}px 'Chakra Petch'`; const sub = c.sub, sw2 = x.measureText(sub).width + 18; x.fillStyle = "#000c"; x.fillRect(tx - sw2, ty + 8, sw2, 18); x.fillStyle = E.l; x.fillText(sub, tx - 9, ty + 21);
  x.restore();
}
// arcs de lame par élément : croissant plein + particules propres à l'élément
const ELPART = { F: ["#ffcf6a", "#ff6b3d"], E: ["#a9dcff", "#3fa9ff"], T: ["#bff2b4", "#5fd068"], D: ["#fff3a8", "#ffd93d"], L: ["#ffffff", "#fff4c0"], O: ["#d9b8ff", "#a45cff"] };
function bladeArc(e, el, big) {
  const r = Math.max(22, e.w * 0.55) * (big ? 1.35 : 1);
  B.slashes.push({ x: e.x, y: e.y - e.h * 0.55, r, c: EL[el].c, t0: now(), rot: rnd(-0.5, 0.5), fx: el, big });
  const [c1, c2] = ELPART[el];
  for (let i = 0; i < (big ? 12 : 7); i++) { const a = rnd(-Math.PI, Math.PI), v = rnd(1.5, 4.5); B.parts.push({ x: e.x, y: e.y - e.h * 0.55, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (el === "F" ? 1.5 : 0), c: i % 2 ? c1 : c2, t0: now(), life: rnd(350, 700), kind: el }); }
}
function drawArc(x, s, t) {
  if (s.k) return drawMark(x, s, t);
  const k = (t - s.t0) / (260 / SPEED); if (k >= 1) return false;
  x.save(); x.translate(s.x, s.y); x.rotate(s.rot); x.globalCompositeOperation = "lighter";
  const a0 = -1.3 + k * 0.5, a1 = a0 + 2.4 * Math.min(1, k * 4), E = EL[s.fx];
  x.globalAlpha = (1 - k) * 0.9; x.fillStyle = E.c;
  x.beginPath(); x.arc(-s.r * 0.25, 0, s.r, a0, a1); x.arc(-s.r * 0.25 + s.r * 0.18, 0, s.r * 0.86, a1, a0, true); x.closePath(); x.fill();
  x.globalAlpha = 1 - k; x.strokeStyle = "#fff"; x.lineWidth = 2.5 * (1 - k) + 0.5; x.beginPath(); x.arc(-s.r * 0.25, 0, s.r, a0, a1); x.stroke();
  if (s.big) { x.globalAlpha = (1 - k) * 0.5; x.lineWidth = 6 * (1 - k); x.strokeStyle = E.l; x.beginPath(); x.arc(-s.r * 0.25, 0, s.r * 1.12, a0 + 0.2, a1 - 0.2); x.stroke(); }
  x.restore(); return true;
}
function drawMark(x, s, t) {
  const rune = s.k === "rune", k = (t - s.t0) / ((rune ? 420 : 240) / SPEED); if (k >= 1) return false; const E = EL[s.fx];
  x.save(); x.translate(s.x, s.y); x.globalCompositeOperation = "lighter";
  if (rune) { // cercle magique qui tourne et se contracte
    const r = s.r * (1.15 - k * 0.35); x.rotate(s.rot + k * 2.2); x.globalAlpha = (1 - k) * 0.9; x.strokeStyle = E.c; x.lineWidth = 2;
    x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, r * 0.72, 0, 7); x.stroke();
    x.strokeStyle = E.l; x.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, b = a + Math.PI * 2 / 3; x.moveTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72); x.lineTo(Math.cos(b) * r * 0.72, Math.sin(b) * r * 0.72); } x.stroke();
    x.fillStyle = "#fff"; x.globalAlpha = (1 - k) * (k < 0.3 ? k / 0.3 : 1) * 0.7; x.beginPath(); x.arc(0, 0, r * 0.25, 0, 7); x.fill();
  } else { // onde de choc + éclats en étoile
    x.globalAlpha = 1 - k; x.strokeStyle = E.c; x.lineWidth = 6 * (1 - k) + 1; x.beginPath(); x.arc(0, 0, s.r * (0.3 + k * 0.9), 0, 7); x.stroke();
    x.strokeStyle = "#fff"; x.lineWidth = 2; x.beginPath(); for (let i = 0; i < 8; i++) { const a = s.rot + i * Math.PI / 4, r0 = s.r * (0.15 + k * 0.5), r1 = s.r * (0.45 + k * 0.8) * (i % 2 ? 0.7 : 1); x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); x.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); } x.stroke();
    if (k < 0.25) { x.globalAlpha = (1 - k / 0.25) * 0.8; x.fillStyle = E.l; x.beginPath(); x.arc(0, 0, s.r * 0.4, 0, 7); x.fill(); }
  }
  x.restore(); return true;
}
// chiffres de dégâts stylés : apparition en rebond, contour épais, dégradé blanc → élément, légère inclinaison
function drawFancyPop(x, p, t) {
  const k = (t - p.t0) / 1000; if (k >= 1) return false;
  const pop = k < 0.12 ? 0.6 + (k / 0.12) * 0.7 : k < 0.22 ? 1.3 - (k - 0.12) / 0.1 * 0.3 : 1, size = (p.big ? 24 : 19) * pop;
  const yy = p.y - Math.min(1, k * 3) * 22 - k * 8;
  x.save(); x.translate(p.x, yy); x.rotate(p.rot || 0); x.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
  x.font = `italic 700 ${size.toFixed(1)}px 'Chakra Petch'`; x.textAlign = "center"; x.lineJoin = "round";
  x.lineWidth = 6; x.strokeStyle = "#140a1e"; x.strokeText(p.txt, 0, 0);
  const g = x.createLinearGradient(0, -size, 0, 2); g.addColorStop(0, "#ffffff"); g.addColorStop(0.55, p.c2 || "#ffffff"); g.addColorStop(1, p.c); x.fillStyle = g; x.fillText(p.txt, 0, 0);
  x.restore(); return true;
}
// butin qui tombe au sol, rebondit, puis file vers le compteur
function dropLoot(e, n, kinds) {
  if (!B) return; B.gnd = B.gnd || [];
  for (let i = 0; i < n; i++) B.gnd.push({ x: e.x + rnd(-10, 10), y: e.y - e.h * 0.5, vx: rnd(-2.4, 2.4), vy: rnd(-6, -3.5), gy: e.hy + rnd(-6, 10), t0: now() + i * 40, kind: kinds[i % kinds.length], el: e.el, b: 0 });
}
function drawLoot(x, W, t) {
  if (!B.gnd) return; B.gnd = B.gnd.filter(g => {
    const k = t - g.t0; if (k < 0) return true; if (k > 1500) return false;
    if (k < 1000) { g.vy += 0.35; g.x += g.vx; g.y += g.vy; if (g.y > g.gy) { g.y = g.gy; g.vy *= -0.45; g.vx *= 0.6; g.b++; } }
    else { const f = (k - 1000) / 500; g.x += (W - 30 - g.x) * f * 0.35; g.y += (14 - g.y) * f * 0.35; }
    x.save(); x.translate(g.x, g.y); const s = 1 + Math.sin(t * 0.02 + g.t0) * 0.1;
    if (g.kind === "zel") { x.fillStyle = "#ffd25e"; x.beginPath(); x.ellipse(0, 0, 5 * Math.abs(Math.cos(t * 0.01 + g.t0)) + 1, 5, 0, 0, 7); x.fill(); x.strokeStyle = "#8a5a10"; x.lineWidth = 1; x.stroke(); }
    else { x.rotate(Math.PI / 4); x.scale(s, s); x.fillStyle = EL[g.el].c; x.fillRect(-4, -4, 8, 8); x.fillStyle = "#fff"; x.fillRect(-4, -4, 3, 3); }
    x.restore(); return true;
  });
}
// respiration, élan (accroupi avant la ruée), étirement pendant la ruée, rebond à l'arrivée
function bodyAnim(e, t) {
  let sx = 1, sy = 1;
  const br = Math.sin(t * 0.0032 + (e.idx || 0)); sy += br * 0.018; sx -= br * 0.01;
  const D = e.dash;
  if (D && D.app) { const el = t - D.t0, f = el / D.app;
    if (f < 0.22) { const q = Math.sin(f / 0.22 * Math.PI); sy -= 0.14 * q; sx += 0.1 * q; } // élan : il s'accroupit
    else if (f < 1) { sy += 0.06; sx -= 0.06; } // ruée : il s'étire
    else if (el < D.app + 160) { const q = Math.sin((el - D.app) / 160 * Math.PI); sy -= 0.1 * q; sx += 0.08 * q; } // impact
    else if (el > D.dur - D.ret && el < D.dur) { const q = (el - (D.dur - D.ret)) / D.ret; if (q > 0.75) { const r = Math.sin((q - 0.75) / 0.25 * Math.PI); sy -= 0.12 * r; sx += 0.09 * r; } } // rebond au retour
  }
  if (e.aura && t - e.aura < 500) { const q = Math.sin((t - e.aura) / 500 * Math.PI); sy += 0.08 * q; sx -= 0.05 * q; }
  return [sx, sy];
}
function drawEnt(x, e, t) {
  if (e.dead && e.side === "e" && t - e.deadT > (e.fled ? 900 : 500)) return;
  const [ox, oy] = dashOff(e, t); const sh = e.sh > 0 ? Math.sin(t * 0.09) * 4 * e.sh : 0; e.sh = Math.max(0, e.sh - 0.06);
  const bob = e.dead || e.ch ? 0 : e.u && e.u.id === 5 ? Math.sin(t * 0.0025 + (e.idx || 0)) * 4 - 4 : Math.sin(t * 0.004 + (e.idx || e.hx)) * 1.5; // Syntara lévite
  e.x = e.hx + ox + sh + (e.fled ? (t - e.deadT) * 0.35 : 0); e.y = e.hy + oy;
  x.fillStyle = "#0006"; x.beginPath(); x.ellipse(e.x, e.hy + 2, e.w * 0.38, e.w * 0.1, 0, 0, 7); x.fill();
  const fxe = fxOn(e) && !e.dead;
  if (fxe) { e.trail = e.trail || []; const mv = e.dash && e.dash.app && Math.abs(ox) > 6; if (mv) e.trail.push({ x: e.x, y: e.y, t }); e.trail = e.trail.filter(p => t - p.t < 160); 
    for (const p of e.trail) { const q = 1 - (t - p.t) / 160; x.save(); x.globalAlpha = 0.35 * q; x.globalCompositeOperation = "lighter"; x.translate(Math.round(p.x), Math.round(p.y - e.h + bob)); x.drawImage(e.spr, -Math.round(e.w / 2), 0, Math.round(e.w), Math.round(e.h)); x.restore(); } }
  x.save(); x.globalAlpha = e.dead ? (e.side === "e" ? 1 - (t - e.deadT) / 500 : 0.35) : 1;
  if (e.aura && t - e.aura < 900) { const k = (t - e.aura) / 900; x.strokeStyle = EL[e.el].c; x.lineWidth = 3; x.globalAlpha *= 1 - k; x.beginPath(); x.ellipse(e.x, e.y - 4, e.w * (0.4 + k), e.w * (0.12 + k * 0.3), 0, 0, 7); x.stroke(); x.globalAlpha = e.dead ? 0.35 : 1; }
  x.translate(Math.round(e.x), Math.round(e.y - e.h + bob));
  if (e.side === "e") x.scale(-1, 1);
  if (e.dead && e.side === "a") { x.translate(0, e.h * 0.6); x.rotate(-Math.PI / 2 * 0.9); }
  if (fxe) { const [bx, by] = bodyAnim(e, t); x.translate(0, e.h); x.scale(bx, by); x.translate(0, -e.h); }
  let img = e.spr;
  if (e.art && !e.dead) { const atkg = (e.dash && !e.dash.aoe) || (e.aura && t - e.aura < 700); x.translate(0, e.h); if (atkg && !e.pose) x.rotate(0.05); x.translate(0, -e.h); }
  const pz = !e.dead && poseOf(e, t); if (pz) { x.translate(pz.dx, e.h); x.rotate(pz.rot); x.translate(0, -e.h); }
  if (e.ch) { const attacking = (e.dash && !e.dash.aoe) || (e.aura && t - e.aura < 700); const ph = (t + (e.idx || 0) * 377) % 3600; img = attacking ? e.ch.atk : ph < 140 ? e.ch.idle[2] : e.ch.idle[Math.floor(t / 520 + (e.idx || 0)) % 2]; }
  if (pz && e.side === "a" && e.u) { const ai = ATKIMG[e.u.id + "-" + e.u.s] || ATKIMG[e.u.id]; if (ai && ai.complete && ai.naturalWidth) img = ai; }
  const pup = PUPPET.has(e.u ? e.u.id : -1) && e.art && !e.dead && img === e.spr;
  if (e.filt) x.filter = e.filt;
  if (pup) drawPuppet(x, e, img, t); else x.drawImage(img, -Math.round(e.w / 2), 0, Math.round(e.w), Math.round(e.h));
  if (e.fl > 0) { x.globalCompositeOperation = "lighter"; x.globalAlpha = e.fl * 0.8; x.drawImage(img, -e.w / 2, 0, e.w, e.h); e.fl = Math.max(0, e.fl - 0.12); }
  x.restore();
  if (pz && e.pose.k === "shot" && pz.p < 0.4) { const dir = e.side === "a" ? 1 : -1, mx = e.x + dir * e.w * 0.46, my = e.y - e.h * 0.56, r = 7 * (1 - pz.p / 0.4); x.fillStyle = "#fff"; x.globalAlpha = 0.9; x.beginPath(); x.arc(mx, my, r, 0, 7); x.fill(); x.fillStyle = EL[e.el].c; x.globalAlpha = 0.6; x.beginPath(); x.arc(mx, my, r * 1.8, 0, 7); x.fill(); x.globalAlpha = 1; }
  if (e.side === "e" && !e.dead && !e.boss) {
    const bw = Math.max(40, e.w * 0.8), bx = e.hx - bw / 2, by = e.hy - e.h - 12;
    x.fillStyle = "#000a"; x.fillRect(bx - 1, by - 1, bw + 2, 7); x.fillStyle = "#ff4d5e"; x.fillRect(bx, by, bw * Math.max(0, e.hp / e.max), 5);
    x.fillStyle = EL[e.el].c; x.beginPath(); x.arc(bx - 6, by + 2, 4, 0, 7); x.fill();
    const sts = Object.keys(e.st).concat(e.deb.defd ? ["DEF↓"] : [], e.deb.atkr ? ["ATK↓"] : []); if (sts.length) { x.font = "700 9px 'Chakra Petch'"; x.fillStyle = "#d9b8ff"; x.textAlign = "left"; x.fillText(sts.map(s => STS[s] || s).join(" "), bx, by - 3); }
  }
  if (B.tgt === e && !e.dead) { const y = e.hy - e.h - 26 + Math.sin(t * 0.008) * 3; x.fillStyle = "#5ee6d0"; x.beginPath(); x.moveTo(e.hx, y + 10); x.lineTo(e.hx - 7, y); x.lineTo(e.hx + 7, y); x.fill(); }
}
// Animation « marionnette » : le sprite est découpé en bandes horizontales qui se déforment
// (respiration, buste qui se penche à l'attaque, recul quand il est touché, bas du manteau qui flotte)
const PUPPET = new Set(); // essai désactivé
function drawPuppet(x, e, img, t) {
  const atk = (e.dash && !e.dash.aoe) || (e.aura && t - e.aura < 700) || !!e.pose;
  const hit = e.fl > 0.05;
  const tgt = hit ? -7 * e.fl : atk ? 7 : 0;
  e._lean = (e._lean || 0) + (tgt - (e._lean || 0)) * (atk || hit ? 0.35 : 0.12);
  const sw = Math.sin(t * 0.0026 + (e.idx || 0) * 1.7), N = 36, ih = img.height, iw = img.width;
  const squash = hit ? 1 - 0.05 * e.fl : 1 + 0.012 * Math.sin(t * 0.004 + (e.idx || 0));
  for (let i = 0; i < N; i++) {
    const v0 = i / N, v1 = (i + 1) / N, v = (v0 + v1) / 2, up = 1 - v;
    const dx = e._lean * up ** 1.4 + sw * 1.3 * up * up + (v > 0.55 ? Math.sin(t * 0.007 + v * 9) * 1.1 * (v - 0.55) * 2.2 : 0);
    const sy = Math.floor(v0 * ih), sh = Math.max(1, Math.floor(v1 * ih) - sy);
    const dy = e.h - (1 - v0) * e.h * squash, dh = e.h * squash * (sh / ih) + 0.6;
    x.drawImage(img, 0, sy, iw, sh, -e.w / 2 + dx, dy, e.w, dh);
  }
}
function drawBattle(c, t) {
  const [x, W, H] = fit(c); layout(W, H);
  const [shx, shy] = shakeOff(t); x.save(); x.translate(shx, shy);
  const bgi = bgFor(B.wid, B.zi); if (bgi) drawCover(x, bgi, W, H, t); else { sky(x, W, H, t, B.W.sky); suns(x, W, H * 0.7, t); }
  const gy = H * 0.38; if (!bgi) { const g = x.createLinearGradient(0, gy, 0, H); g.addColorStop(0, B.W.ground); g.addColorStop(1, "#000"); x.fillStyle = g; x.fillRect(0, gy, W, H - gy);
  x.strokeStyle = "#ffffff10"; x.lineWidth = 1; for (let i = 0; i < 9; i++) { const yy = gy + (H - gy) * (i / 8) ** 1.6; x.beginPath(); x.moveTo(0, yy); x.lineTo(W, yy); x.stroke(); } }
  const all = B.allies.concat(B.enemies).sort((a, b) => a.hy - b.hy); for (const e of all) drawEnt(x, e, t);
  if (B.wid === "dj-noel") { x.fillStyle = "#ffffffcc"; for (let i = 0; i < 60; i++) { const sx = (i * 61.7 + Math.sin(t * 0.001 + i) * 20 + t * 0.02) % W, sy = (i * 37.3 + t * 0.05 * (1 + (i % 3) * 0.3)) % H; x.fillRect(sx, sy, 2 + (i % 2), 2 + (i % 2)); } }
  if (B.wid === "morn" && B.zi === 3) { x.strokeStyle = "#9fc4ff55"; x.lineWidth = 1; x.beginPath(); for (let i = 0; i < 70; i++) { const rx = (i * 97.3 + t * 0.35 * (1 + (i % 3) * 0.2)) % (W + 60) - 30, ry = (i * 53.7 + t * 0.9 * (1 + (i % 4) * 0.15)) % H; x.moveTo(rx, ry); x.lineTo(rx - 5, ry + 14); } x.stroke(); }
  const boss = B.enemies.find(e => e.boss && !e.dead);
  if (B.raid && boss) { x.fillStyle = "rgba(70,10,90,.22)"; x.fillRect(0, 0, W, H);
    const bw = W - 24, by = 46, nx = RAID_PAL.find(q => q[0] > B.raidDmg), pv = [0, ...RAID_PAL.map(q => q[0])].filter(v => v <= B.raidDmg).pop() || 0, k = nx ? (B.raidDmg - pv) / (nx[0] - pv) : 1, heat = Math.pow(RAID_HEAT, B.turn - 1) * boss.pm;
    x.fillStyle = "#000c"; x.fillRect(12, by, bw, 34); x.fillStyle = "#3a1650"; x.fillRect(14, by + 26, bw - 4, 6); x.fillStyle = "#c58bff"; x.fillRect(14, by + 26, (bw - 4) * k, 6);
    x.fillStyle = "#fff"; x.font = "700 12px 'Chakra Petch'"; x.textAlign = "left"; x.fillText("DÉGÂTS " + fmt(B.raidDmg), 18, by + 13);
    x.textAlign = "right"; x.fillStyle = heat > 3 ? "#ff4d5e" : "#ff8a4a"; x.fillText("SURCHAUFFE ×" + heat.toFixed(2).replace(".", ","), 12 + bw - 6, by + 13);
    x.font = "400 10px 'Share Tech Mono'"; x.fillStyle = "#d9b8ff"; x.textAlign = "left"; x.fillText(nx ? "Prochain palier : " + fmt(nx[0]) : "Tous les paliers franchis", 18, by + 23); }
  else if (boss) { const bw = W - 24, by = 46; x.fillStyle = "#000b"; x.fillRect(12, by, bw, 22); const n = phN(boss), seg = boss.max / n, lo = (n - 1 - (boss.ph || 0)) * seg, fr = Math.max(0, Math.min(1, (boss.hp - lo) / seg));
    if (n > 1) { for (let i = 0; i < n - 1 - (boss.ph || 0); i++) { x.fillStyle = "#7a1e2a"; x.fillRect(14 + i * 14, by + 14, 10, 6); } }
    const ox = n > 1 ? 14 + (n - 1 - (boss.ph || 0)) * 14 : 14; x.fillStyle = boss.inv === B.turn && boss.phs ? "#c8c8d8" : "#ff4d5e"; x.fillRect(ox, by + 14, (bw - 4 - (ox - 14)) * fr, 6);
    x.fillStyle = "#fff"; x.font = "700 12px 'Chakra Petch'"; x.textAlign = "left"; x.fillText((n > 1 ? "[" + ((boss.ph || 0) + 1) + "/" + n + "] " : "") + boss.name + (Object.keys(boss.st).length ? "  [" + Object.keys(boss.st).map(s => STS[s]).join(" ") + "]" : ""), 18, by + 11); }
  // projectiles et entailles
  B.proj = B.proj.filter(p => {
    const k = (t - p.t0) / p.dur; if (k >= 1) return false; const a = p.a, tg = p.tg;
    const sx = a.x + a.w * 0.42, sy = a.y - a.h * 0.56, ex = tg.x, ey = tg.y - tg.h * 0.5, px = sx + (ex - sx) * k, py = sy + (ey - sy) * k - (p.kind === "orbe" ? Math.sin(k * Math.PI) * 26 : 0);
    x.save(); x.globalCompositeOperation = "lighter";
    if (p.kind === "tir") { const ang = Math.atan2(ey - sy, ex - sx); x.translate(px, py); x.rotate(ang); x.fillStyle = p.c; x.globalAlpha = 0.5; x.fillRect(-22, -3, 26, 6); x.globalAlpha = 1; x.fillStyle = "#fff"; x.fillRect(-14, -1.5, 18, 3); }
    else if (p.kind === "onde") { x.strokeStyle = p.c; x.lineWidth = 3; for (let i = 0; i < 3; i++) { const kk = Math.max(0, k - i * 0.12); const qx = sx + (ex - sx) * kk, qy = sy + (ey - sy) * kk; x.globalAlpha = 0.8 - i * 0.25; x.beginPath(); x.arc(qx - 8, qy, 8 + kk * 12, -0.9, 0.9); x.stroke(); } }
    else { x.fillStyle = p.c; x.globalAlpha = 0.45; x.beginPath(); x.arc(px, py, 9, 0, 7); x.fill(); x.globalAlpha = 1; x.fillStyle = "#fff"; x.beginPath(); x.arc(px, py, 4, 0, 7); x.fill(); }
    x.restore(); return true;
  });
  B.slashes = B.slashes.filter(s => {
    if (s.fx) return drawArc(x, s, t);
    const k = (t - s.t0) / (200 / SPEED); if (k >= 1) return false;
    x.save(); x.translate(s.x, s.y); x.rotate(s.rot); x.globalCompositeOperation = "lighter"; x.globalAlpha = 1 - k; x.strokeStyle = s.c; x.lineWidth = 5 * (1 - k) + 1;
    x.beginPath(); x.arc(-s.r * 0.3, 0, s.r, -1.1 + k * 0.6, -1.1 + k * 0.6 + 2.0 * Math.min(1, k * 3)); x.stroke();
    x.strokeStyle = "#fff"; x.lineWidth = 2 * (1 - k); x.stroke(); x.restore(); return true;
  });
  // particules
  B.parts = B.parts.filter(p => {
    const k = (t - p.t0) / p.life; if (k < 0) return true; if (k >= 1) return false;
    if (p.home) { const tx = p.home.x || 0, ty = (p.home.y || 0) - (p.home.h || 0) / 2; p.x += (tx - p.x) * 0.12; p.y += (ty - p.y) * 0.12 - Math.sin(k * Math.PI) * 1.5; } else { p.x += p.vx; p.y += p.vy; p.vy += 0.12; }
    x.globalAlpha = 1 - k * 0.6; x.fillStyle = p.c; x.fillRect(p.x - 2, p.y - 2, 4, 4); return true;
  });
  x.globalAlpha = 1; x.textAlign = "center";
  drawLoot(x, W, t); x.globalAlpha = 1; x.textAlign = "center";
  B.pops = B.pops.filter(p => { if (p.fancy) return drawFancyPop(x, p, t); const k = (t - p.t0) / 900; if (k >= 1) return false; x.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; x.font = `700 ${p.big ? 17 : 14}px 'Chakra Petch'`; x.lineWidth = 3; x.strokeStyle = "#000"; const yy = p.y - k * 28; x.strokeText(p.txt, p.x, yy); x.fillStyle = p.c; x.fillText(p.txt, p.x, yy); return true; });
  x.globalAlpha = 1;
  x.restore();
  if (B.flash) { const k = (t - B.flash.t0) / 450; if (k >= 1) B.flash = null; else { x.globalAlpha = (1 - k) * 0.18 * flashK(); x.fillStyle = B.flash.c; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } }
  drawCut(x, W, H, t);
  $("#bhint").style.opacity = B.turn > 2 || B.wave > 0 ? 0 : 1;
  if (B.phase === "enemy") { x.fillStyle = "#ff5a6acc"; x.font = "700 12px 'Chakra Petch'"; x.textAlign = "right"; x.fillText("Tour ennemi", W - 10, H - 10); }
  updCards();
}
// Appui long : la fiche d'une unité en combat (alliés et ennemis)
let LP = null;
function infoShow(u) {
  if (!u) return; const pct = v => Math.round(v * 100) + " %";
  const bufN = { atk: "ATK", def: "DEF", crit: "Critiques", mit: "Dégâts reçus -", regen: "Régénération", bcf: "Jauge BB/tour", spark: "Spark", shd: "Bouclier", ange: "Sursis (survit à un coup fatal)" };
  const bufs = Object.entries(u.buf || {}).filter(([, v]) => v && v.t > 0).map(([k, v]) => k === "ange" ? `${bufN[k]} · ${v.t} t.` : k === "shd" ? `${bufN[k]} ${fmt(v.p)} PV · ${v.t} t.` : `${bufN[k] || k} ${k === "bcf" ? "+" + v.v : (k === "mit" ? "" : "+") + pct(v.v)} · ${v.t} t.`);
  const sts = Object.entries(u.st || {}).filter(([, v]) => v).map(([k, v]) => `${STN[k] || k}${Array.isArray(v) ? " · " + v[1] + " t." : typeof v === "number" ? " · " + v + " t." : ""}`);
  const debs = Object.entries(u.deb || {}).filter(([, v]) => v).map(([k, v]) => `${k === "defd" ? "DEF -" : k === "atkr" ? "ATK -" : (STN[k] || k) + " "}${pct(v.v)} · ${v.t} t.`);
  const stars = u.side === "a" ? " " + "★".repeat(u.u.s) : "";
  const el = $("#binfo"); el.innerHTML = `<div class="bi-h" style="border-color:${EL[u.el].c}"><b>${esc(u.name)}</b><span>${EL[u.el].n}${stars}${u.side === "e" ? " · niv. " + u.lv : ""}${u.boss ? " · Boss" : u.mini ? " · Lieutenant" : ""}</span></div>
  <div class="bi-g"><span>PV</span><b>${fmt(Math.max(0, Math.round(u.hp)))} / ${fmt(u.max)}</b><span>ATK</span><b>${fmt(Math.round(u.atk))}</b><span>DEF</span><b>${fmt(Math.round(u.def))}</b>${u.side === "a" ? `<span>REC</span><b>${fmt(Math.round(u.rec))}</b><span>Jauge BB</span><b>${Math.floor(u.bb)} / ${u.cost}</b>` : ""}</div>
  ${bufs.length ? `<div class="bi-l bon">${bufs.map(esc).join("<br>")}</div>` : ""}${sts.length || debs.length ? `<div class="bi-l mal">${[...sts, ...debs].map(esc).join("<br>")}</div>` : ""}${!bufs.length && !sts.length && !debs.length ? `<div class="bi-l">Aucun effet en cours</div>` : ""}${u.lkn && u.lkn.length ? `<div class="bi-l" style="color:#5ee6d0">Liens actifs : ${u.lkn.map(esc).join(", ")}</div>` : ""}${u.side === "a" ? infoSkills(u) : ""}`;
  el.hidden = false;
}
function infoSkills(u) {
  const d = u.d || DEF[u.u.id], st = u.u.s; if (!d) return "";
  const bb = bbFx(d, st, false), sb = hasSBB(d) && st >= sbbAt(d) ? bbFx(d, st, true) : null;
  return `<div class="bi-s"><b class="k">BB</b> <b>${esc(d.bb)}</b><br>${esc(bb.txt)}</div>${sb ? `<div class="bi-s sb"><b class="k">SBB</b> <b>${esc(d.sbb)}</b><br>${esc(sb.txt)}</div>` : ""}<div class="bi-h2">Jauge bleue pleine : glisse ↑ pour le BB${sb ? " (jauge dorée pleine : SBB)" : ""} · glisse ↓ : garde</div>`;
}
function infoHide() { if (LP) { clearTimeout(LP.t); LP = null; } $("#binfo").hidden = true; }
function unitAt(px, py) { let best = null, bd = 1e9; for (const u of [...alive(B.enemies), ...alive(B.allies)]) { if (u.hx == null) continue; const d = Math.hypot(u.hx - px, u.hy - (u.h || 60) / 2 - py); if (d < bd) { bd = d; best = u; } } return bd < 90 ? best : null; }
function fieldTap(e) {
  if (!B) return; const r = $("#fld").getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
  infoHide(); const x0 = e.clientX, y0 = e.clientY; LP = { x0, y0, t: setTimeout(() => { const u = B && unitAt(px, py); if (u) { infoShow(u); sfx("tap"); } }, 420) };
  let best = null, bd = 1e9; for (const en of alive(B.enemies)) { const d = Math.hypot(en.hx - px, en.hy - en.h / 2 - py); if (d < bd) { bd = d; best = en; } }
  if (best && bd < 90) { B.tgt = best; sfx("tap"); }
}

// ================= Boucle =================
function loop(t) {
  try {
    if (B) { drawBattle($("#fld"), t); efkFrame(t); } else if (EF.cv && EF.cv.parentNode) efkStop();
    else { const h = document.getElementById("heroc"); if (h) drawHero(h, t); const p = document.getElementById("portc"); if (p) drawPortal(p, t); }
  } catch (e) { console.error(e); }
  requestAnimationFrame(loop);
}

// ================= Amis =================
// Amis : dans l'histoire, ils ont le niveau de la zone (et les étoiles du moment) pour ne pas tout raser à leur place.
// En donjon, ils restent au maximum de leurs étoiles.
// Vrais joueurs en ami (comptes en ligne) : chacun prête le chef de son équipe active (colonne scores.ami)
let CLOUD_FR = [], CLOUD_FR_T = 0, AMI_OFF = 0;
const amiOf = () => { const u = byUid(S.squad[0]); return u ? { id: u.id, s: u.s, lvl: u.lvl } : null; };
async function cloudFriends(force) {
  if (!cloudOn() || AMI_OFF || (!force && Date.now() - CLOUD_FR_T < 120000)) return; CLOUD_FR_T = Date.now();
  try {
    const rows = await sb("scores?select=user_id,pseudo,ami&ami=not.is.null&order=updated_at.desc&limit=40") || [];
    CLOUD_FR = rows.filter(r => !(CS && r.user_id === CS.uid)).map(r => { const a = r.ami || {}, d = DEF[+a.id], st = Math.round(+a.s); if (!d || d.fodder || !(st >= 1 && st <= (d.mx || 6))) return null; return { id: d.id, s: st, lvl: Math.max(1, Math.min(CAP[st], Math.round(+a.lvl) || 1)), who: String(r.pseudo || "Brave").slice(0, 16), real: 1 }; }).filter(Boolean);
  } catch (e) { if (/ami/.test(String(e))) AMI_OFF = 1; }
}
function friends(wid, zi) {
  const real = CLOUD_FR.slice().sort(() => Math.random() - 0.5).slice(0, 3); cloudFriends();
  return [...real, ...fakeFriends(wid, zi)].slice(0, Math.max(3, real.length + 1));
}
function fakeFriends(wid, zi) {
  const pool = UNITS_P.filter(u => u.r >= 3), story = wid && !isDj(wid), zl = story ? zLv(getW(wid), zi) : 0;
  const sFor = l => l < 20 ? 3 : l < 40 ? 4 : l < 72 ? 5 : 6;
  return Array.from({ length: 3 }, (_, i) => { const d = pick(pool); const s = story ? Math.min(6, Math.max(d.r, sFor(zl))) : Math.min(6, d.r + ri(1, 2)); return { id: d.id, s, lvl: story ? Math.max(1, Math.min(CAP[s], zl + ri(-2, 2))) : CAP[s] - ri(0, 10), who: pick(["Alkatom", "Vaeren_officiel", "LaMeute_Sam", "Nari-statistique", "Tisse_Souffle", "MiraCaillou", "Serek", "Orsalis_42"]) }; });
}
function friendSheet(wid, zi) {
  const fs = friends(wid, zi); friendSheet.list = fs;
  modal(`<h2 class="f">Choisis un ami</h2><p style="color:var(--mute);margin:6px 0 10px">Son unité combat à tes côtés et sa compétence de Chef s'ajoute à la tienne. +25 points de Lien.</p>
  ${fs.map((f, i) => { const d = DEF[f.id]; return `<button class="zone" data-a="fpick" data-x="${wid}|${zi}|${i}" style="text-align:left"><span class="row"><img class="pix" src="${unitURL(f.id, f.s)}" width="44" alt=""><span><b class="f">${esc(f.who)}</b>${f.real ? ' <span class="amitag">JOUEUR</span>' : ""}<br><small style="font:400 13px Barlow">${esc((d.forms && d.forms[f.s]) || d.n)} · ${f.s}★ · niv. ${f.lvl}<br>${esc(lsOf(d, f.s).txt)}</small></span></span></button>`; }).join("")}
  <div class="btns"><button class="ghost" data-a="fpick" data-x="${wid}|${zi}|-1">Sans ami</button><button class="ghost" data-a="close">Annuler</button></div>`);
}

// ================= Démarrage =================
const STARTERS = [1, 5, 13, 7, 2, 28];
// ---- Prologue : Morn'zaar, après la fin. Le joueur est le Tisseur ; seule Syntara a survécu (elle ne respire pas). ----
const PROLOGUE = [
  ["Syntara", "Observation : présence détectée. Aucune forme. Aucun souffle."],
  ["Syntara", "… Tu nous regardes. Interrogation : qu'es-tu ?"],
  ["Syntara", "Conclusion : tu arrives trop tard. Le Souffle et le Râle se sont affrontés. Tous les vivants en ont payé le prix."],
  ["Syntara", "Je suis la seule qui ne respirait pas."],
  ["Syntara", "Affirmation : il t'a senti. Mais toi aussi, tu sens quelque chose. Des fils. Partout. Ils traversent le Voile.", 0, "near"],
  ["Syntara", "Les morts y sont encore accrochés. Tire sur un fil, et quelqu'un, quelque part dans le passé, te répondra."],
  ["Syntara", "Retrouve le premier fil. Celui d'un enfant. Arrive plus tôt. Aide-les.", 0, "nearer"],
  ["Syntara", "Recommandation : pars. Maintenant. Probabilité de survie en cas d'hésitation : nulle.", 1]
];
// Plans illustrés du prologue (générés par Berzy) : pro/pro-N.webp. Absents → on retombe sur la trame dessinée.
const PRO_IMG = n => "pro/pro-" + n + ".webp";
function proLoad(ns) { return Promise.all(ns.map(n => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = PRO_IMG(n); }))); }
// La trame, version illustrée : plan 1 (le filet, lente approche du nœud d'or), plongée dans le nœud, plan 2 (le tunnel de fils), noir.
function proShots(cv, imgs, done) {
  const [i1, i2] = imgs, x = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1); let W = 0, H = 0, raf = 0, t0 = performance.now(), fin = false;
  W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr;
  const FX = 0.5, FY = 0.475; // le nœud d'or dans le plan 1
  // Image en « cover », zoomée de z autour du point (fx, fy) de l'image, ce point étant ramené vers le centre de l'écran.
  const draw = (im, z, fx, fy, al, rot) => { const s = Math.max(W / im.width, H / im.height) * z, iw = im.width * s, ih = im.height * s;
    const k = Math.min(1, (z - 1) / 2), ox = W / 2 - fx * iw, oy = H / 2 - fy * ih;
    x.save(); x.globalAlpha = al; x.translate(W / 2, H / 2); if (rot) x.rotate(rot); x.translate(-W / 2, -H / 2);
    // départ cadré au centre de l'image, puis on glisse vers le point visé à mesure qu'on zoome
    const bx = (W - iw) / 2, by = (H - ih) / 2; x.drawImage(im, bx + (ox - bx) * k, by + (oy - by) * k, iw, ih); x.restore(); };
  const ease = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
  const spk = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), ph: Math.random() * 6.3, sp: 0.8 + Math.random() * 2 }));
  const str = Array.from({ length: 90 }, () => ({ a: Math.random() * 6.283, d: Math.random(), v: 0.5 + Math.random() }));
  const frame = now => {
    if (fin) return; const t = now - t0; raf = requestAnimationFrame(frame);
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.globalCompositeOperation = "source-over"; x.fillStyle = "#020306"; x.fillRect(0, 0, W, H);
    if (t < 6900) { // plan 1 : la trame
      const z = t < 5000 ? 1 + 0.14 * ease(t / 5000) : 1.14 + 2.2 * Math.pow(Math.min(1, (t - 5000) / 1700), 2);
      draw(i1, z, FX, FY, Math.min(1, t / 1400), 0);
      x.globalCompositeOperation = "lighter"; // quelques mailles qui clignotent
      spk.forEach(p => { const v = Math.max(0, Math.sin(p.ph + t * 0.0021 * p.sp)); if (v < 0.35 || t > 5600) return; x.fillStyle = `rgba(255,214,140,${v * 0.5 * Math.min(1, t / 1400)})`; x.beginPath(); x.arc(p.x * W, p.y * H, 1 + v * 2.2, 0, 7); x.fill(); });
      if (t > 2200) { const k = ease((t - 2200) / 1600), pu = 0.75 + 0.25 * Math.sin(t * 0.009), R = (40 + Math.max(0, z - 1.14) * 45) * pu * k, g = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, R);
        g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(0.35, "rgba(255,210,110,.5)"); g.addColorStop(1, "rgba(255,210,110,0)"); x.fillStyle = g; x.beginPath(); x.arc(W / 2, H / 2, R, 0, 7); x.fill(); }
      x.globalCompositeOperation = "source-over";
      if (t > 6300) { x.fillStyle = `rgba(255,236,190,${ease((t - 6300) / 600) * (flashK() ? 0.85 : 0.55)})`; x.fillRect(0, 0, W, H); }
    } else if (t < 10400) { // plan 2 : la plongée
      const u = (t - 6900) / 3500, z = 1 + 0.9 * u * u, rot = u * 0.12;
      draw(i2, z, 0.5, 0.5, 1, rot);
      x.globalCompositeOperation = "lighter"; x.lineCap = "round";
      str.forEach(p => { const d = (p.d + (t - 6900) * 0.00045 * p.v * (1 + 2 * u)) % 1, r0 = d * d * Math.hypot(W, H) * 0.7, r1 = r0 * (1.12 + 0.25 * u), a = p.a + rot;
        x.strokeStyle = `rgba(255,222,150,${0.55 * d})`; x.lineWidth = 0.6 + d * 2.2; x.beginPath(); x.moveTo(W / 2 + Math.cos(a) * r0, H / 2 + Math.sin(a) * r0); x.lineTo(W / 2 + Math.cos(a) * r1, H / 2 + Math.sin(a) * r1); x.stroke(); });
      x.globalCompositeOperation = "source-over";
      if (t < 7400) { x.fillStyle = `rgba(255,236,190,${(1 - (t - 6900) / 500) * (flashK() ? 0.85 : 0.55)})`; x.fillRect(0, 0, W, H); }
      if (t > 9300) { x.fillStyle = `rgba(2,3,6,${ease((t - 9300) / 1100)})`; x.fillRect(0, 0, W, H); }
    } else if (!fin) { fin = true; cancelAnimationFrame(raf); done(); }
  };
  raf = requestAnimationFrame(frame);
  return () => { if (fin) return; fin = true; cancelAnimationFrame(raf); done(); };
}
// La trame dessinée (secours si les plans illustrés manquent) : un filet de fils dans le noir, des mailles qui clignotent, puis on plonge dans l'une d'elles.
function proWeb(cv, done) {
  const x = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1); let W = 0, H = 0, raf = 0, t0 = performance.now(), fin = false;
  const size = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }; size();
  const S0 = 46, cols = Math.ceil(W / S0) + 4, rows = Math.ceil(H / S0) + 4, tg = { c: Math.floor(cols / 2), r: Math.floor(rows * 0.45) };
  const nodes = Array.from({ length: cols * rows }, () => ({ ph: Math.random() * 6.3, sp: 0.6 + Math.random() * 2, on: Math.random() < 0.18 }));
  const P = (c, r, t) => [(c - 2) * S0 + Math.sin(r * 0.7 + t * 0.0006) * 6, (r - 2) * S0 + Math.cos(c * 0.6 + t * 0.0005) * 6];
  const frame = now => {
    if (fin) return; const t = now - t0; raf = requestAnimationFrame(frame);
    const z = t < 5200 ? 1 : Math.pow(1.0022, t - 5200), [tx, ty] = P(tg.c, tg.r, t);
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = "#020306"; x.fillRect(0, 0, W, H);
    x.setTransform(dpr * z, 0, 0, dpr * z, dpr * (W / 2 - tx * z + (tx - W / 2) * Math.min(1, (z - 1) / 3) * 0), dpr * (H / 2 - ty * z)); 
    const a = Math.min(1, t / 1800);
    x.lineWidth = 1 / z; x.strokeStyle = `rgba(140,170,220,${0.16 * a})`;
    for (let r = 0; r < rows; r++) { x.beginPath(); for (let c = 0; c < cols; c++) { const [px, py] = P(c, r, t); c ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
    for (let c = 0; c < cols; c++) { x.beginPath(); for (let r = 0; r < rows; r++) { const [px, py] = P(c, r, t); r ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const n = nodes[r * cols + c]; if (!n.on) continue; const [px, py] = P(c, r, t), v = Math.max(0, Math.sin(n.ph + t * 0.002 * n.sp)); if (v < 0.2) continue;
      x.fillStyle = `rgba(255,${200 + 40 * v | 0},150,${v * a * 0.8})`; x.beginPath(); x.arc(px, py, (1.5 + v * 2) / Math.sqrt(z), 0, 7); x.fill(); }
    if (t > 2600) { const k = Math.min(1, (t - 2600) / 1200), pu = 0.6 + 0.4 * Math.sin(t * 0.012), R = 22 * pu * k / Math.pow(z, 0.8), g = x.createRadialGradient(tx, ty, 0, tx, ty, R); g.addColorStop(0, "#ffffff"); g.addColorStop(0.3, "#ffd76a"); g.addColorStop(1, "rgba(255,215,106,0)"); x.fillStyle = g; x.beginPath(); x.arc(tx, ty, R, 0, 7); x.fill(); }
    if (t > 6600) { x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = `rgba(2,3,6,${Math.min(1, (t - 6600) / 1100)})`; x.fillRect(0, 0, W, H); }
    if (t > 7900 && !fin) { fin = true; cancelAnimationFrame(raf); done(); }
  };
  raf = requestAnimationFrame(frame);
  return () => { if (fin) return; fin = true; cancelAnimationFrame(raf); done(); };
}
// Ambiance de Morn'zaar vivante : pluie et brouhaha de foule, synthétisés (bruit filtré, modulé au rythme de la parole).
function proAmb() {
  if (!S.sfx) return () => {};
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime, out = AC.createGain(); out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(1, t + 2.5); out.connect(AC.destination);
    const len = AC.sampleRate * 4, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = () => { const n = AC.createBufferSource(); n.buffer = buf; n.loop = true; n.loopStart = Math.random() * 3; n.start(t, Math.random() * 3); return n; }, nodes = [];
    const rain = src(), hp = AC.createBiquadFilter(), rg = AC.createGain(); hp.type = "highpass"; hp.frequency.value = 2400; rg.gain.value = 0.035; rain.connect(hp); hp.connect(rg); rg.connect(out); nodes.push(rain);
    for (let k = 0; k < 7; k++) { // des voix : bande de bruit autour des fréquences de la parole, volume qui vacille comme des syllabes
      const n = src(), bp = AC.createBiquadFilter(), g = AC.createGain(), lfo = AC.createOscillator(), lg = AC.createGain();
      bp.type = "bandpass"; bp.frequency.value = 280 + Math.random() * 700; bp.Q.value = 3 + Math.random() * 3; g.gain.value = 0.5;
      lfo.frequency.value = 2.5 + Math.random() * 4; lg.gain.value = 0.45; lfo.connect(lg); lg.connect(g.gain); lfo.start(t);
      n.connect(bp); bp.connect(g); g.connect(out); nodes.push(n, lfo);
    }
    return () => { const e = AC.currentTime; out.gain.cancelScheduledValues(e); out.gain.setValueAtTime(out.gain.value, e); out.gain.linearRampToValueAtTime(0, e + 1.2); setTimeout(() => { nodes.forEach(n => { try { n.stop(); } catch (er) {} }); out.disconnect(); }, 1400); };
  } catch (e) { return () => {}; }
}
function prologue(done) {
  const ov = document.createElement("div"); ov.className = "pro web"; let i = -1, busy = false, phase = "web";
  const xs = (window.EDATA || {})["sprites/e-xethir-phase-3.png"] || "", sy = hdPath(5, 4) || unitURL(5, 4), bg = (window.BGART || {}).morn || "", kid = unitURL(1, 1);
  ov.innerHTML = `<div class="pro-bg" style="${bg ? `background-image:url('${bg}')` : ""}"></div><div class="pro-ash">${Array.from({ length: 26 }, (_, k) => `<b style="left:${(k * 41) % 100}%;animation-delay:${(k * 0.53) % 6}s;animation-duration:${6 + (k % 5)}s"></b>`).join("")}</div>
    ${xs ? `<img class="pro-x" src="${xs}" alt="">` : ""}<img class="pro-sy" src="${sy}" alt=""><img class="pro-kid pix" src="${kid}" alt="">
    <div class="pro-box"><b class="pro-who"></b><p class="pro-txt"></p><small class="bx-tap">Touche pour continuer</small></div><button class="pro-skip">Passer</button><div class="pro-th"></div><div class="pro-fil"><i></i><b></b><span>Tire le fil ↓</span></div><canvas class="pro-web"></canvas>`;
  document.body.appendChild(ov);
  const who = ov.querySelector(".pro-who"), txt = ov.querySelector(".pro-txt"), box = ov.querySelector(".pro-box");
  const finish = () => { if (ov.dataset.done) return; ov.dataset.done = 1; ambStop(); try { localStorage.setItem("hds-prologue", "1"); } catch (e) {} ov.classList.add("out"); setTimeout(() => { ov.remove(); done && done(); }, 500); };
  // Le passé : Morn'zaar vivant, et un gamin qui t'aborde.
  // Le passé : Morn'zaar grouillante de vie (plan 7, sinon le décor HD), une voix, puis le gamin (plan 6).
  let pstep = 0, ambStop = () => {};
  const past = () => { phase = "past"; ov.classList.remove("ill", "hot", "nar"); if (!ov.classList.contains("ill7")) ov.querySelector(".pro-bg").style.backgroundImage = bg ? `url('${bg}')` : "";
    ov.classList.add("pro-past", "arrive"); ambStop = proAmb(); who.textContent = ""; txt.textContent = ""; busy = true;
    setTimeout(() => { ov.classList.remove("arrive"); who.textContent = "???"; who.classList.add("clear"); txt.textContent = "Hé ! Toi, là-haut !"; pstep = 1; setTimeout(() => busy = false, 700); }, 4200); };
  const kidStep = () => { pstep = 2; ov.classList.add("kid"); who.textContent = "Jared"; txt.textContent = "T'as pas l'air d'être d'ici, toi. Perdu ? Je connais tous les coins de Morn'zaar… moyennant deux-trois pièces, bien sûr."; busy = true; setTimeout(() => busy = false, 2400); };
  const end = () => { if (ov.dataset.end) return; ov.dataset.end = 1; ov.classList.add("pro-go" + (flashK() ? "" : " soft")); setTimeout(past, 2600); };
  let fil = 0, drag = null, auto = false, raf = 0;
  const setFil = v => { fil = Math.max(fil, Math.min(1, v)); ov.style.setProperty("--p", fil); if (fil >= 1) { cancelAnimationFrame(raf); ov.classList.remove("filmode"); end(); } };
  const tick = () => { if (auto) setFil(fil + 0.008); if (fil < 1 && !ov.dataset.end) raf = requestAnimationFrame(tick); };
  const filMode = () => { phase = "fil"; ov.classList.add("filmode"); raf = requestAnimationFrame(tick); };
  ov.addEventListener("pointerdown", e => { if (phase !== "fil" || e.target.classList.contains("pro-skip")) return; e.preventDefault(); drag = { y: e.clientY, p: fil, m: 0 }; ov.classList.add("rew"); });
  ov.addEventListener("pointermove", e => { if (!drag) return; const dy = e.clientY - drag.y; drag.m = Math.max(drag.m, Math.abs(dy)); setFil(drag.p + dy / (innerHeight * 0.4)); });
  ov.addEventListener("pointerup", () => { if (drag && (drag.m < 8 || fil > 0.3)) { auto = true; ov.classList.add("rew"); } drag = null; });
  const next = () => { if (busy || phase !== "talk") return; i++; if (i >= PROLOGUE.length) return filMode();
    const [w, t, hot, cls] = PROLOGUE[i]; who.textContent = w ? "S̷y̷n̷t̷a̷r̷a̷" : ""; txt.textContent = t; ov.classList.toggle("hot", !!hot); if (cls) ov.classList.add(cls);
    busy = true; setTimeout(() => busy = false, 900); };
  // Plans illustrés : le filet (1), la plongée (2), Morn'zaar après la fin (3, Syntara déjà dans l'image).
  const bgEl = ov.querySelector(".pro-bg"), cv = ov.querySelector(".pro-web"), webDone = () => { ov.classList.remove("web"); phase = "talk"; setTimeout(next, 1600); };
  let skipW = false, stopWeb = () => { skipW = true; };
  proLoad([1, 2, 3, 4, 5, 6, 7]).then(([a, b, c, d, e, f, g]) => { if (ov.dataset.done) return; if (c) { bgEl.style.backgroundImage = `url('${c.src}')`; ov.classList.add("ill"); }
    [[d, "ill4"], [e, "ill5"], [f, "ill6"], [g, "ill7"]].forEach(([im, k]) => { if (!im || !c) return; const l = document.createElement("div"); l.className = "pro-lay pro-" + k; l.style.backgroundImage = `url('${im.src}')`; bgEl.after(l); ov.classList.add(k); });
    if (skipW) return webDone(); stopWeb = a && b ? proShots(cv, [a, b], webDone) : proWeb(cv, webDone); });
  ov.addEventListener("click", e => {
    if (e.target.classList.contains("pro-skip")) { stopWeb(); return finish(); }
    if (phase === "web") return stopWeb();
    if (phase === "past") { if (busy) return; return pstep === 1 ? kidStep() : finish(); }
    next();
  });
  try { music("boss-voile"); } catch (e) {}
}
function starterSheet() {
  modal(`<h2 class="f" style="color:var(--gold)">Bienvenue, Chef</h2><p>Le Souffle est blessé, le Voile se déchire, et quelqu'un doit rassembler une équipe. Choisis le héros qui t'accompagnera dès le départ :</p>
  <div class="ugrid stgrid">${STARTERS.map(id => { const d = DEF[id]; return `<div class="uc r4" data-a="starter" data-x="${id}">${chip(d.el)}<img class="pix" src="${unitURL(id, Math.max(4, d.r))}" alt=""><span class="lv">${esc(((d.forms && d.forms[Math.max(4, d.r)]) || d.n).split(",")[0])}</span></div>`; }).join("")}</div>
  <p style="color:var(--mute);font-size:13px">Les gamins de la Meute (et un caillou) se joignent à toi. Tu reçois aussi 25 gemmes pour tes premières invocations.</p>`);
}
function starterPick(id) {
  const d = DEF[id];
  modal(`<div class="det"><div class="por r4" style="background:radial-gradient(circle,${EL[d.el].c}44,#0a0818)">${artImg(id, 4)}</div><div><h2>${esc(d.forms[4] || d.n)}</h2><div class="row" style="margin:6px 0">${chip(d.el)}<span>${EL[d.el].n} · ${ROLES[d.role].n}</span></div>${stars(4, 6)}</div></div><p class="lore">${esc(d.lore)}</p><div class="skill"><span class="k">BB</span><b>${esc(d.bb)}</b><p>${esc(bbFx(d, 4, false).txt)}</p></div>
  <div class="btns"><button class="gold" data-a="starterOk" data-x="${id}">C'est mon héros</button><button class="ghost" data-a="starterBack">Voir les autres</button></div>`);
}

// ================= Actions =================
const ACT = {
  cdxart: x => { const [id, st] = x.split("|").map(Number), d = DEF[id], ok = (S.maxs[id] || 0) >= st; document.querySelectorAll(".evc").forEach(e => e.classList.toggle("sel", e.dataset.x === x)); swapArt(id, st, !ok, ok ? esc((d.forms && d.forms[st]) || d.n) : "Forme " + st + "★ · pas encore atteinte"); const sk = document.getElementById("cdxsk"); if (sk) sk.innerHTML = skillHTML(d, st); },
  nav: v => go(v),
  hcol: k => collect(k),
  build: k => { const r = ROOM(k), l = roomLv(k), c = roomCost(r, l); if (l >= RMAX || habit() < r.need || S.zel < c.zel || S.res.fer < c.fer || S.res.comp < c.comp) return; if (r.prod && l) collect(k, true); S.zel -= c.zel; S.res.fer -= c.fer; S.res.comp -= c.comp; S.tan.rooms[k] = l + 1; if (!S.tan.t[k]) S.tan.t[k] = Date.now(); save(); renderTop(); render(); toast(l ? r.n + " niveau " + (l + 1) : r.n + " aménagée !"); },
  qclaim: i => { const q = dailyQuests()[+i]; if (!q || q.done || q.p < q.n) return; q.done = true; S.gems += 3; S.res.fer += 30; save(); renderTop(); render(); toast("+3 gemmes, +30 ferraille"); },
  enbuy: () => { if (S.gems < 5) return; S.gems -= 5; S.en.v = Math.max(enNow(), enMax()); S.en.t = Date.now(); save(); closeModal(); renderTop(); toast("Énergie rechargée"); },
  adv: d => { d = +d; const today = new Date(); if (!noelOn() || today.getMonth() !== 11 || today.getDate() !== d || S.ev.adv[d]) return; const r = ADVENT(d); S.ev.adv[d] = 1; if (r.gem) S.gems += r.gem; if (r.fer) S.res.fer += r.fer; if (r.larme) S.mats.larme += r.larme; if (r.flo) S.ev.flo += r.flo; if (r.m) addUnit(r.m); save(); renderTop(); render(); toast("Calendrier : " + r.txt); },
  buy: k => { const it = SHOP.find(s => s.k === k), n = S.ev.shop[k] || 0; if (!it || n >= it.st || S.ev.flo < it.p) return; S.ev.flo -= it.p; S.ev.shop[k] = n + 1; it.give(); save(); renderTop(); render(); toast(it.n + " obtenu"); },
  qall: () => { let gm = 0, fe = 0, co = 0; dailyQuests().forEach(q => { if (!q.done && q.p >= q.n) { q.done = true; gm += 3; fe += 30; } }); if (!S.q.bonus && dailyQuests().every(q => q.done)) { S.q.bonus = true; gm += 5; co += 2; } ACH.forEach((a, i) => { if (!S.ach[i] && achVal(a[0]) >= a[1]) { S.ach[i] = 1; gm += a[3]; } }); if (!gm) return; S.gems += gm; S.res.fer += fe; S.res.comp += co; save(); renderTop(); render(); toast("+" + gm + " gemmes" + (fe ? ", +" + fe + " ferraille" : "") + (co ? ", +" + co + " composants" : "")); },
  hall: () => { let any = 0; ROOMS.forEach(r => { if (r.prod && r.prod.r !== "key" && roomLv(r.k) && stock(r.k) >= 1) { collect(r.k, true); any++; } }); if (any) { bump("harvest"); toast("Tanière : tout est récolté"); render(); } },
  qbonus: () => { if (S.q.bonus || !dailyQuests().every(q => q.done)) return; S.q.bonus = true; S.gems += 5; S.res.comp += 2; save(); renderTop(); render(); toast("Bonus du jour : +5 gemmes, +2 composants"); },
  aclaim: i => { const a = ACH[+i]; if (S.ach[i] || achVal(a[0]) < a[1]) return; S.ach[i] = 1; S.gems += a[3]; save(); renderTop(); render(); toast("Succès « " + a[2] + " » : +" + a[3] + " gemmes"); },
  faille: () => { if (roomLv("guet")) collect("guet", true); if (S.tan.keys < 1 || (S.faille && S.faille.exp > Date.now())) return; S.tan.keys--; const l = Math.max(1, roomLv("guet")); S.faille = { el: pick(Object.keys(EL)), exp: Date.now() + 3600000, lv: 15 + l * 8 + Math.floor(S.lvl / 2) }; save(); toast("Une faille " + EL[S.faille.el].n + " s'ouvre pour 1 heure !"); go("donj"); }, close: closeModal, locked: () => toast("Termine le boss de la zone précédente pour débloquer"),
  world: id => go("zones", id),
  mannAgain: x => { const [w, z] = x.split("|"); closeModal(); endBattle(); friendSheet(w, +z); },
  mannQuit: () => { closeModal(); endBattle(); go("zones", "dj-mann"); },
  raidgo: () => { if (!raidS().nm) return raidNameSheet(true); friendSheet("dj-raid", 0); },
  raidnm: () => raidNameSheet(false),
  patch: () => patchSheet(true),
  prolo: () => prologue(() => go("plus")),
  dtab: k => { UI.dtab = k; go("donj"); },
  tlock: () => toast("Termine d'abord l'étage du dessous"),
  eqpick: x => { const [uid, sl] = x.split("|"); eqPick(+uid, sl); },
  eqset: x => { const [id, uid] = x.split("|").map(Number), it = S.eq.find(i => i.i === id); if (!it) return; S.eq.forEach(o => { if (o.on === uid && o.s === it.s) o.on = 0; }); it.on = uid; save(); toast(itemName(it) + " équipé"); unitSheet(uid); },
  equnset: x => { const [id, uid] = String(x).split("|").map(Number), it = S.eq.find(i => i.i === id); if (!it) return; it.on = 0; save(); toast("Objet retiré"); if (uid) unitSheet(uid); else { itemSheet(id); if (VIEW === "unites") render(); } },
  eqinfo: id => itemSheet(id),
  equp: id => { const it = S.eq.find(i => i.i === +id); if (!it || it.k >= EQ_MAX) return; const c = eqUpCost(it); if ((S.nihil || 0) < c.n || S.zel < c.z) return; S.nihil -= c.n; S.zel -= c.z; it.k++; save(); sfx("heal"); renderTop(); toast(itemName(it) + " !"); itemSheet(id); if (VIEW === "unites") render(); },
  eqscrap: id => { const it = S.eq.find(i => i.i === +id); if (!it || it.on) return; if (ACT.eqscrap.armed !== it.i) { ACT.eqscrap.armed = it.i; return toast("Touche encore « Démanteler » pour confirmer"); } ACT.eqscrap.armed = null; const g = eqScrap(it); S.nihil = (S.nihil || 0) + g; S.eq = S.eq.filter(i => i !== it); save(); closeModal(); toast("+" + g + " Nihil"); if (VIEW === "unites") render(); },
  eqslot: k => { UI.eqs = k; render(); },
  eqfil: k => { UI.eqf = k; render(); },
  forge: i => { const f = FORGE[+i]; if ((S.nihil || 0) < f.c.n || S.res.fer < f.c.fer || S.res.comp < f.c.comp) return toast("Il te manque des matériaux"); if ((S.eq || []).length >= EQ_INV) return toast("Inventaire plein : démantèle des objets"); S.nihil -= f.c.n; S.res.fer -= f.c.fer; S.res.comp -= f.c.comp; const it = giveItem(UI.eqs, f.roll()); save(); sfx(it.r >= 5 ? "sum" : "win"); render(); itemSheet(it.i); toast("Tariq a forgé : " + itemName(it) + " " + "★".repeat(it.r)); },
  flasht: () => { S.flash = flashK() ? "off" : "doux"; save(); toast(S.flash === "off" ? "Flashs lumineux coupés" : "Flashs lumineux atténués"); go("plus"); },
  fxt: () => { S.fx = S.fx === "lite" ? "full" : "lite"; save(); toast(S.fx === "lite" ? "Effets de combat légers (plus fluide sur les petits appareils)" : "Effets de combat complets"); go("plus"); },
  animt: () => { S.anim = S.anim === "on" ? "auto" : "on"; save(); animCls(); toast(S.anim === "on" ? "Animations forcées, même si ton appareil demande moins de mouvement" : "Animations selon le réglage de ton appareil"); go("plus"); },
  rnmok: x => { const v = (($("#rnm") || {}).value || "").replace(/\s+/g, " ").trim().slice(0, 16); if (!v) return toast("Choisis un nom"); raidS().nm = v; save(); closeModal(); if (raidS().best) raidPush(); if (x === "1") friendSheet("dj-raid", 0); else go("raid"); },
  zone: x => { const [w, z] = x.split("|"); if (!S.squad.length) return toast("Ton équipe est vide !"); friendSheet(w, +z); },
  fpick: x => { const [w, z, i] = x.split("|"); const f = +i >= 0 ? friendSheet.list[+i] : null; LAST_FRIEND = f; closeModal(); startBattle(w, +z, f); },
  again: x => { const [w, z] = x.split("|"); closeModal(); if (B && B.phase === "done") { endBattle(); go("zones", w); } /* si on annule le choix d'ami, on retombe sur la carte, pas sur un combat fini */ friendSheet(w, +z); },
  unit: uid => { if (VIEW === "unites" && UI.fpick) { UI.fpick = false; const b = byUid(+uid); if (b && DEF[b.id].fodder) return toast("Choisis un héros à améliorer"); return ACT.fuse(uid); } if (VIEW === "unites" && UI.multi) { uid = +uid; if (prot(uid)) return toast(S.lock[uid] ? "Cette unité est verrouillée" : "Cette unité est dans une équipe"); const i = UI.msel.indexOf(uid); if (i >= 0) UI.msel.splice(i, 1); else UI.msel.push(uid); const y = $("#view").scrollTop; go("unites"); $("#view").scrollTop = y; return; } if (VIEW === "unites" && UI.pickSlot >= 0) { const u = +uid, i = UI.pickSlot, T = teamArr(UI.tview); if (DEF[byUid(u).id].fodder) return toast("Un mékhan d'exercice ne combat pas"); teamPut(T, u, i); UI.pickSlot = -1; save(); return go("unites"); } if (VIEW === "unites" && UI.tman && UI.utab === "equipes") { if (DEF[byUid(+uid).id].fodder) return toast("Un mékhan d'exercice ne combat pas"); return placeAsk(+uid); } unitSheet(+uid); },
  tman: () => { UI.tman = !UI.tman; UI.pickSlot = -1; const y = $("#view").scrollTop; go("unites"); $("#view").scrollTop = y; },
  tplace: x => { const [u, i] = x.split(":").map(Number), T = teamArr(UI.tview); if (!T.includes(u) && T[i] && T.length < 5) T.splice(i, 0, u); else teamPut(T, u, i); save(); closeModal(); const y = $("#view").scrollTop; go("unites"); $("#view").scrollTop = y; toast(T[0] === u ? "Nouveau chef !" : "Placé en " + (T.indexOf(u) + 1)); },
  tunset: uid => { const T = teamArr(UI.tview), k = T.indexOf(+uid); if (k < 0) return closeModal(); if (UI.tview === S.tsel && T.length <= 1) return toast("Il faut au moins une unité dans l'équipe active"); T.splice(k, 1); save(); closeModal(); const y = $("#view").scrollTop; go("unites"); $("#view").scrollTop = y; },
  tsheet: uid => unitSheet(+uid),
  slot: i => { UI.pickSlot = UI.pickSlot === +i ? -1 : +i; go("unites"); },
  unslot: () => { const T = teamArr(UI.tview); if (UI.tview === S.tsel && T.length <= 1) return toast("Il faut au moins une unité dans l'équipe active"); T.splice(UI.pickSlot, 1); UI.pickSlot = -1; save(); go("unites"); },
  sort: k => { UI.sort = k; go("unites"); },
  ef: k => { if (!k) UI.ef = []; else { const i = UI.ef.indexOf(k); if (i >= 0) UI.ef.splice(i, 1); else UI.ef.push(k); } const y = $("#view").scrollTop; go("unites"); $("#view").scrollTop = y; },
  utab: k => { UI.utab = k; UI.pickSlot = -1; UI.multi = false; UI.fpick = false; go("unites"); },
  tview: i => { UI.tview = +i; UI.pickSlot = -1; go("unites"); },
  tuse: () => { const i = UI.tview; if (i === S.tsel) return; if (!S.teams[i].length) return toast("Cette équipe est vide : ajoute au moins une unité"); S.teams[S.tsel] = S.squad.slice(); S.tsel = i; S.squad = S.teams[i].slice(); save(); go("unites"); toast("Équipe " + (i + 1) + " active"); },
  tcopy: () => { const T = teamArr(UI.tview); const src = S.squad.slice(); T.length = 0; T.push(...src); save(); go("unites"); toast("Équipe active copiée"); },
  lockt: uid => { uid = +uid; if (S.lock[uid]) delete S.lock[uid]; else S.lock[uid] = 1; save(); unitSheet(uid); if (VIEW === "unites") { const y = $("#view").scrollTop; go("unites"); $("#view").scrollTop = y; } },
  fupick: () => { UI.fpick = !UI.fpick; UI.multi = false; go("unites"); },
  rf: r => { r = +r; if (!r) UI.rf = []; else { const i = UI.rf.indexOf(r); if (i >= 0) UI.rf.splice(i, 1); else UI.rf.push(r); } const y = $("#view").scrollTop; go(VIEW, VARG); $("#view").scrollTop = y; },
  rff: r => { r = +r; if (!r) UI.rf = []; else { const i = UI.rf.indexOf(r); if (i >= 0) UI.rf.splice(i, 1); else UI.rf.push(r); } fuseSheet(); },
  multi: () => { UI.multi = !UI.multi; UI.msel = []; UI.pickSlot = -1; go("unites"); },
  mall: () => { UI.msel = S.units.filter(u => rfOk(u.s) && efOk(u) && !prot(u.u)).map(u => u.u); go("unites"); },
  mnone: () => { UI.msel = []; go("unites"); },
  msell: () => { const sel = UI.msel.map(byUid).filter(u => u && !prot(u.u)); if (!sel.length) return; const rare = sel.filter(u => u.s >= 4).length; if (ACT.msell.armed !== sel.length) { ACT.msell.armed = sel.length; return toast(rare ? `Attention : ${rare} unité(s) 4★ ou plus. Touche encore pour confirmer` : "Touche encore « Vendre » pour confirmer"); } ACT.msell.armed = null; const z = sel.reduce((t, u) => t + sellVal(u), 0); S.zel += z; S.units = S.units.filter(u => !UI.msel.includes(u.u)); UI.msel = []; save(); renderTop(); go("unites"); toast(`${sel.length} unités vendues · +${fmt(z)} crédits`); },
  fall: () => { const base = byUid(UI.fuseBase); UI.fuseSel = S.units.filter(u => u.u !== base.u && !prot(u.u) && rfOk(u.s)).sort((a, b) => (DEF[b.id].fodder ? 1 : 0) - (DEF[a.id].fodder ? 1 : 0) || a.s - b.s).slice(0, 5).map(u => u.u); fuseSheet(); },
  fnone: () => { UI.fuseSel = []; fuseSheet(true); },
  toggleSq: uid => { uid = +uid; const i = S.squad.indexOf(uid); if (i >= 0) { if (S.squad.length <= 1) return toast("Il faut au moins une unité"); S.squad.splice(i, 1); } else { if (S.squad.length >= 5) return toast("Équipe complète (5). Retire quelqu'un d'abord."); S.squad.push(uid); } save(); closeModal(); go(VIEW, VARG); },
  sell: uid => { uid = +uid; const u = byUid(uid); if (!u || prot(uid)) return; if (ACT.sell.armed !== uid) { ACT.sell.armed = uid; return toast("Touche encore « Vendre » pour confirmer"); } ACT.sell.armed = null; S.zel += sellVal(u); (S.eq || []).forEach(it => { if (it.on === uid) it.on = 0; }); S.units = S.units.filter(v => v.u !== uid); save(); closeModal(); go(VIEW, VARG); toast("Vendu"); },
  fuse: uid => { UI.fuseBase = +uid; UI.fuseSel = []; fuseSheet(); },
  fsel: uid => { uid = +uid; const i = UI.fuseSel.indexOf(uid); if (i >= 0) UI.fuseSel.splice(i, 1); else if (UI.fuseSel.length < 5) UI.fuseSel.push(uid); else toast("5 unités maximum par fusion"); fuseSheet(true); },
  fuseGo: () => { bump("fuse"); const base = byUid(UI.fuseBase), cost = 15 * base.lvl * UI.fuseSel.length; if (S.zel < cost) return; const xp = UI.fuseSel.reduce((t, uid) => t + fuseVal(byUid(uid), base), 0); S.zel -= cost; S.units = S.units.filter(u => !UI.fuseSel.includes(u.u)); const ups = gainXp(base, xp); UI.fuseSel = []; save(); sfx("heal"); toast(ups ? `+${ups} niveaux ! Niv. ${base.lvl}` : `+${fmt(xp)} XP`); renderTop(); if (VIEW === "unites") go("unites"); fuseSheet(); },
  evo: uid => evoSheet(+uid),
  evoGo: uid => { const u = byUid(+uid), d = DEF[u.id], s = u.s; if (s >= (d.mx || 6)) return; const dup = s >= 4 ? dupFor(u) : null; if (u.lvl < CAP[s] || S.mats[d.el] < EVO_SH[s] || S.mats.larme < EVO_LA[s] || S.zel < EVO_Z[s] || (s >= 4 && !dup)) return; if (dup) S.units = S.units.filter(v => v.u !== dup.u); S.mats[d.el] -= EVO_SH[s]; S.mats.larme -= EVO_LA[s]; S.zel -= EVO_Z[s]; u.s++; u.lvl = 1; u.xp = 0; reach(u.id, u.s); save(); sfx("sum"); renderTop(); if (VIEW === "unites") go("unites"); unitSheet(u.u); evoShow(u, s, { sh: EVO_SH[s], la: EVO_LA[s], z: EVO_Z[s], dup: dup ? dup.id : 0, dupS: dup ? dup.s : 1, el: d.el }); },
  pull: k => pull(k),
  gemtap: () => { const t = now(); ACT.gemtap.n = t - (ACT.gemtap.t || 0) < 600 ? (ACT.gemtap.n || 0) + 1 : 1; ACT.gemtap.t = t; if (ACT.gemtap.n >= 5) { ACT.gemtap.n = 0; S.gems += 100; save(); renderTop(); toast("Triche du Voile : +100 gemmes"); } },
  cel: k => { UI.codexEl = k; go("codex"); },
  codex: id => { const d = DEF[+id]; if (!S.seen[d.id]) return toast(whereTxt(d)); const max = d.mx || 6; modal(`${artPanel(d.id, d.r, false, esc((d.forms && d.forms[d.r]) || d.n))}<div class="sec">Lignée · ${d.r}★ → ${max}★</div><div class="evrow">${Array.from({ length: max - d.r + 1 }, (_, i) => d.r + i).map(st => { const ok = (S.maxs[d.id] || 0) >= st; return `<div class="evc r${st} ${ok ? "" : "lockd"} ${st === d.r ? "sel" : ""}" data-a="cdxart" data-x="${d.id}|${st}"><span class="rb">${st}★</span><img class="pix${artPath(d.id, st) ? " asp" : ""}" src="${unitURL(d.id, st)}" alt=""><b>${esc((d.forms && d.forms[st]) || d.n)}</b><small>${ok ? TIER[st] : "Pas encore atteinte"}</small></div>`; }).join("")}</div><div class="det"><div class="por r${d.r}" style="background:radial-gradient(circle,${EL[d.el].c}44,#0a0818)">${artImg(d.id, d.r)}</div><div><h2>${esc(d.n)}</h2><div class="row" style="margin:6px 0">${chip(d.el)}<span>${EL[d.el].n} · ${ROLES[d.role].n} · ${esc(SPECIES[d.sp].n)}</span></div>${stars(d.r, max)}<br><small style="color:var(--mute)">Natif ${d.r}★ · évolue jusqu'à ${max}★</small></div></div><p class="lore">${esc(d.lore)}</p><div id="cdxsk">${skillHTML(d, d.r)}</div><div class="btns"><button class="ghost" data-a="close">Fermer</button></div>`); },
  sfxt: () => { S.sfx = !S.sfx; save(); go("plus"); },
  menumus: () => menuMusSheet(),
  menumusSet: k => { if (!musOpen(k)) return; S.menuMus = k === "menu" ? "" : k; save(); MUSK = ""; music("menu"); menuMusSheet(); toast("Musique d'accueil : " + MUSNAME[k]); },
  must: () => { S.mus = !S.mus; save(); music(VIEW === "battle" ? "battle" : "menu"); go("plus"); },
  export: () => { const code = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); $("#plusbox").innerHTML = `<textarea id="savetxt" readonly>${esc(code)}</textarea><div class="btns"><button data-a="copy">Copier</button></div>`; },
  copy: () => { const t = $("#savetxt"); try { navigator.clipboard.writeText(t.value).then(() => toast("Copié"), () => { t.select(); toast("Sélectionné, copie-le à la main"); }); } catch (e) { t.select(); } },
  import: () => { $("#plusbox").innerHTML = `<textarea id="imptxt" placeholder="Colle ici ton code de sauvegarde"></textarea><div class="btns"><button class="gold" data-a="impGo">Charger</button></div>`; },
  impGo: () => { try { const o = JSON.parse(decodeURIComponent(escape(atob($("#imptxt").value.trim())))); if (!o.units) throw 0; S = Object.assign(fresh(), o); save(); toast("Sauvegarde chargée"); go("monde"); } catch (e) { toast("Code invalide"); } },
  reset: () => { $("#plusbox").innerHTML = `<div class="panel"><p style="margin-top:0">Tout effacer et recommencer depuis le début ? Pense à exporter avant.</p><button class="gold" data-a="resetGo">Oui, tout effacer</button></div>`; },
  resetGo: () => { S = fresh(); save(); go("monde"); starterSheet(); },
  starter: id => starterPick(+id), starterBack: starterSheet,
  starterOk: id => {
    id = +id; S = fresh(); S.started = true; S.pv = PATCH[0].v; S.gems = 25; S.day = today();
    const lead = addUnit(id, Math.max(4, DEF[id].r)); const others = [id === 1 ? 91 : 1, 82, 80, 100].map(i => addUnit(i)); addUnit(81); addUnit("m1"); addUnit("m1");
    S.squad = [lead.u].concat(others.map(u => u.u)); S.mats[DEF[id].el] = 2; save(); closeModal(); go("monde");
    toast("Ton équipe est prête. Direction Morn'zaar !"); setTimeout(cloudAsk, 2500);
  },
  revive: () => { if (S.gems < 1 || !B || NORETRY.has(B.wid)) return; S.gems--; save(); renderTop(); closeModal(); B.allies.forEach(a => { a.dead = false; a.hp = a.max; a.st = {}; a.bb = a.sbbOk ? a.cost * 2 : a.cost; a.acted = false; a.guard = false; }); B.phase = "player"; bannerTxt("Retour au combat !", "#5ee6d0"); updCards(); if (B.auto) autoPlay(); },
  giveup: () => { if (B && B.mann) { closeModal(); return mannEnd(); } if (B && B.raid) { closeModal(); return raidEnd(); } closeModal(); const w = B ? B.wid : "monde"; endBattle(); go("zones", w); }
};
document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b || b.disabled) return; if (b.closest("#cards")) return; const f = ACT[b.dataset.a]; if (f) { sfx("tap"); f(b.dataset.x, b); } });
document.querySelectorAll("#nav button").forEach(b => b.addEventListener("click", () => { UI.pickSlot = -1; UI.multi = false; UI.msel = []; go(b.dataset.v); }));
$("#modal").addEventListener("click", e => { if (e.target.id === "modal" && S.started && !(B && B.phase === "done")) closeModal(); });
$("#fld").addEventListener("pointerdown", fieldTap);
["pointerup", "pointercancel", "pointerleave"].forEach(ev => $("#fld").addEventListener(ev, infoHide));
$("#fld").addEventListener("pointermove", e => { if (LP && Math.hypot(e.clientX - LP.x0, e.clientY - LP.y0) > 14) infoHide(); });
$("#bauto").addEventListener("click", () => { if (!B) return; B.auto = !B.auto; $("#bauto").classList.toggle("on", B.auto); if (B.auto) autoPlay(); });
$("#bspd").addEventListener("click", () => { SPEED = SPEED === 1 ? 2 : 1; $("#bspd").textContent = "×" + SPEED; });
$("#bquit").addEventListener("click", () => { if (B && B.phase === "done" && $("#modal").hidden) { const w = B.wid; endBattle(); return go("zones", w); } /* filet de sécurité : jamais bloqué sur un combat fini */ if (!B || B.phase === "done") return; if (B.raid) return modal(`<h2 class="f">Terminer le raid ?</h2><p>Tes dégâts (${fmt(B.raidDmg)}) sont comptés et l'essai est consommé.</p><div class="btns"><button class="gold" data-a="giveup">Terminer</button><button class="ghost" data-a="close">Continuer</button></div>`); modal(`<h2 class="f">Fuir le combat ?</h2><p>Tu ne gardes ni l'XP ni le butin de cette tentative.</p><div class="btns"><button class="gold" data-a="giveup">Fuir</button><button class="ghost" data-a="close">Rester</button></div>`); });

// ---- En ligne : Supabase (sauvegarde dans le cloud, classement ouvert, journal des connexions) ----
// Tout passe par fetch, sans bibliothèque. Si SUPA est vide, le jeu reste 100 % local.
// key = clé PUBLIQUE (anon / publishable) : elle est faite pour être visible, ce sont les règles RLS qui protègent.
// Ne JAMAIS mettre ici la clé secrète (service_role).
const SUPA = { url: "https://pifwhffjnbxcvqgsqbgx.supabase.co", key: "sb_publishable_eetiCpBwLwfxu_A_tBeaoA_fnd_Cg7s" };
// L'artefact claude.ai ne peut pas joindre un serveur extérieur : le compte en ligne ne vit que sur la version GitHub.
const PAGES_URL = "https://alkatomas.github.io/braves-du-voile/";
const cloudHost = () => /github\.io$/.test(location.host) || location.protocol === "file:" || /^(localhost|127\.)/.test(location.hostname);
const cloudOn = () => !!(SUPA.url && SUPA.key) && cloudHost();
const CLOUD_KEY = "hds-cloud-v1"; // session gardée à part de la sauvegarde du jeu
var CLOUD_DIRTY = 0, CLOUD_T = 0;
let CS = null; try { CS = JSON.parse(localStorage.getItem(CLOUD_KEY)) || null; } catch (e) {}
const csKeep = () => { try { CS ? localStorage.setItem(CLOUD_KEY, JSON.stringify(CS)) : localStorage.removeItem(CLOUD_KEY); } catch (e) {} };
const PSEUDO_RX = /^[a-z0-9_-]{3,16}$/;
const pseudoMail = p => p + "@joueurs.braves-du-voile.fr"; // adresse fictive : on se connecte avec un pseudo
const cloudSrc = () => /github\.io/.test(location.host) ? "pages" : "artefact";
async function sbAuth(kind, body) {
  const r = await fetch(SUPA.url + "/auth/v1/" + kind, { method: "POST", headers: { apikey: SUPA.key, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.msg || j.error_description || j.message || "Erreur " + r.status); return j;
}
function csFrom(j, pseudo) { CS = { at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000 - 60000, uid: j.user && j.user.id, pseudo: pseudo || (CS && CS.pseudo) || (j.user && j.user.user_metadata && j.user.user_metadata.pseudo) || "" }; csKeep(); }
async function sbTok() {
  if (!CS) return null;
  if (Date.now() > CS.exp) { try { csFrom(await sbAuth("token?grant_type=refresh_token", { refresh_token: CS.rt })); } catch (e) { return null; } }
  return CS.at;
}
async function sb(path, opt = {}) {
  const tok = await sbTok(); const h = { apikey: SUPA.key, "Content-Type": "application/json", ...(opt.headers || {}) }; if (tok) h.Authorization = "Bearer " + tok;
  const r = await fetch(SUPA.url + "/rest/v1/" + path, { ...opt, headers: h }), txt = await r.text();
  if (!r.ok) throw new Error("Erreur " + r.status + " " + txt.slice(0, 120));
  return txt ? JSON.parse(txt) : null;
}
const cloudProg = () => Object.keys(S.clr || {}).filter(k => !k.startsWith("dj-") && S.clr[k]).length;
async function cloudPush(force) {
  if (!cloudOn() || !CS || (!CLOUD_DIRTY && !force)) return; CLOUD_DIRTY = 0;
  try {
    const now = new Date().toISOString();
    await sb("saves", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify({ user_id: CS.uid, data: S, v: PATCH[0].v, updated_at: now }) });
    const R = S.raid || {};
    const row = { user_id: CS.uid, pseudo: CS.pseudo, raid: R.best || 0, prog: cloudProg(), wins: S.wins || 0, lvl: S.lvl || 1, updated_at: now }, ami = amiOf();
    const put = b => sb("scores", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(b) });
    if (ami && !AMI_OFF) { try { await put({ ...row, ami }); } catch (e) { if (!/ami/.test(String(e))) throw e; AMI_OFF = 1; await put(row); } } else await put(row);
    S.cloudAt = now; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  } catch (e) { CLOUD_DIRTY = 1; }
}
async function cloudLog() { if (!cloudOn() || !CS) return; try { await sb("logins", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ user_id: CS.uid, src: cloudSrc(), ua: navigator.userAgent.slice(0, 160), v: PATCH[0].v }) }); } catch (e) {} }
// après connexion : on compare la sauvegarde en ligne et celle de l'appareil
async function cloudAfterLogin() {
  cloudLog();
  let row = null; try { row = ((await sb("saves?select=data,updated_at&user_id=eq." + CS.uid)) || [])[0]; } catch (e) {}
  if (!row || !row.data || !row.data.units) { await cloudPush(true); toast("Sauvegarde envoyée en ligne"); return go("plus"); }
  const c = row.data, d = new Date(row.updated_at).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
  if (S.cloudAt === row.updated_at) return go("plus");
  window.__cloudRow = c;
  modal(`<h2 class="f">Quelle sauvegarde garder ?</h2><p>Une sauvegarde existe déjà en ligne pour <b>${esc(CS.pseudo)}</b>.</p>
  <div class="panel"><b>En ligne</b> · ${esc(d)}<br><small class="muted">Niveau ${c.lvl || 1} · ${fmt(c.wins || 0)} victoires · ${(c.units || []).length} unités</small></div>
  <div class="panel" style="margin-top:8px"><b>Cet appareil</b><br><small class="muted">Niveau ${S.lvl || 1} · ${fmt(S.wins || 0)} victoires · ${S.units.length} unités</small></div>
  <div class="btns"><button class="gold" data-a="cloudTake">Garder celle en ligne</button><button data-a="cloudKeep">Garder celle de cet appareil</button></div>`);
}
async function cloudBoard() {
  if (!cloudOn()) return;
  const box = $("#plusbox"); if (box) box.innerHTML = `<p class="muted">Chargement du classement…</p>`;
  try {
    const rows = await sb("scores?select=pseudo,raid,prog,wins,lvl&order=raid.desc,prog.desc&limit=50") || [];
    if (box) box.innerHTML = `<div class="sec">Classement des Braves</div><div class="panel"><table class="board"><tr><th>#</th><th>Pseudo</th><th>Raid</th><th>Zones</th><th>Niv.</th></tr>${rows.map((r, i) => `<tr${CS && r.pseudo === CS.pseudo ? ' class="me"' : ""}><td>${i + 1}</td><td>${esc(r.pseudo)}</td><td>${r.raid ? fmt(r.raid) : "—"}</td><td>${r.prog}</td><td>${r.lvl}</td></tr>`).join("")}</table></div>`;
  } catch (e) { if (box) box.innerHTML = `<p class="muted">Classement indisponible pour le moment.</p>`; }
}
const cloudHTML = () => !cloudOn() ? (SUPA.url ? `<div class="sec">Compte en ligne</div><div class="panel">Le compte en ligne (sauvegarde sur tous tes appareils, classement des Braves) n'est disponible que sur la version web du jeu : <a href="${PAGES_URL}" target="_blank" rel="noopener" style="color:#5ee6d0">${PAGES_URL}</a>. Pour y transférer ta partie : Exporter la sauvegarde ici, puis Importer là-bas.</div>` : "") : CS ? `<div class="sec">Compte en ligne</div><div class="panel"><b>${esc(CS.pseudo)}</b> · ta progression est sauvegardée en ligne automatiquement.${S.cloudAt ? `<br><small class="muted">Dernier envoi : ${esc(new Date(S.cloudAt).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }))}</small>` : ""}</div><div class="btns"><button class="gold" data-a="cloudNow">Sauvegarder</button><button data-a="cloudBoard">Classement</button><button class="ghost" data-a="cloudOut">Se déconnecter</button></div>`
  : `<div class="sec">Compte en ligne</div><div class="panel"><p style="margin:0 0 8px">Crée un compte pour retrouver ta partie sur tous tes appareils et apparaître au classement.</p><input id="cpse" placeholder="Pseudo (3 à 16 lettres, chiffres, - ou _)" autocomplete="username" style="width:100%;margin-bottom:6px"><input id="cpwd" type="password" placeholder="Mot de passe (6 caractères min.)" autocomplete="current-password" style="width:100%"></div><div class="btns"><button class="gold" data-a="cloudIn">Se connecter</button><button data-a="cloudUp">Créer un compte</button><button data-a="cloudBoard">Classement</button></div>`;
async function cloudEnter(up) {
  const p = (($("#cpse") || {}).value || "").trim().toLowerCase(), w = ($("#cpwd") || {}).value || "";
  if (!PSEUDO_RX.test(p)) return toast("Pseudo : 3 à 16 caractères, lettres sans accent, chiffres, - ou _");
  if (w.length < 6) return toast("Mot de passe : 6 caractères minimum");
  try {
    const j = up ? await sbAuth("signup", { email: pseudoMail(p), password: w, data: { pseudo: p } }) : await sbAuth("token?grant_type=password", { email: pseudoMail(p), password: w });
    if (!j.access_token) return toast("Compte créé, mais la confirmation par mail est activée dans Supabase : désactive-la.");
    csFrom(j, p);
    if (up) try { await sb("profiles", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify({ id: CS.uid, pseudo: p }) }); } catch (e) {}
    if (!$("#modal").hidden) closeModal(); toast(up ? "Bienvenue, " + p + " !" : "Connecté : " + p); await cloudAfterLogin();
  } catch (e) { toast(/already|registered/i.test(e.message) ? "Ce pseudo est déjà pris" : /invalid/i.test(e.message) ? "Pseudo ou mot de passe incorrect" : "Connexion impossible : " + e.message); }
}
// pop-up d'accueil : un joueur non connecté se voit proposer de créer un compte ou de se connecter (une fois par session)
function cloudAsk(n = 0) {
  if (!cloudOn() || CS || !S.started || S.noCloud) return;
  try { if (sessionStorage.getItem("hds-cloud-ask")) return; } catch (e) {}
  if (!$("#modal").hidden || (typeof B !== "undefined" && B)) return n < 8 && setTimeout(() => cloudAsk(n + 1), 2500);
  try { sessionStorage.setItem("hds-cloud-ask", "1"); } catch (e) {}
  modal(`<h2 class="f">Compte en ligne</h2><p>Avec un compte, ta partie te suit sur tous tes appareils et tu apparais au classement des Braves.</p>
  <div class="panel"><input id="cpse" placeholder="Pseudo (3 à 16 lettres, chiffres, - ou _)" autocomplete="username" style="width:100%;margin-bottom:6px"><input id="cpwd" type="password" placeholder="Mot de passe (6 caractères min.)" autocomplete="current-password" style="width:100%"></div>
  <div class="btns"><button class="gold" data-a="cloudUp">Créer un compte</button><button data-a="cloudIn">Se connecter</button></div>
  <div class="btns"><button class="ghost" data-a="close">Plus tard</button><button class="ghost" data-a="cloudNever">Ne plus demander</button></div>
  <p class="muted" style="font-size:12px;margin-top:8px">Tu retrouveras toujours le compte dans Plus.</p>`);
}
Object.assign(ACT, {
  cloudNever: () => { S.noCloud = 1; save(); closeModal(); toast("C'est noté. Le compte reste disponible dans Plus."); },
  cloudIn: () => cloudEnter(false), cloudUp: () => cloudEnter(true), cloudBoard: () => cloudBoard(),
  cloudNow: async () => { await cloudPush(true); toast(CLOUD_DIRTY ? "Envoi impossible, nouvel essai plus tard" : "Sauvegardé en ligne"); go("plus"); },
  cloudOut: () => { CS = null; csKeep(); toast("Déconnecté (ta partie reste sur cet appareil)"); go("plus"); },
  cloudTake: () => { const c = window.__cloudRow; if (!c) return; S = Object.assign(fresh(), c); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} closeModal(); toast("Sauvegarde en ligne chargée"); go("monde"); },
  cloudKeep: async () => { closeModal(); await cloudPush(true); toast("Ta partie de cet appareil remplace celle en ligne"); go("plus"); }
});
// envoi automatique : au plus une fois par minute après un changement, et quand on quitte l'appli
if (cloudOn()) {
  setInterval(() => { if (CLOUD_DIRTY && Date.now() - CLOUD_T > 60000) { CLOUD_T = Date.now(); cloudPush(); } }, 15000);
  document.addEventListener("visibilitychange", () => { if (document.hidden) cloudPush(); });
  if (CS) setTimeout(cloudLog, 2000);
  setTimeout(cloudAsk, 1800);
}

load();
S.maxs = S.maxs || {}; S.units.forEach(u => { if (!DEF[u.id].fodder) reach(u.id, u.s); });
// migration : les mondes passent de 4 à 6, 8 ou 10 zones. Un monde déjà fini reste fini.
// notes de mise à jour : affichées une fois après chaque mise à jour (pas pour un tout nouveau joueur)
if (S.started && S.pv !== PATCH[0].v) setTimeout(() => { if ($("#modal").hidden) patchSheet(false); else S.pv = PATCH[0].v; }, 900);
if (!S.zv) { WORLDS.forEach(w => { if (S.clr[w.id + 3] && w.zones.length > 4) for (let i = 0; i < w.zones.length; i++) S.clr[w.id + i] = S.clr[w.id + i] || 1; }); S.zv = 2; save(); }
if (S.started && S.day !== today()) { S.day = today(); S.gems += 10; S.zel += 10000; save(); setTimeout(() => toast("Cadeau du jour : +10 gemmes et 10 000 zels"), 600); }
go("monde"); NAVH.length = 0; navInit(); setTimeout(() => cloudFriends(true), 2500);
if (!S.started) { let seen = false; try { seen = !!localStorage.getItem("hds-prologue"); } catch (e) {} if (seen) starterSheet(); else prologue(starterSheet); }
requestAnimationFrame(loop);

// ===== Brèche (invocation) =====
var breachShow;
{
  const RC = { 1: "#b4bfd0", 2: "#7fd8ff", 3: "#b77cff", 4: "#ffd76a", 5: "#ff8ae0", 6: "#5ee6d0" };
  const RN = { 1: "Signal faible", 2: "Signal stable", 3: "Signal rare", 4: "Saturation du Souffle" };
  const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = k => 1 - Math.pow(1 - cl(k), 3);
  const hex = (c, a) => { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  const mix = (c1, c2, k) => { const a = parseInt(c1.slice(1), 16), b = parseInt(c2.slice(1), 16); const ch = s => Math.round(lerp((a >> s) & 255, (b >> s) & 255, cl(k))); return "#" + [16, 8, 0].map(s => ch(s).toString(16).padStart(2, "0")).join(""); };
  const rnd = (a, b) => a + Math.random() * (b - a);
  function silhouette(img, w, h, rim) {
    const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
    const x = c.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(img, 0, 0, c.width, c.height);
    x.globalCompositeOperation = "source-in"; x.fillStyle = "#05040c"; x.fillRect(0, 0, c.width, c.height);
    const o = document.createElement("canvas"); o.width = c.width + 24; o.height = c.height + 24; const y = o.getContext("2d");
    y.shadowColor = rim; y.shadowBlur = 14; y.drawImage(c, 12, 12); y.shadowBlur = 0; y.drawImage(c, 12, 12); return o;
  }
  // bruit lisse 1D (somme de sinus à phases aléatoires)
  const noise1 = () => { const p = [rnd(0, 6), rnd(0, 6), rnd(0, 6)], f = [rnd(1.5, 2.5), rnd(4, 6), rnd(9, 13)], a = [1, 0.45, 0.2]; return u => p.reduce((s, ph, i) => s + a[i] * Math.sin(u * f[i] + ph), 0) / 1.65; };
  breachShow = function (list, best, done) {
    const reduce = S.anim !== "on" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = list.reduce((a, b) => (b.u.s > a.u.s ? b : a), list[0]);
    const tease = best >= 3 && Math.random() < 0.45, c0 = RC[tease ? best - 1 : best] || RC[2], c1 = RC[best] || RC[2];
    const ov = document.createElement("div"); ov.id = "breach";
    ov.innerHTML = `<canvas></canvas><div class="bx-hud"><span class="bx-tag">// ANALYSE DE LA BRÈCHE</span><span class="bx-sig"></span></div><div class="bx-rev" hidden></div><button class="bx-skip">Passer ›</button>`;
    document.body.appendChild(ov);
    const cv = ov.querySelector("canvas"), sig = ov.querySelector(".bx-sig"), rev = ov.querySelector(".bx-rev");
    const d = DEF[top.u.id], src = hdPath(top.u.id, top.u.s) || unitURL(top.u.id, top.u.s);
    const img = new Image(); img.src = src;
    let W = 0, H = 0, dpr = 1, x = null, sil = null, t0 = performance.now(), phase = 0, raf = 0, ended = false;
    const tz = tease ? 700 : 0;
    const T = { crack: 1100, hand: 1100, open: 1950, opened: 3450, tease: 3650, emerge: 3850 + tz, flash: 6100 + tz };
    function size() { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; x = cv.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    // fissure : contour brut, irrégulier, avec encoches
    const N = 60, jn = noise1(), wn = noise1(), jag = [], wob = [];
    for (let i = 0; i <= N; i++) { const u = i / N; jag.push(i === 0 || i === N ? 0 : jn(u * 3) * 1.1 + rnd(-0.35, 0.35)); wob.push(cl(0.8 + wn(u * 3) * 0.45 + rnd(-0.18, 0.18) - (Math.random() < 0.12 ? 0.35 : 0), 0.25, 1.5)); }
    const wobR = wob.map(w => cl(w + rnd(-0.25, 0.25), 0.2, 1.6));
    const branches = Array.from({ length: 9 }, () => ({ i: 4 + Math.floor(Math.random() * (N - 8)), side: Math.random() < 0.5 ? -1 : 1, len: rnd(0.5, 1.4), ang: rnd(-0.7, 0.7), seg: Array.from({ length: 6 }, () => rnd(-0.6, 0.6)) }));
    const veins = Array.from({ length: 7 }, () => ({ y: rnd(0.2, 0.8), pts: Array.from({ length: 7 }, () => rnd(-1, 1)) }));
    const parts = [], shards = [];
    const geo = open => {
      const cx = W / 2, y0 = H * 0.12, y1 = H * 0.82, mw = Math.min(W * 0.22, 140), L = [], R = [];
      for (let i = 0; i <= N; i++) { const u = i / N, y = lerp(y0, y1, u), off = jag[i] * W * 0.04, env = Math.pow(Math.sin(Math.PI * u), 0.7) * open, fl = open > 0.05 ? rnd(-1.2, 1.2) : 0;
        L.push([cx + off - mw * env * wob[i] + fl, y]); R.push([cx + off + mw * env * wobR[i] + fl, y]); }
      return { L, R, cx, y0, y1, mw };
    };
    function path(g) { x.beginPath(); g.L.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); for (let i = N; i >= 0; i--) x.lineTo(g.R[i][0], g.R[i][1]); x.closePath(); }
    function drawBreach(t, open, col, grow) {
      const g = geo(open), n = Math.max(1, Math.round(N * grow)), cy = (g.y0 + g.y1) / 2;
      const hg = x.createRadialGradient(g.cx, cy, 0, g.cx, cy, Math.max(W, H) * (0.2 + open * 0.5));
      hg.addColorStop(0, hex(col, 0.5 * open + 0.06 * grow)); hg.addColorStop(1, "transparent"); x.fillStyle = hg; x.fillRect(0, 0, W, H);
      if (open > 0.01) {
        // aberration chromatique sur le contour
        x.save(); x.globalAlpha = 0.35; x.translate(-3, 0); path(g); x.fillStyle = "#ff3d6e"; x.fill(); x.translate(6, 0); path(g); x.fillStyle = "#3dd8ff"; x.fill(); x.restore();
        path(g);
        const cg = x.createLinearGradient(g.cx - g.mw, 0, g.cx + g.mw, 0); cg.addColorStop(0, hex(col, 0.95)); cg.addColorStop(0.35, mix(col, "#ffffff", 0.6)); cg.addColorStop(0.5, "#ffffff"); cg.addColorStop(0.65, mix(col, "#ffffff", 0.6)); cg.addColorStop(1, hex(col, 0.95));
        x.save(); x.shadowColor = col; x.shadowBlur = 50; x.fillStyle = cg; x.fill(); x.restore();
        x.save(); path(g); x.clip();
        // turbulence : nappes de couleur qui remontent
        for (let k = 0; k < 6; k++) { const yy = g.y1 - ((t * 0.12 + k * 130) % (g.y1 - g.y0)), r = 40 + (k % 3) * 25; const bg = x.createRadialGradient(g.cx + Math.sin(t * 0.002 + k) * g.mw * 0.5, yy, 0, g.cx, yy, r); bg.addColorStop(0, hex(col, 0.55)); bg.addColorStop(1, "transparent"); x.fillStyle = bg; x.fillRect(g.cx - g.mw * 1.6, yy - r, g.mw * 3.2, r * 2); }
        // veines sombres
        x.strokeStyle = hex(mix(col, "#000000", 0.55), 0.55); x.lineWidth = 1.4;
        for (const v of veins) { x.beginPath(); v.pts.forEach((p, i) => { const xx = g.cx - g.mw + (i / 6) * g.mw * 2, yy = lerp(g.y0, g.y1, v.y) + p * 18 + Math.sin(t * 0.003 + i) * 3; i ? x.lineTo(xx, yy) : x.moveTo(xx, yy); }); x.stroke(); }
        // stries de flux
        x.globalAlpha = 0.3; x.strokeStyle = "#fff"; x.lineWidth = 1;
        for (let k = 0; k < 12; k++) { const yy = ((t * 0.22 + k * 61) % (g.y1 - g.y0)) + g.y0; x.beginPath(); x.moveTo(g.cx - g.mw, yy); x.lineTo(g.cx + g.mw, yy - 14 + (k % 3) * 9); x.stroke(); }
        x.restore();
      }
      // arêtes déchiquetées, épaisseur variable
      x.save(); x.shadowColor = col; x.shadowBlur = 16; x.strokeStyle = "#fff"; x.lineJoin = "miter";
      [g.L, g.R].forEach(side => { for (let i = 1; i <= n; i++) { x.lineWidth = open > 0.01 ? 1 + (i * 7 % 3) : 2.4; x.beginPath(); x.moveTo(side[i - 1][0], side[i - 1][1]); x.lineTo(side[i][0], side[i][1]); x.stroke(); } });
      x.restore();
      // étincelles à la pointe de la fissure qui avance
      if (grow < 1) { const tip = g.L[n]; for (let k = 0; k < 3; k++) parts.push({ x: tip[0], y: tip[1], vx: rnd(-2.5, 2.5), vy: rnd(-2.5, 1), l: 0.8, s: 2 }); }
      return g;
    }
    function drawBranches(g, k, col) {
      x.save(); x.shadowColor = col; x.shadowBlur = 12; x.strokeStyle = "#fff"; x.lineWidth = 1.6;
      for (const b of branches) { const p = (b.side < 0 ? g.L : g.R)[b.i]; let px = p[0], py = p[1]; x.beginPath(); x.moveTo(px, py); const steps = Math.round(6 * cl(k)); for (let s = 0; s < steps; s++) { px += b.side * 20 * b.len; py += (b.ang + b.seg[s]) * 20; x.lineTo(px, py); } x.stroke(); }
      x.restore();
    }
    function spawnShard(g, col) { const side = Math.random() < 0.5 ? g.L : g.R, p = side[Math.floor(rnd(4, N - 4))], dir = side === g.L ? -1 : 1;
      shards.push({ x: p[0], y: p[1], vx: dir * rnd(0.6, 2.4), vy: rnd(-1.2, 0.6), r: rnd(0, 6), vr: rnd(-0.06, 0.06), s: rnd(5, 15), z: rnd(0.995, 1.012), l: 1, pts: Array.from({ length: 4 }, (_, i) => [Math.cos(i * 1.6 + rnd(-0.4, 0.4)) * rnd(0.5, 1), Math.sin(i * 1.6 + rnd(-0.4, 0.4)) * rnd(0.5, 1)]) }); }
    function drawShards(col) {
      for (let i = shards.length - 1; i >= 0; i--) { const s = shards[i]; s.x += s.vx; s.y += s.vy; s.r += s.vr; s.s *= s.z; s.l -= 0.006; if (s.l <= 0 || s.x < -40 || s.x > W + 40) { shards.splice(i, 1); continue; }
        x.save(); x.translate(s.x, s.y); x.rotate(s.r); x.globalAlpha = cl(s.l * 1.5); x.beginPath(); s.pts.forEach((p, k) => (k ? x.lineTo(p[0] * s.s, p[1] * s.s) : x.moveTo(p[0] * s.s, p[1] * s.s))); x.closePath();
        x.fillStyle = "#0a0c14"; x.fill(); x.strokeStyle = col; x.lineWidth = 1; x.stroke(); x.restore(); }
    }
    function drawHero(k, col) {
      if (!img.complete || !img.naturalWidth) return;
      const hh = Math.min(H * 0.55, 420), s = hh / img.naturalHeight, ww = img.naturalWidth * s;
      if (!sil) sil = silhouette(img, ww, hh, col);
      const e = k < 0.6 ? ease(k / 0.6) * 0.55 : 0.55 + ease((k - 0.6) / 0.4) * 0.45, sc = lerp(0.18, 1, e), cy = lerp(H * 0.46, H * 0.56, e);
      x.save(); x.globalAlpha = cl(k * 4); x.drawImage(sil, W / 2 - (sil.width * sc) / 2, cy - (sil.height * sc) / 2, sil.width * sc, sil.height * sc); x.restore();
    }
    function glitch() {
      const n = 1 + Math.floor(Math.random() * 3);
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
      for (let k = 0; k < n; k++) { const sy = Math.floor(rnd(0, cv.height - 40)), sh = Math.floor(rnd(4, 26) * dpr), dx = Math.floor(rnd(-14, 14) * dpr); x.drawImage(cv, 0, sy, cv.width, sh, dx, sy, cv.width, sh); }
      x.restore();
    }
    // Le joueur tire un fil hors de la brèche (glisser vers le bas). Un simple toucher le tire tout seul.
    let pull = 0, pulled = 0, auto = false, drag = null, lastT = 0, snapT = -1e9;
    const TEASE_AT = 0.62;
    function drawThread(g, col, t) {
      const cy = g.y1 - 40, hy = lerp(g.y1 + 30, H * 0.93, ease(pull)), sag = (1 - pull) * 26, vib = pull > 0.15 && !pulled ? Math.sin(t * 0.09) * 6 * pull : 0;
      x.save(); x.shadowColor = col; x.shadowBlur = 18; x.lineCap = "round";
      for (const [lw, c] of [[7, hex(col, 0.35)], [3, col], [1.2, "#ffffff"]]) { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.moveTo(g.cx, cy); x.quadraticCurveTo(g.cx + sag * 0.6 + vib, (cy + hy) / 2 + sag, g.cx + vib * 0.3, hy); x.stroke(); }
      const r = 9 + Math.sin(t * 0.008) * 2 + pull * 4; const kg = x.createRadialGradient(g.cx, hy, 0, g.cx, hy, r * 2.4); kg.addColorStop(0, "#ffffff"); kg.addColorStop(0.35, col); kg.addColorStop(1, "transparent"); x.fillStyle = kg; x.beginPath(); x.arc(g.cx, hy, r * 2.4, 0, 7); x.fill();
      x.restore();
      if (!pulled && pull < 0.05 && t > T.crack) { x.save(); x.globalAlpha = 0.55 + Math.sin(t * 0.006) * 0.35; x.fillStyle = "#fff"; x.font = '700 15px "Chakra Petch", sans-serif'; x.textAlign = "center"; x.fillText("Tire le fil ↓", g.cx + 70, hy + 6); x.restore(); }
    }
    function frame(now) {
      if (ended) return; const t = now - t0, dt = Math.min(50, now - (lastT || now)); lastT = now; raf = requestAnimationFrame(frame);
      if (auto && !pulled) pull = Math.min(1, pull + dt / 1500);
      if (!pulled && pull >= 1) { pulled = now; sfx("bb"); }
      const pre = tease && pull < TEASE_AT, wasPre = ov.dataset.pre !== "0";
      if (tease && !pre && wasPre) { ov.dataset.pre = "0"; snapT = t; }
      x.fillStyle = "#04050a"; x.fillRect(0, 0, W, H);
      x.globalAlpha = 0.06; x.fillStyle = "#7fd8ff"; for (let yy = (t * 0.05) % 4; yy < H; yy += 4) x.fillRect(0, yy, W, 1); x.globalAlpha = 1;
      const te = pulled ? now - pulled : -1, inTease = t - snapT < 350;
      const shake = inTease ? 6 : te >= 0 && te < 900 ? 2.5 : !pulled && pull > 0.85 ? 1.5 : te > 1950 && te < 2250 ? 4 : 0;
      x.save(); if (shake) x.translate(rnd(-1, 1) * shake, rnd(-1, 1) * shake);
      const grow = cl(t / T.crack);
      let open = 0.1 * grow + 0.75 * ease(pull);
      if (te >= 0) open += 0.25 * ease(te / 1200);
      if (te > 2000) open += 0.4 * ease((te - 2000) / 300);
      const col = tease ? (pre ? c0 : mix(c0, c1, (t - snapT) / 380)) : c1;
      const g = drawBreach(t, open, col, grow);
      if (tease && snapT > 0 && t - snapT < 900) drawBranches(g, (t - snapT) / 500, col);
      if (open > 0.15 && Math.random() < (te >= 0 || inTease ? 0.6 : 0.1 + pull * 0.3)) spawnShard(g, col);
      drawShards(col);
      if (te < 0) drawThread(g, col, t);
      else drawHero(te / 1700, col);
      if (open > 0.05 && parts.length < 200) for (let k = 0; k < 2; k++) { const p = g.L[Math.floor(Math.random() * N)]; parts.push({ x: W / 2 + (p[0] - W / 2) * Math.random(), y: p[1], vx: rnd(-1.4, 1.4), vy: -rnd(0.3, 1.8), l: 1, s: Math.random() < 0.2 ? 3 : 2 }); }
      x.fillStyle = col; for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.x += p.vx; p.y += p.vy; p.l -= 0.01; if (p.l <= 0) { parts.splice(i, 1); continue; } x.globalAlpha = p.l; x.fillRect(p.x, p.y, p.s, p.s); } x.globalAlpha = 1;
      x.restore();
      if ((pull > 0.2 && Math.random() < 0.04) || inTease && Math.random() < 0.4 || (t < T.crack && Math.random() < 0.03)) glitch();
      const lvl = pre ? best - 1 : best;
      if (pull > 0.25 && phase === 0) { sig.textContent = RN[lvl] || ""; sig.style.color = pre ? c0 : c1; }
      if (te > 2000) { const k = (te - 2000) / 600; x.fillStyle = hex(col, cl(1 - Math.abs(k * 2 - 1)) * 0.35 * flashK()); x.fillRect(0, 0, W, H); if (k > 0.5 && phase === 0) reveal(); }
    }
    cv.addEventListener("pointerdown", e => { if (pulled || phase) return; drag = { y: e.clientY, p: pull, m: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
    cv.addEventListener("pointermove", e => { if (!drag || pulled) return; const dy = e.clientY - drag.y; drag.m = Math.max(drag.m, Math.abs(dy)); pull = Math.max(pull, cl(drag.p + dy / (H * 0.38))); });
    cv.addEventListener("pointerup", () => { if (drag && drag.m < 8) auto = true; else if (drag && pull > 0.55) auto = true; drag = null; });
    cv.style.touchAction = "none";
    function reveal() {
      phase = 1; t0 = performance.now(); ov.classList.add("rv"); rev.hidden = false;
      const name = uname(top.u), stars = Array.from({ length: top.u.s }, (_, i) => `<i style="animation-delay:${0.35 + i * 0.18}s">★</i>`).join("");
      rev.innerHTML = `<div class="bx-card r${top.u.s}" style="--rc:${c1}"><div class="bx-art"><img class="${src.includes("sprites/") || src.startsWith("data:") ? "pix" : ""}" src="${src}" alt=""></div>
        <div class="bx-meta"><div class="bx-st">${stars}</div><h2>${esc(name)}</h2><p>${EL[d.el].n} · ${(SPECIES[d.sp] && SPECIES[d.sp].n) || ""}</p>${top.isNew ? '<span class="bx-new">NOUVEAU DOSSIER</span>' : '<span class="bx-dup">Doublon : +1 éveil</span>'}</div></div>
        ${list.length > 1 ? `<p class="bx-more">+ ${list.length - 1} autres signaux captés</p>` : ""}<p class="bx-tap">Touche pour continuer</p>`;
      try { sfx("sum"); } catch (e) {}
    }
    function close() { if (ended) return; ended = true; cancelAnimationFrame(raf); removeEventListener("resize", size); ov.classList.add("out"); setTimeout(() => ov.remove(), 260); done(); }
    ov.addEventListener("click", e => {
      if (phase === 0) { if (e.target.classList.contains("bx-skip")) { pull = 1; pulled = performance.now() - 2350; } }
      else if (performance.now() - t0 > 900 || e.target.classList.contains("bx-skip")) close();
    });
    if (reduce) { pull = 1; pulled = performance.now() - 2350; }
    raf = requestAnimationFrame(frame);
  };
}
// ===== Évolution : fusion des ressources puis félicitations =====
function evoShow(u, prev, cost) {
  const d = DEF[u.id], col = { 2: "#e09a62", 3: "#eef3fb", 4: "#ffd25e", 5: "#ff8ae0", 6: "#5ee6d0" }[u.s] || "#4fe3ff";
  const hd = hdPath(u.id, u.s), spr = unitURL(u.id, u.s), old = unitURL(u.id, prev), nm = uname(u), was = (d.forms && d.forms[prev]) || d.n;
  const bg = (window.BGART || {}).havre || "";
  const ov = document.createElement("div"); ov.id = "breach"; ov.className = "evo fuse"; ov.style.setProperty("--rc", col);
  const c = cost || {}, oldhd = hdPath(u.id, prev), tok = [];
  if (c.sh) tok.push([EL[c.el].c, `<i class="ev-gem"></i>×${c.sh}`]);
  if (c.la) tok.push(["#9fe8ff", `<i class="ev-gem la"></i>×${c.la}`]);
  if (c.z) tok.push(["#ffb547", `<i class="zel"></i>${fmt(c.z)}`]);
  if (c.dup) tok.push(["#ffffff", `<img class="pix" src="${unitURL(c.dup, c.dupS || DEF[c.dup].r)}" alt="">`]);
  const n = tok.length || 1, motes = Array.from({ length: 22 }, (_, i) => `<b style="left:${(i * 37) % 100}%;animation-delay:${(i * 0.37) % 4}s;animation-duration:${4 + (i % 5)}s"></b>`).join("");
  const stars = Array.from({ length: u.s }, (_, i) => `<i class="${i === u.s - 1 ? "nw" : ""}" style="animation-delay:${0.5 + i * 0.16}s">★</i>`).join("") + "☆".repeat(Math.max(0, (d.mx || 6) - u.s));
  ov.innerHTML = `<div class="ev-bg" style="${bg ? `background-image:url('${bg}')` : ""}"></div><div class="ev-motes">${motes}</div>
    <div class="ev-fuse"><div class="ev-ring"></div><div class="ev-core">${oldhd ? `<img src="${oldhd}" alt="">` : `<img class="pix" src="${old}" alt="">`}</div>
    ${tok.map(([tc, h], i) => `<span class="ev-tok" style="--tc:${tc};--a:${(360 / n) * i - 90}deg;--dl:${0.6 + i * 0.35}s">${h}</span>`).join("")}<div class="ev-flash${flashK() ? "" : " off"}" style="animation-delay:${1.4 + n * 0.35}s"></div></div>
    <div class="ev-rays"></div><div class="ev-in">
      <div class="ev-tag">// ÉVOLUTION CONFIRMÉE</div>
      <div class="ev-art"><div class="ev-burst"></div>${hd ? `<img src="${hd}" alt="">` : `<img class="pix" src="${spr}" alt="">`}<div class="ev-ped"></div></div>
      <div class="ev-st">${stars}</div>
      <h2>${esc(nm)}</h2>${nm !== was ? `<p class="ev-was">anciennement ${esc(was)}</p>` : ""}
      <div class="ev-spr"><span><img class="pix" src="${old}" alt=""><small>${prev}★</small></span><i>›</i><span class="on"><img class="pix" src="${spr}" alt=""><small>${u.s}★ · en combat</small></span></div>
      <p class="bx-tap">Touche pour continuer</p></div>`;
  document.body.appendChild(ov); let t0 = now(); sfx("sum");
  const done = () => { if (!ov.classList.contains("fuse")) return; ov.classList.remove("fuse"); t0 = now(); try { sfx("heal"); } catch (e) {} };
  const tm = setTimeout(done, 1900 + n * 350);
  ov.addEventListener("click", () => { if (ov.classList.contains("fuse")) { if (now() - t0 < 800) return; clearTimeout(tm); return done(); } if (now() - t0 < 900) return; ov.classList.add("out"); setTimeout(() => ov.remove(), 260); });
}
}
