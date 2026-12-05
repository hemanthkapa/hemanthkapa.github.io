(function() {
  'use strict';
  
  // Respect prefers-reduced-motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  
  const isMobile = window.innerWidth < 600;
  const maxGhosts = isMobile ? 2 : 3;
  const pixelSize = 2;
  const gridSize = 14;
  const spriteSize = gridSize * pixelSize;
  
  const activeGhosts = [];
  const occupiedEdges = new Set(); // Track which edge segments are occupied
  
  function createPixelGhost(color, eyeDirection, showBubble) {
    const container = document.createElement('div');
    container.style.cssText = 'position:fixed;z-index:9999;opacity:0;';
    // All ghosts are clickable
    container.style.pointerEvents = 'auto';
    container.style.cursor = 'pointer';
    container.setAttribute('role', 'button');
    container.setAttribute('tabindex', '0');
    container.setAttribute('aria-label', 'Play Pac-Man');
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', spriteSize);
    svg.setAttribute('height', spriteSize);
    svg.setAttribute('viewBox', `0 0 ${gridSize} ${gridSize}`);
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.style.cssText = 'display:block;image-rendering:pixelated;image-rendering:crisp-edges;';
    
    // Original ghost body design
    const bodyPixels = [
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
    
    const bodyPixels2 = [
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
      'xx  xxxx  xxxx',
      '    xx  xx    '
    ];
    
    const group1 = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    const group2 = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    
    function drawBody(group, pixels) {
      pixels.forEach((row, y) => {
        row.split('').forEach((cell, x) => {
          if (cell === 'x') {
            const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            rect.setAttribute('x', x);
            rect.setAttribute('y', y);
            rect.setAttribute('width', 1);
            rect.setAttribute('height', 1);
            rect.setAttribute('fill', color);
            group.appendChild(rect);
          }
        });
      });
    }
    
    function drawEyes(group, direction) {
      const leftEyeX = 2;
      const rightEyeX = 9;
      const eyeY = 4;
      
      for (let dy = 0; dy < 5; dy++) {
        for (let dx = 0; dx < 4; dx++) {
          const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          rect.setAttribute('x', leftEyeX + dx);
          rect.setAttribute('y', eyeY + dy);
          rect.setAttribute('width', 1);
          rect.setAttribute('height', 1);
          rect.setAttribute('fill', 'white');
          group.appendChild(rect);
        }
      }
      
      for (let dy = 0; dy < 5; dy++) {
        for (let dx = 0; dx < 4; dx++) {
          const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          rect.setAttribute('x', rightEyeX + dx);
          rect.setAttribute('y', eyeY + dy);
          rect.setAttribute('width', 1);
          rect.setAttribute('height', 1);
          rect.setAttribute('fill', 'white');
          group.appendChild(rect);
        }
      }
      
      let leftPupilX = leftEyeX + 1;
      let leftPupilY = eyeY + 1;
      let rightPupilX = rightEyeX + 1;
      let rightPupilY = eyeY + 1;
      
      if (direction === 'left') {
        leftPupilX = leftEyeX;
        rightPupilX = rightEyeX;
      } else if (direction === 'right') {
        leftPupilX = leftEyeX + 2;
        rightPupilX = rightEyeX + 2;
      } else if (direction === 'up') {
        leftPupilY = eyeY;
        rightPupilY = eyeY;
      } else if (direction === 'down') {
        leftPupilY = eyeY + 2;
        rightPupilY = eyeY + 2;
      }
      
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const rect1 = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          rect1.setAttribute('x', leftPupilX + dx);
          rect1.setAttribute('y', leftPupilY + dy);
          rect1.setAttribute('width', 1);
          rect1.setAttribute('height', 1);
          rect1.setAttribute('fill', '#0000ff');
          group.appendChild(rect1);
          
          const rect2 = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          rect2.setAttribute('x', rightPupilX + dx);
          rect2.setAttribute('y', rightPupilY + dy);
          rect2.setAttribute('width', 1);
          rect2.setAttribute('height', 1);
          rect2.setAttribute('fill', '#0000ff');
          group.appendChild(rect2);
        }
      }
    }
    
    drawBody(group1, bodyPixels);
    drawEyes(group1, eyeDirection);
    
    drawBody(group2, bodyPixels2);
    drawEyes(group2, eyeDirection);
    
    svg.appendChild(group1);
    svg.appendChild(group2);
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
    
    group2.style.display = 'none';
    let frame = 0;
    const animInterval = setInterval(() => {
      frame = 1 - frame;
      group1.style.display = frame === 0 ? 'block' : 'none';
      group2.style.display = frame === 1 ? 'block' : 'none';
    }, 500);
    
    container.dataset.animInterval = animInterval;
    
    return container;
  }
  
  const ghostColors = ['#FF0000', '#FFB8FF', '#00FFFF', '#FFB852'];
  const activeGhosts = [];
  let isFirstGhost = true;
  
  function getEdgePosition() {
    const edge = Math.floor(Math.random() * 4);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const inset = 8;
    
    // Check if edge is occupied
    const edgeKey = `edge-${edge}`;
    if (occupiedEdges.has(edgeKey)) {
      return null; // Edge occupied, try again later
    }
    
    let startPos, peekPos, endPos, rotation, eyeDirection;
    
    switch(edge) {
      case 0: // top
        const topX1 = w * 0.2 + Math.random() * (w * 0.3);
        const topX2 = w * 0.5 + Math.random() * (w * 0.3);
        eyeDirection = topX2 > topX1 ? 'right' : 'left';
        rotation = 180;
        
        startPos = { x: topX1, y: -spriteSize };
        peekPos = { x: topX1, y: inset };
        endPos = { x: topX2, y: inset };
        break;
        
      case 1: // right
        const rightY1 = h * 0.2 + Math.random() * (h * 0.3);
        const rightY2 = h * 0.4 + Math.random() * (h * 0.4);
        eyeDirection = 'left';
        rotation = 0;
        
        startPos = { x: w, y: rightY1 };
        peekPos = { x: w - spriteSize - inset, y: rightY1 };
        endPos = { x: w - spriteSize - inset, y: rightY2 };
        break;
        
      case 2: // bottom
        const botX1 = w * 0.2 + Math.random() * (w * 0.3);
        const botX2 = w * 0.5 + Math.random() * (w * 0.3);
        eyeDirection = botX2 > botX1 ? 'right' : 'left';
        rotation = 0;
        
        startPos = { x: botX1, y: h };
        peekPos = { x: botX1, y: h - spriteSize - inset };
        endPos = { x: botX2, y: h - spriteSize - inset };
        break;
        
      case 3: // left
        const leftY1 = h * 0.2 + Math.random() * (h * 0.3);
        const leftY2 = h * 0.4 + Math.random() * (h * 0.4);
        eyeDirection = 'right';
        rotation = 0;
        
        startPos = { x: -spriteSize, y: leftY1 };
        peekPos = { x: inset, y: leftY1 };
        endPos = { x: inset, y: leftY2 };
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
          clearInterval(ghost.dataset.animInterval);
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
    
    const color = ghostColors[Math.floor(Math.random() * ghostColors.length)];
    const ghost = createPixelGhost(color, positions.eyeDirection, showBubble);
    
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
      clearInterval(ghost.dataset.animInterval);
      if (ghost.parentNode) {
        document.body.removeChild(ghost);
      }
    });
    activeGhosts.length = 0;
    occupiedEdges.clear();
    setTimeout(spawnGhost, 2000);
  });
})();
