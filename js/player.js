
const tailleJoueur = 40;  
const vitesse = 400;       
const hauteurSaut = 200;  
const dureeMontee = 0.35; 


const gravite = 2 * hauteurSaut / (dureeMontee * dureeMontee);
const impulsion = 2 * hauteurSaut / dureeMontee;
const piece = document.getElementById("popupOpen");

const joueur = document.createElement("div");
joueur.style.position = "absolute";
joueur.style.bottom = "0px";
joueur.style.width = tailleJoueur + "px";
joueur.style.height = tailleJoueur + "px";
joueur.style.background = "red";
piece.appendChild(joueur);


let positionX = 0;        
let positionY = 0;        
let vitesseVerticale = 0; 
let auSol = true;

const touches = {
  gauche: false,
  droite: false
};


window.addEventListener("keydown", evenement => {
  if (evenement.code === "ArrowLeft")  touches.gauche = true;
  if (evenement.code === "ArrowRight") touches.droite = true;


  if (evenement.code === "ArrowUp" && auSol && !evenement.repeat) {
    vitesseVerticale = impulsion;
    auSol = false;
  }
});

window.addEventListener("keyup", evenement => {
  if (evenement.code === "ArrowLeft")  touches.gauche = false;
  if (evenement.code === "ArrowRight") touches.droite = false;
});


function limiter(valeur, minimum, maximum) {
  return Math.max(minimum, Math.min(valeur, maximum));
}


let tempsPrecedent = performance.now();

function boucle(tempsActuel) {
  const ecartTemps = (tempsActuel - tempsPrecedent) / 1000; 
  tempsPrecedent = tempsActuel;


  const largeurFenetre = piece.clientWidth;
  const hauteurFenetre = piece.clientHeight;


  if (touches.gauche) positionX -= vitesse * ecartTemps;
  if (touches.droite) positionX += vitesse * ecartTemps;


  vitesseVerticale -= gravite * ecartTemps;
  positionY += vitesseVerticale * ecartTemps;


  positionX = limiter(positionX, 0, largeurFenetre - tailleJoueur);


  if (positionY >= hauteurFenetre - tailleJoueur) {
    positionY = hauteurFenetre - tailleJoueur;
    vitesseVerticale = 0;
  }


  if (positionY <= 0) {
    positionY = 0;
    vitesseVerticale = 0;
    auSol = true;
  }

  joueur.style.left = positionX + "px";
  joueur.style.bottom = positionY + "px";

  requestAnimationFrame(boucle);
}

requestAnimationFrame(boucle);