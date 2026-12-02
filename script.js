
/* =========================
   ОСНОВНОЙ КЛИКЕР
========================= */

const scoreElement = document.getElementById("score");
const recordElement = document.getElementById("record");

let soundEnabled = localStorage.getItem("pipaSound") !== "off";
let currentLanguage = localStorage.getItem("pipaLanguage") || "ru";

if (scoreElement && recordElement) {

    let clicks = Number(localStorage.getItem("clicks")) || 0;
    let record = Number(localStorage.getItem("record")) || 0;
    let totalClicks = Number(localStorage.getItem("totalClicks")) || 0;

    /* =========================
       ПОЗДРАВЛЕНИЕ КОРОЛЕВЫ
    ========================= */

    function checkQueenReward() {
        if (
            totalClicks >= 10000 &&
            !localStorage.getItem("queenRewardUsed")
        ) {
            const modal = document.getElementById("queenModal");
            const video = document.getElementById("queenVideo");

            if (modal) {
                localStorage.setItem("queenRewardUsed", "yes");
                modal.style.display = "flex";

                if (video) {
                    video.muted = !soundEnabled;
                    video.play().catch(() => {});
                }
            }
        }
    }

    window.closeQueenModal = function() {
        const modal = document.getElementById("queenModal");
        const video = document.getElementById("queenVideo");

        if (modal) {
            modal.style.display = "none";
        }

        if (video) {
            video.pause();
            video.currentTime = 0;
        }
    };

    /* =========================
       ЗВАНИЯ
    ========================= */

    let currentRank = "";

    const rankElement = document.getElementById("rank");

    const ranks = [
        { clicks: 100000, ru: "💎 Правая лапа Пипы", en: "💎 Pipa's Right Hand" },
        { clicks: 10000, ru: "🧹 Прислуга Пипы", en: "🧹 Pipa's Servant" },
        { clicks: 5000, ru: "⭐ Легенда Пипы", en: "⭐ Pipa's Legend" },
        { clicks: 1000, ru: "👑 Поклонник Королевы", en: "👑 Queen's Fan" },
        { clicks: 500, ru: "🍎 Поставщик вкусняшек", en: "🍎 Treat Supplier" },
        { clicks: 100, ru: "🌾 Любитель чумизы", en: "🌾 Chumiza Lover" },
        { clicks: 1, ru: "🐥 Знакомый Пипы", en: "🐥 Pipa's Acquaintance" }
    ];

    function updateRank() {
        const rank = ranks.find(rank => totalClicks >= rank.clicks);

        const newRank = rank
            ? (currentLanguage === "en" ? rank.en : rank.ru)
            : (currentLanguage === "en" ? "🐣 Newbie" : "🐣 Новичок");

        if (currentRank !== "" && currentRank !== newRank) {
            const notification = document.getElementById("rankNotification");
            const notificationText = document.getElementById("rankNotificationText");

            if (notification && notificationText) {
                notificationText.textContent = newRank;
                notification.classList.add("show");

                setTimeout(() => {
                    notification.classList.remove("show");
                }, 3000);
            }
        }

        currentRank = newRank;

        if (rankElement) {
            rankElement.textContent = newRank;
        }
    }

    updateRank();

    scoreElement.textContent = clicks;
    recordElement.textContent = record;

    /* =========================
       ЗВУК
    ========================= */

    const clickSound = new Audio("pipa_chirp (1)-[AudioTrimmer.com].mp3");

    /* =========================
       ГНЕВ ПИПЫ
    ========================= */

    const angerImage = new Image();
    angerImage.src = "./Сердитый волнистый попугай в красном наряде (1).png";

    function triggerPipaAnger() {
        const pipaImage = document.querySelector(".pipa-button img");

        if (!pipaImage) return;

        const originalImage = pipaImage.src;

        function showAnger() {
            pipaImage.src = angerImage.src;

            clicks = Math.max(0, clicks - 1000);

            localStorage.setItem("clicks", clicks);
            scoreElement.textContent = clicks;

            if (soundEnabled) {
                const angerSound = new Audio(
                    "21775805516323 (online-audio-converter (mp3cut.net).mp3"
                );

                angerSound.play().catch(() => {});
            }

            setTimeout(() => {
                pipaImage.src = originalImage;
            }, 2000);
        }

        if (angerImage.complete && angerImage.naturalWidth > 0) {
            showAnger();
        } else {
            angerImage.onload = showAnger;
        }
    }
/* =========================
   УЛУЧШЕНИЯ КЛИКЕРА
========================= */

window.clickMultiplier =
    Number(localStorage.getItem("clickMultiplier")) || 1;

window.buyUpgrade = function(multiplier) {
    const prices = {
        2: 1000,
        3: 5000,
        5: 15000,
        10: 50000
    };

    const price = prices[multiplier];
    const message = document.getElementById("upgradeMessage");

    if (!price || multiplier <= window.clickMultiplier) return;

    if (clicks < price) {
        if (message) message.textContent = "Недостаточно кликов!";
        return;
    }

    clicks -= price;
    window.clickMultiplier = multiplier;

    localStorage.setItem("clicks", clicks);
    localStorage.setItem("clickMultiplier", multiplier);

    scoreElement.textContent = clicks;

    const shopCoins = document.getElementById("shopCoins");
    if (shopCoins) shopCoins.textContent = clicks;

    if (message) {
        message.textContent = "Улучшение ×" + multiplier + " куплено!";
    }

    renderUpgrades();
};

window.renderUpgrades = function() {
    document.querySelectorAll("#shopUpgrades [data-upgrade]").forEach(button => {
        const level = Number(button.dataset.upgrade);
        const bought = level <= window.clickMultiplier;

        button.textContent = bought ? "Куплено" : "Купить";
        button.disabled = bought;
    });
};

renderUpgrades();
   /* =========================
   СУПЕРПРЫЖОК
========================= */

window.buyJumpUpgrade = function() {
    const price = 50000;
    const button = document.getElementById("buyJumpUpgradeButton");

    if (localStorage.getItem("jumpUpgradePurchased") === "true") {
        return;
    }

    if (clicks < price) {
        document.getElementById("upgradeMessage").textContent =
            "Недостаточно кликов!";
        return;
    }

    clicks -= price;

    localStorage.setItem("clicks", clicks);
    localStorage.setItem("jumpUpgradePurchased", "true");

    scoreElement.textContent = clicks;

    const shopCoins = document.getElementById("shopCoins");
    if (shopCoins) shopCoins.textContent = clicks;

    document.getElementById("upgradeMessage").textContent =
        "🪽 Суперпрыжок куплен!";

    updateJumpUpgradeButton();
};

window.updateJumpUpgradeButton = function() {
    const button = document.getElementById("buyJumpUpgradeButton");

    if (!button) return;

    const purchased =
        localStorage.getItem("jumpUpgradePurchased") === "true";

    button.textContent = purchased ? "Куплено" : "Купить";
    button.disabled = purchased;
};

updateJumpUpgradeButton();
    /* =========================
       КЛИК ПО ПИПЕ
    ========================= */

    window.clickButton = function() {

        if (soundEnabled) {
            const sound = clickSound.cloneNode();
            sound.play().catch(() => {});
        }

     clicks += window.clickMultiplier;
        const angerTriggered = Math.random() < 0.0005;

        if (angerTriggered) {
            triggerPipaAnger();
        }

        totalClicks++;

        localStorage.setItem("totalClicks", totalClicks);

        updateRank();
        checkQueenReward();

        if (clicks > record) {
            record = clicks;
            localStorage.setItem("record", record);
            recordElement.textContent = record;
        }

        localStorage.setItem("clicks", clicks);
        scoreElement.textContent = clicks;

        // Украшение «Летящие +1»
        if (activeDecoration.includes("plus-one")) {
            const pipaButton = document.querySelector(".pipa-button");

            if (pipaButton) {
                const plus = document.createElement("span");

                plus.className = "plus-one";
plus.textContent = "+" + window.clickMultiplier;

                const direction = Math.random() < 0.5 ? -1 : 1;

                plus.style.setProperty(
                    "--fly-x",
                    direction * 70 + "px"
                );

                pipaButton.appendChild(plus);

                setTimeout(() => plus.remove(), 1000);
            }
        }
    }; // ВАЖНО: закрытие функции клика

    /* =========================
       СБРОС КЛИКОВ
    ========================= */

    window.resetClicks = function() {
        clicks = 0;

        localStorage.setItem("clicks", clicks);
        scoreElement.textContent = clicks;
    };

    /* =========================
       СМЕНА ФОНА
    ========================= */

    const backgrounds = [
        "blue",
        "white",
        "purple",
        "feathers",
        "yellow",
        "cere",
        "pink"
    ];

    let currentBackground = backgrounds.indexOf(
        [...document.body.classList].find(bg => backgrounds.includes(bg))
    );

    if (currentBackground === -1) {
        currentBackground = 0;
    }

    window.changeBackground = function() {
        currentBackground++;

        if (currentBackground >= backgrounds.length) {
            currentBackground = 0;
        }

        document.body.className = backgrounds[currentBackground];

        // Сохраняем RED PACK при смене фона
        if (activeDecoration.includes("red-pack")) {
            document.body.classList.add("red-pack");
        }
    };

    /* =========================
       ПРОМОКОДЫ
    ========================= */

    let promoMessageTimer;

    window.activatePromo = function() {
        const input = document.getElementById("promoInput");
        const message = document.getElementById("promoMessage");

        if (!input || !message) return;

        const code = input.value.trim().toUpperCase();

        function showPromoMessage(text) {
            message.textContent = text;

            clearTimeout(promoMessageTimer);

            promoMessageTimer = setTimeout(() => {
                message.textContent = "";
            }, 2500);
        }

        const promoCodes = {
            "PIPA67": {
                clicks: 6767,
                message: "🎉 Получено 6767 кликов!"
            },
            "PIPA100": {
                clicks: 10000,
                message: "👑 Получено 10 000 кликов!"
            },
            "PIPA2027": {
                clicks: 2027,
                message: "🎊 Получено 2027 кликов!"
            },
            "PIPA^&": {
                clicks: 676767,
                message: "👑 Активирован секретный промокод"
            },
             "PIPA1.0": {
                clicks: 100000,
                message: "👑 Активирован промокод релиза"
             }
        };

        if (!promoCodes[code]) {
            showPromoMessage("❌ Неверный промокод!");
            return;
        }

        const storageKey = "promo_" + code;

        if (localStorage.getItem(storageKey)) {
            showPromoMessage("❌ Промокод уже использован!");
            return;
        }

        const bonus = promoCodes[code].clicks;

        clicks += bonus;
        totalClicks += bonus;

        localStorage.setItem("clicks", clicks);
        localStorage.setItem("totalClicks", totalClicks);
        localStorage.setItem(storageKey, "used");

        checkQueenReward();

        if (clicks > record) {
            record = clicks;
            localStorage.setItem("record", record);
        }

        scoreElement.textContent = clicks;
        recordElement.textContent = record;

        updateRank();

        showPromoMessage(promoCodes[code].message);

        input.value = "";
    };

    /* =========================
       МАГАЗИН СКИНОВ ПИПЫ
    ========================= */

    const skins = [
        {
            id: "cool",
            name: "😎 Крутая Пипа",
            price: 5000,
            image: "circular-glossy-button-badge-transparent.png"
        },
        {
            id: "newyear",
            name: "🎄 Новогодняя Пипа",
            price: 10000,
            image: "circular-glossy-button-badge-3-transparent.png"
        },
        {
            id: "cyberpunk",
            name: "💜 Киберпанк Пипа",
            price: 20000,
            image: "cool-cyberpunk-style-light-blue-transparent.png"
        },
        {
            id: "queen",
            name: "👑 Королева Пипа",
            price: 67000,
            image: "royal-budgie-crown-transparent.png"
        }
    ];

    let purchasedSkins = JSON.parse(
        localStorage.getItem("purchasedSkins") || '["default"]'
    );

    let activeSkin = localStorage.getItem("activeSkin") || "default";

    /* =========================
       УКРАШЕНИЯ
    ========================= */

    let purchasedDecorations = JSON.parse(
        localStorage.getItem("purchasedDecorations") || "[]"
    );

    let savedDecoration = localStorage.getItem("activeDecoration");
    let activeDecoration = [];

    try {
        const parsed = JSON.parse(savedDecoration);

        if (Array.isArray(parsed)) {
            activeDecoration = parsed;
        } else if (savedDecoration && savedDecoration !== "none") {
            activeDecoration = [savedDecoration];
        }
    } catch {
        if (savedDecoration && savedDecoration !== "none") {
            activeDecoration = [savedDecoration];
        }
    }

    // Проверка сохранённых украшений
    activeDecoration = activeDecoration.filter(item =>
        purchasedDecorations.includes(item)
    );

    // Включаем RED PACK при загрузке
    document.body.classList.toggle(
        "red-pack",
        activeDecoration.includes("red-pack")
    );

    /* =========================
       ПОЛУЧЕНИЕ ИЗОБРАЖЕНИЯ
    ========================= */

    function getSkinImage(id) {
        if (id === "default") {
            return "button_transparent.png";
        }

        const skin = skins.find(item => item.id === id);

        return skin ? skin.image : "button_transparent.png";
    }

    /* =========================
       ПРИМЕНЕНИЕ СКИНА
    ========================= */

    function applySkin(id) {
        activeSkin = id;

        localStorage.setItem("activeSkin", id);

        const image = document.querySelector(".pipa-button img");

        if (image) {
            image.src = getSkinImage(id);
        }

        renderSkins();
    }

    /* =========================
       КАРТОЧКИ СКИНОВ
    ========================= */

    function renderSkins() {
        const container = document.getElementById("shopSkins");
        const balance = document.getElementById("shopCoins");

        if (!container) return;

        if (balance) {
            balance.textContent = clicks;
        }

        const allSkins = [
            {
                id: "default",
                name: "🐦 Обычная Пипа",
                price: 0,
                image: "button_transparent.png"
            },
            ...skins
        ];

        container.innerHTML = `
            <h3>🎨 Скины Пипы</h3>

            <div class="skin-grid">
                ${allSkins.map(skin => {
                    const owned = purchasedSkins.includes(skin.id);
                    const active = activeSkin === skin.id;

                    let buttonText;

                    if (active) {
                        buttonText = "Надет";
                    } else if (owned) {
                        buttonText = "Надеть";
                    } else {
                        buttonText = "Купить";
                    }

                    return `
                        <div class="skin-card">
                            <img src="${skin.image}" alt="${skin.name}">
                            <h4>${skin.name}</h4>

                            <p>
                                ${skin.price === 0
                                    ? "Бесплатно"
                                    : skin.price.toLocaleString("ru-RU") + " кликов"}
                            </p>

                            <button
                                class="skin-action"
                                data-skin="${skin.id}"
                                ${active ? "disabled" : ""}
                            >
                                ${buttonText}
                            </button>
                        </div>
                    `;
                }).join("")}
            </div>
        `;

        container.querySelectorAll(".skin-action").forEach(button => {
            button.addEventListener("click", () => {
                const id = button.dataset.skin;
                const skin = skins.find(item => item.id === id);

                if (purchasedSkins.includes(id)) {
                    applySkin(id);
                    return;
                }

                if (!skin || clicks < skin.price) {
                    alert("❌ Недостаточно кликов!");
                    return;
                }

                clicks -= skin.price;

                purchasedSkins.push(id);

                localStorage.setItem("clicks", clicks);

                localStorage.setItem(
                    "purchasedSkins",
                    JSON.stringify(purchasedSkins)
                );

                scoreElement.textContent = clicks;

                applySkin(id);
            });
        });
    }

    /* =========================
       КАРТОЧКИ УКРАШЕНИЙ
    ========================= */

    function renderDecorations() {
        const container = document.getElementById("shopDecorations");
        const balance = document.getElementById("shopCoins");

        if (!container) return;

        if (balance) balance.textContent = clicks;

        const plusOwned = purchasedDecorations.includes("plus-one");
        const plusActive = activeDecoration.includes("plus-one");

        const redOwned = purchasedDecorations.includes("red-pack");
        const redActive = activeDecoration.includes("red-pack");

        container.innerHTML = `
            <h3>🎀 Украшения Пипы</h3>

            <div class="skin-grid">

                <div class="skin-card">
                    <div class="decoration-preview">+1</div>
                    <h4>✨ Летящие +1</h4>
                    <p>5 000 кликов</p>

                    <button id="plusOneButton" class="decoration-button">
                        ${!plusOwned ? "Купить" : plusActive ? "Снять" : "Надеть"}
                    </button>
                </div>

                <div class="skin-card">
                    <div class="decoration-preview red-pack-preview">
                        RED PACK
                    </div>
                    <h4>🔥 RED PACK</h4>
                    <p>15 000 кликов</p>

                    <button id="redPackButton" class="decoration-button">
                        ${!redOwned ? "Купить" : redActive ? "Снять" : "Надеть"}
                    </button>
                </div>

            </div>
        `;

        // ЛЕТЯЩИЕ +1
        document.getElementById("plusOneButton").addEventListener("click", () => {
            if (plusOwned) {
                if (plusActive) {
                    activeDecoration = activeDecoration.filter(
                        item => item !== "plus-one"
                    );
                } else {
                    activeDecoration.push("plus-one");
                }
            } else {
                if (clicks < 5000) {
                    alert("❌ Недостаточно кликов!");
                    return;
                }

                clicks -= 5000;
                purchasedDecorations.push("plus-one");
                activeDecoration.push("plus-one");
            }

            saveDecorations();
        });

        // RED PACK
        document.getElementById("redPackButton").addEventListener("click", () => {
            if (redOwned) {
                if (redActive) {
                    activeDecoration = activeDecoration.filter(
                        item => item !== "red-pack"
                    );
                } else {
                    activeDecoration.push("red-pack");
                }
            } else {
                if (clicks < 15000) {
                    alert("❌ Недостаточно кликов!");
                    return;
                }

                clicks -= 15000;
                purchasedDecorations.push("red-pack");
                activeDecoration.push("red-pack");
            }

            saveDecorations();
        });

        function saveDecorations() {
            localStorage.setItem("clicks", clicks);

            localStorage.setItem(
                "purchasedDecorations",
                JSON.stringify(purchasedDecorations)
            );

            localStorage.setItem(
                "activeDecoration",
                JSON.stringify(activeDecoration)
            );

            scoreElement.textContent = clicks;

            document.body.classList.toggle(
                "red-pack",
                activeDecoration.includes("red-pack")
            );

            renderDecorations();
        }
    }

    /* =========================
       ОТКРЫТИЕ МАГАЗИНА
    ========================= */

    window.openShop = function() {
        const shop = document.getElementById("shopModal");

        if (!shop) return;

        shop.style.display = "flex";

        renderSkins();
        renderDecorations();

        showShopTab(
            "skins",
            document.querySelectorAll(".shop-tab")[1]
        );
    };

    /* =========================
       ЗАКРЫТИЕ МАГАЗИНА
    ========================= */

    window.closeShop = function() {
        const shop = document.getElementById("shopModal");

        if (shop) {
            shop.style.display = "none";
        }
    };

    /* =========================
       ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК
    ========================= */

    window.showShopTab = function(tab, button) {
        const sections = {
            upgrades: document.getElementById("shopUpgrades"),
            skins: document.getElementById("shopSkins"),
            decorations: document.getElementById("shopDecorations")
        };

        Object.values(sections).forEach(section => {
            if (section) {
                section.style.display = "none";
            }
        });

        if (sections[tab]) {
            sections[tab].style.display = "block";
        }

        document.querySelectorAll(".shop-tab").forEach(item => {
            item.classList.remove("active");
        });

        if (button) {
            button.classList.add("active");
        }
    };

    /* =========================
       ВОССТАНОВЛЕНИЕ СКИНА
    ========================= */

    if (!purchasedSkins.includes(activeSkin)) {
        activeSkin = "default";
    }

    applySkin(activeSkin);
}

