const $ = (id) => document.getElementById(id);
let arrived = false;

// Ajout du musée : on note dans l’onglet que l’intro a été vue (« vol » = vol terminé,
// « 1 » = intro passée), pour ne pas la rejouer à chaque retour sur l’accueil.
function noter(valeur) {
  try {
    sessionStorage.setItem("intro-vue", valeur);
  } catch (e) {
    /* stockage refusé : l’intro reviendra, rien de grave */
  }
}

function arrive(clic) {
  if (arrived) return;
  arrived = true;
  noter(clic ? "1" : "vol");
  const entree = document.body.dataset.entree;
  if (entree) {
    window.location.assign(entree);
    return;
  }
  $("saut").hidden = true;
  $("guide").hidden = true;
  $("arrivee").hidden = false;
  $("arrivee").focus();
}

$("saut").onclick = arrive;
$("credit").onclick = (event) => {
  event.preventDefault();
  $("sources").showModal();
};
$("fermer").onclick = () => $("sources").close();
$("rejouer").onclick = () => location.reload();
