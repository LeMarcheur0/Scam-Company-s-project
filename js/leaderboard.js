// ---------- Afficher le leaderboard ----------
async function afficherLeaderboard() {
  const reponse = await fetch('leaderboard.php');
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
  const score  = document.getElementById('score').value;

  const reponse = await fetch('enregistrer.php', {
    method: 'POST',
    body: new URLSearchParams({ pseudo: pseudo, score: score })
  });

  document.getElementById('reponse').textContent = await reponse.text();
  afficherLeaderboard();                   // on rafraîchit le tableau
});

// Au chargement de la page : on affiche directement le classement
afficherLeaderboard();