/* =========================
   МИНИ-ИГРА
========================= */

const miniArea = document.getElementById("miniGameArea");

if (miniArea) {

    const miniPipa = document.getElementById("miniPipa");
    const miniScoreText = document.getElementById("miniScore");
    const startMiniButton = document.getElementById("startMiniGame");

    let miniScore = 0;

    const eatingSound = new Audio("pipa_chirp (1)-[AudioTrimmer.com].mp3");

    let miniRunning = false;
    let spawnTimer;
    let gameTimer;
    let fallTimers = [];

    /* Движение Пипы */

    function movePipa(event) {
        if (!miniRunning) return;

        const rect = miniArea.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const half = miniPipa.offsetWidth / 2;

        const safeX = Math.max(
            half,
            Math.min(rect.width - half, x)
        );

        miniPipa.style.left = safeX + "px";
    }

    miniArea.addEventListener("pointermove", movePipa);

    /* Создание предметов */

    function createItem() {
        if (!miniRunning) return;

        const item = document.createElement("div");
        const random = Math.random();

        let type;
        let points = 0;

        if (random < 0.55) {
            type = "🌾";
            points = 1;
        } else if (random < 0.65) {
            type = "✨";
            points = 3;
        } else {
            type = "💩";
        }

        item.textContent = type;
        item.style.position = "absolute";
        item.style.top = "0px";
        item.style.left = Math.random() * 90 + "%";
        item.style.fontSize = "27px";
        item.style.zIndex = "1";

        miniArea.appendChild(item);

        let y = 0;

        const fallTimer = setInterval(() => {

            if (!miniRunning) {
                clearInterval(fallTimer);
                item.remove();
                return;
            }

            y += 3;
            item.style.top = y + "px";

            const itemRect = item.getBoundingClientRect();
            const pipaRect = miniPipa.getBoundingClientRect();

            const caught =
                itemRect.bottom >= pipaRect.top &&
                itemRect.top <= pipaRect.bottom &&
                itemRect.right >= pipaRect.left &&
                itemRect.left <= pipaRect.right;

            if (caught) {
                clearInterval(fallTimer);
                item.remove();

                if (type === "💩") {
                    endGame();
                } else {
                    const sound = eatingSound.cloneNode();
                    sound.play().catch(() => {});

                    miniScore += points;
                    miniScoreText.textContent = miniScore;
                }
            }

            if (y > miniArea.clientHeight) {
                clearInterval(fallTimer);
                item.remove();
            }

        }, 20);

        fallTimers.push(fallTimer);
    }

    /* Очистка предметов */

    function clearItems() {
        fallTimers.forEach(timer => clearInterval(timer));
        fallTimers = [];

        miniArea.querySelectorAll("div").forEach(item => item.remove());
    }

    /* Остановка игры */

    function stopGame() {
        miniRunning = false;

        clearInterval(spawnTimer);
        clearTimeout(gameTimer);

        clearItems();
    }

    /* Конец игры */

    function endGame() {
        stopGame();

        startMiniButton.textContent = "Играть ещё раз";

        alert("Пипа поймала какашку! Очки: " + miniScore);
    }

    /* Начало игры */

    startMiniButton.addEventListener("click", () => {

        if (miniRunning) return;

        clearItems();

        miniScore = 0;
        miniScoreText.textContent = "0";

        miniRunning = true;

        startMiniButton.textContent = "Игра идёт!";

        spawnTimer = setInterval(createItem, 1000);

        gameTimer = setTimeout(() => {

            if (miniRunning) {
                stopGame();

                startMiniButton.textContent = "Играть ещё раз";

                alert("Время вышло! Очки: " + miniScore);
            }

        }, 30000);
    });
}

