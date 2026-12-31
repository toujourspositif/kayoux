/* Kayoux · connexion avec le compte Toujours Positif (même compte que Mon dégoût de MMI et Palmarès) */
window.TP = (function () {
  "use strict";
  var SUPABASE_URL = "https://jkqkohhfoqaeszfzykbo.supabase.co";
  var SUPABASE_ANON_KEY = "sb_publishable_wZPckTyWZG-D9gs6HorRKA_snXc1h_O";
  var GAME_SLUG = "kayoux", CONSENT_VERSION = "2026-11-26";
  var LEGAL = "https://toujourspositif.github.io/mondegoutdemmi/";
  var sb = null;
  try {sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);} catch (e) {sb = null;}
  var listeners = [];
  var TP = {sb: sb, user: null, pseudo: null, ready: false, onUser: function (fn) {listeners.push(fn); if (TP.ready) fn(TP.user);}};

  function el(tag, attrs) {
    var n = document.createElement(tag);
    for (var k in (attrs || {})) {if (k === "text") n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]);}
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) n.appendChild(arguments[i]);
    return n;
  }
  TP.toast = function (msg) {var d = el("div", {class: "toast", role: "status", text: msg}); document.getElementById("toasts").appendChild(d); setTimeout(function () {d.remove();}, 4500);};

  var dlg = null, forgotDlg = null, signup = false;
  function $(id) {return document.getElementById(id);}
  function build() {
    if (dlg) return;
    dlg = el("dialog", {class: "tpdlg"});
    dlg.innerHTML =
      '<form id="tpform" novalidate><h2 id="tptitle">Connexion</h2><p class="hint" id="tpnote"></p>' +
      '<div id="tpfp" hidden><label for="tppseudo">Pseudo (2 à 20 caractères)</label><input id="tppseudo" type="text" maxlength="20" autocomplete="nickname"></div>' +
      '<label for="tpemail">Email</label><input id="tpemail" type="email" autocomplete="email">' +
      '<label for="tppass">Mot de passe (6 caractères minimum)</label><input id="tppass" type="password" autocomplete="current-password">' +
      '<button type="button" class="linkbtn" id="tpforgot">Mot de passe oublié ?</button>' +
      '<label class="chk" id="tpfc" hidden><input type="checkbox" id="tpconsent"><span>J’ai 15 ans ou plus et j’accepte la <a href="' + LEGAL + 'confidentialite.html" target="_blank" rel="noopener">politique de confidentialité</a> et les <a href="' + LEGAL + 'cgu.html" target="_blank" rel="noopener">CGU</a>.</span></label>' +
      '<div class="row"><button type="submit" id="tpsubmit">Se connecter</button><button type="button" class="out" id="tpcancel">Annuler</button></div>' +
      '<p class="err" id="tperr" role="alert"></p><button type="button" class="linkbtn" id="tpswap"></button>' +
      '<p class="hint">Un seul compte pour tous les sites Toujours Positif.</p></form>';
    document.body.appendChild(dlg);
        /* Fenêtre mot de passe oublié */
    forgotDlg = el("dialog", {class: "tpdlg"});
    forgotDlg.innerHTML =
      '<form id="tpforgotform" novalidate>' +
      '<h2>Mot de passe oublié</h2>' +
      '<p class="hint">Entre l’adresse email de ton compte. Tu recevras un lien pour choisir un nouveau mot de passe.</p>' +
      '<label for="tpforgotemail">Email</label>' +
      '<input id="tpforgotemail" type="email" autocomplete="email">' +
      '<p class="err" id="tpforgoterr" role="status"></p>' +
      '<div class="row">' +
      '<button type="submit" id="tpforgotsubmit">Envoyer le lien</button>' +
      '<button type="button" class="out" id="tpforgotback">Retour</button>' +
      '</div></form>';

    document.body.appendChild(forgotDlg);

    $("tpforgot").addEventListener("click", function () {
      $("tpforgotemail").value = $("tpemail").value.trim();
      $("tpforgoterr").textContent = "";
      dlg.close();
      forgotDlg.showModal();
    });

    $("tpforgotback").addEventListener("click", function () {
      forgotDlg.close();
      mode(false);
      dlg.showModal();
    });

    $("tpforgotform").addEventListener("submit", async function (ev) {
      ev.preventDefault();

      var email = $("tpforgotemail").value
      .replace(/[\u200B-\u200D\uFEFF]/g, "")
      .trim()
      .toLowerCase();

      var err = $("tpforgoterr");
      console.log("EMAIL LU PAR KAYOUX :", JSON.stringify(email));
      var btn = $("tpforgotsubmit");

      err.textContent = "";

      if (!email || !$("tpforgotemail").checkValidity() ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.log("EMAIL REFUSÉ :", JSON.stringify(email));
  err.textContent = "Entre une adresse email valide.";
  return;
}

      if (!sb) {
        err.textContent = "Service indisponible pour le moment.";
        return;
      }

      btn.disabled = true;

      try {
        var r = await sb.functions.invoke("send-recovery-email", {
          body: {email: email}
        });

        if (r.error || !r.data || !r.data.success) {
          console.error("Erreur récupération :", r.error || r.data);
          err.textContent = "Impossible d’envoyer l’email. Réessaie plus tard.";
          return;
        }

        err.textContent = "Si cette adresse correspond à un compte, un email vient d’être envoyé. Pense à regarder tes spams.";
      } catch (e) {
        console.error(e);
        err.textContent = "Impossible d’envoyer l’email. Réessaie plus tard.";
      } finally {
        btn.disabled = false;
      }
    });
    $("tpcancel").addEventListener("click", function () {dlg.close();});
    $("tpswap").addEventListener("click", function () {mode(!signup);});
    $("tpform").addEventListener("submit", submit);
    dlg.addEventListener("click", function (ev) {if (ev.target === dlg) dlg.close();});
  }
  function mode(s) {
    signup = s;
    $("tptitle").textContent = s ? "Crée ton compte" : "Connexion";
    $("tpsubmit").textContent = s ? "Créer mon compte" : "Se connecter";
    $("tpswap").textContent = s ? "Déjà un compte ? Connecte-toi" : "Pas encore de compte ? Crée-le";
    $("tpfp").hidden = !s;
    $("tpfc").hidden = !s;
    $("tpforgot").hidden = s;
    $("tppass").autocomplete = s ? "new-password" : "current-password";
    $("tperr").textContent = "";
  }
  function frErr(m) {
    m = (m || "").toLowerCase();
    if (m.indexOf("invalid login") > -1) return "Email ou mot de passe incorrect.";
    if (m.indexOf("not confirmed") > -1) return "Confirme d’abord ton email avec le lien reçu.";
    if (m.indexOf("already") > -1) return "Cette adresse est déjà utilisée : connecte-toi avec.";
    if (m.indexOf("rate limit") > -1 || m.indexOf("too many") > -1) return "Trop de tentatives. Patiente un peu.";
    return "Ça n’a pas marché. Réessaie dans un instant.";
  }
  async function submit(ev) {
    ev.preventDefault();
    var err = $("tperr"); err.textContent = "";
    if (!sb) {err.textContent = "Connexion indisponible pour le moment."; return;}
    var email = $("tpemail").value.trim(), pass = $("tppass").value, pseudo = $("tppseudo").value.trim();
    if (!email || pass.length < 6) {err.textContent = "Email et mot de passe (6 caractères minimum) requis."; return;}
    var btn = $("tpsubmit"); btn.disabled = true;
    try {
      if (signup) {
        if (pseudo.length < 2 || pseudo.length > 20) {err.textContent = "Choisis un pseudo de 2 à 20 caractères."; return;}
        var av = await sb.rpc("pseudo_available", {p_pseudo: pseudo});
        if (!av.error && av.data === false) {err.textContent = "Ce pseudo est déjà pris."; return;}
        if (!$("tpconsent").checked) {err.textContent = "Coche la case pour confirmer ton âge et accepter les CGU."; return;}
        var r = await sb.auth.signUp({email: email, password: pass, options: {
          emailRedirectTo: location.origin + location.pathname,
          data: {pseudo: pseudo, consent_at: new Date().toISOString(), consent_version: CONSENT_VERSION, age_min_confirmed: true}}});
        if (r.error) {err.textContent = frErr(r.error.message); return;}
        dlg.close();
        if (!r.data.session) TP.toast("Compte créé ! Clique sur le lien reçu par email, puis connecte-toi.");
      } else {
        var r2 = await sb.auth.signInWithPassword({email: email, password: pass});
        if (r2.error) {err.textContent = frErr(r2.error.message); return;}
        dlg.close();
      }
      $("tppass").value = "";
    } finally {btn.disabled = false;}
  }
  TP.openLogin = function (isSignup, note) {build(); mode(!!isSignup); $("tpnote").textContent = note || ""; dlg.showModal();};
  TP.logout = async function () {if (sb) await sb.auth.signOut();};

  /* Profil créé si besoin (même logique que les autres sites), puis tampon Kayoux */
  async function ensureProfile(user) {
    var r = await sb.from("profiles").select("pseudo").eq("id", user.id).maybeSingle();
    if (r.data) return r.data.pseudo;
    var meta = (user.user_metadata && user.user_metadata.pseudo) || (user.email || "pote").split("@")[0];
    var name = String(meta).slice(0, 20), tries = 0, ins;
    do {
      ins = await sb.from("profiles").insert({id: user.id, pseudo: name}).select("pseudo").single();
      if (ins.error && ins.error.code === "23505") {name = String(meta).slice(0, 15) + Math.floor(Math.random() * 900 + 100); tries++;}
      else break;
    } while (tries < 5);
    return (ins.data && ins.data.pseudo) || name;
  }
  async function setUser(session) {
    var u = session ? session.user : null, changed = (u && u.id) !== (TP.user && TP.user.id);
    TP.user = u; if (!u) TP.pseudo = null;
    if (u && changed) {
      try {TP.pseudo = await ensureProfile(u); await sb.rpc("register_game", {p_slug: GAME_SLUG});} catch (e) { /* hors ligne ou base non à jour : on continue */ }
    }
    TP.ready = true;
    listeners.forEach(function (fn) {try {fn(TP.user);} catch (e) {console.error(e);}});
  }
  if (sb) {
    sb.auth.onAuthStateChange(function (ev, session) {
      if (ev === "INITIAL_SESSION" || ev === "SIGNED_IN" || ev === "SIGNED_OUT" || ev === "USER_UPDATED") setTimeout(function () {setUser(session);}, 0);
    });
  } else {TP.ready = true;}
  return TP;
})();
