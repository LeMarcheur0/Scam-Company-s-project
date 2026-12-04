const LEN_CASE = 40;

// Passe à true pour voir les zones de trigger dessinées en transparence (pratique pour tester)
const DEBUG_TRIGGERS = false;

class Plateforme {
    constructor({ id = "", x, y, width, height, color = "#000000" }) {
        this.type = "plateforme";
        this.id = id;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
    }

    getPixelsBox() {
        return {
            x: this.x * LEN_CASE,
            y: this.y * LEN_CASE,
            width: this.width * LEN_CASE,
            height: this.height * LEN_CASE
        };
    }

    draw(ctx) {
        const box = this.getPixelsBox();
        ctx.fillStyle = this.color;
        ctx.fillRect(box.x, box.y, box.width, box.height);
    }
}

// Zone invisible, sans collision : déclenche une action quand le joueur y entre.
// (Ne s'appelle pas "Event" pour ne pas écraser la classe Event du navigateur.)
class TriggerBox {
    constructor({ id = "", x, y, width = 1, height = 1, action = null, uneFois = true }) {
        this.type = "trigger";
        this.id = id;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.action = action;       // fonction (game, trigger) => { ... }
        this.uneFois = uneFois;     // true : ne se déclenche qu'une seule fois
        this.dejaActive = false;    // a déjà été déclenché au moins une fois
        this.joueurDedans = false;  // le joueur était dedans à la frame précédente
    }

    getPixelsBox() {
        return {
            x: this.x * LEN_CASE,
            y: this.y * LEN_CASE,
            width: this.width * LEN_CASE,
            height: this.height * LEN_CASE
        };
    }

    // Chevauchement de deux rectangles (AABB). playerBox est en pixels.
    contient(playerBox) {
        const b = this.getPixelsBox();
        return playerBox.x < b.x + b.width
            && playerBox.x + playerBox.width > b.x
            && playerBox.y < b.y + b.height
            && playerBox.y + playerBox.height > b.y;
    }

    // À appeler à chaque frame, après les collisions.
    verifier(playerBox, game) {
        const dedans = this.contient(playerBox);

        // On ne réagit qu'au moment où le joueur ENTRE dans la zone
        if (dedans && !this.joueurDedans) {
            if (!(this.uneFois && this.dejaActive)) {
                this.dejaActive = true;
                if (this.action) {
                    this.action(game, this);
                }
            }
        }
        this.joueurDedans = dedans;
    }

    // Réarme le trigger (par exemple en revenant dans la scène)
    reset() {
        this.dejaActive = false;
        this.joueurDedans = false;
    }

    draw(ctx) {
        const box = this.getPixelsBox();
        ctx.fillStyle = "rgba(0, 200, 0, 0.3)";
        ctx.fillRect(box.x, box.y, box.width, box.height);
    }
}

class Door {
    constructor({
        id = "",
        x,
        y,
        width = 1,
        height = 2,
        toScenes,
        toPlayer = { x: 1, y: 1 },
        color = "#FF0000",
        label = "Enter",
        action = null
    }) {
        this.type = "door";
        this.id = id;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.toScenes = toScenes;
        this.toPlayer = toPlayer;
        this.color = color;
        this.label = label;
        this.action = action; // ex : "changeGravity" (à gérer côté jeu)
    }

    getPixelsBox() {
        return {
            x: this.x * LEN_CASE,
            y: this.y * LEN_CASE,
            width: this.width * LEN_CASE,
            height: this.height * LEN_CASE
        };
    }

    draw(ctx) {
        const box = this.getPixelsBox();
        ctx.fillStyle = this.color;
        ctx.fillRect(box.x, box.y, box.width, box.height);
    }

    triggered(player, game) {
        if (!this.toScenes || !game) {
            return;
        }
        game.changeScene(this.toScenes, this.toPlayer);
    }
}

