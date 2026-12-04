// Affichage des bulles de dialogue.
//
// DialoguesBot(message) affiche UNE bulle et renvoie une Promise qui se termine
// quand le joueur appuie sur Espace / Entrée / E (ou clique sur la bulle).
// C'est ce qui permet d'écrire, dans action.js :
//
//     await DialoguesBot("Nanya : bonjour");
//     await DialoguesBot("Corentin : salut");
//
// et d'avoir les répliques l'une APRÈS l'autre au lieu de toutes d'un coup.

// ---------- Qui parle -> son portrait ----------
// Chemins relatifs à la PAGE (index.html), pas à ce fichier.
const PORTRAITS = {
    "Nanya": "media/.png/droneBase.png",
    "Corentin": "media/.png/droneBase.png",   // TODO : portrait de Corentin
    "Hervé": "media/.png/droneBase.png"       // TODO : portrait d'Hervé
};
const PORTRAIT_DEFAUT = "media/.png/droneBase.png";

// Touches qui font passer à la bulle suivante
const TOUCHES_SUITE = ["Space", "Enter", "NumpadEnter", "KeyE"];

// Nombre de bulles affichées en ce moment (0 = aucun dialogue en cours).
// player.js s'en sert pour figer le jeu pendant une réplique.
let bullesOuvertes = 0;

function dialogueActif() {
    return bullesOuvertes > 0;
}

// "Nanya : bonjour" -> { nom: "Nanya", texte: "bonjour" }
// "bonjour"         -> { nom: "", texte: "bonjour" }
function separerLocuteur(message) {
    const separation = message.indexOf(" : ");
    if (separation === -1) {
        return { nom: "", texte: message };
    }
    const nom = message.slice(0, separation);
    // Garde-fou : un " : " au milieu d'une phrase n'est pas un nom de personnage
    if (nom.length > 20 || /[.!?]/.test(nom)) {
        return { nom: "", texte: message };
    }
    return { nom, texte: message.slice(separation + 3) };
}

// Une <dialog> ouverte en modal est dessinée AU-DESSUS du reste de la page.
// Une bulle ajoutée au <body> passerait donc derrière le fond assombri :
// il faut l'ajouter dans la fenêtre ouverte.
function conteneurBulle() {
    return document.querySelector("dialog[open]") || document.body;
}

function injecterStyleBulle() {
    if (document.getElementById("dialogues-style")) {
        return;
    }
    const style = document.createElement("style");
    style.id = "dialogues-style";
    style.textContent = `
    @font-face {
        font-family: "Pixelify";
        src: url("font/Pixelify.woff2") format("woff2");
    }

    .bubble {
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        width: 90vw;
        z-index: 10;

        display: flex;
        align-items: center;
        gap: 20px;
    }

    .bubble-image {
        width: 10vw;
        aspect-ratio: 1 / 1;
        border: 5px solid pink;
        object-fit: cover;
        background: white;
    }

    .bubble-corps {
        flex: 1;
        box-sizing: border-box;
        background: white;
        font-family: "Pixelify", sans-serif;
        border: 2px solid black;
        border-radius: 8px;
        padding: 6px 10px;
        cursor: pointer;
    }

    .bubble-nom {
        font-weight: bold;
        margin: 0 0 4px 0;
        font-size: 20px;
    }

    .bubble-text {
        text-align: left;
        margin: 0;
        min-height: 10vw;
        max-height: 30vw;
        overflow-y: auto;
        font-size: 28px;
    }

    .bubble-suite {
        text-align: right;
        font-size: 16px;
        opacity: 0.6;
        margin: 4px 0 0 0;
    }
    `;
    document.head.appendChild(style);
}

// message : "Nom : texte" ou juste "texte"
// image   : facultatif, pour forcer un portrait (sinon choisi d'après le nom)
// parent  : facultatif, élément où insérer la bulle (sinon la fenêtre ouverte)
function DialoguesBot(message, image, parent) {
    injecterStyleBulle();

    const { nom, texte } = separerLocuteur(message);
    // parent peut être une chaîne par erreur : on vérifie que c'est bien un élément
    const conteneur = parent && parent.appendChild ? parent : conteneurBulle();

    const bubble = document.createElement("div");
    bubble.className = "bubble";

    const bubbleImage = document.createElement("img");
    bubbleImage.className = "bubble-image";
    bubbleImage.src = image || PORTRAITS[nom] || PORTRAIT_DEFAUT;
    bubbleImage.alt = nom;

    const corps = document.createElement("div");
    corps.className = "bubble-corps";

    if (nom) {
        const bubbleNom = document.createElement("p");
        bubbleNom.className = "bubble-nom";
        bubbleNom.textContent = nom;
        corps.appendChild(bubbleNom);
    }

    const bubbleText = document.createElement("p");
    bubbleText.className = "bubble-text";
    bubbleText.textContent = texte;
    corps.appendChild(bubbleText);

    const suite = document.createElement("p");
    suite.className = "bubble-suite";
    suite.textContent = "[Espace] suite";
    corps.appendChild(suite);

    bubble.append(bubbleImage, corps);
    conteneur.appendChild(bubble);
    bullesOuvertes++;

    return new Promise((resolve) => {
        function fermer() {
            // En capture sur window : il faut retirer l'écouteur de la même façon
            window.removeEventListener("keydown", surTouche, true);
            bubble.removeEventListener("click", fermer);
            bubble.remove();
            bullesOuvertes--;
            resolve();
        }

        function surTouche(event) {
            // event.repeat : une touche maintenue enfoncée ne doit pas
            // faire défiler tout le dialogue d'un coup
            if (event.repeat || !TOUCHES_SUITE.includes(event.code)) {
                return;
            }
            event.preventDefault();
            // Écouteur en CAPTURE sur window : il passe avant celui du jeu,
            // et stopPropagation empêche la touche de faire sauter le joueur.
            event.stopPropagation();
            fermer();
        }

        window.addEventListener("keydown", surTouche, true);
        bubble.addEventListener("click", fermer);
    });
}