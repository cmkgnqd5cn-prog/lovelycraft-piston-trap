// Lovelycraft Piston Trap Game - Mobile Optimized
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Prevent default touch behaviors
document.addEventListener('touchmove', (e) => {
    if (e.target === canvas) {
        e.preventDefault();
    }
}, { passive: false });

// Set canvas size
function resizeCanvas() {
    const container = canvas.parentElement;
    const maxWidth = window.innerWidth;
    const maxHeight = window.innerHeight * 0.8;
    
    const ratio = 4 / 3;
    let width = maxWidth - 20;
    let height = width / ratio;
    
    if (height > maxHeight) {
        height = maxHeight;
        width = height * ratio;
    }
    
    canvas.width = Math.floor(width);
    canvas.height = Math.floor(height);
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Game constants
const BLOCK_SIZE = Math.floor(canvas.width / 20);
const GRID_WIDTH = Math.floor(canvas.width / BLOCK_SIZE);
const GRID_HEIGHT = Math.floor(canvas.height / BLOCK_SIZE);

// Colors
const COLORS = {
    grass: '#2d5016',
    dirt: '#8b6914',
    stone: '#6b7280',
    wood: '#8b4513',
    piston: '#d4af37',
    player: '#ff6b6b',
    trap: '#ff0000',
    background: '#1a1a2e',
    grid: '#333333'
};

// Game objects
let player = {
    x: 2,
    y: Math.floor(GRID_HEIGHT / 2),
    width: 1,
    height: 1,
    velocityY: 0,
    isJumping: false
};

let pistons = [];
let platforms = [];
let traps = [];
let score = 0;
let gameOver = false;
let won = false;
let level = 1;

// Input handling
const keys = {};
const touchControls = {
    left: false,
    right: false,
    jump: false
};

// Keyboard input
window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    if ((e.key === ' ' || e.key.toLowerCase() === 'n' || e.key.toLowerCase() === 'r') && !player.isJumping) {
        if (e.key === ' ') {
            player.velocityY = -12;
            player.isJumping = true;
        }
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
});

// Touch Controls
const leftBtn = document.getElementById('leftBtn');
const rightBtn = document.getElementById('rightBtn');
const jumpBtn = document.getElementById('jumpBtn');
const menuBtn = document.getElementById('menuBtn');
const menuModal = document.getElementById('menuModal');

function setupTouchButtons() {
    // Left Button
    leftBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        touchControls.left = true;
    });
    leftBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        touchControls.left = false;
    });
    leftBtn.addEventListener('mousedown', () => {
        touchControls.left = true;
    });
    leftBtn.addEventListener('mouseup', () => {
        touchControls.left = false;
    });
    
    // Right Button
    rightBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        touchControls.right = true;
    });
    rightBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        touchControls.right = false;
    });
    rightBtn.addEventListener('mousedown', () => {
        touchControls.right = true;
    });
    rightBtn.addEventListener('mouseup', () => {
        touchControls.right = false;
    });
    
    // Jump Button
    jumpBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (!player.isJumping) {
            player.velocityY = -12;
            player.isJumping = true;
        }
    });
    jumpBtn.addEventListener('mousedown', () => {
        if (!player.isJumping) {
            player.velocityY = -12;
            player.isJumping = true;
        }
    });
    
    // Menu Button
    menuBtn.addEventListener('click', () => {
        menuModal.style.display = 'block';
    });
}

setupTouchButtons();

// Initialize level
function initLevel() {
    pistons = [];
    platforms = [];
    traps = [];
    score = 0;
    gameOver = false;
    won = false;
    
    player.x = 2;
    player.y = Math.floor(GRID_HEIGHT / 2);
    player.velocityY = 0;
    player.isJumping = false;
    
    // Create ground
    for (let x = 0; x < GRID_WIDTH; x++) {
        platforms.push({
            x: x,
            y: GRID_HEIGHT - 1,
            width: 1,
            height: 1,
            type: 'ground'
        });
    }
    
    // Create level based on difficulty
    if (level === 1) {
        createLevel1();
    } else if (level === 2) {
        createLevel2();
    } else {
        createLevel3();
    }
}