class Scenes {
    constructor({
        id,
        name,
        cols = 20,
        rows = 12,
        bgColor = "#FFEEEB",
        bgImage = null,
        startPlayer = { x: 1, y: 9 },
        plateformes = [],
        doors = [],
        triggers = []
    }) {
        this.id = id;
        this.name = name;
        this.cols = cols;
        this.rows = rows;
        this.bgColor = bgColor;
        this.bgImage = bgImage;
        this.loadedImage = null;
        this.bgPattern = null;
        this.cachedPatternHeight = 0;
        this.startPlayer = startPlayer;

        this.plateformes = plateformes.map((p) =>
            p instanceof Plateforme ? p : new Plateforme(p)
        );
        this.doors = doors.map((d) =>
            d instanceof Door ? d : new Door(d)
        );
        this.triggers = triggers.map((t) =>
            t instanceof TriggerBox ? t : new TriggerBox(t)
        );

        if (this.bgImage) {
            const img = new Image();
            img.src = this.bgImage;
            img.onload = () => {
                this.loadedImage = img;
                this.bgPattern = null;
                this.cachedPatternHeight = 0;
            };
            img.onerror = () => {
                console.warn(`Image de fond introuvable pour ${this.id} : ${this.bgImage}`);
            };
        }
    }

    get pixelsWidth() {
        return this.cols * LEN_CASE;
    }

    get pixelsHeight() {
        return this.rows * LEN_CASE;
    }

    // À appeler dans la boucle de jeu, APRÈS les collisions
    verifierTriggers(playerBox, game) {
        for (const trigger of this.triggers) {
            trigger.verifier(playerBox, game);
        }
    }

    resetTriggers() {
        for (const trigger of this.triggers) {
            trigger.reset();
        }
    }

    // Met l'image à l'échelle de la hauteur voulue, puis en fait un motif répété horizontalement
    buildScaledHorizontalPattern(ctx, targetHeight) {
        if (!this.loadedImage) return null;

        const srcW = this.loadedImage.naturalWidth || this.loadedImage.width;
        const srcH = this.loadedImage.naturalHeight || this.loadedImage.height;
        if (!srcW || !srcH) return null;

        const scale = targetHeight / srcH;
        const scaledW = Math.max(1, Math.round(srcW * scale));
        const scaledH = Math.max(1, Math.round(targetHeight));

        const offscreen = document.createElement("canvas");
        offscreen.width = scaledW;
        offscreen.height = scaledH;

        const offCtx = offscreen.getContext("2d");
        offCtx.imageSmoothingEnabled = false;
        offCtx.drawImage(this.loadedImage, 0, 0, scaledW, scaledH);

        return ctx.createPattern(offscreen, "repeat-x");
    }

    draw(ctx) {
        // Hauteur sans la dernière ligne (le sol)
        const playableHeight = Math.max(LEN_CASE, this.pixelsHeight - LEN_CASE);

        ctx.fillStyle = this.bgColor;
        ctx.fillRect(0, 0, this.pixelsWidth, this.pixelsHeight);

        if (this.loadedImage) {
            if (!this.bgPattern || this.cachedPatternHeight !== playableHeight) {
                this.bgPattern = this.buildScaledHorizontalPattern(ctx, playableHeight);
                this.cachedPatternHeight = playableHeight;
            }
            if (this.bgPattern) {
                ctx.fillStyle = this.bgPattern;
                ctx.fillRect(0, 0, this.pixelsWidth, playableHeight);
            }
        }

        for (const door of this.doors) {
            door.draw(ctx);
        }

        for (const plateforme of this.plateformes) {
            plateforme.draw(ctx);
        }

        if (DEBUG_TRIGGERS) {
            for (const trigger of this.triggers) {
                trigger.draw(ctx);
            }
        }
    }
}

