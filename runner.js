
// ========================
// НАСТРОЙКИ И ЭЛЕМЕНТЫ
// ========================

const pipa = document.getElementById("pipa");
const game = document.getElementById("game");
const scoreText = document.getElementById("score");
const bestScoreText = document.getElementById("bestScore");
const message = document.getElementById("message");

const startButton = document.getElementById("startButton");
const jumpButton = document.getElementById("jumpButton");

let score = 0;
let bestScore = Number(localStorage.getItem("runnerBest")) || 0;

let isPlaying = false;
let isJumping = false;
let pipaY = 0;
let velocity = 0;

let obstacles = [];
let lastObstacle = 0;
let lastTime = 0;
let animationId = null;

const gravity = 0.7;
const jumpPower = 13;

bestScoreText.textContent = bestScore;


// ========================
// ПРЫЖОК
// ========================

function jump() {
    if (!isPlaying || isJumping) return;

    isJumping = true;
    velocity = jumpPower;
}

jumpButton.addEventListener("click", jump);

document.addEventListener("keydown", (event) => {
    if (event.code === "Space" || event.code === "ArrowUp") {
        event.preventDefault();
        jump();
    }
});


// ========================
// СОЗДАНИЕ ПРЕПЯТСТВИЙ
// ========================

function createObstacle() {
    const obstacle = document.createElement("div");

    obstacle.textContent = "🌵";
    obstacle.style.position = "absolute";
    obstacle.style.bottom = "15px";
    obstacle.style.right = "-40px";
    obstacle.style.fontSize = "38px";
    obstacle.style.zIndex = "2";

    game.appendChild(obstacle);

    obstacles.push({
        element: obstacle,
        x: game.clientWidth + 40
    });
}


// ========================
// ЗАПУСК ИГРЫ
// ========================

function startGame() {
    if (isPlaying) return;

    cancelAnimationFrame(animationId);

    obstacles.forEach(obstacle => obstacle.element.remove());
    obstacles = [];

    score = 0;
    pipaY = 0;
    velocity = 0;
    isJumping = false;
    lastObstacle = 0;

    pipa.style.bottom = "25px";
    scoreText.textContent = score;

    message.textContent = "Пипа побежала!";
    startButton.textContent = "Играть заново";

    isPlaying = true;
    lastTime = performance.now();

    animationId = requestAnimationFrame(gameLoop);
}

startButton.addEventListener("click", startGame);


// ========================
// ОСНОВНОЙ ИГРОВОЙ ЦИКЛ
// ========================

function gameLoop(time) {
    if (!isPlaying) return;

    const delta = Math.min((time - lastTime) / 16.67, 2);
    lastTime = time;

    // ФИЗИКА ПРЫЖКА
    if (isJumping) {
        pipaY += velocity * delta;
        velocity -= gravity * delta;

        if (pipaY <= 0) {
            pipaY = 0;
            velocity = 0;
            isJumping = false;
        }

        pipa.style.bottom = (25 + pipaY) + "px";
    }

    // СЧЁТ
    score += delta * 0.1;
    scoreText.textContent = Math.floor(score);

    // СОЗДАНИЕ ПРЕПЯТСТВИЙ
    lastObstacle += delta * 16.67;

    if (lastObstacle > 1500) {
        createObstacle();
        lastObstacle = 0;
    }

    // ДВИЖЕНИЕ ПРЕПЯТСТВИЙ
    obstacles.forEach(obstacle => {
        obstacle.x -= 5 * delta;
        obstacle.element.style.left = obstacle.x + "px";
        obstacle.element.style.right = "auto";
    });

    obstacles = obstacles.filter(obstacle => {
        if (obstacle.x < -50) {
            obstacle.element.remove();
            return false;
        }

        return true;
    });

    // ПРОВЕРКА СТОЛКНОВЕНИЙ
    const pipaRect = pipa.getBoundingClientRect();

    for (const obstacle of obstacles) {
        const obstacleRect = obstacle.element.getBoundingClientRect();

        if (
            pipaRect.left + 12 < obstacleRect.right - 5 &&
            pipaRect.right - 12 > obstacleRect.left + 5 &&
            pipaRect.bottom - 5 > obstacleRect.top + 5 &&
            pipaRect.top + 5 < obstacleRect.bottom
        ) {
            endGame();
            return;
        }
    }

    animationId = requestAnimationFrame(gameLoop);
}


// ========================
// КОНЕЦ ИГРЫ
// ========================

function endGame() {
    isPlaying = false;

    const finalScore = Math.floor(score);

    if (finalScore > bestScore) {
        bestScore = finalScore;
        localStorage.setItem("runnerBest", bestScore);
        bestScoreText.textContent = bestScore;
    }

    message.textContent = "💥 Пипа столкнулась с препятствием! Счёт: " + finalScore;
    startButton.textContent = "Играть снова";
}