function createLevel1() {
    // Simple platforms and one piston
    for (let x = 4; x < 7; x++) {
        platforms.push({ x, y: GRID_HEIGHT - 3, width: 1, height: 1, type: 'platform' });
    }
    
    // Moving piston
    pistons.push({
        x: 8,
        y: GRID_HEIGHT - 3,
        width: 1,
        height: 1,
        minX: 8,
        maxX: 12,
        speed: 2,
        currentX: 8,
        direction: 1
    });
    
    // Goal area
    platforms.push({ x: 14, y: GRID_HEIGHT - 2, width: 2, height: 1, type: 'goal' });
    
    // Trap
    traps.push({
        x: 10,
        y: GRID_HEIGHT - 2,
        width: 1,
        height: 1
    });
}

function createLevel2() {
    // More complex level
    for (let x = 4; x < 6; x++) {
        platforms.push({ x, y: GRID_HEIGHT - 3, width: 1, height: 1, type: 'platform' });
    }
    for (let x = 8; x < 10; x++) {
        platforms.push({ x, y: GRID_HEIGHT - 5, width: 1, height: 1, type: 'platform' });
    }
    
    // Two pistons
    pistons.push({
        x: 6,
        y: GRID_HEIGHT - 4,
        width: 1,
        height: 1,
        minY: GRID_HEIGHT - 6,
        maxY: GRID_HEIGHT - 3,
        speed: 1.5,
        currentY: GRID_HEIGHT - 4,
        direction: -1,
        type: 'vertical'
    });
    
    pistons.push({
        x: 11,
        y: GRID_HEIGHT - 5,
        width: 1,
        height: 1,
        minX: 10,
        maxX: 14,
        speed: 2,
        currentX: 10,
        direction: 1
    });
    
    // Traps
    traps.push({ x: 5, y: GRID_HEIGHT - 2, width: 1, height: 1 });
    traps.push({ x: 11, y: GRID_HEIGHT - 3, width: 1, height: 1 });
    
    // Goal
    platforms.push({ x: 15, y: GRID_HEIGHT - 2, width: 2, height: 1, type: 'goal' });
}

function createLevel3() {
    // Expert level
    for (let x = 4; x < 5; x++) {
        platforms.push({ x, y: GRID_HEIGHT - 3, width: 1, height: 1, type: 'platform' });
    }
    
    for (let i = 0; i < 4; i++) {
        pistons.push({
            x: 6 + i * 2,
            y: GRID_HEIGHT - 3 - (i % 2),
            width: 1,
            height: 1,
            minX: 6 + i * 2 - 1,
            maxX: 6 + i * 2 + 2,
            speed: 2.5 + i * 0.5,
            currentX: 6 + i * 2,
            direction: i % 2 === 0 ? 1 : -1
        });
    }
    
    for (let i = 0; i < 3; i++) {
        traps.push({ x: 7 + i * 2, y: GRID_HEIGHT - 2, width: 1, height: 1 });
    }
    
    platforms.push({ x: 16, y: GRID_HEIGHT - 2, width: 2, height: 1, type: 'goal' });
}

// Update game state
function update() {
    if (gameOver || won) return;
    
    // Player movement - keyboard and touch
    if (keys['arrowleft'] || keys['a'] || touchControls.left) {
        player.x = Math.max(0, player.x - 2);
    }
    if (keys['arrowright'] || keys['d'] || touchControls.right) {
        player.x = Math.min(GRID_WIDTH - player.width, player.x + 2);
    }
    
    // Gravity
    player.velocityY += 0.4;
    player.y += player.velocityY;
    
    // Collision detection
    let onGround = false;
    
    // Check platform collisions
    for (let platform of platforms) {
        if (checkCollision(player, platform)) {
            if (player.velocityY > 0) {
                player.y = platform.y - player.height;
                player.velocityY = 0;
                player.isJumping = false;
                onGround = true;
                
                if (platform.type === 'goal') {
                    won = true;
                    score += 1000;
                }
            }
        }
    }
    
    // Check piston collisions
    for (let piston of pistons) {
        updatePiston(piston);
        if (checkCollision(player, piston)) {
            gameOver = true;
        }
    }
    
    // Check trap collisions
    for (let trap of traps) {
        if (checkCollision(player, trap)) {
            gameOver = true;
        }
    }
    
    // Out of bounds
    if (player.y > GRID_HEIGHT) {
        gameOver = true;
    }
    
    // Score for surviving
    score += 0.5;
}

function updatePiston(piston) {
    if (piston.type === 'vertical') {
        piston.currentY += piston.speed * piston.direction;
        piston.y = piston.currentY;
        
        if (piston.currentY <= piston.minY || piston.currentY >= piston.maxY) {
            piston.direction *= -1;
        }
    } else {
        piston.currentX += piston.speed * piston.direction;
        piston.x = piston.currentX;
        
        if (piston.currentX <= piston.minX || piston.currentX >= piston.maxX) {
            piston.direction *= -1;
        }
    }
}

