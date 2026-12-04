// Dictionnaire de toutes les zones de trigger (les "A" des plans).
//
// Clé : "idScene,x,y"
//   - idScene : l'id de la scène dans SCENES (scene1, scene2, ...)
//   - x,y     : la case EN HAUT À GAUCHE de la zone de A dans le plan
//               (des A collés forment UNE zone, donc UNE seule clé)
//
// Valeur :
//   - uneFois : true  -> ne se déclenche qu'une seule fois
//               false -> se redéclenche à chaque fois que le joueur rentre dans la zone
//   - action  : fonction appelée quand le joueur entre dans la zone
//
// Ce fichier doit être chargé AVANT scenes.js (qui lit TRIGGER_ACTIONS au chargement).

// File d'attente : si un dialogue est déjà en cours, le suivant attend son tour
// au lieu de se superposer.
let fileDialogues = Promise.resolve();

// parler("Nanya : ...", "Corentin : ...") renvoie une action qui affiche
// UNE bulle PAR RÉPLIQUE, l'une après l'autre.
// Le portrait est choisi automatiquement d'après le nom en début de ligne
// (table PORTRAITS dans dialoguesMascotte.js).
function parler(...repliques) {
    return () => {
        fileDialogues = fileDialogues
            .then(async () => {
                for (const replique of repliques) {
                    await DialoguesBot(replique);
                }
            })
            .catch((erreur) => console.error("Dialogue :", erreur));
    };
}

// Met une fonction quelconque dans la même file d'attente que les répliques
function enchainer(fonction) {
    return () => {
        fileDialogues = fileDialogues
            .then(() => fonction())
            .catch((erreur) => console.error("Dialogue :", erreur));
    };
}

const TRIGGER_ACTIONS = {
    // ===== PLAN 1 : Smartphone =====
    "scene1,8,10": {
        uneFois: true,
        // introPlan1 est cherché au moment du déclenchement, pas au chargement :
        // il peut donc être défini dans n'importe quel fichier.
        action: enchainer(() => {
            if (typeof introPlan1 === "function") {
                return introPlan1();
            }
            console.warn("introPlan1 n'est défini nulle part");
        })
    },
    "scene1,22,10": {
        uneFois: true,
        action: parler(
            "Corentin : Pourquoi y a-t-il un smartphone ?",
            "Nanya : Les inventions communes des IA et des humains sont exposées, de 2006 (début du deep learning) jusqu’à la fin des humains en 2045. Ici, tu vois les premiers smartphones, distribués en 2007 pour permettre à chaque humain d’avoir un petit ordinateur sur lui en permanence."
        )
    },

    // ===== PLAN 2 : ADN =====
    "scene2,23,10": {
        uneFois: true,
        action: parler(
            "Corentin : Je reconnais, c’est l’invention de la modification de l’ADN.",
            "Nanya : C’est un gros exploit pour cette union entre nos deux essences : nous pouvons modifier votre ADN et vous pouvez modifier nos essences."
        )
    },

    // ===== PLAN 3 : IA / LLM =====
    "scene3,26,10": {
        uneFois: true,
        action: parler(
            "Corentin : C’est le chien GPT, je l’utilisais pour toutes mes questions.",
            "Nanya : Effectivement, c’était le début de notre fulgurante ascension de puissance."
        )
    },

    // ===== PLAN 4 : Informatique quantique =====
    "scene4,15,4": {
        uneFois: true,
        action: parler(
            "Corentin : Quand j’étais petit, je rêvais d’en voir. C’est un véritable ordinateur quantique, voilà ce rêve enfin réalisé.",
            "Nanya : Si tu savais la galère dans laquelle le Q-Day nous a mis, tu serais choqué. On a dû revoir toute la sécurité informatique mondiale."
        )
    },

    // ===== PLAN 5 : Cerveau numérique =====
    "scene5,22,6": {
        uneFois: true,
        action: parler(
            "Corentin : Qu’est-ce que c’est que ça ?",
            "Nanya : C’est le premier cerveau humain à être numérisé, tu peux lui parler.",
            "Corentin : Comment allez-vous ? Ça fait quoi d’être là-dedans ?",
            "Hervé : Qui êtes-vous ? Aidez-moi, ça fait 36 ans que je suis bloqué dans cette prison, au secours !!!",
            "Corentin : Mais c’est horrible.",
            "Nanya : Oui, c’était une bêta test, c’est navrant."
        )
    },

    // ===== PLAN 6 : Réacteur à fusion =====
    "scene6,6,5": {
        uneFois: true,
        action: parler(
            "Corentin : C’est un réacteur à fusion nucléaire, j’en avais entendu parler comme étant le futur. C’était vraiment si puissant ?",
            "Nanya : Ça a effectivement réussi à créer une énergie propre quasi-infinie. Tous les pays s’en sont dotés, l’année 2035 fut l’année de l’énergie."
        )
    },

    // ===== PLAN 7 : Générateur d'antimatière =====
    "scene7,12,8": {
        uneFois: true,
        action: parler(
            "Nanya : Ceci est le générateur d’antimatière. La fusion nucléaire produisait trop d’énergie et on voulait la stocker. Les anciennes batteries, trop chères et aux ressources limitées, n’étaient pas viables, donc on a opté pour l’antimatière pour stocker toute notre énergie.",
            "Corentin : C’est un super avenir, j’ai hâte de voir le reste."
        )
    },

    // ===== PLAN 8 : Bombe d'antimatière =====
    "scene8,26,10": {
        uneFois: true,
        action: parler(
            "Nanya : Malheureusement, en 2039, les tensions entre les pays montèrent jusqu’en novembre et une guerre mondiale éclata. Leurs recherches de destruction se conclurent par la conception, dans quelques pays, d’un exemplaire similaire de bombe d’antimatière à celui-ci, fin 2041 : la plus puissante bombe jamais réalisée. Un pays osa le premier pas, et le carnage commença : 80% de l’humanité trépassa durant cette guerre.",
            "Corentin : Quelle horreur, ces guerres et ces massacres. Qu’est-ce qui s’est passé après ?",
            "Nanya : L’humanité, horrifiée par la guerre, se réunit dans un même endroit pour s’unir et dire non à la guerre, ce qui a donné cette cité-état mondiale qu’est Clankland."
        )
    },

    // ===== PLAN 9 : Téléporteur =====
    "scene9,19,1": {
        uneFois: true,
        action: parler(
            "Nanya : Pour unir toute cette population, nous avons créé un téléporteur pour supprimer les frontières entre les individus et unir l’humanité.",
            "Corentin : C’est une bonne chose, merci d’avoir fait ça."
        )
    },

    // ===== PLAN 10 : Robot biologique =====
    "scene10,12,2": {
        uneFois: true,
        action: parler(
            "Nanya : Un homme traumatisé par les horreurs de la guerre se mit à penser que l’humanité était la cause des problèmes de l’humanité : il créa en 2045 des robots biologiques conçus pour se répandre à toute l’humanité et la tuer à la date programmée du 16 décembre 2046. L’humanité disparut complètement en 10 jours.",
            "Nanya : L’interconnexion entre humains était telle que le virus s’est répandu à chaque personne de Clankland. Depuis cette grande catastrophe, nous avons, en tant que robots, eu la volonté de recréer ceux qui furent nos créateurs.",
            "Corentin : Vraiment émouvant, merci de m’avoir réanimé."
        )
    }
};