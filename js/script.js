const btnOpen = document.querySelector(".musee");
const btnClose = document.getElementById("closePopup");
const popup = document.getElementById("popupOpen");
const btnSettings = document.getElementById("btnParametre");
const parametre = document.getElementById("parametre");

btnOpen.addEventListener("click", () => {
    popup.showModal();
});

btnClose.addEventListener("click", () => {
    popup.close();
});

btnSettings.addEventListener("click",() =>{
    parametre.showModal();
});

popup.addEventListener("click", (event) => {
    if (event.target === popup) {
        popup.close();
    }
});

function toggleBlurPage(isBlurred) {
    document.body.classList.toggle("popup-ouverte", isBlurred);
}

btnOpen.addEventListener("click", () => {
    toggleBlurPage(true);
});

btnSettings.addEventListener("click",() =>{
    toggleBlurPage(true);
});

popup.addEventListener("close", () => {
    toggleBlurPage(false);
});

parametre.addEventListener("close", () => {
    toggleBlurPage(false);
});

// ---------- Afficher le leaderboard ----------
async function afficherLeaderboard() {
  const reponse = await fetch('php/leaderboard.php');
  const joueurs = await reponse.json();   // tableau d'objets {pseudo, score}

  const tbody = document.getElementById('classement');
  tbody.innerHTML = '';                    // on vide l'ancien tableau

  joueurs.forEach((joueur, i) => {
    const tr = document.createElement('tr');
    for (const valeur of [i + 1, joueur.pseudo, joueur.score]) {
      const td = document.createElement('td');
      td.textContent = valeur;             // textContent = affiché comme du texte, jamais exécuté
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  });
}

// ---------- Enregistrer un score ----------
document.getElementById('envoyer').addEventListener('click', async () => {
  const pseudo = document.getElementById('pseudo').value;
  const score  = 10; //A MODIFIER

  const reponse = await fetch('php/enregistrer.php',{
    method: 'POST',
    body: new URLSearchParams({ pseudo: pseudo, score: score })
  });

  document.getElementById('reponse').textContent = await reponse.text();
  afficherLeaderboard();                   // on rafraîchit le tableau
});

// Au chargement de la page : on affiche directement le classement
afficherLeaderboard();