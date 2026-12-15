/* Pont avec le passeport Toujours Positif.
 * Tant que les tables Supabase du jeu ne sont pas créées, laisse ENABLE_PASSPORT à false :
 * le site fonctionne alors à 100 % en local (succès et stats gardés dans le navigateur). */
window.TP = (function () {
  "use strict";
  var ENABLE_PASSPORT = false;
  var SUPABASE_URL = "https://jkqkohhfoqaeszfzykbo.supabase.co";
  var SUPABASE_ANON_KEY = "sb_publishable_wZPckTyWZG-D9gs6HorRKA_snXc1h_O";
  var GAME_SLUG = "kayoux";
  var TP = {sb: null, user: null, enabled: ENABLE_PASSPORT, sync: function () {}};
  var acct = document.getElementById("acct");
  if (!ENABLE_PASSPORT) {
    if (acct) acct.textContent = "Tes succès sont gardés sur cet appareil. Connexion au passeport bientôt.";
    return TP;
  }
  try {TP.sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);} catch (e) {}
  if (TP.sb) TP.sb.auth.onAuthStateChange(function (ev, session) {
    TP.user = session ? session.user : null;
    if (acct) acct.textContent = TP.user ? "Connecté au passeport Toujours Positif." : "Tes succès sont gardés sur cet appareil.";
    if (TP.user) setTimeout(function () {TP.sb.rpc("register_game", {p_slug: GAME_SLUG}).then(function () {}, function () {});}, 0);
  });
  /* À brancher quand la base sera prête : envoyer succès et records au passeport. */
  return TP;
})();