// Cherche le plus grand rectangle de `lettre` à partir de la case (startX, startY),
// qui doit être sa case en haut à gauche. Marque les cases prises dans `vu`.
// Gère :  A   AA   AA
//         A        AA
// Une forme non rectangulaire (en L par ex.) est découpée en plusieurs rectangles.
function lireZone(grid, startX, startY, vu, lettre) {
    const rows = grid.length;
    const cols = grid[0].length;

    // Largeur : on avance tant qu'on a la lettre sur des cases pas encore prises
    let width = 0;
    while (
        startX + width < cols
        && grid[startY][startX + width] === lettre
        && !vu[startY][startX + width]
    ) {
        width++;
    }

    // Hauteur : on descend tant que la ligne entière (sur cette largeur) est faite de la lettre
    let height = 1;
    while (startY + height < rows) {
        let ligneOk = true;
        for (let i = 0; i < width; i++) {
            const c = grid[startY + height][startX + i];
            if (c !== lettre || vu[startY + height][startX + i]) {
                ligneOk = false;
                break;
            }
        }
        if (!ligneOk) {
            break;
        }
        height++;
    }

    // On marque toute la zone comme prise
    for (let dy = 0; dy < height; dy++) {
        for (let dx = 0; dx < width; dx++) {
            vu[startY + dy][startX + dx] = true;
        }
    }

    return { width, height };
}

function readSceneGrid({
    id,
    name,
    grid,
    doorsConfig = {},
    triggersConfig = {},
    bgColor = "#FFEEEB",
    bgImage = null
}) {
    const rows = grid.length;
    const cols = grid[0].length;
    let startPlayer = { x: 1, y: rows - 2 };
    const plateformes = [];
    const doors = [];
    const triggers = [];
    const vu = grid.map((row) => Array(row.length).fill(false));

    for (let y = 0; y < rows; y++) {
        const row = grid[y];
        let x = 0;

        while (x < cols) {
            const cell = row[x];

            if (cell === "@") {
                startPlayer = { x, y };
                x++;
            } else if (cell === "#") {
                const startX = x;
                while (x < cols && row[x] === "#") {
                    x++;
                }
                plateformes.push(
                    new Plateforme({
                        id: `${id}-plat-${startX}-${y}`,
                        x: startX,
                        y,
                        width: x - startX,
                        height: 1
                    })
                );
            } else if (cell === "D") {
                const doorKey = `${x},${y}`;
                const config = doorsConfig[doorKey] || {};
                doors.push(
                    new Door({
                        id: config.id || `${id}-door-${x}-${y}`,
                        x,
                        y,
                        width: config.width || 1,
                        height: config.height || 2,
                        toScenes: config.toScenes,
                        toPlayer: config.toPlayer || { x: 1, y: 1 },
                        color: config.color || "#FF0000",
                        label: config.label || "Enter",
                        action: config.action || null
                    })
                );
                x++;
            } else if (cell === "A") {
                // Une case déjà prise appartient à une zone créée plus tôt : on la saute
                if (!vu[y][x]) {
                    const { width, height } = lireZone(grid, x, y, vu, "A");
                    const triggerKey = `${x},${y}`;
                    const config = triggersConfig[triggerKey];

                    if (!config) {
                        console.warn(`Trigger sans config dans ${id} en ${triggerKey} (${width}x${height})`);
                    }

                    triggers.push(
                        new TriggerBox({
                            id: config?.id || `${id}-trig-${x}-${y}`,
                            x,
                            y,
                            width,
                            height,
                            action: config?.action || null,
                            uneFois: config?.uneFois ?? true
                        })
                    );
                }
                x++;
            } else {
                x++;
            }
        }
    }

    // Config qui ne correspond à aucune zone (A déplacé ou supprimé dans le plan)
    for (const key of Object.keys(triggersConfig)) {
        if (!triggers.some((t) => `${t.x},${t.y}` === key)) {
            console.warn(`triggersConfig "${key}" dans ${id} ne correspond à aucune zone A`);
        }
    }

    return new Scenes({
        id,
        name,
        cols,
        rows,
        bgColor,
        bgImage,
        startPlayer,
        plateformes,
        doors,
        triggers
    });
}

// Légende des plans :
//   .  vide
//   #  plateforme
//   D  porte (config dans doorsConfig, clé "x,y")
//   A  trigger (config dans triggersConfig, clé "x,y" de la case en haut à gauche)
//      Des A collés forment UNE seule zone rectangulaire.
//   @  position de départ du joueur

// Smartphone
const PLAN_1 = [
    "..............................",
    "..............................",
    "..............................",
    "..............................",
    "............########..........",
    "..............................",
    "......................###.....",
    ".....###..............###.....",
    ".....###..............###.....",
    "D....###......................",
    "........A...........A..@......",
    "##############################"
];
// D -> MAIN