/* =========================
   МЕНЮ НАСТРОЕК
========================= */

const settingsButton = document.getElementById("settingsButton");
const settingsModal = document.getElementById("settingsModal");
const closeSettings = document.getElementById("closeSettings");
const applySettings = document.getElementById("applySettings");

const languageSelect = document.getElementById("languageSelect");
const soundSelect = document.getElementById("soundSelect");

if (languageSelect) {
    languageSelect.value =
        localStorage.getItem("pipaLanguage") || "ru";
}

if (soundSelect) {
    soundSelect.value =
        localStorage.getItem("pipaSound") || "on";
}

if (settingsButton && settingsModal) {
    settingsButton.addEventListener("click", () => {
        settingsModal.style.display = "flex";
    });
}

if (closeSettings && settingsModal) {
    closeSettings.addEventListener("click", () => {
        settingsModal.style.display = "none";
    });
}

if (applySettings) {
    applySettings.addEventListener("click", () => {

        if (languageSelect) {
            localStorage.setItem("pipaLanguage", languageSelect.value);
            changeLanguage(languageSelect.value);
        }

        if (soundSelect) {
            localStorage.setItem("pipaSound", soundSelect.value);
            soundEnabled = soundSelect.value === "on";
        }

        settingsModal.style.display = "none";
    });
}

