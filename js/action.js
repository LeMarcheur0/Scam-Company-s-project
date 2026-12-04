
function lireZoneA(grid, startX, startY, vu) {
    const rows = grid.length;
    const cols = grid[0].length;

    // largeur : on avance tant qu'on a des A pas encore pris
    let width = 0;
    while (startX + width < cols
           && grid[startY][startX + width] === "A"
           && !vu[startY][startX + width]) {
        width++;
    }

    // hauteur : on descend tant que la ligne entière est faite de A
    let height = 1;
    while (startY + height < rows) {
        let ligneOk = true;
        for (let i = 0; i < width; i++) {
            const c = grid[startY + height][startX + i];
            if (c !== "A" || vu[startY + height][startX + i]) {
                ligneOk = false;
                break;
            }
        }
        if (!ligneOk) break;
        height++;
    }

    // on marque toute la zone comme prise
    for (let dy = 0; dy < height; dy++) {
        for (let dx = 0; dx < width; dx++) {
            vu[startY + dy][startX + dx] = true;
        }
    }
    return { width, height };
}