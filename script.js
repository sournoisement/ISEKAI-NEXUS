const ROBLOX_GAMES = [
    { name: "Blox Fruits", players: "500k+", type: "RPG", icon: "🍎" },
    { name: "Adopt Me!", players: "200k+", type: "Simulation", icon: "🐶" },
    { name: "Brookhaven", players: "400k+", type: "RP", icon: "🏠" },
    { name: "Doors", players: "150k+", type: "Horreur", icon: "👁️" },
    { name: "BedWars", players: "100k+", type: "Action", icon: "🛏️" },
    { name: "Pet Simulator 99", players: "120k+", type: "Simulation", icon: "🐱" },
    { name: "Murder Mystery 2", players: "80k+", type: "Horreur", icon: "🔪" },
    { name: "Arsenal", players: "50k+", type: "FPS", icon: "🔫" }
];

const BRAWLERS = [
    { name: "Shelly", role: "Dégâts", desc: "La guerrière au fusil à pompe, équilibrée et redoutable de près.", img: "https://media.brawltime.ninja/brawlers/shelly/model.png" },
    { name: "Colt", role: "Dégâts", desc: "Tireur d'élite rapide avec ses deux revolvers à longue portée.", img: "https://media.brawltime.ninja/brawlers/colt/model.png" },
    { name: "El Costo", role: "Poids lourd", desc: "Un catcheur qui utilise ses poings pour infliger d'énormes dégâts.", img: "https://media.brawltime.ninja/brawlers/el_primo/model.png" },
    { name: "Poco", role: "Soutien", desc: "Soigne ses alliés avec sa musique tout en infligeant des dégâts de zone.", img: "https://media.brawltime.ninja/brawlers/poco/model.png" },
    { name: "Spike", role: "Dégâts", desc: "Un cactus qui lance des grenades épineuses explosant à l'impact.", img: "https://media.brawltime.ninja/brawlers/spike/model.png" },
    { name: "Crow", role: "Assassin", desc: "Affaiblit ses ennemis avec des dagues empoisonnées.", img: "https://media.brawltime.ninja/brawlers/crow/model.png" },
    { name: "Leon", role: "Assassin", desc: "Peut devenir invisible pour surprendre ses ennemis de près.", img: "https://media.brawltime.ninja/brawlers/leon/model.png" },
    { name: "Mortis", role: "Assassin", desc: "Se déplace rapidement avec sa pelle pour frapper et fuir.", img: "https://media.brawltime.ninja/brawlers/mortis/model.png" },
    { name: "Piper", role: "Tireur d'élite", desc: "Plus elle tire de loin, plus elle inflige de dégâts.", img: "https://media.brawltime.ninja/brawlers/piper/model.png" },
    { name: "Bull", role: "Poids lourd", desc: "Un fonceur qui excelle dans les combats rapprochés.", img: "https://media.brawltime.ninja/brawlers/bull/model.png" },
    { name: "Nita", role: "Dégâts", desc: "Invoque un ours protecteur pour l'aider au combat.", img: "https://media.brawltime.ninja/brawlers/nita/model.png" },
    { name: "Brock", role: "Tireur d'élite", desc: "Lance des roquettes explosives à longue portée.", img: "https://media.brawltime.ninja/brawlers/brock/model.png" }
];

const menuToggle = document.getElementById('menu-toggle');
const navMenu = document.getElementById('nav-menu');
const settingsToggle = document.getElementById('settings-toggle');
const settingsPanel = document.getElementById('settings-panel');
const closeSettings = document.getElementById('close-settings');
const themeBtns = document.querySelectorAll('.theme-btn');
const navLinks = document.querySelectorAll('.nav-link');

menuToggle.addEventListener('click', () => {
    navMenu.classList.toggle('hidden');
});

document.addEventListener('click', (e) => {
    if (!menuToggle.contains(e.target) && !navMenu.contains(e.target)) {
        navMenu.classList.add('hidden');
    }
});

settingsToggle.addEventListener('click', () => {
    settingsPanel.classList.remove('hidden');
    navMenu.classList.add('hidden');
});

closeSettings.addEventListener('click', () => {
    settingsPanel.classList.add('hidden');
});

themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const theme = btn.dataset.theme;
        document.body.className = theme;
        themeBtns.forEach(b => b.classList.remove('bg-cyan-500/20', 'border-cyan-500'));
        btn.classList.add('bg-cyan-500/20', 'border-cyan-500');
    });
});

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(`page-${pageId}`).classList.add('active');
    navMenu.classList.add('hidden');
    window.scrollTo(0, 0);
    
    if (pageId === 'games') initTetris();
}

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        showPage(link.dataset.page);
    });
});

function injectRoblox() {
    const container = document.getElementById('roblox-games');
    container.innerHTML = ROBLOX_GAMES.map(game => `
        <div class="glass-panel p-6 neon-border hover:scale-105 transition-transform cursor-pointer">
            <div class="text-4xl mb-4">${game.icon}</div>
            <h4 class="font-bold mb-1">${game.name}</h4>
            <div class="text-xs text-cyan-400 font-orbitron mb-2">${game.type}</div>
            <div class="text-sm text-gray-500 flex items-center gap-2">
                <i class="fas fa-users"></i> ${game.players}
            </div>
        </div>
    `).join('');
}

function injectBrawl() {
    const container = document.getElementById('brawler-list');
    container.innerHTML = BRAWLERS.map(b => `
        <div class="glass-panel overflow-hidden neon-border group">
            <div class="h-48 bg-gradient-to-t from-black to-gray-800 flex items-center justify-center p-4">
                <img src="${b.img}" alt="${b.name}" class="h-full object-contain group-hover:scale-110 transition-transform">
            </div>
            <div class="p-4">
                <div class="flex justify-between items-center mb-2">
                    <h4 class="text-xl font-bold font-orbitron">${b.name}</h4>
                    <span class="text-[10px] bg-yellow-500/20 text-yellow-500 px-2 py-1 rounded border border-yellow-500/30">${b.role}</span>
                </div>
                <p class="text-sm text-gray-400 leading-tight">${b.desc}</p>
            </div>
        </div>
    `).join('');
}

const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');

const DEFAULT_MESSAGES = [
    { user: "System", text: "Bienvenue dans le Nexus Chat v2.4.0", time: "10:00", system: true },
    { user: "Kira77", text: "Quelqu'un pour faire du Blox Fruits ?", time: "10:05" },
    { user: "LeonMain", text: "J'arrive, j'ai besoin de farm un peu.", time: "10:06" }
];

function addMessage(user, text, isSystem = false) {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const msgHtml = `
        <div class="flex flex-col ${isSystem ? 'items-center' : ''}">
            <div class="flex items-center gap-2 mb-1">
                <span class="text-xs font-orbitron ${isSystem ? 'text-cyan-400' : 'text-purple-400'}">${user}</span>
                <span class="text-[10px] text-gray-600">${time}</span>
            </div>
            <div class="${isSystem ? 'text-xs italic text-cyan-400/70' : 'bg-white/5 border border-white/10 rounded-lg p-3 text-sm'} max-w-[80%]">
                ${text}
            </div>
        </div>
    `;
    chatMessages.innerHTML += msgHtml;
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (chatInput.value.trim()) {
        addMessage("Moi", chatInput.value);
        chatInput.value = '';
        
        setTimeout(() => {
            addMessage("Nexus_Bot", "Message reçu et crypté dans la base de données.", true);
        }, 1000);
    }
});

const canvas = document.getElementById('tetris-canvas');
const context = canvas.getContext('2d');
const scoreElement = document.getElementById('tetris-score');
const levelElement = document.getElementById('tetris-level');

context.scale(20, 20);

function arenaSweep() {
    let rowCount = 1;
    outer: for (let y = arena.length - 1; y > 0; --y) {
        for (let x = 0; x < arena[y].length; ++x) {
            if (arena[y][x] === 0) {
                continue outer;
            }
        }
        const row = arena.splice(y, 1)[0].fill(0);
        arena.unshift(row);
        ++y;
        player.score += rowCount * 10;
        rowCount *= 2;
    }
    updateScore();
}

function collide(arena, player) {
    const [m, o] = [player.matrix, player.pos];
    for (let y = 0; y < m.length; ++y) {
        for (let x = 0; x < m[y].length; ++x) {
            if (m[y][x] !== 0 && (arena[y + o.y] && arena[y + o.y][x + o.x]) !== 0) {
                return true;
            }
        }
    }
    return false;
}

function createMatrix(w, h) {
    const matrix = [];
    while (h--) {
        matrix.push(new Array(w).fill(0));
    }
    return matrix;
}

