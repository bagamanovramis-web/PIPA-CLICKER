
const game = document.getElementById("game");
const pipa = document.getElementById("pipa");
const scoreElement = document.getElementById("score");
const bestElement = document.getElementById("bestScore");
const message = document.getElementById("message");
const startButton = document.getElementById("startButton");
const jumpButton = document.getElementById("jumpButton");

let score = 0;
let bestScore = Number(localStorage.getItem("jumpBest")) || 0;

let playing = false;
let pipaX = 0;
let pipaY = 0;
let velocity = 0;

let platforms = [];
let topPlatformY = 0;
let topPlatformX = 0;

let animationId;
let lastTime = 0;

const gravity = 0.45;
const jumpPower = 12;
const moveSpeed = 5;

const pipaWidth = 58;
const platformWidth = 85;
const platformHeight = 12;

const keys = {};

bestElement.textContent = bestScore;

/* СОЗДАНИЕ ПЛАТФОРМЫ */
function createPlatform(x, y) {
    const element = document.createElement("div");

    element.className = "platform";
    element.style.left = x + "px";
    element.style.bottom = y + "px";

    game.appendChild(element);

    platforms.push({
        element,
        x,
        y
    });
}

/* СОЗДАНИЕ НОВЫХ ПЛАТФОРМ */
function generatePlatforms() {
    while (topPlatformY < game.clientHeight + 100) {
        topPlatformY += 95;

        const change = Math.random() * 200 - 100;

        topPlatformX = Math.max(
            0,
            Math.min(
                game.clientWidth - platformWidth,
                topPlatformX + change
            )
        );

        createPlatform(topPlatformX, topPlatformY);
    }
}

/* ПОДГОТОВКА ИГРЫ */
function prepareGame() {
    platforms.forEach(platform => {
        platform.element.remove();
    });

    platforms = [];

    score = 0;
    velocity = jumpPower;

    pipaX = (game.clientWidth - pipaWidth) / 2;

    topPlatformX = pipaX - 13;
    topPlatformY = 15;

    createPlatform(topPlatformX, topPlatformY);

    pipaY = topPlatformY + platformHeight;

    generatePlatforms();

    scoreElement.textContent = score;

    pipa.style.left = pipaX + "px";
    pipa.style.transform = "none";
    pipa.style.bottom = pipaY + "px";
}

/* УПРАВЛЕНИЕ ПИПОЙ ПАЛЬЦЕМ */
let activePointerId = null;

function movePipa(event) {
    const rect = game.getBoundingClientRect();

    pipaX = event.clientX - rect.left - pipaWidth / 2;

    pipaX = Math.max(
        0,
        Math.min(game.clientWidth - pipaWidth, pipaX)
    );
}

game.addEventListener("pointerdown", event => {
    activePointerId = event.pointerId;
    game.setPointerCapture(event.pointerId);
    movePipa(event);
});

game.addEventListener("pointermove", event => {
    if (event.pointerId === activePointerId) {
        movePipa(event);
    }
});

game.addEventListener("pointerup", () => {
    activePointerId = null;
});

game.addEventListener("pointercancel", () => {
    activePointerId = null;
});
/* КЛАВИАТУРА */
document.addEventListener("keydown", event => {
    if (
        ["ArrowLeft", "ArrowRight", "Space", "ArrowUp"].includes(event.code)
    ) {
        event.preventDefault();
    }

    keys[event.code] = true;
});

document.addEventListener("keyup", event => {
    keys[event.code] = false;
});

/* КНОПКА СУПЕРПРЫЖКА */
const jumpUpgradePurchased =
    localStorage.getItem("jumpUpgradePurchased") === "true";

jumpButton.style.display = jumpUpgradePurchased
    ? "inline-block"
    : "none";

jumpButton.addEventListener("click", () => {
    if (playing && jumpUpgradePurchased) {
        velocity = jumpPower;
    }
});

/* НАЧАЛО ИГРЫ */
function startGame() {
    cancelAnimationFrame(animationId);

    prepareGame();

    playing = true;
    lastTime = 0;

    message.textContent =
        "Пипа прыгает сама! Управляй стрелками или пальцем.";

    animationId = requestAnimationFrame(gameLoop);
}

startButton.addEventListener("click", startGame);

/* ИГРОВОЙ ЦИКЛ */
function gameLoop(time) {
    if (!playing) return;

    const delta = lastTime
        ? Math.min((time - lastTime) / 16.67, 2)
        : 1;

    lastTime = time;

    /* ДВИЖЕНИЕ ВЛЕВО И ВПРАВО */
    if (keys["ArrowLeft"] || keys["KeyA"]) {
        pipaX -= moveSpeed * delta;
    }

    if (keys["ArrowRight"] || keys["KeyD"]) {
        pipaX += moveSpeed * delta;
    }

    pipaX = Math.max(
        0,
        Math.min(game.clientWidth - pipaWidth, pipaX)
    );

    /* ФИЗИКА ПРЫЖКА */
    const oldY = pipaY;

    velocity -= gravity * delta;
    pipaY += velocity * delta;

    /* АВТОМАТИЧЕСКИЙ ОТСКОК ОТ ПЛАТФОРМ */
    if (velocity < 0) {
        for (const platform of platforms) {
            const platformTop = platform.y + platformHeight;

            const horizontalCollision =
                pipaX + pipaWidth > platform.x &&
                pipaX < platform.x + platformWidth;

            const verticalCollision =
                oldY >= platformTop &&
                pipaY <= platformTop;

            if (horizontalCollision && verticalCollision) {
                pipaY = platformTop;
                velocity = jumpPower;
                break;
            }
        }
    }

    /* ПРОКРУТКА ПОЛЯ ВВЕРХ */
    if (pipaY > 200) {
        const shift = pipaY - 200;

        pipaY = 200;

        platforms.forEach(platform => {
            platform.y -= shift;
            platform.element.style.bottom = platform.y + "px";
        });

        topPlatformY -= shift;

        score += Math.floor(shift);
        scoreElement.textContent = score;
    }

    /* УДАЛЕНИЕ СТАРЫХ ПЛАТФОРМ */
    platforms = platforms.filter(platform => {
        if (platform.y < -20) {
            platform.element.remove();
            return false;
        }

        return true;
    });

    /* ДОБАВЛЕНИЕ НОВЫХ ПЛАТФОРМ */
    generatePlatforms();

    /* ОБНОВЛЕНИЕ ПОЗИЦИИ ПИПЫ */
    pipa.style.left = pipaX + "px";
    pipa.style.bottom = pipaY + "px";

    /* ПРОИГРЫШ */
    if (pipaY < -60) {
        endGame();
        return;
    }

    animationId = requestAnimationFrame(gameLoop);
}

/* КОНЕЦ ИГРЫ */
function endGame() {
    playing = false;

    if (score > bestScore) {
        bestScore = score;

        localStorage.setItem("jumpBest", bestScore);
        bestElement.textContent = bestScore;
    }

    message.textContent = "Пипа упала! Счёт: " + score;
}
