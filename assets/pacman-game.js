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
  
  // Movement speeds (tiles per second)
  const PLAYER_SPEED = 6.5; // 6-7 tiles/sec
  const GHOST_SPEED = 4.5;  // 4-5 tiles/sec (70% of player)
  
  let player = { 
    x: 14, y: 16, 
    dir: 1, nextDir: 1,
    moveProgress: 0,
    targetX: 14, targetY: 16
  };
  
  let ghosts = [
    { x: 13, y: 11, targetX: 13, targetY: 11, dir: 0, color: '#f5f5f0', inHouse: true, releaseTime: 0, moveProgress: 0, chaseMode: false, exitIndex: 0 },
    { x: 14, y: 11, targetX: 14, targetY: 11, dir: 0, color: '#c8d5c0', inHouse: true, releaseTime: 2, moveProgress: 0, chaseMode: false, exitIndex: 1 },
    { x: 15, y: 11, targetX: 15, targetY: 11, dir: 0, color: '#d4a89a', inHouse: true, releaseTime: 4, moveProgress: 0, chaseMode: true, exitIndex: 0 }
  ];
  
  let elapsedGameTime = 0;
  let lastTime = performance.now();
  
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
  let walkFrame = 0;
  setInterval(() => { 
    mouthOpen = !mouthOpen;
    walkFrame = 1 - walkFrame;
  }, 150);
  
  function drawPlayer() {
    // Interpolate position for smooth movement
    let drawX = player.x;
    let drawY = player.y;
    
    if (player.x !== player.targetX || player.y !== player.targetY) {
      drawX = player.x + (player.targetX - player.x) * player.moveProgress;
      drawY = player.y + (player.targetY - player.y) * player.moveProgress;
    }
    
    const px = drawX * tileSize;
    const py = drawY * tileSize;
    const gridSize = 10;
    const pixelSize = Math.floor(tileSize * 0.9 / gridSize); // ~1.8px per logical pixel at tileSize=20
    const offsetX = (tileSize - gridSize * pixelSize) / 2;
    const offsetY = (tileSize - gridSize * pixelSize) / 2;
    
    // Chunky pixel critter on 10x10 grid - square-ish blob with feet
    // B=body, e=eyes, m=mouth, F=feet, O=outline
    let body = [
      '          ',
      ' OOOOOOOO ',
      'OBBBBBBBO ',
      'OBBeesBBO ',  // eyes with space between
      'OBBBBBBBBO',
      'OBBmmmBBO ',  // mouth (when open)
      'OBBBBBBBO ',
      ' OOOOOOOO ',
      ' FF    FF ',  // feet (alternating with walk cycle)
      ' FF    FF '
    ];
    
    // Adjust eye position based on direction
    if (player.dir === 0) { // up
      body[3] = 'OBBeesBO  ';
      body[2] = 'OBBeesBO  ';
      body[3] = 'OBBBBBBBBO';
    } else if (player.dir === 1) { // right
      body[3] = 'OBBBBeesBO';
    } else if (player.dir === 2) { // down
      body[3] = 'OBBBBBBBBO';
      body[5] = 'OBBeesBO  ';
    } else if (player.dir === 3) { // left
      body[3] = 'OBseeBBBO ';
    }
    
    // Draw pixels
    body.forEach((row, y) => {
      row.split('').forEach((cell, x) => {
        const cellX = px + offsetX + x * pixelSize;
        const cellY = py + offsetY + y * pixelSize;
        
        if (cell === 'B') {
          // Body - teal
          ctx.fillStyle = '#5a9ea0';
          ctx.fillRect(cellX, cellY, pixelSize, pixelSize);
        } else if (cell === 'O') {
          // Outline - dark ink
          ctx.fillStyle = '#1a1a1a';
          ctx.fillRect(cellX, cellY, pixelSize, pixelSize);
        } else if (cell === 'e') {
          // Eyes - dark
          ctx.fillStyle = '#1a1a1a';
          ctx.fillRect(cellX, cellY, pixelSize, pixelSize);
        } else if (cell === 'm' && mouthOpen) {
          // Mouth when open - dark
          ctx.fillStyle = '#1a1a1a';
          ctx.fillRect(cellX, cellY, pixelSize, pixelSize);
        } else if (cell === 'F') {
          // Feet - darker teal
          ctx.fillStyle = '#3d7a7c';
          ctx.fillRect(cellX, cellY, pixelSize, pixelSize);
        }
      });
    });
  }
  
  function drawGhost(g) {
    // Interpolate position for smooth movement
    let drawX = g.x;
    let drawY = g.y;
    
    if (g.x !== g.targetX || g.y !== g.targetY) {
      drawX = g.x + (g.targetX - g.x) * g.moveProgress;
      drawY = g.y + (g.targetY - g.y) * g.moveProgress;
    }
    
    const gx = drawX * tileSize;
    const gy = drawY * tileSize;
    const pixelSize = Math.floor(tileSize * 0.9 / 16); // Match player size scaling
    
    // Bedsheet ghost sprite (simplified from home page)
    const body = [
      '     oooooo     ',
      '    oooooooo    ',
      '   oooooooooo   ',
      '   oooooooooo   ',
      '   oooooooooo   ',
      '   oo..ss..oo   ',
      '   oooooooooo   ',
      '   oooooooooo   ',
      '   oooooooooo   ',
      '  oooo  oooooo  ',
      '  ooo    ooooo  ',
      ' ooo      oooo  ',
      ' oo        ooo  '
    ];
    
    body.forEach((row, y) => {
      row.split('').forEach((cell, x) => {
        if (cell === 'o') {
          ctx.fillStyle = g.color;
          ctx.fillRect(gx + x * pixelSize, gy + y * pixelSize, pixelSize, pixelSize);
        } else if (cell === 's') {
          ctx.fillStyle = '#9a9a9a';
          ctx.fillRect(gx + x * pixelSize, gy + y * pixelSize, pixelSize, pixelSize);
        } else if (cell === '.') {
          ctx.fillStyle = '#1a1a1a';
          ctx.fillRect(gx + x * pixelSize, gy + y * pixelSize, pixelSize, pixelSize);
        }
      });
    });
  }
  
  function movePlayer(deltaTime) {
    // Check if at target position (discrete tile)
    if (player.x === player.targetX && player.y === player.targetY) {
      // Try to turn if next direction is different
      const [dx, dy] = directions[player.nextDir];
      const nx = player.x + dx;
      const ny = player.y + dy;
      if (canMove(nx, ny)) {
        player.dir = player.nextDir;
      }
      
      // Try to continue in current direction
      const [cx, cy] = directions[player.dir];
      const mx = player.x + cx;
      const my = player.y + cy;
      if (canMove(mx, my)) {
        player.targetX = mx;
        player.targetY = my;
        player.moveProgress = 0;
        
        // Wraparound target
        if (player.targetX < 0) player.targetX = cols - 1;
        if (player.targetX >= cols) player.targetX = 0;
      }
    }
    
    // Interpolate toward target
    if (player.x !== player.targetX || player.y !== player.targetY) {
      player.moveProgress += PLAYER_SPEED * deltaTime;
      
      if (player.moveProgress >= 1) {
        player.x = player.targetX;
        player.y = player.targetY;
        player.moveProgress = 0;
        
        // Eat dot
        if (maze[player.y][player.x] === 2) {
          maze[player.y][player.x] = 0;
          score += 10;
          dotsEaten++;
        }
      }
    }
  }
  
  function moveGhost(g, deltaTime) {
    // Release from ghost house after elapsed time (pause-aware)
    if (g.inHouse && elapsedGameTime > g.releaseTime) {
      g.inHouse = false;
      // Exit on real open tiles, alternating
      const exits = [[12, 7], [15, 7]];
      const exit = exits[g.exitIndex % exits.length];
      g.x = exit[0];
      g.y = exit[1];
      g.targetX = exit[0];
      g.targetY = exit[1];
      g.moveProgress = 0;
      g.dir = 1; // Start moving right
    }
    
    if (g.inHouse) return;
    
    // Check if at target position (intersection or blocked)
    if (g.x === g.targetX && g.y === g.targetY) {
      // Find valid directions
      let validDirs = [];
      for (let d = 0; d < 4; d++) {
        const [dx, dy] = directions[d];
        const nx = g.x + dx;
        const ny = g.y + dy;
        if (canMove(nx, ny)) {
          validDirs.push(d);
        }
      }
      
      // Don't reverse unless it's the only option (avoid dithering)
      const reverseDir = (g.dir + 2) % 4;
      if (validDirs.length > 1) {
        validDirs = validDirs.filter(d => d !== reverseDir);
      }
      
      // If we can go straight, prefer that unless at an intersection
      const straightAhead = validDirs.includes(g.dir);
      const isIntersection = validDirs.length > 1;
      
      if (straightAhead && !isIntersection) {
        // Keep going straight
        g.dir = g.dir;
      } else if (validDirs.length > 0) {
        // At intersection or blocked - choose new direction
        const chaseChance = g.chaseMode ? 0.5 : 0.3;
        
        if (Math.random() < chaseChance) {
          // Chase toward player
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
          // Random wander
          g.dir = validDirs[Math.floor(Math.random() * validDirs.length)];
        }
      }
      
      // Set new target
      const [dx, dy] = directions[g.dir];
      g.targetX = g.x + dx;
      g.targetY = g.y + dy;
      g.moveProgress = 0;
      
      // Wraparound target
      if (g.targetX < 0) g.targetX = cols - 1;
      if (g.targetX >= cols) g.targetX = 0;
    }
    
    // Interpolate toward target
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
      
      // Get interpolated positions
      const playerRealX = player.x + (player.targetX - player.x) * player.moveProgress;
      const playerRealY = player.y + (player.targetY - player.y) * player.moveProgress;
      const ghostRealX = g.x + (g.targetX - g.x) * g.moveProgress;
      const ghostRealY = g.y + (g.targetY - g.y) * g.moveProgress;
      
      // Check distance (within 0.5 tile counts as collision)
      const dist = Math.sqrt(
        Math.pow(playerRealX - ghostRealX, 2) + 
        Math.pow(playerRealY - ghostRealY, 2)
      );
      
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
    if (gameOver || paused) return;
    
    // Track elapsed game time (pause-aware)
    elapsedGameTime += deltaTime;
    
    movePlayer(deltaTime);
    ghosts.forEach(g => moveGhost(g, deltaTime));
    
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
    drawPlayer();  // Draw player AFTER maze but BEFORE ghosts so it's visible
    ghosts.forEach(drawGhost);
    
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
  
  function gameLoop(timestamp) {
    // Calculate delta time in seconds
    const deltaTime = Math.max(0, Math.min((timestamp - lastTime) / 1000, 0.1)) || 0;
    lastTime = timestamp;
    
    update(deltaTime);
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
    
    player = { 
      x: 14, y: 16, 
      dir: 1, nextDir: 1,
      moveProgress: 0,
      targetX: 14, targetY: 16
    };
    
    ghosts = [
      { x: 13, y: 11, targetX: 13, targetY: 11, dir: 0, color: '#f5f5f0', inHouse: true, releaseTime: 0, moveProgress: 0, chaseMode: false, exitIndex: 0 },
      { x: 14, y: 11, targetX: 14, targetY: 11, dir: 0, color: '#c8d5c0', inHouse: true, releaseTime: 2, moveProgress: 0, chaseMode: false, exitIndex: 1 },
      { x: 15, y: 11, targetX: 15, targetY: 11, dir: 0, color: '#d4a89a', inHouse: true, releaseTime: 4, moveProgress: 0, chaseMode: true, exitIndex: 0 }
    ];
    
    elapsedGameTime = 0;
    lastTime = performance.now();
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
  requestAnimationFrame(gameLoop);
})();