function checkCollision(obj1, obj2) {
    return obj1.x < obj2.x + obj2.width &&
           obj1.x + obj1.width > obj2.x &&
           obj1.y < obj2.y + obj2.height &&
           obj1.y + obj1.height > obj2.y;
}

// Draw game
function draw() {
    // Background
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Grid
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= GRID_WIDTH; x++) {
        ctx.beginPath();
        ctx.moveTo(x * BLOCK_SIZE, 0);
        ctx.lineTo(x * BLOCK_SIZE, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y <= GRID_HEIGHT; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * BLOCK_SIZE);
        ctx.lineTo(canvas.width, y * BLOCK_SIZE);
        ctx.stroke();
    }
    
    // Draw platforms
    for (let platform of platforms) {
        if (platform.type === 'goal') {
            ctx.fillStyle = '#00ff00';
        } else if (platform.type === 'ground') {
            ctx.fillStyle = COLORS.grass;
        } else {
            ctx.fillStyle = COLORS.stone;
        }
        ctx.fillRect(
            platform.x * BLOCK_SIZE + 2,
            platform.y * BLOCK_SIZE + 2,
            platform.width * BLOCK_SIZE - 4,
            platform.height * BLOCK_SIZE - 4
        );
    }
    
    // Draw pistons
    for (let piston of pistons) {
        ctx.fillStyle = COLORS.piston;
        ctx.fillRect(
            piston.x * BLOCK_SIZE + 2,
            piston.y * BLOCK_SIZE + 2,
            piston.width * BLOCK_SIZE - 4,
            piston.height * BLOCK_SIZE - 4
        );
        ctx.strokeStyle = '#a08000';
        ctx.lineWidth = 2;
        ctx.strokeRect(
            piston.x * BLOCK_SIZE + 2,
            piston.y * BLOCK_SIZE + 2,
            piston.width * BLOCK_SIZE - 4,
            piston.height * BLOCK_SIZE - 4
        );
    }
    
    // Draw traps
    for (let trap of traps) {
        ctx.fillStyle = COLORS.trap;
        ctx.fillRect(
            trap.x * BLOCK_SIZE + 2,
            trap.y * BLOCK_SIZE + 2,
            trap.width * BLOCK_SIZE - 4,
            trap.height * BLOCK_SIZE - 4
        );
    }
    
    // Draw player
    ctx.fillStyle = COLORS.player;
    ctx.fillRect(
        player.x * BLOCK_SIZE + 4,
        player.y * BLOCK_SIZE + 4,
        player.width * BLOCK_SIZE - 8,
        player.height * BLOCK_SIZE - 8
    );
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 2;
    ctx.strokeRect(
        player.x * BLOCK_SIZE + 4,
        player.y * BLOCK_SIZE + 4,
        player.width * BLOCK_SIZE - 8,
        player.height * BLOCK_SIZE - 8
    );
    
    // Draw UI
    ctx.fillStyle = 'white';
    ctx.font = `${Math.floor(BLOCK_SIZE * 0.8)}px Arial`;
    ctx.fillText(`Level: ${level}`, 10, 25);
    ctx.fillText(`Score: ${Math.floor(score)}`, 10, 50);
    
    if (gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'white';
        ctx.font = `bold ${Math.floor(BLOCK_SIZE * 2)}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 20);
        ctx.font = `${Math.floor(BLOCK_SIZE * 0.7)}px Arial`;
        ctx.fillText('Press R to restart', canvas.width / 2, canvas.height / 2 + 30);
        ctx.textAlign = 'left';
    }
    
    if (won) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#00ff00';
        ctx.font = `bold ${Math.floor(BLOCK_SIZE * 2)}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText('LEVEL COMPLETE!', canvas.width / 2, canvas.height / 2 - 20);
        ctx.font = `${Math.floor(BLOCK_SIZE * 0.7)}px Arial`;
        ctx.fillText('Press N for next level or R to restart', canvas.width / 2, canvas.height / 2 + 30);
        ctx.textAlign = 'left';
    }
}

// Keyboard controls
window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'r') {
        initLevel();
    }
    if (e.key.toLowerCase() === 'n') {
        if (won && level < 3) {
            level++;
            initLevel();
        }
    }
});

// Game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Start game
initLevel();
gameLoop();