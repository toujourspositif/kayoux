(function () {
  "use strict";
  var D = window.KX, LS = "kayoux-v1", app = document.getElementById("app"), G = null;
  var MAX = [0, 0, 0, 0, 0];
  D.Q.forEach(function (q) {for (var j = 0; j < 5; j++) MAX[j] += Math.max.apply(null, q.a.map(function (x) {return x[1][j];}));});

  function h(tag, a) {
    var n = document.createElement(tag);
    for (var k in (a || {})) {
      if (k === "text") n.textContent = a[k];
      else if (k === "on") for (var e in a.on) n.addEventListener(e, a.on[e]);
      else n.setAttribute(k, a[k]);
    }
    for (var i = 2; i < arguments.length; i++) {var c = arguments[i]; if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);}
    return n;
  }
  function blank() {return {tests: 0, types: {}, badges: {}, backs: 0, best: [0, 0, 0, 0, 0], mine: null};}
  function load() {try {return Object.assign(blank(), JSON.parse(localStorage.getItem(LS) || "{}"));} catch (e) {return blank();}}
  var S = load(), SV = null, view = "home", PASSPORT = "https://toujourspositif.github.io/tp/passeport.html";
  function save() {try {localStorage.setItem(LS, JSON.stringify(S));} catch (e) {}}
  function toast(t) {var d = h("div", {class: "toast", role: "status", text: t}); document.getElementById("toasts").appendChild(d); setTimeout(function () {d.remove();}, 4500);}
  function show() {view = "other"; app.textContent = ""; for (var i = 0; i < arguments.length; i++) app.appendChild(arguments[i]); window.scrollTo(0, 0);}

  /* ---------- calcul ---------- */
  function stats(ans) {
    var s = [0, 0, 0, 0, 0];
    ans.forEach(function (a, i) {D.Q[i].a[a][1].forEach(function (v, j) {s[j] += v;});});
    return s.map(function (v, j) {return Math.round(100 * v / MAX[j]);});
  }
  function dist(a, b) {var d = 0; for (var j = 0; j < 5; j++) d += Math.pow(a[j] - b[j], 2); return Math.sqrt(d);}
  function mean(a) {return a.reduce(function (s, v) {return s + v;}, 0) / a.length;}
  function cos(a, b) {var d = 0; for (var j = 0; j < 5; j++) d += a[j] * b[j]; return d / ((Math.hypot.apply(null, a) * Math.hypot.apply(null, b)) || 1);}
  function typeOf(st) {   // profil plat = Gravier ; sinon le type dont la forme de profil ressemble le plus
    var gravier = D.T[D.T.length - 1];
    if (Math.max.apply(null, st) - Math.min.apply(null, st) < 22) return gravier;
    var m = mean(st), c = st.map(function (v) {return v - m;}), best = D.T[0], bs = -9;
    D.T.slice(0, -1).forEach(function (t) {var tm = mean(t.p), s = cos(c, t.p.map(function (v) {return v - tm;})); if (s > bs) {bs = s; best = t;}});
    return best;
  }
  function top(st) {return st.indexOf(Math.max.apply(null, st));}
  function weight(st) {var kg = Math.round(0.05 * Math.pow(10, st[4] / 20)); return kg < 1000 ? Math.max(1, kg) + " kg" : (kg / 1000).toFixed(1).replace(".", ",") + " t";}

  /* ---------- écrans ---------- */
  var LAKE = '<svg viewBox="0 0 520 160" aria-hidden="true"><line class="water" x1="0" y1="120" x2="520" y2="120"/>'
    + '<ellipse class="rip r1" cx="140" cy="122" rx="46" ry="9"/><ellipse class="rip r2" cx="262" cy="122" rx="40" ry="8"/><ellipse class="rip r3" cx="360" cy="122" rx="34" ry="7"/><ellipse class="rip r4" cx="432" cy="122" rx="30" ry="6"/>'
    + '<ellipse class="stone" cx="0" cy="0" rx="14" ry="6"/></svg>';
  function home() {
    G = null; drawHome(); view = "home";
  }
  function drawHome() {
    var lake = h("div", {class: "lake"}); lake.innerHTML = LAKE;
    show(h("section", {class: "hero"}, lake,
      h("h1", {text: "Quel kayoux es‑tu vraiment ?"}),
      h("p", {text: "Galet à ricochets, menhir, caillou de compagnie ou montagne ? Neuf questions, zéro science et une vérité minérale. Fais le test seul, ou à plusieurs en te passant le téléphone, pour savoir qui est le plus gros caillou du groupe."}),
      h("div", {class: "cta"},
        h("button", {text: "Je passe le test", on: {click: function () {start(false);}}}),
        mineNow() ? h("button", {class: "ghost", text: "Mon caillou " + mineNow().t.e, on: {click: myRock}}) : null,
        h("button", {class: "ghost", text: "À plusieurs", on: {click: setup}}),
        h("button", {class: "ghost", text: "Ma collection", on: {click: trophies}}),
        h("button", {class: "ghost", "data-install": "", text: "Installer l’app"}))));
  }
  function setup() {
    var names = [TP.user && TP.pseudo ? TP.pseudo : "", ""], list = h("ul", {class: "plist"});
    var mine = h("input", {type: "checkbox"}); mine.checked = true;
    var mineRow = TP.user ? h("label", {class: "chk", style: "color:var(--mut)"}, mine, h("span", {text: "Le joueur 1, c’est moi : j’enregistre mon résultat sur mon passeport."})) : null;
    function draw() {
      list.textContent = "";
      names.forEach(function (n, i) {
        var inp = h("input", {type: "text", maxlength: "16", placeholder: "Prénom du joueur " + (i + 1), "aria-label": "Prénom du joueur " + (i + 1), value: n});
        inp.addEventListener("input", function () {names[i] = inp.value;});
        var li = h("li", {}, inp);
        if (names.length > 2) li.appendChild(h("button", {class: "out sm", type: "button", "aria-label": "Retirer ce joueur", text: "✕", on: {click: function () {names.splice(i, 1); draw();}}}));
        list.appendChild(li);
      });
      add.hidden = names.length >= 8;
    }
    var add = h("button", {class: "out sm", type: "button", text: "+ Ajouter un joueur", on: {click: function () {names.push(""); draw();}}});
    var err = h("p", {class: "hint", role: "alert"});
    var go = h("button", {text: "Lancer la partie", on: {click: function () {
      var clean = names.map(function (n, i) {return n.trim() || "Joueur " + (i + 1);});
      if (new Set(clean.map(function (n) {return n.toLowerCase();})).size < clean.length) {err.textContent = "Chaque joueur a besoin d’un prénom différent."; return;}
      start(true, clean, TP.user && mine.checked ? 0 : -1);
    }}});
    draw();
    show(h("section", {class: "card"}, h("h2", {text: "Plusieurs kayoux, un seul téléphone"}),
      h("p", {class: "hint", text: "2 à 8 joueurs. Chacun répond à son tour sans regarder les autres. Le comparatif arrive à la fin."}),
      list, add, mineRow, err, h("div", {class: "row"}, go, h("button", {class: "out", text: "Retour", on: {click: home}}))));
  }
  function start(multi, names, owner, adopt) {
    G = {adopt: !!adopt && !multi, multi: multi, players: (names || [TP.pseudo || "Toi"]).map(function (n) {return {name: n, ans: []};}), pi: 0, backs: 0, owner: multi ? (owner == null ? -1 : owner) : (TP.user ? 0 : -1)};
    multi ? pass() : quiz();
  }
  function pass() {
    var p = G.players[G.pi];
    show(h("section", {class: "card"}, h("h2", {text: "Joueur " + (G.pi + 1) + " sur " + G.players.length}),
      h("p", {class: "q", text: "Passe le téléphone à " + p.name + "."}),
      h("p", {class: "hint", text: "Les autres, regardez ailleurs. Un caillou, par exemple."}),
      h("div", {class: "row"}, h("button", {text: "C’est moi, " + p.name, on: {click: quiz}}))));
  }
  function quiz() {
    var p = G.players[G.pi], qi = p.ans.length, q = D.Q[qi];
    var prog = h("div", {class: "prog", role: "img", "aria-label": "Question " + (qi + 1) + " sur " + D.Q.length});
    D.Q.forEach(function (_, i) {prog.appendChild(h("i", {class: i <= qi ? "d" : ""}));});
    var ans = h("div", {class: "ans"});
    q.a.forEach(function (a, i) {ans.appendChild(h("button", {text: a[0], on: {click: function () {p.ans.push(i); p.ans.length === D.Q.length ? finishPlayer() : quiz();}}}));});
    var back = h("button", {class: "out sm", text: "← Revenir", on: {click: function () {p.ans.pop(); S.backs++; G.backs++; save(); quiz();}}});
    back.hidden = qi === 0;
    show(h("section", {class: "card"}, prog, G.multi ? h("div", {class: "who", text: p.name}) : null, h("h2", {class: "q", text: q.q}), ans, h("div", {class: "row"}, back)));
  }
  function finishPlayer() {
    var p = G.players[G.pi];
    p.st = stats(p.ans); p.type = typeOf(p.st);
    if (G.multi && G.pi < G.players.length - 1) {G.pi++; pass(); return;}
    finishGame();
  }
  function finishGame() {
    G.players.forEach(function (p) {
      S.tests++; S.types[p.type.id] = (S.types[p.type.id] || 0) + 1;
      p.st.forEach(function (v, j) {if (v > S.best[j]) S.best[j] = v;});
    });
    var P = G.players, me = G.owner >= 0 ? P[G.owner] : null;
    var twin = me ? P.some(function (p, i) {return i !== G.owner && p.type.id === me.type.id;})
      : P.some(function (p, i) {return P.some(function (q, k) {return k < i && q.type.id === p.type.id;});});
    var mineP = G.multi ? (G.owner >= 0 ? P[G.owner] : null) : P[0], firstRock = false;
    if (mineP && (!S.mine || G.adopt)) {firstRock = !S.mine; setMineLocal(mineP, !!G.adopt);}
    if (firstRock) setTimeout(function () {toast("🪨 Premier test : « " + mineP.type.n + " » est ton caillou. Tu pourras en changer dans « Mon caillou ».");}, 400);
    else if (G.adopt && mineP) setTimeout(function () {toast("Nouveau caillou adopté : " + mineP.type.n + ".");}, 400);
    var ctx = {S: S, P: P, multi: G.multi, twin: twin}, fresh = [];
    D.B.forEach(function (b) {if (!S.badges[b.id] && b.t(ctx)) {S.badges[b.id] = new Date().toISOString(); fresh.push(b);}});
    save();
    if (G.multi) compare(); else single(P[0]);
    if (me && TP.sb && TP.user) saveRemote(me, twin, fresh); else notifyLocal(fresh);
  }
  function notifyLocal(list) {list.forEach(function (b, i) {setTimeout(function () {toast(b.i + " Succès : " + b.n);}, 700 + i * 900);});}
  async function saveRemote(me, twin, fresh) {
    var adopt = !!G.adopt;
    var r = await TP.sb.rpc("kayoux_save", {p_type: me.type.id, p_stats: me.st, p_multi: G.multi, p_players: G.players.length, p_twin: twin, p_backs: Math.min(G.backs, 100)});
    if (r.error || !r.data) {
      toast(String(r.error && r.error.message).indexOf("too_many_saves") > -1 ? "Tu as déjà enregistré beaucoup de tests aujourd’hui : réessaie demain." : "Résultat non enregistré sur ton passeport. Il reste visible ici.");
      notifyLocal(fresh); return;
    }
    toast("Résultat ajouté à ton passeport.");
    var ad = await TP.sb.rpc("kayoux_adopt", {p_type: me.type.id, p_stats: me.st, p_replace: adopt});   // caillou d'origine / nouveau caillou
    var got = (r.data.unlocked || []).concat(ad.data && ad.data.unlocked ? ad.data.unlocked : []).map(function (id) {return D.B.filter(function (b) {return "kayoux_" + b.id === id;})[0];}).filter(Boolean);
    got.forEach(function (b, i) {setTimeout(function () {toast(b.i + " Succès : " + b.n);}, 1600 + i * 900);});
    refreshRemote();
  }
  async function refreshRemote() {
    SV = null;
    if (!TP.sb || !TP.user) return;
    var r = await TP.sb.from("kayoux_results").select("type_id,stats,backs").limit(1000);
    if (r.error) return;
    var v = blank(); v.tests = r.data.length; v.cat = {};
    r.data.forEach(function (x) {v.types[x.type_id] = (v.types[x.type_id] || 0) + 1; v.backs += x.backs; (x.stats || []).forEach(function (n, j) {if (n > v.best[j]) v.best[j] = n;});});
    var c = await TP.sb.rpc("badge_catalog");
    if (!c.error && Array.isArray(c.data)) c.data.forEach(function (b) {if (b.game_slug === "kayoux") v.cat[b.id.replace("kayoux_", "")] = b;});
    var mr = await TP.sb.from("kayoux_mine").select("type_id,stats,first_type_id,changes,chosen_at").maybeSingle();
    v.mine = null; v.mineOff = !!mr.error;
    if (mr.data) v.mine = {id: mr.data.type_id, st: mr.data.stats, first: mr.data.first_type_id, changes: mr.data.changes, at: mr.data.chosen_at};
    SV = v;
  }
  /* ---------- mon caillou : celui du premier test, modifiable ---------- */
  function mineNow() {
    var m = TP.user ? ((SV && SV.mine) || (SV && SV.mineOff ? S.mine : null)) : S.mine;
    if (!m) return null;
    var t = D.T.filter(function (x) {return x.id === m.id;})[0];
    return t ? {t: t, st: m.st, first: m.first, changes: m.changes || 0, at: m.at} : null;
  }
  function setMineLocal(p, replace) {
    var old = S.mine, changed = !!old && old.id !== p.type.id;
    S.mine = {id: p.type.id, st: p.st, first: old ? (old.first || old.id) : p.type.id, changes: (old ? old.changes || 0 : 0) + (replace && changed ? 1 : 0), at: new Date().toISOString()};
    save(); return changed;
  }
  async function adoptRock(p) {
    var changed = setMineLocal(p, true), ids = [];
    if (TP.user && TP.sb) {
      var r = await TP.sb.rpc("kayoux_adopt", {p_type: p.type.id, p_stats: p.st, p_replace: true});
      if (r.data && r.data.unlocked) ids = r.data.unlocked;
      await refreshRemote();
    }
    var b = D.B.filter(function (x) {return x.id === "repenti";})[0];
    if (changed && b && !(TP.user && TP.sb)) {if (!S.badges.repenti) {S.badges.repenti = new Date().toISOString(); save(); notifyLocal([b]);}}
    else ids.forEach(function (id, i) {if (id === "kayoux_repenti" && b) setTimeout(function () {toast(b.i + " Succès : " + b.n);}, 900 + i * 900);});
    toast("Tu es maintenant " + p.type.n + ".");
    myRock();
  }
  function myRock() {
    var m = mineNow(); if (!m) {home(); return;}
    var first = m.first && m.first !== m.t.id ? D.T.filter(function (x) {return x.id === m.first;})[0] : null;
    var p = {name: TP.pseudo || "Toi", type: m.t, st: m.st};
    show(card(p), h("section", {class: "card"}, h("h2", {text: "Ton caillou"}),
      h("p", {class: "hint", text: first ? "Ton caillou d’origine était « " + first.n + " ». Tu en as changé " + m.changes + (m.changes > 1 ? " fois." : " fois.") : "C’est le caillou de ton tout premier test. Il te suit partout, jusque dans ton passeport. Montre-le à tes potes."}),
      h("div", {class: "row"}, shareBtn("Mon caillou : " + m.t.n + ". " + m.t.tag, "dark"),
        h("button", {class: "out", text: "Changer de caillou", on: {click: function () {if (confirm("Pas tout à fait honnête la première fois ? Refais le test : ton nouveau résultat deviendra ton caillou.")) start(false, null, null, true);}}}),
        h("button", {class: "out", text: "Accueil", on: {click: home}}))));
  }

  /* ---------- résultats ---------- */
  function bars(st) {
    var box = h("div", {class: "bars"});
    D.STATS.forEach(function (s, j) {
      var fill = h("i", {style: "--c:" + s.c});
      box.appendChild(h("div", {class: "bar"}, h("span", {text: s.l}), h("div", {class: "t", role: "img", "aria-label": s.l + " " + st[j] + " %"}, fill), h("span", {text: st[j] + " %"})));
      setTimeout(function () {fill.style.width = st[j] + "%";}, 80 + j * 90);
    });
    return box;
  }
  function card(p) {
    var t = p.type, st = p.st;
    return h("section", {class: "card"},
      h("div", {class: "spec"},
        h("div", {class: "blob", style: "background:" + t.c + ";border-radius:" + t.r, "aria-hidden": "true", text: t.e}),
        h("div", {}, h("h2", {text: p.name + " est…"}), h("h3", {text: t.n}), h("p", {class: "tag", text: t.tag}))),
      h("ul", {class: "facts"},
        h("li", {}, "Ricochets au lancer : ", h("b", {text: String(Math.round(st[1] * 0.12))})),
        h("li", {}, "Poids estimé : ", h("b", {text: weight(st)})),
        h("li", {}, "Âge estimé : ", h("b", {text: Math.round((st[0] + st[2]) * 2.5) + " millions d’années"})),
        h("li", {}, "Habitat : ", h("b", {text: t.h}))),
      h("p", {class: "desc", text: t.d}), bars(st),
      h("p", {class: "verdict", text: D.VERDICT[top(st)]}), h("p", {class: "sign", text: "Signe particulier : " + t.s}));
  }
  function shareBtn(text, cls) {
    return h("button", {class: cls || "ghost", text: "Partager", on: {click: function () {
      var msg = text + " " + location.href;
      if (navigator.share) navigator.share({text: msg}).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(msg).then(function () {toast("Texte copié.");});
    }}});
  }
  function single(p) {
    show(card(p), h("div", {class: "row"},
      h("button", {text: "Refaire le test", on: {click: function () {start(false);}}}),
      shareBtn("Je suis " + p.type.n + " : " + p.type.tag),
      (mineNow() && !G.adopt && mineNow().t.id !== p.type.id) ? h("button", {text: "Adopter ce caillou", on: {click: function () {adoptRock(p);}}}) : null,
      mineNow() ? h("button", {class: "ghost", text: "Mon caillou", on: {click: myRock}}) : null,
      h("button", {class: "ghost", text: "À plusieurs", on: {click: setup}}),
      h("button", {class: "ghost", text: "Ma collection", on: {click: trophies}})));
  }
  /* ---------- comparatif de groupe : toile d'araignée + compatibilités ---------- */
  var NS = "http://www.w3.org/2000/svg", COL = ["#1AA6A6", "#D9694F", "#7B9A1F", "#8A4FD1", "#2E6FA8", "#C99A1B", "#C94F8E", "#5B6E78"];
  function sv(tag, a) {
    var n = document.createElementNS(NS, tag);
    for (var k in (a || {})) n.setAttribute(k, a[k]);
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) n.appendChild(arguments[i]);
    return n;
  }
  function radar(P) {
    var cx = 210, cy = 170, R = 116, N = 5;
    var mx = Math.max.apply(null, [].concat.apply([], P.map(function (p) {return p.st;}))), top = Math.max(40, Math.ceil(mx / 10) * 10);   // le bord de la toile s'adapte au score le plus haut du groupe
    function ang(j) {return -Math.PI / 2 + j * 2 * Math.PI / N;}
    function pt(j, v) {return [cx + R * v / top * Math.cos(ang(j)), cy + R * v / top * Math.sin(ang(j))];}
    function poly(v) {return v.map(function (x, j) {return pt(j, x).map(function (c) {return c.toFixed(1);}).join(",");}).join(" ");}
    var desc = P.map(function (p) {return p.name + " : " + D.STATS.map(function (s, j) {return s.l + " " + p.st[j] + " %";}).join(", ");}).join(". ");
    var svg = sv("svg", {viewBox: "34 6 364 328", class: "radar", role: "img", "aria-label": "Toile d’araignée des stats. " + desc});
    [1, 2, 3, 4].forEach(function (k) {var l = top * k / 4; svg.appendChild(sv("polygon", {points: poly([l, l, l, l, l]), class: "ring"}));});
    D.STATS.forEach(function (s, j) {
      var e = pt(j, top), c = Math.cos(ang(j)), si = Math.sin(ang(j)), t = sv("text", {x: (cx + (R + 14) * c).toFixed(1), y: (cy + (R + 14) * si + (si > 0.5 ? 12 : si < -0.5 ? -3 : 5)).toFixed(1), class: "alab", "text-anchor": c > 0.3 ? "start" : c < -0.3 ? "end" : "middle"});
      t.textContent = s.l;
      svg.appendChild(sv("line", {x1: cx, y1: cy, x2: e[0].toFixed(1), y2: e[1].toFixed(1), class: "spoke"})); svg.appendChild(t);
    });
    P.forEach(function (p, i) {
      var g = sv("g", {class: "pl", "data-i": i, style: "transform-origin:" + cx + "px " + cy + "px;animation-delay:" + (i * 0.12) + "s"}), c = COL[i % COL.length];
      g.appendChild(sv("polygon", {points: poly(p.st), fill: c, "fill-opacity": ".16", stroke: c, "stroke-width": "2.5", "stroke-linejoin": "round"}));
      p.st.forEach(function (v, j) {var q = pt(j, v); g.appendChild(sv("circle", {cx: q[0].toFixed(1), cy: q[1].toFixed(1), r: "3.6", fill: c}));});
      svg.appendChild(g);
    });
    var legend = h("div", {class: "legend"});
    P.forEach(function (p, i) {
      var b = h("button", {type: "button", class: "leg", "aria-pressed": "true", style: "--c:" + COL[i % COL.length]}, h("i"), p.type.e + " " + p.name);
      b.addEventListener("click", function () {
        var off = b.getAttribute("aria-pressed") === "true";
        b.setAttribute("aria-pressed", off ? "false" : "true"); b.classList.toggle("off", off);
        svg.querySelector('g[data-i="' + i + '"]').style.display = off ? "none" : "";
      });
      legend.appendChild(b);
    });
    return h("div", {}, svg, h("p", {class: "hint cap", text: "Le bord extérieur de la toile correspond à " + top + " %."}), legend);
  }
  function compat(a, b) {return Math.max(0, Math.min(100, Math.round(100 * (1 - dist(a.st, b.st) / 190))));}
  function compatLabel(p) {return p >= 85 ? "Cairn parfait" : p >= 70 ? "Bonne entente" : p >= 55 ? "Ça s’empile (presque)" : p >= 40 ? "Tension minérale" : "Avalanche en vue";}
  function duos(P) {
    var pairs = [];
    for (var i = 0; i < P.length; i++) for (var k = i + 1; k < P.length; k++) pairs.push({a: i, b: k, pct: compat(P[i], P[k])});
    pairs.sort(function (x, y) {return y.pct - x.pct;});
    function row(pr, idx) {
      var tag = pairs.length >= 3 ? (idx === 0 ? "Meilleur duo · " : idx === pairs.length - 1 ? "Duo explosif · " : "") : "";
      return h("div", {class: "duo"},
        h("div", {class: "duo-top"},
          h("span", {class: "duo-n"}, h("i", {class: "dot", style: "background:" + COL[pr.a % COL.length]}), P[pr.a].name, " × ", h("i", {class: "dot", style: "background:" + COL[pr.b % COL.length]}), P[pr.b].name),
          h("b", {class: "duo-p", text: pr.pct + " %"})),
        h("div", {class: "duo-bar", role: "img", "aria-label": "Compatibilité " + pr.pct + " %"}, h("i", {style: "width:" + pr.pct + "%"})),
        h("small", {text: tag + compatLabel(pr.pct)}));
    }
    var box = h("div", {});
    pairs.slice(0, 6).forEach(function (pr, idx) {box.appendChild(row(pr, idx));});
    if (pairs.length > 6) {
      var more = h("details", {class: "more"}, h("summary", {text: "Voir les " + (pairs.length - 6) + " autres duos"}));
      pairs.slice(6).forEach(function (pr, idx) {more.appendChild(row(pr, idx + 6));});
      box.appendChild(more);
    }
    return {el: box, best: pairs[0]};
  }
  function compare() {
    var P = G.players, dd = duos(P);
    var list = P.map(function (p) {return h("details", {class: "pl"}, h("summary", {text: p.type.e + " " + p.name + " : " + p.type.n}), card(p));});
    var summary = P.map(function (p) {return p.name + " = " + p.type.n;}).join(", ");
    var bestTxt = " Meilleur duo : " + P[dd.best.a].name + " × " + P[dd.best.b].name + " (" + dd.best.pct + " %).";
    show(h("section", {class: "card"}, h("h2", {text: "La toile du groupe"}),
      h("p", {class: "hint", text: "Chaque couleur est un joueur. Touche un nom pour l’afficher ou le masquer."}), radar(P)),
      h("section", {class: "card"}, h("h2", {text: "Compatibilité entre kayoux"}),
        h("p", {class: "hint", text: "Plus les profils se ressemblent, plus ils s’empilent bien."}), dd.el),
      h("h2", {class: "sub", text: "Les fiches de chaque caillou"}),
      h.apply(null, ["section", {}].concat(list)),
      h("div", {class: "row"}, h("button", {text: "Rejouer", on: {click: function () {start(true, P.map(function (p) {return p.name;}), G.owner);}}}),
        shareBtn("Notre carrière : " + summary + "." + bestTxt),
        h("button", {class: "ghost", text: "Ma collection", on: {click: trophies}}),
        h("button", {class: "ghost", text: "Accueil", on: {click: home}})));
  }
  function trophies() {
    if (TP.user && TP.sb) refreshRemote().then(drawTrophies); else drawTrophies();
  }
  function drawTrophies() {
    var mm = mineNow(), mineLine = mm ? h("p", {class: "hint"}, "Ton caillou : ", h("b", {text: mm.t.e + " " + mm.t.n}), " ", h("button", {class: "out sm", text: "Voir", on: {click: myRock}})) : null;
    var V = TP.user && SV ? SV : S, got = TP.user && SV ? Object.keys(SV.cat).filter(function (k) {return SV.cat[k].unlocked_at;}).length : Object.keys(S.badges).length, grid = h("div", {class: "badges"}), coll = h("div", {class: "coll"});
    D.B.forEach(function (b) {
      var on = TP.user && SV ? !!(SV.cat[b.id] && SV.cat[b.id].unlocked_at) : !!S.badges[b.id];
      grid.appendChild(h("div", {class: "badge" + (on ? "" : " lock")}, h("div", {class: "i", text: b.i}), h("b", {text: b.n}), h("small", {text: on ? "Obtenu" + (TP.user && SV && SV.cat[b.id] ? " · " + SV.cat[b.id].holders + " détenteur" + (SV.cat[b.id].holders > 1 ? "s" : "") : "") : b.d})));
    });
    D.T.forEach(function (t) {coll.appendChild(h("span", {class: (V.types[t.id] ? "" : "no") + (mm && mm.t.id === t.id ? " mine" : ""), title: mm && mm.t.id === t.id ? "Ton caillou : " + t.n : V.types[t.id] ? t.n : "À découvrir", text: t.e}));});
    var rec = D.STATS.map(function (s, j) {return s.l + " " + V.best[j] + " %";}).join(" · ");
    show(h("section", {class: "card"}, h("h2", {text: "Mes succès : " + got + " / " + D.B.length}),
      h("p", {class: "hint", text: TP.user ? "Enregistrés sur ton passeport Toujours Positif." : "Gardés sur cet appareil. Connecte-toi pour les ajouter à ton passeport Toujours Positif."}), grid),
      h("section", {class: "card"}, h("h2", {text: "Ma collection de kayoux"}), h("p", {class: "hint", text: Object.keys(V.types).length + " / " + D.T.length + " types découverts"}), mineLine, coll,
        h("h2", {style: "margin-top:20px", text: "Mes records"}), h("p", {class: "hint", text: V.tests ? rec : "Aucun record pour l’instant."})),
      h("div", {class: "row"}, h("button", {text: "Accueil", on: {click: home}})));
  }
  function renderAcct() {
    var box = document.getElementById("acctbar"); box.textContent = "";
    if (TP.user) {
      box.appendChild(h("a", {class: "btn ghost sm", href: PASSPORT, text: TP.pseudo ? TP.pseudo + " · passeport" : "Mon passeport"}));
      box.appendChild(h("button", {class: "ghost sm", text: "Déconnexion", on: {click: TP.logout}}));
    } else box.appendChild(h("button", {class: "ghost sm", text: "Se connecter", on: {click: function () {TP.openLogin(false, "");}}}));
  }
  TP.onUser(function () {renderAcct(); refreshRemote().then(function () {if (view === "home") {if (pendingGo === "caillou" && mineNow()) {pendingGo = ""; myRock();} else home();}});});
  document.getElementById("home").addEventListener("click", function (e) {e.preventDefault(); home();});
  var pendingGo = new URLSearchParams(location.search).get("a") || "";   // raccourcis de l'appli installée
  home();
  if (pendingGo === "multi") {pendingGo = ""; setup();} else if (pendingGo === "caillou" && mineNow()) {pendingGo = ""; myRock();}
})();