// ADN manipulation
const PLAN_2 = [
    "..............................",
    "..............................",
    "..D...........................",
    "..............................",
    "#####.........................",
    "..........########............",
    ".......................###....",
    ".......................###....",
    "................###...........",
    "D..............####...........",
    "..............#####....A......",
    "##############################"
];
// low D -> MAIN
// up D -> 3

// AI LLM
const PLAN_3 = [
    "..............................",
    "..............................",
    "..............................",
    "..............................",
    "..............................",
    "..........########............",
    ".......................####...",
    "...##.##...............####...",
    "................###...........",
    "D...##.##.......####..D.......",
    "................#####.....A...",
    "##############################"
];
// left D -> MAIN
// right D -> 2

// Quantum computer
const PLAN_4 = [
    "........................",
    "........................",
    "####....................",
    "......####..............",
    "........................",
    ".............####.......",
    "........................",
    "......#####.............",
    "........................",
    "D..#....................",
    "......................##",
    "########################"
];
// D -> MAIN

// Numeric brain
const PLAN_5 = [
    "........................",
    "D.......................",
    ".......#.......#........",
    "################........",
    "........................",
    "........................",
    ".............#..........",
    ".............###########",
    "D.......................",
    "....#...................",
    "#######.................",
    "########################"
];
// up D -> MAIN
// low D -> 10

// Nuclear fusion
const PLAN_6 = [
    "........................",
    "........................",
    "########................",
    "........................",
    "D.......................",
    "........................",
    "########..#.............",
    ".............#..........",
    "D................#######",
    ".................#######",
    "########################"
];
// up D -> MAIN
// low D -> 9

// Antimatter generator
const PLAN_7 = [
    "..............................",
    "..............................",
    ".D............................",
    ".........############.........",
    "####..........................",
    ".......................####...",
    "..............................",
    ".................####.........",
    "..............................",
    "D.........######..............",
    ".........A................A...",
    "##############################"
];
// low D -> MAIN
// up D -> 8

// Antimatter Bomb
const PLAN_8 = [
    "..............................",
    "...D..........................",
    ".............#########........",
    "...##.##......................",
    "..............................",
    ".....##.##....................",
    "..................#...........",
    "...##.##..........#...........",
    "..................#..#####....",
    "D....##.##........#...........",
    "..................#.......A...",
    "##############################"
];
// low D -> MAIN
// up D -> 7

// Teleporter
const PLAN_9 = [
    ".......................D",
    "........................",
    "####...........#########",
    "...##.........##........",
    ".......###..............",
    ".....#..................",
    "########..#.............",
    ".............#..........",
    "D..........#...........D",
    "........................",
    "########################"
];
// low left D -> MAIN
// low right D -> change gravity
// up right D -> 6

// Biologic robot
const PLAN_10 = [
    "........................",
    "........................",
    "...............#..#.....",
    ".........#######........",
    "............#....#......",
    "............#...........",
    "..........#######.......",
    ".........##.....##......",
    "D.......##.......##....D",
    ".......##.........##....",
    "########################"
];
// left D -> MAIN
// right D -> 5

// Main Corridor
const PLAN_MAIN = [
    "..........................................................................................",
    "..........................................................................................",
    "..........................................................................................",
    "..........................................................................................",
    "..........................................................................................",
    "..........................................................................................",
    "..........................................................................................",
    "..........................................................................................",
    "..........................................................................................",
    "........D........D........D........D........D........D........D........D........D........D",
    "..........................................................................................",
    "##########################################################################################"
];
// D in order -> 1, 2, 3, 4, 5, 6, 7, 8, 9, 10

