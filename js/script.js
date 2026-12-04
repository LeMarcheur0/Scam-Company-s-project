const btnOpen = document.getElementById("btnVisite");
const btnSettings = document.getElementById("btnParametre");
const btnLeaderboard = document.getElementById("btnLeaderboard");
const popup = document.getElementById("popupOpen");
const parametre = document.getElementById("parametre");
const leaderboard = document.getElementById("t");

// ---------- Ouvrir / fermer les fenêtres ----------
function ouvrir(dialog) {
    dialog.showModal();
    document.body.classList.add("popup-ouverte");
}

btnOpen.addEventListener("click", () => ouvrir(popup));
btnSettings.addEventListener("click", () => ouvrir(parametre));
btnLeaderboard.addEventListener("click", () => {
    ouvrir(leaderboard);
    afficherLeaderboard();               // classement à jour à chaque ouverture
});

// Tous les boutons X ferment la fenêtre dans laquelle ils se trouvent
document.querySelectorAll(".fermer").forEach((btn) => {
    btn.addEventListener("click", () => btn.closest("dialog").close());
});

document.querySelectorAll("dialog").forEach((dialog) => {
    // "close" part quelle que soit la façon de fermer : X, Échap, clic dehors
    dialog.addEventListener("close", () => {
        document.body.classList.remove("popup-ouverte");
    });

    // Clic sur le fond assombri = fermer.
    // event.target === dialog est vrai AUSSI quand on clique dans une zone vide
    // de la fenêtre, donc on vérifie en plus que le clic est hors du rectangle.
    dialog.addEventListener("click", (event) => {
        if (event.target !== dialog) return;
        const r = dialog.getBoundingClientRect();
        const dedans = event.clientX >= r.left && event.clientX <= r.right
                    && event.clientY >= r.top  && event.clientY <= r.bottom;
        if (!dedans) dialog.close();
    });
});

// ---------- Afficher le leaderboard ----------
async function afficherLeaderboard() {
    const tbody = document.getElementById("classement");
    try {
        const reponse = await fetch("php/leaderboard.php");
        if (!reponse.ok) throw new Error("HTTP " + reponse.status);
        const joueurs = await reponse.json();   // tableau d'objets {pseudo, score}

        tbody.innerHTML = "";                    // on vide l'ancien tableau
        joueurs.forEach((joueur, i) => {
            const tr = document.createElement("tr");
            for (const valeur of [i + 1, joueur.pseudo, joueur.score]) {
                const td = document.createElement("td");
                td.textContent = valeur;         // textContent = affiché comme du texte, jamais exécuté
                tr.appendChild(td);
            }
            tbody.appendChild(tr);
        });
    } catch (erreur) {
        console.error("Leaderboard :", erreur);
        document.getElementById("reponse").textContent = "Impossible de charger le classement.";
    }
}

// ---------- Enregistrer un score ----------
const btnEnvoyer = document.getElementById("envoyer");

btnEnvoyer.addEventListener("click", async () => {
    const pseudo = document.getElementById("pseudo").value.trim();
    const score  = 10; // A MODIFIER
    const zoneReponse = document.getElementById("reponse");

    if (pseudo === "") {
        zoneReponse.textContent = "Entre un pseudo.";
        return;
    }

    btnEnvoyer.disabled = true;               // évite le double envoi en double-cliquant
    try {
        const reponse = await fetch("php/enregistrer.php", {
            method: "POST",
            body: new URLSearchParams({ pseudo: pseudo, score: score })
        });
        zoneReponse.textContent = await reponse.text();
        await afficherLeaderboard();           // on rafraîchit le tableau
    } catch (erreur) {
        console.error("Enregistrement :", erreur);
        zoneReponse.textContent = "Erreur réseau, score non enregistré.";
    } finally {
        btnEnvoyer.disabled = false;
    }
});

// ---------- Slider "Annoyance" ----------
const slider = document.getElementById("sliderSpeechAnnoyance");
const texte = document.getElementById("annoyanceTexte");
const niveaux = ["Faible", "Moyen", "Fort"];

// "input" se déclenche pendant qu'on fait glisser le curseur,
// "change" seulement au moment où on le relâche
slider.addEventListener("input", () => {
    texte.textContent = niveaux[slider.value];
});