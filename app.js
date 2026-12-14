const ACTIONS_URL = "https://github.com/detiillimichel-max/Sherlock-busca-/actions";
const HISTORY_KEY = "sherlock-osint-history-v1";
const form = document.querySelector("#search-form");
const input = document.querySelector("#username");
const dialog = document.querySelector("#run-dialog");
const preparedUsername = document.querySelector("#prepared-username");
const openActions = document.querySelector("#open-actions");
const historyList = document.querySelector("#history-list");

function readHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); }
  catch { return []; }
}
function saveHistory(items) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 8)));
}
function renderHistory() {
  const items = readHistory();
  historyList.replaceChildren();
  if (!items.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Suas pesquisas preparadas aparecerão aqui.";
    historyList.append(empty);
    return;
  }
  items.forEach(item => {
    const row = document.createElement("div");
    row.className = "history-item";
    const details = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = item.username;
    const date = document.createElement("small");
    date.textContent = "Preparada em " + new Date(item.createdAt).toLocaleString("pt-BR");
    details.append(name, date);
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Usar novamente";
    button.addEventListener("click", () => {
      input.value = item.username;
      input.focus();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    row.append(details, button);
    historyList.append(row);
  });
}
form.addEventListener("submit", event => {
  event.preventDefault();
  const username = input.value.trim().replace(/^@+/, "");
  if (!/^[a-zA-Z0-9_.-]{1,39}$/.test(username)) {
    input.setCustomValidity("Use de 1 a 39 caracteres: letras, números, ponto, hífen ou sublinhado.");
    input.reportValidity();
    return;
  }
  input.setCustomValidity("");
  const items = readHistory().filter(item => item.username.toLowerCase() !== username.toLowerCase());
  items.unshift({ username, createdAt: new Date().toISOString() });
  saveHistory(items);
  renderHistory();
  preparedUsername.textContent = username;
  openActions.href = ACTIONS_URL;
  dialog.showModal();
});
document.querySelector("#cancel-dialog").addEventListener("click", () => dialog.close());
document.querySelector("#clear-history").addEventListener("click", () => {
  localStorage.removeItem(HISTORY_KEY);
  renderHistory();
});
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
renderHistory();