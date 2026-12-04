const PLAYER_SIZE = LEN_CASE;
const PLAYER_SPEED = 400;
const JUMP_HEIGHT = 200;
const JUMP_DURATION = 0.35;

const GRAVITY = (2 * JUMP_HEIGHT) / (JUMP_DURATION * JUMP_DURATION);
const JUMP_IMPULSE = (2 * JUMP_HEIGHT) / JUMP_DURATION;

class Player {
    constructor({ x = 0, y = 0, width = PLAYER_SIZE, height = PLAYER_SIZE, color = "red" } = {}) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.vx = 0;
        this.vy = 0;
        this.onGround = false;

        this.keys = {
            left: false,
            right: false
        };
    }

    setGridPosition(gridPos) {
        this.x = gridPos.x * LEN_CASE;
        this.y = gridPos.y * LEN_CASE;
        this.vx = 0;
        this.vy = 0;
        this.onGround = false;
    }

    jump() {
        if (this.onGround) {
            this.vy = -JUMP_IMPULSE;
            this.onGround = false;
        }
    }

    update(dt, scene) {
        this.vx = 0;
        if (this.keys.left) this.vx -= PLAYER_SPEED;
        if (this.keys.right) this.vx += PLAYER_SPEED;

        this.x += this.vx * dt;
        this.vy += GRAVITY * dt;
        this.y += this.vy * dt;

        resolvePlateformesCollisions(this, scene);
        resolveSceneBounds(this, scene);
        sonMarche(this.onGround && this.vx !== 0);
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}

const game = {
    popup: document.getElementById("popupOpen"),
    canvas: null,
    ctx: null,
    currentScene: SCENES.scene1,
    player: new Player(),
    running: false,
    lastTime: 0,

    init() {
        if (!this.popup) return;

        this.canvas = document.getElementById("gameCanvas");
        if (!this.canvas) {
            this.canvas = document.createElement("canvas");
            this.canvas.id = "gameCanvas";
            this.popup.appendChild(this.canvas);
        }

        this.ctx = this.canvas.getContext("2d");
        this.changeScene("scene1", SCENES.scene1.startPlayer);
        this.bindInputs();

        const observer = new MutationObserver(() => {
            if (this.popup.open) {
                this.start();
            } else {
                this.stop();
            }
        });
        observer.observe(this.popup, { attributes: true, attributeFilter: ["open"] });

        if (this.popup.open) {
            this.start();
        }
    },

    changeScene(sceneId, targetGridPos) {
        const nextScene = SCENES[sceneId];
        if (!nextScene) return;

        this.currentScene = nextScene;
        this.canvas.width = nextScene.pixelsWidth;
        this.canvas.height = nextScene.pixelsHeight;

        const spawn = targetGridPos || nextScene.startPlayer;
        this.player.setGridPosition(spawn);
    },

    bindInputs() {
        window.addEventListener("keydown", (event) => {
            if (!this.running) return;

            if (event.code === "ArrowLeft" || event.code === "KeyA") {
                this.player.keys.left = true;
            }
            if (event.code === "ArrowRight" || event.code === "KeyD") {
                this.player.keys.right = true;
            }
            if ((event.code === "ArrowUp" || event.code === "Space" || event.code === "KeyW") && !event.repeat) {
                this.player.jump();
            }
            if ((event.code === "KeyE" || event.code === "ArrowDown" || event.code === "Enter") && !event.repeat) {
                if (triggerDoorInteraction(this.player, this.currentScene, this)) sonPorte();
            }
        });

        window.addEventListener("keyup", (event) => {
            if (event.code === "ArrowLeft" || event.code === "KeyA") {
                this.player.keys.left = false;
            }
            if (event.code === "ArrowRight" || event.code === "KeyD") {
                this.player.keys.right = false;
            }
        });
    },

    start() {
        if (this.running) return;
        this.running = true;
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    },

    stop() {
        this.running = false;
        this.player.keys.left = false;
        this.player.keys.right = false;
        sonMarche(false);
    },

    loop(now) {
        if (!this.running) return;

        const dt = Math.min((now - this.lastTime) / 1000, 0.05);
        this.lastTime = now;

        this.player.update(dt, this.currentScene);

        this.currentScene.draw(this.ctx);
        this.player.draw(this.ctx);

        const nearDoor = findTriggeredDoor(this.player, this.currentScene);
        if (nearDoor) {
            const box = nearDoor.getPixelsBox();
            this.ctx.fillStyle = "#000000";
            this.ctx.font = "14px sans-serif";
            this.ctx.fillText(`[E] ${nearDoor.label}`, box.x, Math.max(16, box.y - 6));
        }
        this.currentScene.verifierTriggers(this.player, this);

        requestAnimationFrame((t) => this.loop(t));
    }
};

game.init();