/* =========================
   ПЕРЕВОД ИНТЕРФЕЙСА
========================= */

function changeLanguage(lang) {

    currentLanguage = lang;

    const translations = {
        ru: {
            aboutTitle: "О Пипе 🦜",
            aboutText: "Пипа - волнистый попугайчик и главная героиня этой игры. Она любит чумизу, свой стенд и фрукты. Именно Пипа вдохновила меня создать этот кликер!",
            reset: "Сбросить клики",
            stats: "Статистика",
            background: "Сменить фон",
            title: "ПИПА КЛИКЕР",
            subtitle: "КЛИКАЙ НА ПИПУ",
            record: "Рекорд:",
            feed: "🌾 Покормить Пипу",
            promoPlaceholder: "Промокод",
            promoActivate: "Активировать",
            settingsTitle: "⚙️ Настройки",
            language: "Язык:",
            sound: "Звук:",
            soundOn: "Включён",
            soundOff: "Выключен",
            apply: "Применить",
            close: "Закрыть",
            queenTitle: "👑 КОРОЛЕВА ПИПА ПОЗДРАВЛЯЕТ ТЕБЯ!",
            queenText: "🎉 Ты набрал 10 000 общих кликов!"
        },

        en: {
            aboutTitle: "About Pipa 🦜",
            aboutText: "Pipa is a budgie and the main character of this game. She loves millet, her stand and fruit. Pipa inspired me to create this clicker!",
            reset: "Reset clicks",
            stats: "Statistics",
            background: "Change background",
            title: "PIPA CLICKER",
            subtitle: "CLICK ON PIPA",
            record: "Record:",
            feed: "🌾 Feed Pipa",
            promoPlaceholder: "Promo code",
            promoActivate: "Activate",
            settingsTitle: "⚙️ Settings",
            language: "Language:",
            sound: "Sound:",
            soundOn: "On",
            soundOff: "Off",
            apply: "Apply",
            close: "Close",
            queenTitle: "👑 QUEEN PIPA CONGRATULATES YOU!",
            queenText: "🎉 You reached 10,000 total clicks!"
        }
    };

    const t = translations[lang] || translations.ru;

    const setText = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    };

    setText("aboutTitle", t.aboutTitle);
    setText("aboutText", t.aboutText);
    setText("resetButton", t.reset);

    const statsLabel = document.querySelector(".stats-button span");
    if (statsLabel) statsLabel.textContent = t.stats;

    setText("backgroundButton", t.background);
    setText("mainTitle", t.title);
    setText("mainSubtitle", t.subtitle);
    setText("recordLabel", t.record);
    setText("feedButton", t.feed);

    const promoInput = document.getElementById("promoInput");
    if (promoInput) promoInput.placeholder = t.promoPlaceholder;

    setText("promoActivate", t.promoActivate);
    setText("settingsTitle", t.settingsTitle);
    setText("languageLabel", t.language);
    setText("soundLabel", t.sound);
    setText("soundOn", t.soundOn);
    setText("soundOff", t.soundOff);
    setText("applySettings", t.apply);
    setText("closeSettings", t.close);
    setText("queenTitle", t.queenTitle);
    setText("queenText", t.queenText);

    setText(
        "rankNotificationTitle",
        lang === "en" ? "🎉 NEW RANK!" : "🎉 НОВОЕ ЗВАНИЕ!"
    );
}

changeLanguage(currentLanguage);
