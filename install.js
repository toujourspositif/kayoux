/* Bouton « Installer l'app » : tout élément avec l'attribut data-install devient un bouton d'installation.
 * - PC / Android (Chrome, Edge) : ouvre la fenêtre d'installation du navigateur.
 * - iPhone / iPad : affiche une petite aide (Partager > Sur l'écran d'accueil).
 * - Déjà installée, ou navigateur incompatible (ex. Firefox PC) : les boutons restent cachés. */
(function () {
  "use strict";
  var root = document.documentElement;
  if (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true) return;
  var ua = navigator.userAgent || "";
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var deferred = null;
  if (isIOS) root.classList.add("can-install");
  window.addEventListener("beforeinstallprompt", function (e) {e.preventDefault(); deferred = e; root.classList.add("can-install");});
  window.addEventListener("appinstalled", function () {deferred = null; root.classList.remove("can-install");});

  function iosHelp() {
    var d = document.getElementById("install-help");
    if (!d) {
      d = document.createElement("dialog"); d.id = "install-help"; d.className = "tpdlg";
      d.innerHTML = '<h2>Installer Kayoux</h2><ol style="margin:0 0 16px;padding-left:20px"><li>Touche le bouton <b>Partager</b> (le carré avec la flèche) dans la barre de Safari.</li><li>Choisis <b>Sur l’écran d’accueil</b>.</li><li>Touche <b>Ajouter</b>.</li></ol><button type="button">Compris</button>';
      d.querySelector("button").addEventListener("click", function () {d.close();});
      d.addEventListener("click", function (e) {if (e.target === d) d.close();});
      document.body.appendChild(d);
    }
    if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-install]");
    if (!b) return;
    if (deferred) {
      var p = deferred; deferred = null; p.prompt();
      p.userChoice.then(function (c) {if (c.outcome === "accepted") root.classList.remove("can-install"); else deferred = p;});
    } else if (isIOS) iosHelp();
  });
})();