function createPiece(type) {
    if (type === 'T') return [[0, 0, 0], [1, 1, 1], [0, 1, 0]];
    if (type === 'O') return [[2, 2], [2, 2]];
    if (type === 'L') return [[0, 3, 0], [0, 3, 0], [0, 3, 3]];
    if (type === 'J') return [[0, 4, 0], [0, 4, 0], [4, 4, 0]];
    if (type === 'I') return [[0, 5, 0, 0], [0, 5, 0, 0], [0, 5, 0, 0], [0, 5, 0, 0]];
    if (type === 'S') return [[0, 6, 6], [6, 6, 0], [0, 0, 0]];
    if (type === 'Z') return [[7, 7, 0], [0, 7, 7], [0, 0, 0]];
}

function draw() {
    context.fillStyle = '#000';
    context.fillRect(0, 0, canvas.width, canvas.height);
    drawMatrix(arena, { x: 0, y: 0 });
    drawMatrix(player.matrix, player.pos);
}

const colors = [
    null,
    '#00f2ff', // T
    '#7000ff', // O
    '#ff4d00', // L
    '#ff00ff', // J
    '#00ff88', // I
    '#ffea00', // S
    '#ff0000', // Z
];

function drawMatrix(matrix, offset) {
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                context.fillStyle = colors[value];
                context.fillRect(x + offset.x, y + offset.y, 1, 1);
                context.lineWidth = 0.05;
                context.strokeStyle = 'rgba(255,255,255,0.1)';
                context.strokeRect(x + offset.x, y + offset.y, 1, 1);
            }
        });
    });
}

function merge(arena, player) {
    player.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                arena[y + player.pos.y][x + player.pos.x] = value;
            }
        });
    });
}

function playerDrop() {
    player.pos.y++;
    if (collide(arena, player)) {
        player.pos.y--;
        merge(arena, player);
        playerReset();
        arenaSweep();
        updateScore();
    }
    dropCounter = 0;
}

function playerMove(dir) {
    player.pos.x += dir;
    if (collide(arena, player)) {
        player.pos.x -= dir;
    }
}

function playerReset() {
    const pieces = 'ILJOTSZ';
    player.matrix = createPiece(pieces[pieces.length * Math.random() | 0]);
    player.pos.y = 0;
    player.pos.x = (arena[0].length / 2 | 0) - (player.matrix[0].length / 2 | 0);
    if (collide(arena, player)) {
        document.getElementById('tetris-overlay').classList.remove('hidden');
        cancelAnimationFrame(requestId);
    }
}

function playerRotate(dir) {
    const pos = player.pos.x;
    let offset = 1;
    rotate(player.matrix, dir);
    while (collide(arena, player)) {
        player.pos.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > player.matrix[0].length) {
            rotate(player.matrix, -dir);
            player.pos.x = pos;
            return;
        }
    }
}

function rotate(matrix, dir) {
    for (let y = 0; y < matrix.length; ++y) {
        for (let x = 0; x < y; ++x) {
            [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
        }
    }
    if (dir > 0) matrix.forEach(row => row.reverse());
    else matrix.reverse();
}

let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;
let requestId;

function update(time = 0) {
    const deltaTime = time - lastTime;
    lastTime = time;
    dropCounter += deltaTime;
    if (dropCounter > dropInterval) {
        playerDrop();
    }
    draw();
    requestId = requestAnimationFrame(update);
}

function updateScore() {
    scoreElement.innerText = player.score.toString().padStart(6, '0');
    levelElement.innerText = Math.floor(player.score / 100) + 1;
    dropInterval = 1000 - (Math.floor(player.score / 100) * 50);
}

const arena = createMatrix(12, 20);
const player = {
    pos: { x: 0, y: 0 },
    matrix: null,
    score: 0,
};

function initTetris() {
    playerReset();
    updateScore();
    document.getElementById('tetris-overlay').classList.add('hidden');
    update();
}

document.getElementById('restart-tetris').addEventListener('click', () => {
    arena.forEach(row => row.fill(0));
    player.score = 0;
    initTetris();
});

document.addEventListener('keydown', event => {
    if (event.keyCode === 37) playerMove(-1);
    else if (event.keyCode === 39) playerMove(1);
    else if (event.keyCode === 40) playerDrop();
    else if (event.keyCode === 38) playerRotate(1);
});

window.onload = () => {
    injectRoblox();
    injectBrawl();
    DEFAULT_MESSAGES.forEach(m => addMessage(m.user, m.text, m.system));
};
