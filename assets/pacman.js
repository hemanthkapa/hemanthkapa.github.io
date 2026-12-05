(function() {
  'use strict';
  
  // Respect prefers-reduced-motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  
  const isMobile = window.innerWidth < 600;
  const maxGhosts = isMobile ? 2 : 3;
  const spriteSize = isMobile ? 32 : 40;
  const gridSize = 16;
  const pixelSize = spriteSize / gridSize;
  
  const activeGhosts = [];
  const occupiedEdges = new Set(); // Track which edge segments are occupied
  
  function createPixelGhost(color, shade, eyeDirection, showBubble) {
    const container = document.createElement('div');
    container.style.cssText = 'position:fixed;z-index:9999;opacity:0;';
    container.style.pointerEvents = 'auto';
    container.style.cursor = 'pointer';
    container.setAttribute('role', 'button');
    container.setAttribute('tabindex', '0');
    container.setAttribute('aria-label', 'Play Maze Chase');
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', spriteSize);
    svg.setAttribute('height', spriteSize);
    svg.setAttribute('viewBox', `0 0 ${gridSize} ${gridSize}`);
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.style.cssText = 'display:block;image-rendering:pixelated;image-rendering:crisp-edges;';
    
    // Bedsheet ghost body - frame 1 (irregular wavy hem)
    const bodyFrame1 = [
      '                ',
      '     oooooo     ',
      '    oooooooo    ',
      '   oooooooooo   ',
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
      ' oo        ooo  ',
      '               '
    ];
    
    // Frame 2 (hem sway)
    const bodyFrame2 = [
      '                ',
      '     oooooo     ',
      '    oooooooo    ',
      '   oooooooooo   ',
      '   oooooooooo   ',
      '   oooooooooo   ',
      '   oooooooooo   ',
      '   oo..ss..oo   ',
      '   oooooooooo   ',
      '   oooooooooo   ',
      '   oooooooooo   ',
      ' oooo  oooooo   ',
      ' ooo    ooooo   ',
      'ooo      oooo   ',
      'oo        ooo   ',
      '                '
    ];
    
    const group1 = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    const group2 = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    
    function drawFrame(group, pixels) {
      pixels.forEach((row, y) => {
        row.split('').forEach((cell, x) => {
          if (cell === 'o') {
            const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            rect.setAttribute('x', x);
            rect.setAttribute('y', y);
            rect.setAttribute('width', 1);
            rect.setAttribute('height', 1);
            rect.setAttribute('fill', color);
            group.appendChild(rect);
          } else if (cell === 's') {
            // Shading (darker shade of main color)
            const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            rect.setAttribute('x', x);
            rect.setAttribute('y', y);
            rect.setAttribute('width', 1);
            rect.setAttribute('height', 1);
            rect.setAttribute('fill', shade);
            group.appendChild(rect);
          } else if (cell === '.') {
            // Eyes (solid dark ovals)
            const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            rect.setAttribute('x', x);
            rect.setAttribute('y', y);
            rect.setAttribute('width', 1);
            rect.setAttribute('height', 1);
            rect.setAttribute('fill', '#1a1a1a');
            group.appendChild(rect);
          }
        });
      });
      
      // Adjust eye position based on direction
      if (eyeDirection === 'left') {
        const eyes = group.querySelectorAll('rect[fill="#1a1a1a"]');
        eyes.forEach(eye => {
          const x = parseInt(eye.getAttribute('x'));
          eye.setAttribute('x', x - 1);
        });
      } else if (eyeDirection === 'right') {
        const eyes = group.querySelectorAll('rect[fill="#1a1a1a"]');
        eyes.forEach(eye => {
          const x = parseInt(eye.getAttribute('x'));
          eye.setAttribute('x', x + 1);
        });
      }
    }
    
    drawFrame(group1, bodyFrame1);
    drawFrame(group2, bodyFrame2);
    
    svg.appendChild(group1);
    svg.appendChild(group2);
    
    // Animate between frames
    group2.style.display = 'none';
    let frame = 0;
    setInterval(() => {
      frame = 1 - frame;
      group1.style.display = frame === 0 ? 'block' : 'none';
      group2.style.display = frame === 1 ? 'block' : 'none';
    }, 400);
    
    container.appendChild(svg);
    
    // Add speech bubble hint if showBubble is true
    if (showBubble) {
      const bubble = document.createElement('div');
      bubble.style.cssText = `
        position:absolute;
        background:#fff;
        border:1px solid #1a1a1a;
        padding:4px 8px;
        font-family:'EB Garamond',serif;
        font-size:13px;
        white-space:nowrap;
        pointer-events:none;
        font-style:italic;
        color:#1a1a1a;
        box-shadow:1px 1px 3px rgba(0,0,0,0.1);
        opacity:0;
        transition:opacity 0.4s ease;
      `;
      bubble.textContent = 'press me';
      bubble.className = 'speech-bubble';
      container.appendChild(bubble);
      
      // Fade in bubble after container fades in
      setTimeout(() => {
        bubble.style.opacity = '1';
      }, 300);
    }
    
    return container;
  }
  
  const ghostColors = ['#7fa37a', '#c9765b', '#6f86a8', '#c9a43b']; // sage green, terracotta, slate blue, mustard
  const ghostShades = ['#5d7d59', '#9e5640', '#50657f', '#9a7c26']; // darker shades for folds
  let isFirstGhost = true;
  let lastSpawnKey = null;
  
  function getEdgePosition() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const inset = 8;
    
    // Pick random edge and position, but avoid last spawn
    let edge, position;
    let attempts = 0;
    do {
      edge = Math.floor(Math.random() * 4);
      position = Math.floor(Math.random() * 100); // 0-99 for position variety
      const spawnKey = `${edge}-${Math.floor(position / 20)}`; // Group into 5 zones per edge
      
      if (spawnKey !== lastSpawnKey && !occupiedEdges.has(`edge-${edge}`)) {
        lastSpawnKey = spawnKey;
        break;
      }
      attempts++;
    } while (attempts < 20);
    
    let startPos, peekPos, endPos, rotation, eyeDirection;
    
    switch(edge) {
      case 0: // top
        const topX1 = w * 0.1 + (position / 100) * (w * 0.8);
        const glideDistX = (w * 0.3) + Math.random() * (w * 0.3); // Good glide distance
        const topX2 = Math.random() < 0.5 ? topX1 + glideDistX : topX1 - glideDistX;
        eyeDirection = topX2 > topX1 ? 'right' : 'left';
        rotation = 180;
        
        startPos = { x: topX1, y: -spriteSize };
        peekPos = { x: topX1, y: inset };
        endPos = { x: Math.max(inset, Math.min(w - spriteSize - inset, topX2)), y: inset };
        break;
        
      case 1: // right
        const rightY1 = h * 0.1 + (position / 100) * (h * 0.8);
        const glideDistY1 = (h * 0.2) + Math.random() * (h * 0.4); // Good glide distance
        const rightY2 = Math.random() < 0.5 ? rightY1 + glideDistY1 : rightY1 - glideDistY1;
        eyeDirection = 'left';
        rotation = 0;
        
        startPos = { x: w, y: rightY1 };
        peekPos = { x: w - spriteSize - inset, y: rightY1 };
        endPos = { x: w - spriteSize - inset, y: Math.max(inset, Math.min(h - spriteSize - inset, rightY2)) };
        break;
        
      case 2: // bottom
        const botX1 = w * 0.1 + (position / 100) * (w * 0.8);
        const glideDistX2 = (w * 0.3) + Math.random() * (w * 0.3); // Good glide distance
        const botX2 = Math.random() < 0.5 ? botX1 + glideDistX2 : botX1 - glideDistX2;
        eyeDirection = botX2 > botX1 ? 'right' : 'left';
        rotation = 0;
        
        startPos = { x: botX1, y: h };
        peekPos = { x: botX1, y: h - spriteSize - inset };
        endPos = { x: Math.max(inset, Math.min(w - spriteSize - inset, botX2)), y: h - spriteSize - inset };
        break;
        
      case 3: // left
        const leftY1 = h * 0.1 + (position / 100) * (h * 0.8);
        const glideDistY2 = (h * 0.2) + Math.random() * (h * 0.4); // Good glide distance
        const leftY2 = Math.random() < 0.5 ? leftY1 + glideDistY2 : leftY1 - glideDistY2;
        eyeDirection = 'right';
        rotation = 0;
        
        startPos = { x: -spriteSize, y: leftY1 };
        peekPos = { x: inset, y: leftY1 };
        endPos = { x: inset, y: Math.max(inset, Math.min(h - spriteSize - inset, leftY2)) };
        break;
    }
    
    return { startPos, peekPos, endPos, rotation, eyeDirection, edge };
  }
  
  function animateGhost(ghost, positions) {
    const { startPos, peekPos, endPos, rotation, edge } = positions;
    const edgeKey = `edge-${edge}`;
    
    occupiedEdges.add(edgeKey);
    
    const peekInDuration = 2000;
    const lingerDuration = 1500;
    const glideDuration = 8000 + Math.random() * 4000;
    const lingerEndDuration = 1500;
    const peekOutDuration = 2000;
    const totalDuration = peekInDuration + lingerDuration + glideDuration + lingerEndDuration + peekOutDuration;
    
    if (rotation !== 0) {
      ghost.style.transform = `rotate(${rotation}deg)`;
      ghost.style.transformOrigin = 'center center';
    }
    
    // Position speech bubble hint if present - always on page-interior side
    const bubble = ghost.querySelector('.speech-bubble');
    if (bubble) {
      // Always keep text upright and readable
      bubble.style.transform = 'none';
      
      switch(edge) {
        case 0: // Top edge - bubble BELOW ghost (into page)
          bubble.style.top = spriteSize + 'px';
          bubble.style.left = '50%';
          bubble.style.marginLeft = '-25px';
          break;
        case 1: // Right edge - bubble to LEFT of ghost (into page)
          bubble.style.top = '50%';
          bubble.style.marginTop = '-10px';
          bubble.style.right = spriteSize + 'px';
          break;
        case 2: // Bottom edge - bubble ABOVE ghost (into page)
          bubble.style.bottom = spriteSize + 'px';
          bubble.style.left = '50%';
          bubble.style.marginLeft = '-25px';
          break;
        case 3: // Left edge - bubble to RIGHT of ghost (into page)
          bubble.style.top = '50%';
          bubble.style.marginTop = '-10px';
          bubble.style.left = spriteSize + 'px';
          break;
      }
    }
    
    ghost.style.left = startPos.x + 'px';
    ghost.style.top = startPos.y + 'px';
    
    const startTime = Date.now();
    let isPaused = false;
    let pausedAt = 0;
    let pausedProgress = 0;
    
    // All ghosts pause on hover
    ghost.addEventListener('mouseenter', () => {
      if (!isPaused && Date.now() - startTime > peekInDuration + lingerDuration) {
        isPaused = true;
        pausedAt = Date.now();
        pausedProgress = (pausedAt - startTime) / totalDuration;
      }
    });
    
    ghost.addEventListener('mouseleave', () => {
      if (isPaused) {
        const pauseDuration = Date.now() - pausedAt;
        startTime = Date.now() - pausedProgress * totalDuration;
        isPaused = false;
      }
    });
    
    function update() {
      if (isPaused) {
        requestAnimationFrame(update);
        return;
      }
      
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / totalDuration, 1);
      
      let currentX, currentY, opacity;
      
      if (elapsed < peekInDuration) {
        const peekProgress = elapsed / peekInDuration;
        const eased = peekProgress < 0.5 ? 2 * peekProgress * peekProgress : 1 - Math.pow(-2 * peekProgress + 2, 2) / 2;
        currentX = startPos.x + (peekPos.x - startPos.x) * eased;
        currentY = startPos.y + (peekPos.y - startPos.y) * eased;
        opacity = peekProgress;
      } else if (elapsed < peekInDuration + lingerDuration) {
        currentX = peekPos.x;
        currentY = peekPos.y;
        opacity = 1;
      } else if (elapsed < peekInDuration + lingerDuration + glideDuration) {
        const glideProgress = (elapsed - peekInDuration - lingerDuration) / glideDuration;
        const eased = glideProgress < 0.5 ? 2 * glideProgress * glideProgress : 1 - Math.pow(-2 * glideProgress + 2, 2) / 2;
        currentX = peekPos.x + (endPos.x - peekPos.x) * eased;
        currentY = peekPos.y + (endPos.y - peekPos.y) * eased;
        opacity = 1;
      } else if (elapsed < peekInDuration + lingerDuration + glideDuration + lingerEndDuration) {
        currentX = endPos.x;
        currentY = endPos.y;
        opacity = 1;
      } else {
        const peekOutProgress = (elapsed - peekInDuration - lingerDuration - glideDuration - lingerEndDuration) / peekOutDuration;
        const eased = peekOutProgress < 0.5 ? 2 * peekOutProgress * peekOutProgress : 1 - Math.pow(-2 * peekOutProgress + 2, 2) / 2;
        
        const hideX = endPos.x + (startPos.x - endPos.x) * 0.5;
        const hideY = endPos.y + (startPos.y - endPos.y) * 0.5;
        
        currentX = endPos.x + (hideX - endPos.x) * eased;
        currentY = endPos.y + (hideY - endPos.y) * eased;
        opacity = 1 - peekOutProgress;
      }
      
      ghost.style.left = currentX + 'px';
      ghost.style.top = currentY + 'px';
      ghost.style.opacity = opacity.toString();
      
      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        ghost.style.opacity = '0';
        setTimeout(() => {
          document.body.removeChild(ghost);
          occupiedEdges.delete(edgeKey);
          const index = activeGhosts.indexOf(ghost);
          if (index > -1) activeGhosts.splice(index, 1);
        }, 500);
      }
    }
    
    requestAnimationFrame(update);
  }
  
  function spawnGhost() {
    if (activeGhosts.length >= maxGhosts) {
      setTimeout(spawnGhost, 2000);
      return;
    }
    
    const positions = getEdgePosition();
    if (!positions) {
      setTimeout(spawnGhost, 2000);
      return;
    }
    
    // First ghost always shows bubble, then 50% chance if no other ghost has bubble
    const hasHintBubble = activeGhosts.some(g => g.dataset.hasBubble === 'true');
    const showBubble = !hasHintBubble && (isFirstGhost || Math.random() < 0.5);
    if (isFirstGhost) isFirstGhost = false;
    
    const colorIndex = Math.floor(Math.random() * ghostColors.length);
    const color = ghostColors[colorIndex];
    const shade = ghostShades[colorIndex];
    const ghost = createPixelGhost(color, shade, positions.eyeDirection, showBubble);
    
    if (showBubble) {
      ghost.dataset.hasBubble = 'true';
    }
    
    // All ghosts are clickable and open game page
    ghost.addEventListener('click', () => {
      window.location.href = 'pacman.html';
    });
    ghost.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        window.location.href = 'pacman.html';
      }
    });
    
    document.body.appendChild(ghost);
    activeGhosts.push(ghost);
    
    animateGhost(ghost, positions);
    
    // Staggered spawn times
    const nextDelay = 3000 + Math.random() * 7000;
    setTimeout(spawnGhost, nextDelay);
  }
  
  // Start with staggered ghosts
  setTimeout(spawnGhost, 3000);
  setTimeout(spawnGhost, 6000);
  if (!isMobile) {
    setTimeout(spawnGhost, 9000);
  }
  
  window.addEventListener('resize', () => {
    activeGhosts.forEach(ghost => {
      if (ghost.parentNode) {
        document.body.removeChild(ghost);
      }
    });
    activeGhosts.length = 0;
    occupiedEdges.clear();
    setTimeout(spawnGhost, 2000);
  });
})();
