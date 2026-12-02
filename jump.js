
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
let pipaY = 30;
let velocity = 0;
let platforms = [];
let animationId;
let lastTime = 0;

const gravity = 0.45;
const jumpPower = 12;

bestElement.textContent = bestScore;

/* СОЗДАНИЕ ПЛАТФОРМ */
function createPlatform(x, y) {
    const platform = document.createElement("div");

    platform.className = "platform";
    platform.style.left = x + "px";
    platform.style.bottom = y + "px";

    game.appendChild(platform);

    platforms.push({
        element: platform,
        x: x,
        y: y
    });
}

/* ПОДГОТОВКА ИГРЫ */
function prepareGame() {
    platforms.forEach(p => p.element.remove());
    platforms = [];

    pipaY = 30;
    velocity = 0;
    score = 0;

    scoreElement.textContent = score;
    pipa.style.bottom = pipaY + "px";

    createPlatform(130, 15);
    createPlatform(40, 100);
    createPlatform(230, 190);
    createPlatform(100, 280);
    createPlatform(260, 370);
}

/* ПРЫЖОК */
function jump() {
    if (!playing) return;

    if (pipaY <= 65) {
        velocity = jumpPower;
    }
}

jumpButton.addEventListener("click", jump);

document.addEventListener("keydown", function(event) {
    if (event.code === "Space" || event.code === "ArrowUp") {
        event.preventDefault();
        jump();
    }
});

/* НАЧАЛО ИГРЫ */
function startGame() {
    cancelAnimationFrame(animationId);

    prepareGame();

    playing = true;
    message.textContent = "Пипа, прыгай выше!";
    lastTime = 0;

    animationId = requestAnimationFrame(gameLoop);
}

startButton.addEventListener("click", startGame);

/* ИГРОВОЙ ЦИКЛ */
function gameLoop(time) {
    if (!playing) return;

    const delta = lastTime ? Math.min((time - lastTime) / 16.67, 2) : 1;
    lastTime = time;

    velocity -= gravity * delta;
    pipaY += velocity * delta;

    /* ПАДЕНИЕ НА ПЛАТФОРМЫ */
    if (velocity < 0) {
        platforms.forEach(platform => {
            const pipaBottom = pipaY;
            const pipaTop = pipaY + 58;

            if (
                pipaBottom <= platform.y + 12 &&
                pipaBottom >= platform.y &&
                pipaTop > platform.y &&
                platform.x < game.clientWidth / 2 + 60 &&
                platform.x + 85 > game.clientWidth / 2 - 60
            ) {
                velocity = jumpPower;
            }
        });
    }

    /* ПОДЪЁМ КАМЕРЫ */
    if (pipaY > 200) {
        const shift = (pipaY - 200) * 0.04 * delta;

        pipaY -= shift;

        platforms.forEach(platform => {
            platform.y -= shift;
            platform.element.style.bottom = platform.y + "px";
        });

        score += Math.floor(shift);
        scoreElement.textContent = score;

        /* НОВЫЕ ПЛАТФОРМЫ */
        if (platforms.length < 8) {
            const x = Math.random() * (game.clientWidth - 85);
            const highest = Math.max(...platforms.map(p => p.y));

            createPlatform(x, highest + 90);
        }
    }

    pipa.style.bottom = pipaY + "px";

    /* УДАЛЕНИЕ СТАРЫХ ПЛАТФОРМ */
    platforms = platforms.filter(platform => {
        if (platform.y < -20) {
            platform.element.remove();
            return false;
        }
        return true;
    });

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
