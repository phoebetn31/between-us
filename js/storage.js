const SESSION_KEY = "between-us-session";
const DEFERRED_KEY = "between-us-deferred";

function saveSession(state) {
    localStorage.setItem(
        SESSION_KEY,
        JSON.stringify(state)
    );
}

function loadSession() {
    try {
        return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch (error) {
        console.error("Lỗi đọc phiên chơi:", error);
        return null;
    }
}

function clearSession() {
    localStorage.removeItem(SESSION_KEY);
}