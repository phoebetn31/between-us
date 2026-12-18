async function loadCards() {
    const response = await fetch("data/cards.json");

    if (!response.ok) {
        throw new Error("Không thể tải bộ bài");
    }

    return await response.json();
}

function shuffleCards(cards) {
    const shuffled = [...cards];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] =
            [shuffled[j], shuffled[i]];
    }

    return shuffled;
}

let gameState = null;

function createGame(cards, selectedDecks, firstPlayer) {
    const availableCards = cards.filter(card =>
        selectedDecks.has(card.deckId)
    );

    gameState = {
        selectedDecks: [...selectedDecks],
        currentPlayer: firstPlayer,
        turn: 1,
        availableCards: shuffleCards(availableCards),
        offeredCardIds: [],
        activeCardId: null,
        usedCardIds: [],
        status: "playing"
    };

    return gameState;
}

function drawCards() {
    const remainingCards = gameState.availableCards.filter(
        card => !gameState.usedCardIds.includes(card.id)
    );

    const offeredCards = shuffleCards(remainingCards).slice(0, 5);

    gameState.offeredCardIds = offeredCards.map(card => card.id);

    return offeredCards;
}

function flipCard(cardId) {
    if (!gameState || gameState.activeCardId) return null;

    if (!gameState.offeredCardIds.includes(cardId)) {
        return null;
    }

    if (gameState.usedCardIds.includes(cardId)) {
        return null;
    }

    const card = gameState.availableCards.find(
        card => card.id === cardId
    );

    if (!card) return null;

    gameState.activeCardId = cardId;
    gameState.usedCardIds.push(cardId);

    return card;
}

function nextTurn(action = "answered") {
    if (!gameState.activeCardId) return false;

    gameState.currentPlayer =
        gameState.currentPlayer === "Phoebe" ? "Boo" : "Phoebe";

    gameState.turn++;
    gameState.activeCardId = null;

    const remaining = gameState.availableCards.filter(
        card => !gameState.usedCardIds.includes(card.id)
    );

    if (remaining.length === 0) {
        gameState.status = "exhausted";
        return false;
    }

    return true;
}