const SCENES = {
    sceneMain: readSceneGrid({
        id: "sceneMain",
        name: "Main Corridor",
        grid: PLAN_MAIN,
        bgImage: "media/.png/wallPaternBase.png",
        doorsConfig: {
            "8,9": {
                id: "door-main-1",
                toScenes: "scene1",
                toPlayer: { x: 1, y: 9 },
                label: "Smartphone"
            },
            "17,9": {
                id: "door-main-2",
                toScenes: "scene2",
                toPlayer: { x: 1, y: 9 },
                label: "ADN manipulation"
            },
            "26,9": {
                id: "door-main-3",
                toScenes: "scene3",
                toPlayer: { x: 1, y: 9 },
                label: "AI LLM"
            },
            "35,9": {
                id: "door-main-4",
                toScenes: "scene4",
                toPlayer: { x: 1, y: 9 },
                label: "Quantum computer"
            },
            "44,9": {
                id: "door-main-5",
                toScenes: "scene5",
                toPlayer: { x: 0, y: 1 },
                label: "Numeric brain"
            },
            "53,9": {
                id: "door-main-6",
                toScenes: "scene6",
                toPlayer: { x: 1, y: 9 },
                label: "Nuclear fusion"
            },
            "62,9": {
                id: "door-main-7",
                toScenes: "scene7",
                toPlayer: { x: 1, y: 9 },
                label: "Antimatter generator"
            },
            "71,9": {
                id: "door-main-8",
                toScenes: "scene8",
                toPlayer: { x: 1, y: 9 },
                label: "Antimatter Bomb"
            },
            "80,9": {
                id: "door-main-9",
                toScenes: "scene9",
                toPlayer: { x: 1, y: 9 },
                label: "Teleporter"
            },
            "89,9": {
                id: "door-main-10",
                toScenes: "scene10",
                toPlayer: { x: 1, y: 9 },
                label: "Biologic robot"
            }
        }
    }),
    scene1: readSceneGrid({
        id: "scene1",
        name: "Smartphone",
        grid: PLAN_1,
        bgImage: "media/.png/wallPaternAdn.png",
        doorsConfig: {
            "0,9": {
                id: "door-1-main",
                toScenes: "sceneMain",
                toPlayer: { x: 8, y: 9 },
                label: "Main Corridor"
            }
        },
        triggersConfig: {
            "8,10": {
                id: "trig-1-a",
                uneFois: true,
                action: (game, trigger) => {
                    // TODO
                }
            },
            "20,10": {
                id: "trig-1-b",
                uneFois: true,
                action: (game, trigger) => {
                    // TODO
                }
            }
        }
    }),
    scene2: readSceneGrid({
        id: "scene2",
        name: "ADN manipulation",
        grid: PLAN_2,
        bgImage: "media/.png/wallPaternAMReactor.png",
        doorsConfig: {
            "0,9": {
                id: "door-2-low-main",
                toScenes: "sceneMain",
                toPlayer: { x: 17, y: 9 },
                label: "Main Corridor"
            },
            "2,2": {
                id: "door-2-up-3",
                toScenes: "scene3",
                toPlayer: { x: 22, y: 9 },
                label: "AI LLM"
            }
        },
        triggersConfig: {
            "23,10": {
                id: "trig-2-a",
                uneFois: true,
                action: (game, trigger) => {
                    // TODO
                }
            }
        }
    }),
    scene3: readSceneGrid({
        id: "scene3",
        name: "AI LLM",
        grid: PLAN_3,
        bgImage: "media/.png/wallPaternQuantum.png",
        doorsConfig: {
            "0,9": {
                id: "door-3-left-main",
                toScenes: "sceneMain",
                toPlayer: { x: 26, y: 9 },
                label: "Main Corridor"
            },
            "22,9": {
                id: "door-3-right-2",
                toScenes: "scene2",
                toPlayer: { x: 2, y: 2 },
                label: "ADN manipulation"
            }
        },
        triggersConfig: {
            "26,10": {
                id: "trig-3-a",
                uneFois: true,
                action: (game, trigger) => {
                    // TODO
                }
            }
        }
    }),
    scene4: readSceneGrid({
        id: "scene4",
        name: "Quantum computer",
        grid: PLAN_4,
        bgImage: "media/.png/wallPaternAdn.png",
        doorsConfig: {
            "0,9": {
                id: "door-4-main",
                toScenes: "sceneMain",
                toPlayer: { x: 35, y: 9 },
                label: "Main Corridor"
            }
        }
    }),
    scene5: readSceneGrid({
        id: "scene5",
        name: "Numeric brain",
        grid: PLAN_5,
        bgImage: "media/.png/wallPaternAMReactor.png",
        doorsConfig: {
            "0,1": {
                id: "door-5-up-main",
                toScenes: "sceneMain",
                toPlayer: { x: 44, y: 9 },
                label: "Main Corridor"
            },
            "0,8": {
                id: "door-5-low-10",
                toScenes: "scene10",
                toPlayer: { x: 22, y: 9 },
                label: "Biologic robot"
            }
        }
    }),
    scene6: readSceneGrid({
        id: "scene6",
        name: "Nuclear fusion",
        grid: PLAN_6,
        bgImage: "media/.png/wallPaternAi.png",
        doorsConfig: {
            "0,4": {
                id: "door-6-up-main",
                toScenes: "sceneMain",
                toPlayer: { x: 53, y: 9 },
                label: "Main Corridor"
            },
            "0,8": {
                id: "door-6-low-9",
                toScenes: "scene9",
                toPlayer: { x: 22, y: 2 },
                label: "Teleporter"
            }
        }
    }),
    scene7: readSceneGrid({
        id: "scene7",
        name: "Antimatter generator",
        grid: PLAN_7,
        bgImage: "media/.png/wallPaternSmartphone.png",
        doorsConfig: {
            "0,9": {
                id: "door-7-low-main",
                toScenes: "sceneMain",
                toPlayer: { x: 62, y: 9 },
                label: "Main Corridor"
            },
            "1,2": {
                id: "door-7-up-8",
                toScenes: "scene8",
                toPlayer: { x: 3, y: 1 },
                label: "Antimatter Bomb"
            }
        },
        triggersConfig: {
            "9,10": {
                id: "trig-7-a",
                uneFois: true,
                action: (game, trigger) => {
                    // TODO
                }
            },
            "26,10": {
                id: "trig-7-b",
                uneFois: true,
                action: (game, trigger) => {
                    // TODO
                }
            }
        }
    }),
    scene8: readSceneGrid({
        id: "scene8",
        name: "Antimatter Bomb",
        grid: PLAN_8,
        bgImage: "media/.png/wallPaternSmartphone.png",
        doorsConfig: {
            "0,9": {
                id: "door-8-low-main",
                toScenes: "sceneMain",
                toPlayer: { x: 71, y: 9 },
                label: "Main Corridor"
            },
            "3,1": {
                id: "door-8-up-7",
                toScenes: "scene7",
                toPlayer: { x: 1, y: 2 },
                label: "Antimatter generator"
            }
        },
        triggersConfig: {
            "26,10": {
                id: "trig-8-a",
                uneFois: true,
                action: (game, trigger) => {
                    // TODO
                }
            }
        }
    }),
    scene9: readSceneGrid({
        id: "scene9",
        name: "Teleporter",
        grid: PLAN_9,
        doorsConfig: {
            "0,8": {
                id: "door-9-low-left-main",
                toScenes: "sceneMain",
                toPlayer: { x: 80, y: 9 },
                label: "Main Corridor"
            },
            "23,8": {
                id: "door-9-low-right-gravity",
                toScenes: "scene9",
                toPlayer: { x: 22, y: 8 },
                label: "Change gravity",
                action: "changeGravity"
            },
            "23,0": {
                id: "door-9-up-right-6",
                toScenes: "scene6",
                toPlayer: { x: 1, y: 8 },
                label: "Nuclear fusion"
            }
        }
    }),
    scene10: readSceneGrid({
        id: "scene10",
        name: "Biologic robot",
        grid: PLAN_10,
        bgImage: "media/.png/wallPaternQuantum.png",
        doorsConfig: {
            "0,8": {
                id: "door-10-left-main",
                toScenes: "sceneMain",
                toPlayer: { x: 89, y: 9 },
                label: "Main Corridor"
            },
            "23,8": {
                id: "door-10-right-5",
                toScenes: "scene5",
                toPlayer: { x: 1, y: 8 },
                label: "Numeric brain"
            }
        }
    })
};