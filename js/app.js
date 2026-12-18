const stars = document.getElementById("stars");

for (let i = 0; i < 30; i++) {
    const star = document.createElement("span");

    star.className = "star";
    star.textContent = "✦";

    star.style.left = Math.random() * 100 + "%";
    star.style.top = Math.random() * 100 + "%";
    star.style.fontSize = (4 + Math.random() * 8) + "px";
    star.style.animationDelay = Math.random() * 3 + "s";

    stars.appendChild(star);
}

const welcomeScreen = document.getElementById("welcome-screen");
const promiseScreen = document.getElementById("promise-screen");

document.getElementById("start-btn").addEventListener("click", () => {
    welcomeScreen.classList.add("hidden");
    promiseScreen.classList.remove("hidden");
});

document.getElementById("back-welcome-btn").addEventListener("click", () => {
    promiseScreen.classList.add("hidden");
    welcomeScreen.classList.remove("hidden");
});

const decks = [
    { id: "warm-up", name: "Warm Up", count: 30 },
    { id: "our-story", name: "Our Story", count: 40 },
    { id: "inner-world", name: "Inner World", count: 40 },
    { id: "safe-place", name: "Safe Place", count: 40 },
    { id: "between-us", name: "Between Us", count: 40 },
    { id: "someday", name: "Someday", count: 30 },
    { id: "after-dark", name: "After Dark", count: 30 },
    { id: "wild-card", name: "Wild Card", count: 20 }
];

const selectedDecks = new Set();

const deckList = document.getElementById("deck-list");

function renderDecks() {
    deckList.innerHTML = decks.map(deck => `
        <button class="deck-item" data-id="${deck.id}">
            <img src="assets/cards/${deck.id}.webp"
                 alt="${deck.name}">
            <span>${deck.name}</span>
            <small>${deck.count} lá</small>
        </button>
    `).join("");
}

renderDecks();

const deckScreen = document.getElementById("deck-screen");

document.getElementById("accept-promise-btn")
    .addEventListener("click", () => {
        promiseScreen.classList.add("hidden");
        deckScreen.classList.remove("hidden");
        window.scrollTo(0, 0);
    });

document.getElementById("back-promise-btn")
    .addEventListener("click", () => {
        deckScreen.classList.add("hidden");
        promiseScreen.classList.remove("hidden");
        window.scrollTo(0, 0);
    });

const confirmDeckBtn = document.getElementById("confirm-deck-btn");

deckList.addEventListener("click", (event) => {
    const item = event.target.closest(".deck-item");

    if (!item) return;

    const deckId = item.dataset.id;

    if (selectedDecks.has(deckId)) {
        selectedDecks.delete(deckId);
    } else {
        selectedDecks.add(deckId);
    }

    updateDeckSelection();
});

function updateDeckSelection() {
    document.querySelectorAll(".deck-item").forEach(item => {
        const selected = selectedDecks.has(item.dataset.id);

        item.classList.toggle("selected", selected);
        item.setAttribute("aria-pressed", selected);
    });

    confirmDeckBtn.disabled = selectedDecks.size === 0;

    selectAllBtn.textContent =
    selectedDecks.size === decks.length
        ? "Bỏ chọn tất cả"
        : "Chọn tất cả";

    const totalCards = decks
        .filter(deck => selectedDecks.has(deck.id))
        .reduce((total, deck) => total + deck.count, 0);

    document.getElementById("deck-summary").textContent =
        `${selectedDecks.size}/8 chủ đề · ${totalCards} lá bài`;
}

const selectAllBtn = document.getElementById("select-all-btn");

selectAllBtn.addEventListener("click", () => {
    if (selectedDecks.size === decks.length) {
        selectedDecks.clear();
    } else {
        decks.forEach(deck => selectedDecks.add(deck.id));
    }

    updateDeckSelection();
});

const playerScreen = document.getElementById("player-screen");

confirmDeckBtn.addEventListener("click", () => {
    if (selectedDecks.size === 0) return;

    deckScreen.classList.add("hidden");
    playerScreen.classList.remove("hidden");
    window.scrollTo(0, 0);
});

document.getElementById("back-deck-btn")
    .addEventListener("click", () => {
        playerScreen.classList.add("hidden");
        deckScreen.classList.remove("hidden");
    });

let currentPlayer = null;

const playerOptions = document.querySelectorAll(".player-option");
const confirmPlayerBtn = document.getElementById("confirm-player-btn");

function selectPlayer(player) {
    currentPlayer = player;

    playerOptions.forEach(option => {
        const selected = option.dataset.player === player;

        option.classList.toggle("selected", selected);
        option.setAttribute("aria-pressed", selected);
    });

    confirmPlayerBtn.disabled = false;
}

playerOptions.forEach(option => {
    option.addEventListener("click", () => {
        selectPlayer(option.dataset.player);
    });
});

document.getElementById("random-player-btn")
    .addEventListener("click", () => {
        const players = ["Phoebe", "Boo"];

        const randomIndex = Math.floor(
            Math.random() * players.length
        );

        selectPlayer(players[randomIndex]);
    });

const gameScreen = document.getElementById("game-screen");
const gameCardFan = document.getElementById("game-card-fan");

