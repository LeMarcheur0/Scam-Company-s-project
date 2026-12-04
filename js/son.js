const SONS = {
    musique: new Audio("155 November_snow-33_tape_leveled.mp3"),
    marche: new Audio("sfxmint-footsteps-wood-05(1) (mp3cut.net).wav"),
    porte: new Audio("creaky_door_hinge.wav")
};

SONS.musique.loop = true;
SONS.musique.volume = 0.4;
SONS.marche.loop = true;

function sonMarche(enMarche) {
    if (enMarche && SONS.marche.paused) {
        SONS.marche.play().catch(() => {});
    } else if (!enMarche && !SONS.marche.paused) {
        SONS.marche.pause();
        SONS.marche.currentTime = 0;
    }
}

function sonPorte() {
    SONS.porte.currentTime = 0;
    SONS.porte.play().catch(() => {});
}

// La musique se lance dès le début, ou à la première action si le navigateur bloque
function lancerMusique() {
    SONS.musique.play().then(() => {
        document.removeEventListener("click", lancerMusique);
        document.removeEventListener("keydown", lancerMusique);
    }).catch(() => {});
}

document.addEventListener("click", lancerMusique);
document.addEventListener("keydown", lancerMusique);
lancerMusique();
