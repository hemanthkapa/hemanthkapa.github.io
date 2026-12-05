(function() {
  'use strict';
  
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const tileSize = 20;
  
  // Simple original maze layout (1=wall, 0=path, 2=dot)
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
  
  let player = { x: 14, y: 17, dir: 0, nextDir: 0 };
  let ghosts = [
    { x: 13, y: 11, dir: 0, color: '#FF0000', inHouse: true, releaseTime: 1000 },
    { x: 14, y: 11, dir: 0, color: '#FFB8FF', inHouse: true, releaseTime: 2000 },
    { x: 15, y: 11, dir: 0, color: '#00FFFF', inHouse: true, releaseTime: 3000 }
  ];
  let gameStartTime = Date.now();
  
  let score = 0;
  let lives = 3;
  let highScore = parseInt(localStorage.getItem('mazeChaseHigh') || '0');
  let gameOver = false;
  let paused = false;
  let totalDots = 0;
  let dotsEaten = 0;
  
  // Count dots
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (maze[r][c] === 2) totalDots++;
    }
  }
  
  const directions = [[0,-1],[1,0],[0,1],[-1,0]]; // up, right, down, left
  
  function canMove(x, y) {
    if (x < 0 || x >= cols || y < 0 || y >= rows) return false;
    return maze[y][x] !== 1;
  }
  
  function drawMaze() {
    // Draw walls in minimal ink style - merged soft blocks
    ctx.fillStyle = '#e8e8e8';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (maze[r][c] === 1) {
          ctx.fillRect(c * tileSize, r * tileSize, tileSize, tileSize);
        }
      }
    }
    
    // Draw thin dark outlines around wall regions
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (maze[r][c] === 1) {
          const x = c * tileSize;
          const y = r * tileSize;
          
          // Draw borders only where adjacent to non-wall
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
    
    // Draw dots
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
  
  let mouthOpen = true;
  setInterval(() => { mouthOpen = !mouthOpen; }, 150);
  
  function drawPlayer() {
    ctx.fillStyle = '#FFD700';
    const px = player.x * tileSize + tileSize/2;
    const py = player.y * tileSize + tileSize/2;
    const radius = tileSize/2 - 2;
    
    // Mouth direction based on player direction
    const mouthAngles = [
      [0.7, 5.6],  // up
      [0.2, 1.8],  // right
      [2.7, 3.6],  // down
      [3.9, 5.4]   // left
    ];
    
    const [startAngle, endAngle] = mouthAngles[player.dir];
    
    ctx.beginPath();
    if (mouthOpen) {
      ctx.arc(px, py, radius, startAngle, endAngle);
      ctx.lineTo(px, py);
    } else {
      ctx.arc(px, py, radius, 0, Math.PI * 2);
    }
    ctx.fill();
  }
  
  function drawGhost(g) {
    // Draw using same pixel-art style from home page
    const gx = g.x * tileSize + (tileSize - 14) / 2;
    const gy = g.y * tileSize + (tileSize - 14) / 2;
    const pixelSize = 1;
    
    // Ghost body pixels (simplified from home page ghosts)
    const bodyRows = [
      '    xxxxxx    ',
      '  xxxxxxxxxx  ',
      ' xxxxxxxxxxxx ',
      'xxxxxxxxxxxxxx',
      'xxxxxxxxxxxxxx',
      'xxxxxxxxxxxxxx',
      'xxxxxxxxxxxxxx',
      'xxxxxxxxxxxxxx',
      'xxxxxxxxxxxxxx',
      'xxxxxxxxxxxxxx',
      'xxxxxxxxxxxxxx',
      'xxxxxxxxxxxxxx',
      'xxx  xxxx  xxx',
      'xx    xx    xx'
    ];
    
    ctx.fillStyle = g.color;
    bodyRows.forEach((row, y) => {
      row.split('').forEach((cell, x) => {
        if (cell === 'x') {
          ctx.fillRect(gx + x * pixelSize, gy + y * pixelSize, pixelSize, pixelSize);
        }
      });
    });
    
    // Eyes (white)
    ctx.fillStyle = 'white';
    for (let dy = 0; dy < 5; dy++) {
      for (let dx = 0; dx < 4; dx++) {
        ctx.fillRect(gx + 2 + dx, gy + 4 + dy, pixelSize, pixelSize);
        ctx.fillRect(gx + 9 + dx, gy + 4 + dy, pixelSize, pixelSize);
      }
    }
    
    // Pupils (blue)
    ctx.fillStyle = '#0000ff';
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 2; dx++) {
        ctx.fillRect(gx + 3 + dx, gy + 5 + dy, pixelSize, pixelSize);
        ctx.fillRect(gx + 10 + dx, gy + 5 + dy, pixelSize, pixelSize);
      }
    }
  }
  
  function movePlayer() {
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
      player.x = mx;
      player.y = my;
      
      // Wraparound
      if (player.x < 0) player.x = cols - 1;
      if (player.x >= cols) player.x = 0;
      
      // Eat dot
      if (maze[player.y][player.x] === 2) {
        maze[player.y][player.x] = 0;
        score += 10;
        dotsEaten++;
      }
    }
  }
  
  function moveGhost(g) {
    // Release from ghost house after delay
    if (g.inHouse && Date.now() - gameStartTime > g.releaseTime) {
      g.inHouse = false;
      g.y = 7; // Exit ghost house
    }
    
    if (g.inHouse) return;
    
    // Simple AI: pick random valid direction, loosely chase player
    const validDirs = [];
    for (let d = 0; d < 4; d++) {
      const [dx, dy] = directions[d];
      if (canMove(g.x + dx, g.y + dy)) {
        validDirs.push(d);
      }
    }
    
    if (validDirs.length > 0) {
      // 30% chance to move toward player
      if (Math.random() < 0.3) {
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
      
      const [dx, dy] = directions[g.dir];
      g.x += dx;
      g.y += dy;
      
      // Wraparound
      if (g.x < 0) g.x = cols - 1;
      if (g.x >= cols) g.x = 0;
    }
  }
  
  function checkCollision() {
    for (const g of ghosts) {
      if (g.x === player.x && g.y === player.y) {
        lives--;
        if (lives <= 0) {
          gameOver = true;
        } else {
          player.x = 14;
          player.y = 17;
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
  
  function update() {
    if (gameOver || paused) return;
    
    movePlayer();
    
    if (Math.random() < 0.5) {
      ghosts.forEach(moveGhost);
    }
    
    checkCollision();
    checkWin();
    
    if (score > highScore) {
      highScore = score;
      localStorage.setItem('mazeChaseHigh', highScore);
    }
  }
  
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawMaze();
    ghosts.forEach(drawGhost);
    drawPlayer();
    
    document.getElementById('score').textContent = `Score: ${score}`;
    document.getElementById('lives').textContent = `Lives: ${lives}`;
    document.getElementById('high-score').textContent = `High: ${highScore}`;
    
    if (gameOver) {
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#fff';
      ctx.font = '24px EB Garamond';
      ctx.textAlign = 'center';
      const msg = dotsEaten >= totalDots ? 'You Win!' : 'Game Over';
      ctx.fillText(msg, canvas.width/2, canvas.height/2 - 20);
      ctx.font = '16px EB Garamond';
      ctx.fillText('Press Space to Restart', canvas.width/2, canvas.height/2 + 20);
    } else if (paused) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#fff';
      ctx.font = '24px EB Garamond';
      ctx.textAlign = 'center';
      ctx.fillText('Paused', canvas.width/2, canvas.height/2);
    }
  }
  
  function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
  }
  
  function reset() {
    // Reset maze dots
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
    
    player = { x: 14, y: 17, dir: 0, nextDir: 0 };
    ghosts = [
      { x: 13, y: 11, dir: 0, color: '#FF0000', inHouse: true, releaseTime: 1000 },
      { x: 14, y: 11, dir: 0, color: '#FFB8FF', inHouse: true, releaseTime: 2000 },
      { x: 15, y: 11, dir: 0, color: '#00FFFF', inHouse: true, releaseTime: 3000 }
    ];
    gameStartTime = Date.now();
    score = 0;
    lives = 3;
    dotsEaten = 0;
    gameOver = false;
    paused = false;
  }
  
  // Controls
  document.addEventListener('keydown', (e) => {
    if (gameOver && e.key === ' ') {
      e.preventDefault();
      reset();
      return;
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
  
  // Mobile controls
  document.getElementById('btn-up').addEventListener('click', () => player.nextDir = 0);
  document.getElementById('btn-right').addEventListener('click', () => player.nextDir = 1);
  document.getElementById('btn-down').addEventListener('click', () => player.nextDir = 2);
  document.getElementById('btn-left').addEventListener('click', () => player.nextDir = 3);
  
  // Touch swipe
  let touchStartX = 0;
  let touchStartY = 0;
  canvas.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  });
  canvas.addEventListener('touchend', (e) => {
    if (gameOver) {
      reset();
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
  
  // Respect prefers-reduced-motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    // Don't autostart
    paused = true;
  }
  
  // Start game loop
  reset();
  gameLoop();
})();
