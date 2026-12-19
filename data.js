/* Toutes les données du test : questions, types de kayoux, succès. Modifie ici. */
window.KX = (function () {
  // Stats, dans cet ordre : dureté, ricochet, immobilité, mousse, poids
  var STATS = [
    {l: "Dureté", c: "#8A9AA3", award: "Prix du Roc : impossible à faire plier"},
    {l: "Ricochet", c: "#6FD3D0", award: "Roi du ricochet : sept rebonds et plus"},
    {l: "Immobilité", c: "#B58AE0", award: "Menhir d’honneur : n’a pas bougé de la soirée"},
    {l: "Mousse", c: "#A8C256", award: "Cœur de mousse : le plus attachant (et rancunier)"},
    {l: "Poids", c: "#E0937F", award: "Le plus imposant : on le sent entrer"}
  ];
  var VERDICT = [
    "Verdict : on ne te fait pas plier. On te contourne, nuance.",
    "Verdict : tu ne restes jamais deux secondes au même endroit. L’eau, c’est ta vie.",
    "Verdict : tu as trouvé la paix. Elle ne bouge pas non plus.",
    "Verdict : pierre qui roule n’amasse pas mousse. Toi, tu amasses tout, y compris les rancunes.",
    "Verdict : quand tu arrives, on le sent. Quand tu pars, aussi."
  ];
  // Chaque réponse : [texte, [dureté, ricochet, immobilité, mousse, poids]]
  var Q = [
    {q: "Au bord d’un lac, tu trouves un caillou bien plat. Tu fais quoi ?", a: [
      ["Je le lance en comptant les ricochets à voix haute.", [0,3,0,1,0]],
      ["Je le mets en poche et je lui trouve un prénom.", [0,0,1,3,0]],
      ["Je m’assois à côté et je ne bouge plus de l’après-midi.", [0,0,3,1,0]],
      ["Je le tape contre un autre pour tester sa solidité.", [3,0,0,0,1]]]},
    {q: "On t’offre un caillou de compagnie pour ton anniversaire.", a: [
      ["Je lui colle des yeux, un chapeau et un compte Instagram.", [0,0,0,3,1]],
      ["Je le pose sur l’étagère. Il y est encore.", [0,0,3,1,0]],
      ["Je le lance dans la rivière. Il méritait mieux qu’une étagère.", [0,3,0,0,0]],
      ["Je l’évalue : un peu léger, la finition est moyenne.", [3,0,0,0,2]]]},
    {q: "En randonnée, tu tombes sur un menhir au milieu d’un champ.", a: [
      ["Je m’adosse contre lui. On se comprend, lui et moi.", [0,0,3,2,0]],
      ["Je lui fais le tour trois fois en cherchant le sens caché.", [1,1,0,2,0]],
      ["Je grimpe dessus pour la photo, évidemment.", [0,3,0,0,2]],
      ["Je le salue. 5000 ans de présence, ça impose le respect.", [1,0,1,0,3]]]},
    {q: "Face à une montagne, ton réflexe ?", a: [
      ["J’attaque le sommet et je poste la photo avant d’être redescendu.", [1,0,0,0,3]],
      ["Je la regarde de loin. C’est très bien comme ça.", [0,0,3,1,0]],
      ["J’y vais en courant, sans carte, en tongs.", [0,3,0,0,1]],
      ["Je cherche la plus petite pierre par terre. Elle aussi a une histoire.", [0,0,1,3,0]]]},
    {q: "Quelqu’un te lance une pique devant tout le monde.", a: [
      ["Je ne bouge pas, je ne réponds pas. Ça glisse.", [3,0,1,0,1]],
      ["Je rebondis avec une blague. Plouf, au suivant.", [0,3,0,0,0]],
      ["Je retiens son nom. Pour toujours.", [1,0,0,3,0]],
      ["Je reste immobile. Ma seule présence suffit à la faire taire.", [1,0,1,0,3]]]},
    {q: "Ton week-end idéal ?", a: [
      ["Rien. Absolument rien. Sans bouger.", [0,0,3,1,0]],
      ["Un road trip improvisé, zéro préparation.", [0,3,0,0,1]],
      ["Un feu de bois, des potes et des histoires de cailloux.", [0,0,0,3,1]],
      ["Être invité partout, parce que sans moi ce n’est pas pareil.", [0,0,0,1,3]]]},
    {q: "Tes potes te décrivent comme…", a: [
      ["« Têtu comme un rocher. »", [3,0,1,0,0]],
      ["« Insaisissable : déjà en train de passer à autre chose. »", [0,3,0,0,0]],
      ["« Sensible, sous des airs de pierre. »", [1,0,0,3,0]],
      ["« Impossible à ignorer. »", [0,0,0,0,3]]]},
    {q: "On te jette dans l’eau. Ton style d’entrée ?", a: [
      ["Un seul gros plouf. Je veux que ça s’entende.", [0,0,0,0,3]],
      ["Sept ricochets, puis un dernier saut élégant.", [0,3,0,1,0]],
      ["Je coule direct et je reste tranquille au fond.", [1,0,3,0,1]],
      ["Je résiste. Lancez-moi encore, on verra qui plie.", [3,0,0,0,1]]]},
    {q: "Quelle phrase te correspond le mieux ?", a: [
      ["« Pierre qui roule n’amasse pas mousse. »", [0,0,2,3,0]],
      ["« Je suis le caillou dans la chaussure de tout le monde. »", [1,1,0,0,2]],
      ["« Solide comme un roc. »", [3,0,1,0,1]],
      ["« Je suis là depuis toujours, sans raison apparente. »", [0,0,3,0,1]]]}
  ];
  // Profils idéaux (mêmes cinq stats) : le type le plus proche gagne.
  var T = [
    {id: "galet", e: "🌊", n: "Le Galet à Ricochets", p: [15,80,10,25,10], tag: "Vit pour le plouf.", c: "#6FD3D0", r: "58% 42% 60% 40%/45% 55% 45% 55%", h: "Le bord du lac, un dimanche, 16 h",
     d: "Plat, léger, toujours prêt à partir. Tu ne cherches pas à rester : tu cherches à rebondir sept fois avant le grand final. Les autres te trouvent fuyant, toi tu appelles ça avoir de l’élan.", s: "Panique si l’eau est trop calme."},
    {id: "compagnie", e: "🪨", n: "Le Caillou de Compagnie", p: [20,10,60,75,20], tag: "Un prénom, deux yeux collés, aucune exigence.", c: "#E0937F", r: "50% 50% 46% 54%/60% 56% 44% 40%", h: "Une étagère, entre deux plantes",
     d: "Tu demandes très peu à la vie : une étagère, un peu d’attention et quelqu’un qui te parle même quand tu ne réponds pas. Les gens s’attachent à toi sans comprendre pourquoi. C’est ton pouvoir.", s: "A déjà reçu un cadeau d’anniversaire."},
    {id: "menhir", e: "🗿", n: "Le Menhir", p: [65,5,75,15,70], tag: "Planté là depuis 5000 ans. Personne ne sait pourquoi.", c: "#8A9AA3", r: "36% 36% 20% 20%/70% 70% 30% 30%", h: "Un champ breton, vue sur rien",
     d: "Tu ne bouges pas, tu ne t’expliques pas, et pourtant tout le monde tourne autour de toi. Des gens viennent de loin pour t’écouter te taire. Les archéologues hésitent entre stabilité et obstination.", s: "Se lève après deux heures de soirée pour dire « bon »."},
    {id: "montagne", e: "🏔️", n: "La Montagne", p: [55,10,35,30,90], tag: "Impossible de ne pas te voir.", c: "#A7B7C9", r: "50% 50% 12% 12%/90% 90% 10% 10%", h: "À l’horizon, visible depuis l’autoroute",
     d: "Tu occupes l’horizon. Quand tu arrives, la météo de la pièce change. Tu ne cherches pas à impressionner : tu es simplement, objectivement, plus grand que le reste du paysage.", s: "Parle tout le temps de son « point de vue »."},
    {id: "rocher", e: "🪨", n: "Le Gros Rocher du Milieu du Champ", p: [80,10,55,10,55], tag: "Le tracteur a abandonné.", c: "#8C7B6B", r: "42% 58% 50% 50%/52% 48% 52% 48%", h: "Au milieu du champ, évidemment",
     d: "Têtu, solide, parfaitement installé là où personne ne voulait de toi. Les autres te contournent depuis des générations. Tu prends ça pour du respect. C’en est un peu.", s: "A refusé de bouger pour un déménagement."},
    {id: "geode", e: "💎", n: "La Géode", p: [70,15,25,70,35], tag: "Rugueux dehors, brillant dedans.", c: "#B58AE0", r: "55% 45% 52% 48%/48% 54% 46% 52%", h: "Une boutique de minéraux, prix absurde",
     d: "Il faut un bon coup de marteau pour te découvrir, mais l’intérieur vaut le détour. Tu fais semblant d’être un simple caillou, jusqu’à ce que quelqu’un t’ouvre. Là, c’est cristaux et émotions.", s: "Dit « ça va » avec une voix de pierre."},
    {id: "gravier", e: "⚪", n: "Le Gravier (suspect)", p: [30,30,30,30,30], tag: "Tellement nombreux qu’on ne sait plus lequel.", c: "#C9C2B2", r: "50% 50% 50% 50%/50% 50% 50% 50%", h: "Une allée de jardin, parmi un million d’autres",
     d: "Un peu dur, un peu rebondissant, un peu sentimental : tu es la moyenne de tous les cailloux. Soit un sage anonyme, soit un tas de gravier qui a triché au test. L’enquête est ouverte.", s: "Introuvable sur un parking."}
  ];
  // Succès : t(c) reçoit {S: sauvegarde, P: joueurs de la partie [{st, type}], multi: bool}
  function any(c, j) {return c.P.some(function (p) {return p.st[j] >= 90;});}
  var B = [
    {id: "plouf", i: "💦", n: "Premier plouf", d: "Termine ton premier test.", t: function (c) {return c.S.tests >= 1;}},
    {id: "geologue", i: "🔎", n: "Géologue amateur", d: "Découvre 3 types de kayoux.", t: function (c) {return Object.keys(c.S.types).length >= 3;}},
    {id: "cabinet", i: "🏛️", n: "Cabinet de minéraux", d: "Découvre les 7 types.", t: function (c) {return Object.keys(c.S.types).length >= T.length;}},
    {id: "eboulis", i: "⛰️", n: "Éboulement", d: "Fais une partie à 3 joueurs ou plus.", t: function (c) {return c.multi && c.P.length >= 3;}},
    {id: "cairn", i: "🗼", n: "Un cairn, c’est mieux à deux", d: "Obtiens le même kayoux qu’un autre joueur de ta partie.", t: function (c) {return c.multi && c.twin;}},
    {id: "roc", i: "🛡️", n: "Dur à cuire", d: "Atteins 90 % de dureté.", t: function (c) {return any(c, 0);}},
    {id: "ricochet", i: "🥏", n: "Record de ricochets", d: "Atteins 90 % de ricochet.", t: function (c) {return any(c, 1);}},
    {id: "menhirvivant", i: "🧱", n: "Menhir vivant", d: "Atteins 90 % d’immobilité.", t: function (c) {return any(c, 2);}},
    {id: "mousse", i: "🌿", n: "Cœur de mousse", d: "Atteins 90 % de mousse.", t: function (c) {return any(c, 3);}},
    {id: "everest", i: "🏔️", n: "Altitude 8000", d: "Atteins 90 % de poids.", t: function (c) {return any(c, 4);}},
    {id: "suspect", i: "🕵️", n: "Gravier d’honneur", d: "Badge secret : à toi de le trouver.", t: function (c) {return c.P.some(function (p) {return p.type.id === "gravier";});}},
    {id: "volage", i: "🧭", n: "Caillou volage", d: "Reviens en arrière 5 fois (cumulé).", t: function (c) {return c.S.backs >= 5;}},
    {id: "repenti", i: "🎭", n: "Menteur repenti", d: "Change de caillou après un premier test pas très honnête.", t: function (c) {return !!(c.S.mine && c.S.mine.changes >= 1);}},
    {id: "carriere", i: "⛏️", n: "Carrière en activité", d: "Termine 5 tests (cumulé).", t: function (c) {return c.S.tests >= 5;}}
  ];
  return {STATS: STATS, VERDICT: VERDICT, Q: Q, T: T, B: B};
})();
