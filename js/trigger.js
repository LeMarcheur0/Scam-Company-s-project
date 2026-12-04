function checkBoxOverlap(boxA, boxB) {
    return (
        boxA.x < boxB.x + boxB.width &&
        boxA.x + boxA.width > boxB.x &&
        boxA.y < boxB.y + boxB.height &&
        boxA.y + boxA.height > boxB.y
    );
}

function resolvePlateformesCollisions(player, scene) {
    player.onGround = false;

    for (const plateforme of scene.plateformes) {
        const box = plateforme.getPixelsBox();

        if (!checkBoxOverlap(player, box)) {
            continue;
        }

        const overlapTop = (player.y + player.height) - box.y;
        const overlapBottom = (box.y + box.height) - player.y;
        const overlapLeft = (player.x + player.width) - box.x;
        const overlapRight = (box.x + box.width) - player.x;

        const minOverlap = Math.min(overlapTop, overlapBottom, overlapLeft, overlapRight);

        if (minOverlap === overlapTop && player.vy >= 0) {
            player.y = box.y - player.height;
            player.vy = 0;
            player.onGround = true;
        } else if (minOverlap === overlapBottom && player.vy < 0) {
            player.y = box.y + box.height;
            player.vy = 0;
        } else if (minOverlap === overlapLeft && player.vx > 0) {
            player.x = box.x - player.width;
            player.vx = 0;
        } else if (minOverlap === overlapRight && player.vx < 0) {
            player.x = box.x + box.width;
            player.vx = 0;
        }
    }
}

function resolveSceneBounds(player, scene) {
    if (player.x < 0) {
        player.x = 0;
        player.vx = 0;
    } else if (player.x + player.width > scene.pixelsWidth) {
        player.x = scene.pixelsWidth - player.width;
        player.vx = 0;
    }

    if (player.y < 0) {
        player.y = 0;
        player.vy = 0;
    } else if (player.y + player.height > scene.pixelsHeight) {
        player.y = scene.pixelsHeight - player.height;
        player.vy = 0;
        player.onGround = true;
    }
}

function findTriggeredDoor(player, scene) {
    for (const door of scene.doors) {
        const box = door.getPixelsBox();
        if (checkBoxOverlap(player, box)) {
            return door;
        }
    }
    return null;
}

function triggerDoorInteraction(player, scene, game) {
    const activeDoor = findTriggeredDoor(player, scene);
    if (activeDoor) {
        activeDoor.triggered(player, game);
        return true;
    }
    return false;
}