function renderTurn(restore = false) {
    const player = gameState.currentPlayer;
    const listener = player === "Phoebe" ? "Boo" : "Phoebe";

    document.getElementById("turn-number").textContent =
        `Lượt ${gameState.turn}`;

    document.getElementById("current-player").textContent =
        `${player} rút bài`;

    document.getElementById("listening-player").textContent =
        `${listener} lắng nghe ♡`;

    const avatar = document.getElementById("current-avatar");

    avatar.textContent = player === "Phoebe" ? "P" : "B";
    avatar.className = `avatar ${player.toLowerCase()}`;

    const offeredCards = restore
    ? gameState.offeredCardIds.map(id =>
        gameState.availableCards.find(card => card.id === id)
    ).filter(Boolean)
    : drawCards();

    gameCardFan.innerHTML = offeredCards.map((card, index) => `
        <button class="game-card"
                data-id="${card.id}"
                style="
                    --angle: ${(index - (offeredCards.length - 1) / 2) * 17}deg;
                    --slot: ${index - (offeredCards.length - 1) / 2};
                    z-index: ${5 - Math.abs(index - (offeredCards.length - 1) / 2)};
                " * 20}deg"
                aria-label="Lá bài ${index + 1}, ${card.deckId}">

            <img src="assets/cards/${card.deckId}.webp" alt="">

        </button>
    `).join("");
}

confirmPlayerBtn.addEventListener("click", async () => {
    if (!currentPlayer) return;

    confirmPlayerBtn.disabled = true;

    try {
        const cards = await loadCards();

        createGame(cards, selectedDecks, currentPlayer);

        renderTurn();

        playerScreen.classList.add("hidden");
        gameScreen.classList.remove("hidden");

        window.scrollTo(0, 0);

    } catch (error) {
        console.error(error);
        alert("Không thể tải bộ bài. Vui lòng thử lại.");
    } finally {
        confirmPlayerBtn.disabled = false;
    }
});

gameCardFan.addEventListener("click", (event) => {
    const item = event.target.closest(".game-card");

    if (!item) return;

    const card = flipCard(item.dataset.id);

    if (!card) return;

    revealCard(card);
});

function revealCard(card) {
    const revealedCard = document.getElementById("revealed-card");
    const inner = document.querySelector(".flip-card-inner");

    const deck = decks.find(deck => deck.id === card.deckId);

    document.getElementById("revealed-card-image").src =
        `assets/cards/${card.deckId}.webp`;

    document.getElementById("question-category").textContent =
        deck.name;

    document.getElementById("question-text").textContent =
        card.text;

    inner.classList.remove("flipped");

    gameCardFan.classList.add("hidden");
    revealedCard.classList.remove("hidden");

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            inner.classList.add("flipped");
        });
    });
}

function handleNextTurn(action) {
    if (!gameState.activeCardId) return;

    const hasCards = nextTurn(action);

    document.getElementById("revealed-card")
        .classList.add("hidden");

    if (hasCards) {
        gameCardFan.classList.remove("hidden");
        renderTurn();
    } else {
        gameCardFan.classList.add("hidden");
        endGame();
    }
}

document.getElementById("next-turn-btn")
    .addEventListener("click", () => {
        handleNextTurn("answered");
    });

document.getElementById("skip-card-btn")
    .addEventListener("click", () => {
        handleNextTurn("skipped");
    });

const resumeBtn = document.getElementById("resume-btn");

function updateResumeButton() {
    const savedGame = loadSession();

    resumeBtn.classList.toggle(
        "hidden",
        !savedGame || savedGame.status !== "playing"
    );
}

resumeBtn.addEventListener("click", () => {
    const savedGame = loadSession();

    if (!savedGame || savedGame.status !== "playing") return;

    gameState = savedGame;

    welcomeScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    gameCardFan.classList.remove("hidden");

    document.getElementById("revealed-card")
        .classList.add("hidden");

    renderTurn(true);

    if (gameState.activeCardId) {
        const card = gameState.availableCards.find(
            card => card.id === gameState.activeCardId
        );

        if (card) revealCard(card);
    }

    window.scrollTo(0, 0);
});

updateResumeButton();

const summaryScreen = document.getElementById("summary-screen");

function endGame() {
    if (!gameState) return;

    document.getElementById("opened-count").textContent =
        gameState.usedCardIds.length;

    gameState.status = "finished";

    clearSession();

    gameScreen.classList.add("hidden");
    summaryScreen.classList.remove("hidden");

    updateResumeButton();
    window.scrollTo(0, 0);
}

document.getElementById("end-game-btn")
    .addEventListener("click", () => {
        if (confirm("Mình kết thúc buổi trò chuyện tại đây nhé?")) {
            endGame();
        }
    });

document.getElementById("home-btn")
    .addEventListener("click", () => {
        summaryScreen.classList.add("hidden");
        welcomeScreen.classList.remove("hidden");

        gameState = null;
        currentPlayer = null;
        selectedDecks.clear();

        updateDeckSelection();

        playerOptions.forEach(option => {
            option.classList.remove("selected");
            option.setAttribute("aria-pressed", "false");
        });

        confirmPlayerBtn.disabled = true;

        document.getElementById("revealed-card")
            .classList.add("hidden");

        gameCardFan.classList.remove("hidden");
    }); 