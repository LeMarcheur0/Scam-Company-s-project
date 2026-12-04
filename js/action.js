// Dictionnaire de toutes les zones de trigger (les "A" des plans).
//
// Clé : "idScene,x,y"
//   - idScene : l'id de la scène dans SCENES (scene1, scene2, ...)
//   - x,y     : la case EN HAUT À GAUCHE de la zone de A dans le plan
//   L'id de la scène est obligatoire : la même case (ex. 26,10) a un A dans plusieurs scènes.
//
// Valeur :
//   - uneFois : true  -> ne se déclenche qu'une seule fois
//               false -> se redéclenche à chaque fois que le joueur rentre dans la zone
//   - action  : fonction appelée quand le joueur entre dans la zone
//               game    = l'objet game de player.js (game.player, game.currentScene, game.changeScene...)
//               trigger = la TriggerBox (trigger.id, trigger.x, trigger.y, trigger.width, trigger.height)
//
// Ce fichier doit être chargé AVANT scenes.js.

const TRIGGER_ACTIONS = {
    // ---------- Smartphone ----------
    "scene1,8,10": {
        uneFois: true,
        action: (game, trigger) => {
            console.log("scene1,8,10", trigger);
        }
    },
    "scene1,20,10": {
        uneFois: true,
        action: (game, trigger) => {
            console.log("scene1,20,10", trigger);
        }
    },

    // ---------- ADN manipulation ----------
    "scene2,23,10": {
        uneFois: true,
        action: (game, trigger) => {
            console.log("scene2,23,10", trigger);
        }
    },

    // ---------- AI LLM ----------
    "scene3,26,10": {
        uneFois: true,
        action: (game, trigger) => {
            console.log("scene3,26,10", trigger);
        }
    },

    // ---------- Antimatter generator ----------
    "scene7,9,10": {
        uneFois: true,
        action: (game, trigger) => {
            console.log("scene7,9,10", trigger);
        }
    },
    "scene7,26,10": {
        uneFois: true,
        action: (game, trigger) => {
            console.log("scene7,26,10", trigger);
        }
    },

    // ---------- Antimatter Bomb ----------
    "scene8,26,10": {
        uneFois: true,
        action: (game, trigger) => {
            console.log("scene8,26,10", trigger);
        }
    }
};