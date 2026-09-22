const playersInput = document.getElementById("players");
const playerList = document.getElementById("player-list");
const linksList = document.getElementById("links");
const scrollCue = document.getElementById("scroll-cue");

let players = [];

function renderEmptyState() {
  linksList.innerHTML = '<li class="empty-state">Your generated player cards will appear here after you start a round.</li>';
}

function renderPlayers() {
  if (players.length === 0) {
    playerList.innerHTML = '<li class="name-empty">Your player list will appear here.</li>';
    return;
  }

  playerList.innerHTML = "";

  players.forEach((name, index) => {
    const item = document.createElement("li");
    item.className = "name-item";

    const tag = document.createElement("span");
    tag.className = "name-tag";
    tag.innerText = name;

    const removeBtn = document.createElement("button");
    removeBtn.className = "remove-btn";
    removeBtn.type = "button";
    removeBtn.innerText = "-";
    removeBtn.setAttribute("aria-label", `Remove ${name}`);
    removeBtn.addEventListener("click", () => removePlayer(index));

    item.appendChild(tag);
    item.appendChild(removeBtn);
    playerList.appendChild(item);
  });
}

function addPlayer() {
  const name = playersInput.value.trim();

  if (!name) {
    return;
  }

  players.push(name);
  playersInput.value = "";
  renderPlayers();
  playersInput.focus();
}

function removePlayer(index) {
  players.splice(index, 1);
  renderPlayers();
}

function shuffleDeck(deck) {
  const shuffled = [...deck];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }

  return shuffled;
}

function divideDeck(deck, playerCount) {
  const pools = [];
  const basePoolSize = Math.floor(deck.length / playerCount);
  const playersWithExtraNumber = deck.length % playerCount;
  let start = 0;

  for (let playerIndex = 0; playerIndex < playerCount; playerIndex += 1) {
    const poolSize = basePoolSize + (playerIndex < playersWithExtraNumber ? 1 : 0);
    pools.push(deck.slice(start, start + poolSize));
    start += poolSize;
  }

  return pools;
}

async function startGame() {
  if (players.length === 0) {
    alert("Please add at least one player.");
    return;
  }

  let numbers;

  try {
    const response = await fetch("numbers.json");
    if (!response.ok) throw new Error("Could not load the number deck.");
    numbers = await response.json();
  } catch (error) {
    alert("Could not start the round because the number deck could not be loaded.");
    return;
  }

  if (!Array.isArray(numbers) || numbers.length === 0) {
    alert("Could not start the round because the number deck is invalid.");
    return;
  }

  if (players.length > numbers.length) {
    alert(`This deck has ${numbers.length} numbers, so a round can have at most ${numbers.length} players.`);
    return;
  }

  linksList.innerHTML = "";

  const base = window.location.origin + window.location.pathname.replace("index.html", "");
  const totalPlayers = players.length;
  const playerPools = divideDeck(shuffleDeck(numbers), totalPlayers);

  players.forEach((name, i) => {
    const pool = encodeURIComponent(JSON.stringify(playerPools[i]));
    const url = `${base}player.html?name=${encodeURIComponent(name)}&player=${i}&total=${totalPlayers}&pool=${pool}`;

    const qr = document.createElement("img");
    qr.src = `https://api.qrserver.com/v1/create-qr-code/?size=600x600&data=${encodeURIComponent(url)}`;
    qr.alt = `QR code for ${name}`;
    qr.loading = "lazy";

    const qrFrame = document.createElement("div");
    qrFrame.className = "qr-frame";
    qrFrame.appendChild(qr);

    const link = document.createElement("a");
    link.href = url;
    link.innerText = name;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    const badge = document.createElement("div");
    badge.className = "player-badge";
    badge.innerText = `Player ${i + 1}`;

    const note = document.createElement("p");
    note.className = "link-note";
    note.innerText = "Tap the name to open the page or scan the QR code.";

    const card = document.createElement("li");
    card.className = "player-card";
    card.appendChild(badge);
    card.appendChild(link);
    card.appendChild(note);
    card.appendChild(qrFrame);

    linksList.appendChild(card);
  });

  scrollCue.classList.add("visible");
}

function scrollToResults() {
  document.getElementById("results").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

function resetGame() {
  players = [];
  playersInput.value = "";
  scrollCue.classList.remove("visible");
  renderPlayers();
  renderEmptyState();
}

document.getElementById("add-player-btn").addEventListener("click", addPlayer);

playersInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    addPlayer();
  }
});

renderPlayers();
renderEmptyState();
