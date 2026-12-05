// Slime and bee sprites: SpritePilot Creatures, CC0
(function() {
  'use strict';
  
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const tileSize = 20;
  
  const maze = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,1,1,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,2,1,1,1,1,1,1,2,1,1,2,1,1,1,1,1,1,2,1,1,1,2,1],
    [1,2,1,1,1,2,1,1,1,1,1,1,2,1,1,2,1,1,1,1,1,1,2,1,1,1,2,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,2,1,1,2,1,1,1,1,1,1,1,1,1,1,2,1,1,2,1,1,1,2,1],
    [1,2,2,2,2,2,1,1,2,2,2,2,2,1,1,2,2,2,2,2,1,1,2,2,2,2,2,1],
    [1,1,1,1,1,2,1,1,1,1,1,1,0,1,1,0,1,1,1,1,1,1,2,1,1,1,1,1],
    [1,1,1,1,1,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,2,1,1,1,1,1],
    [1,1,1,1,1,2,1,1,0,1,1,1,1,0,0,1,1,1,1,0,1,1,2,1,1,1,1,1],
    [0,0,0,0,0,2,0,0,0,1,0,0,0,0,0,0,0,0,1,0,0,0,2,0,0,0,0,0],
    [1,1,1,1,1,2,1,1,0,1,1,1,1,1,1,1,1,1,1,0,1,1,2,1,1,1,1,1],
    [1,1,1,1,1,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,2,1,1,1,1,1],
    [1,1,1,1,1,2,1,1,0,1,1,1,1,1,1,1,1,1,1,0,1,1,2,1,1,1,1,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,1,1,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,2,1,1,1,1,1,1,2,1,1,2,1,1,1,1,1,1,2,1,1,1,2,1],
    [1,2,2,2,1,2,2,2,2,2,2,2,2,0,0,2,2,2,2,2,2,2,2,1,2,2,2,1],
    [1,1,1,2,1,2,1,1,2,1,1,1,1,1,1,1,1,1,1,2,1,1,2,1,2,1,1,1],
    [1,1,1,2,1,2,1,1,2,1,1,1,1,1,1,1,1,1,1,2,1,1,2,1,2,1,1,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,1,1,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,1,1,1,1,1,1,1,2,1,1,2,1,1,1,1,1,1,1,1,1,1,2,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ];
  
  const rows = maze.length;
  const cols = maze[0].length;
  canvas.width = cols * tileSize;
  canvas.height = rows * tileSize;
  
  const PLAYER_SPEED = 6.5;
  const GHOST_SPEED = 4.5;
  
  let player = { x: 14, y: 16, dir: 1, nextDir: 1, moveProgress: 0, targetX: 14, targetY: 16 };
  let ghosts = [
    { x: 13, y: 11, targetX: 13, targetY: 11, dir: 0, tint: 'sage', inHouse: true, releaseTime: 0, moveProgress: 0, chaseMode: false, exitIndex: 0 },
    { x: 14, y: 11, targetX: 14, targetY: 11, dir: 0, tint: 'terracotta', inHouse: true, releaseTime: 2, moveProgress: 0, chaseMode: false, exitIndex: 1 },
    { x: 15, y: 11, targetX: 15, targetY: 11, dir: 0, tint: 'slate', inHouse: true, releaseTime: 4, moveProgress: 0, chaseMode: true, exitIndex: 0 }
  ];
  
  let elapsedGameTime = 0;
  let lastTime = performance.now();
  let score = 0;
  let lives = 3;
  let highScore = parseInt(localStorage.getItem('mazeChaseHigh') || '0');
  let gameOver = false;
  let paused = false;
  let gameStarted = false;
  let totalDots = 0;
  let dotsEaten = 0;
  
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (maze[r][c] === 2) totalDots++;
    }
  }
  
  const directions = [[0,-1],[1,0],[0,1],[-1,0]];
  
  function canMove(x, y) {
    if (x < 0 || x >= cols || y < 0 || y >= rows) return false;
    return maze[y][x] !== 1;
  }
  
  // Load sprites
  const beeImg = new Image();
  beeImg.src = 'assets/sprites/bee-32px_strip8.png';
  const slimeImg = new Image();
  slimeImg.src = 'assets/sprites/slime-32px_strip10.png';
  
  // Create tinted slime canvases
  const tintColors = {
    sage: 'hue-rotate(80deg) saturate(0.8)',
    terracotta: 'hue-rotate(350deg) saturate(1.2)',
    slate: 'hue-rotate(200deg) saturate(0.9)',
    mustard: 'hue-rotate(45deg) saturate(1.1)'
  };
  
  let beeFrame = 0;
  let slimeFrame = 0;
  let lastFrameTime = Date.now();
  
  function drawMaze() {
    ctx.fillStyle = '#e8e8e8';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (maze[r][c] === 1) {
          ctx.fillRect(c * tileSize, r * tileSize, tileSize, tileSize);
        }
      }
    }
    
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (maze[r][c] === 1) {
          const x = c * tileSize;
          const y = r * tileSize;
          if (r === 0 || maze[r-1][c] !== 1) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + tileSize, y);
            ctx.stroke();
          }
          if (r === rows-1 || maze[r+1][c] !== 1) {
            ctx.beginPath();
            ctx.moveTo(x, y + tileSize);
            ctx.lineTo(x + tileSize, y + tileSize);
            ctx.stroke();
          }
          if (c === 0 || maze[r][c-1] !== 1) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x, y + tileSize);
            ctx.stroke();
          }
          if (c === cols-1 || maze[r][c+1] !== 1) {
            ctx.beginPath();
            ctx.moveTo(x + tileSize, y);
            ctx.lineTo(x + tileSize, y + tileSize);
            ctx.stroke();
          }
        }
      }
    }
    
    ctx.fillStyle = '#1a1a1a';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (maze[r][c] === 2) {
          ctx.beginPath();
          ctx.arc(c * tileSize + tileSize/2, r * tileSize + tileSize/2, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
  
  function drawPlayer() {
    let drawX = player.x;
    let drawY = player.y;
    if (player.x !== player.targetX || player.y !== player.targetY) {
      drawX = player.x + (player.targetX - player.x) * player.moveProgress;
      drawY = player.y + (player.targetY - player.y) * player.moveProgress;
    }
    
    const px = drawX * tileSize;
    const py = drawY * tileSize;
    
    if (beeImg.complete) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(px + tileSize/2, py + tileSize/2);
      if (player.dir === 3) ctx.scale(-1, 1);
      ctx.drawImage(beeImg, beeFrame * 32, 0, 32, 32, -tileSize/2, -tileSize/2, tileSize, tileSize);
      ctx.restore();
    }
  }
  
  function drawGhost(g) {
    if (g.inHouse) return;
    let drawX = g.x;
    let drawY = g.y;
    if (g.x !== g.targetX || g.y !== g.targetY) {
      drawX = g.x + (g.targetX - g.x) * g.moveProgress;
      drawY = g.y + (g.targetY - g.y) * g.moveProgress;
    }
    
    const gx = drawX * tileSize;
    const gy = drawY * tileSize;
    
    if (slimeImg.complete) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.filter = tintColors[g.tint] || 'none';
      ctx.drawImage(slimeImg, slimeFrame * 32, 0, 32, 32, gx, gy, tileSize, tileSize);
      ctx.filter = 'none';
      ctx.restore();
    }
  }
  
  function movePlayer(deltaTime) {
    if (player.x === player.targetX && player.y === player.targetY) {
      const [dx, dy] = directions[player.nextDir];
      const nx = player.x + dx;
      const ny = player.y + dy;
      if (canMove(nx, ny)) {
        player.dir = player.nextDir;
      }
      
      const [cx, cy] = directions[player.dir];
      const mx = player.x + cx;
      const my = player.y + cy;
      if (canMove(mx, my)) {
        player.targetX = mx;
        player.targetY = my;
        player.moveProgress = 0;
        if (player.targetX < 0) player.targetX = cols - 1;
        if (player.targetX >= cols) player.targetX = 0;
      }
    }
    
    if (player.x !== player.targetX || player.y !== player.targetY) {
      player.moveProgress += PLAYER_SPEED * deltaTime;
      if (player.moveProgress >= 1) {
        player.x = player.targetX;
        player.y = player.targetY;
        player.moveProgress = 0;
        if (maze[player.y][player.x] === 2) {
          maze[player.y][player.x] = 0;
          score += 10;
          dotsEaten++;
        }
      }
    }
  }
  
  function moveGhost(g, deltaTime) {
    if (g.inHouse && elapsedGameTime > g.releaseTime) {
      g.inHouse = false;
      const exits = [[12, 7], [15, 7]];
      const exit = exits[g.exitIndex % exits.length];
      g.x = exit[0];
      g.y = exit[1];
      g.targetX = exit[0];
      g.targetY = exit[1];
      g.moveProgress = 0;
      g.dir = 1;
    }
    
    if (g.inHouse) return;
    
    if (g.x === g.targetX && g.y === g.targetY) {
      let validDirs = [];
      for (let d = 0; d < 4; d++) {
        const [dx, dy] = directions[d];
        const nx = g.x + dx;
        const ny = g.y + dy;
        if (canMove(nx, ny)) {
          validDirs.push(d);
        }
      }
      
      const reverseDir = (g.dir + 2) % 4;
      if (validDirs.length > 1) {
        validDirs = validDirs.filter(d => d !== reverseDir);
      }
      
      const straightAhead = validDirs.includes(g.dir);
      const isIntersection = validDirs.length > 1;
      
      if (straightAhead && !isIntersection) {
        g.dir = g.dir;
      } else if (validDirs.length > 0) {
        const chaseChance = g.chaseMode ? 0.5 : 0.3;
        if (Math.random() < chaseChance) {
          const distToPlayer = validDirs.map(d => {
            const [dx, dy] = directions[d];
            const nx = g.x + dx;
            const ny = g.y + dy;
            return Math.abs(nx - player.x) + Math.abs(ny - player.y);
          });
          const minDist = Math.min(...distToPlayer);
          const bestDirs = validDirs.filter((d, i) => distToPlayer[i] === minDist);
          g.dir = bestDirs[Math.floor(Math.random() * bestDirs.length)];
        } else {
          g.dir = validDirs[Math.floor(Math.random() * validDirs.length)];
        }
      }
      
      const [dx, dy] = directions[g.dir];
      g.targetX = g.x + dx;
      g.targetY = g.y + dy;
      g.moveProgress = 0;
      if (g.targetX < 0) g.targetX = cols - 1;
      if (g.targetX >= cols) g.targetX = 0;
    }
    
    if (g.x !== g.targetX || g.y !== g.targetY) {
      g.moveProgress += GHOST_SPEED * deltaTime;
      if (g.moveProgress >= 1) {
        g.x = g.targetX;
        g.y = g.targetY;
        g.moveProgress = 0;
      }
    }
  }
  
  function checkCollision() {
    for (const g of ghosts) {
      if (g.inHouse) continue;
      const playerRealX = player.x + (player.targetX - player.x) * player.moveProgress;
      const playerRealY = player.y + (player.targetY - player.y) * player.moveProgress;
      const ghostRealX = g.x + (g.targetX - g.x) * g.moveProgress;
      const ghostRealY = g.y + (g.targetY - g.y) * g.moveProgress;
      const dist = Math.sqrt(Math.pow(playerRealX - ghostRealX, 2) + Math.pow(playerRealY - ghostRealY, 2));
      if (dist < 0.5) {
        lives--;
        if (lives <= 0) {
          gameOver = true;
        } else {
          player.x = 14;
          player.y = 16;
          player.targetX = 14;
          player.targetY = 16;
          player.moveProgress = 0;
          player.dir = 1;
          player.nextDir = 1;
        }
        return;
      }
    }
  }
  
  function checkWin() {
    if (dotsEaten >= totalDots) {
      gameOver = true;
    }
  }
  
  function update(deltaTime) {
    if (gameOver || paused || !gameStarted) return;
    elapsedGameTime += deltaTime;
    movePlayer(deltaTime);
    ghosts.forEach(g => moveGhost(g, deltaTime));
    checkCollision();
    checkWin();
    if (score > highScore) {
      highScore = score;
      localStorage.setItem('mazeChaseHigh', highScore);
    }
    
    const now = Date.now();
    if (now - lastFrameTime >= 100) {
      beeFrame = (beeFrame + 1) % 8;
      slimeFrame = (slimeFrame + 1) % 10;
      lastFrameTime = now;
    }
  }
  
  function drawOverlay(message, secondary) {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    const boxWidth = 240;
    const boxHeight = secondary ? 80 : 60;
    const boxX = (canvas.width - boxWidth) / 2;
    const boxY = (canvas.height - boxHeight) / 2;
    
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 1;
    ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
    ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
    
    ctx.fillStyle = '#1a1a1a';
    ctx.font = 'italic 18px EB Garamond';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(message, canvas.width / 2, canvas.height / 2 - (secondary ? 10 : 0));
    if (secondary) {
      ctx.font = 'italic 14px EB Garamond';
      ctx.fillText(secondary, canvas.width / 2, canvas.height / 2 + 15);
    }
  }
  
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawMaze();
    drawPlayer();
    ghosts.forEach(drawGhost);
    
    document.getElementById('score').textContent = `Score: ${score}`;
    document.getElementById('lives').textContent = `Lives: ${lives}`;
    document.getElementById('high-score').textContent = `High: ${highScore}`;
    
    if (!gameStarted) {
      drawOverlay('press any arrow key or tap to start');
    } else if (gameOver) {
      const msg = dotsEaten >= totalDots ? 'You Win!' : 'Game Over';
      drawOverlay(msg, 'press any key or tap to play again');
    } else if (paused) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#fff';
      ctx.font = '24px EB Garamond';
      ctx.textAlign = 'center';
      ctx.fillText('Paused', canvas.width/2, canvas.height/2);
    }
  }
  
  function gameLoop(timestamp) {
    const deltaTime = Math.max(0, Math.min((timestamp - lastTime) / 1000, 0.1)) || 0;
    lastTime = timestamp;
    update(deltaTime);
    draw();
    requestAnimationFrame(gameLoop);
  }
  
  function reset() {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (maze[r][c] === 0 && r > 0 && r < rows-1 && c > 0 && c < cols-1) {
          if (Math.random() < 0.6) maze[r][c] = 2;
        }
      }
    }
    
    totalDots = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (maze[r][c] === 2) totalDots++;
      }
    }
    
    player = { x: 14, y: 16, dir: 1, nextDir: 1, moveProgress: 0, targetX: 14, targetY: 16 };
    ghosts = [
      { x: 13, y: 11, targetX: 13, targetY: 11, dir: 0, tint: 'sage', inHouse: true, releaseTime: 0, moveProgress: 0, chaseMode: false, exitIndex: 0 },
      { x: 14, y: 11, targetX: 14, targetY: 11, dir: 0, tint: 'terracotta', inHouse: true, releaseTime: 2, moveProgress: 0, chaseMode: false, exitIndex: 1 },
      { x: 15, y: 11, targetX: 15, targetY: 11, dir: 0, tint: 'slate', inHouse: true, releaseTime: 4, moveProgress: 0, chaseMode: true, exitIndex: 0 }
    ];
    
    elapsedGameTime = 0;
    lastTime = performance.now();
    score = 0;
    lives = 3;
    dotsEaten = 0;
    gameOver = false;
    paused = false;
    gameStarted = false;
  }
  
  document.addEventListener('keydown', (e) => {
    if (!gameStarted || gameOver) {
      const startKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'W', 'a', 'A', 's', 'S', 'd', 'D', ' ', 'Enter'];
      if (startKeys.includes(e.key)) {
        e.preventDefault();
        if (gameOver) {
          reset();
        }
        gameStarted = true;
        return;
      }
    }
    
    if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
      e.preventDefault();
      paused = !paused;
      return;
    }
    
    const keyMap = {
      'ArrowUp': 0, 'w': 0, 'W': 0,
      'ArrowRight': 1, 'd': 1, 'D': 1,
      'ArrowDown': 2, 's': 2, 'S': 2,
      'ArrowLeft': 3, 'a': 3, 'A': 3
    };
    
    if (keyMap[e.key] !== undefined) {
      e.preventDefault();
      player.nextDir = keyMap[e.key];
    }
  });
  
  canvas.addEventListener('click', () => {
    if (!gameStarted || gameOver) {
      if (gameOver) reset();
      gameStarted = true;
    }
  });
  
  document.getElementById('btn-up').addEventListener('click', () => player.nextDir = 0);
  document.getElementById('btn-right').addEventListener('click', () => player.nextDir = 1);
  document.getElementById('btn-down').addEventListener('click', () => player.nextDir = 2);
  document.getElementById('btn-left').addEventListener('click', () => player.nextDir = 3);
  
  let touchStartX = 0;
  let touchStartY = 0;
  canvas.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  });
  canvas.addEventListener('touchend', (e) => {
    if (!gameStarted || gameOver) {
      if (gameOver) reset();
      gameStarted = true;
      return;
    }
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > Math.abs(dy)) {
      player.nextDir = dx > 0 ? 1 : 3;
    } else {
      player.nextDir = dy > 0 ? 2 : 0;
    }
  });
  
  reset();
  requestAnimationFrame(gameLoop);
})();
