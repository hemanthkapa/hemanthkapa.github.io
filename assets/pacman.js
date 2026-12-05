(function() {
  'use strict';
  
  // Respect prefers-reduced-motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  
  const isMobile = window.innerWidth < 600;
  const maxGhosts = isMobile ? 1 : 2;
  const pixelSize = 2;
  const gridSize = 14;
  const spriteSize = gridSize * pixelSize;
  
  function createPixelGhost(color) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', spriteSize);
    svg.setAttribute('height', spriteSize);
    svg.setAttribute('viewBox', `0 0 ${gridSize} ${gridSize}`);
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.style.cssText = 'position:fixed;pointer-events:none;z-index:9999;transition:opacity 0.3s;opacity:0;image-rendering:pixelated;image-rendering:crisp-edges;';
    
    // Pixel grid for ghost body (classic Pac-Man ghost shape)
    const bodyPixels = [
      '    xxxxxx    ',
      '  xxxxxxxxxx  ',
      ' xxxxxxxxxxxx ',
      'xxxxxxxxxxxxxx',
      'xx  xxxx  xxxx',
      'xxwwxxxxwwxxxx',
      'xxwwxxxxwwxxxx',
      'xx  xxxx  xxxx',
      'xxxxxxxxxxxxxx',
      'xxxxxxxxxxxxxx',
      'xxxxxxxxxxxxxx',
      'xxxxxxxxxxxxxx',
      'xxx  xxxx  xxx',
      'xx    xx    xx'
    ];
    
    // Alternative frame for animation (wavy skirt)
    const bodyPixels2 = [
      '    xxxxxx    ',
      '  xxxxxxxxxx  ',
      ' xxxxxxxxxxxx ',
      'xxxxxxxxxxxxxx',
      'xx  xxxx  xxxx',
      'xxwwxxxxwwxxxx',
      'xxwwxxxxwwxxxx',
      'xx  xxxx  xxxx',
      'xxxxxxxxxxxxxx',
      'xxxxxxxxxxxxxx',
      'xxxxxxxxxxxxxx',
      'xxxxxxxxxxxxxx',
      'xx  xxxx  xxxx',
      '    xx  xx    '
    ];
    
    const group1 = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    const group2 = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    
    // Draw frame 1
    bodyPixels.forEach((row, y) => {
      row.split('').forEach((cell, x) => {
        if (cell === 'x') {
          const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          rect.setAttribute('x', x);
          rect.setAttribute('y', y);
          rect.setAttribute('width', 1);
          rect.setAttribute('height', 1);
          rect.setAttribute('fill', color);
          group1.appendChild(rect);
        } else if (cell === 'w') {
          const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          rect.setAttribute('x', x);
          rect.setAttribute('y', y);
          rect.setAttribute('width', 1);
          rect.setAttribute('height', 1);
          rect.setAttribute('fill', 'white');
          group1.appendChild(rect);
        }
      });
    });
    
    // Draw frame 2
    bodyPixels2.forEach((row, y) => {
      row.split('').forEach((cell, x) => {
        if (cell === 'x') {
          const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          rect.setAttribute('x', x);
          rect.setAttribute('y', y);
          rect.setAttribute('width', 1);
          rect.setAttribute('height', 1);
          rect.setAttribute('fill', color);
          group2.appendChild(rect);
        } else if (cell === 'w') {
          const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          rect.setAttribute('x', x);
          rect.setAttribute('y', y);
          rect.setAttribute('width', 1);
          rect.setAttribute('height', 1);
          rect.setAttribute('fill', 'white');
          group2.appendChild(rect);
        }
      });
    });
    
    // Add blue pixel pupils
    [group1, group2].forEach(group => {
      const pupil1 = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      pupil1.setAttribute('x', 3);
      pupil1.setAttribute('y', 5);
      pupil1.setAttribute('width', 1);
      pupil1.setAttribute('height', 1);
      pupil1.setAttribute('fill', '#0000ff');
      
      const pupil2 = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      pupil2.setAttribute('x', 10);
      pupil2.setAttribute('y', 5);
      pupil2.setAttribute('width', 1);
      pupil2.setAttribute('height', 1);
      pupil2.setAttribute('fill', '#0000ff');
      
      group.appendChild(pupil1);
      group.appendChild(pupil2);
    });
    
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
    
    return svg;
  }
  
  const ghostColors = ['#ff0000', '#ffb8ff', '#00ffff', '#ffb852'];
  const activeGhosts = [];
  
  function getEdgePosition() {
    const edge = Math.floor(Math.random() * 4); // 0=top, 1=right, 2=bottom, 3=left
    const w = window.innerWidth;
    const h = window.innerHeight;
    const inset = 8; // Few pixels inset from edge when fully visible
    
    let startPos, peekPos, endPos, flipH = false;
    
    switch(edge) {
      case 0: // top - slides horizontally
        const topX1 = Math.random() * (w * 0.3);
        const topX2 = w - Math.random() * (w * 0.3);
        flipH = topX2 < topX1; // Flip to face travel direction
        
        startPos = { x: topX1, y: -spriteSize };
        peekPos = { x: topX1, y: inset };
        endPos = { x: topX2, y: inset };
        break;
        
      case 1: // right - slides vertically
        const rightY1 = Math.random() * (h * 0.3);
        const rightY2 = h - Math.random() * (h * 0.3);
        flipH = rightY2 < rightY1;
        
        startPos = { x: w, y: rightY1 };
        peekPos = { x: w - spriteSize - inset, y: rightY1 };
        endPos = { x: w - spriteSize - inset, y: rightY2 };
        break;
        
      case 2: // bottom - slides horizontally
        const botX1 = Math.random() * (w * 0.3);
        const botX2 = w - Math.random() * (w * 0.3);
        flipH = botX2 < botX1;
        
        startPos = { x: botX1, y: h };
        peekPos = { x: botX1, y: h - spriteSize - inset };
        endPos = { x: botX2, y: h - spriteSize - inset };
        break;
        
      case 3: // left - slides vertically
        const leftY1 = Math.random() * (h * 0.3);
        const leftY2 = h - Math.random() * (h * 0.3);
        flipH = leftY2 < leftY1;
        
        startPos = { x: -spriteSize, y: leftY1 };
        peekPos = { x: inset, y: leftY1 };
        endPos = { x: inset, y: leftY2 };
        break;
    }
    
    return { startPos, peekPos, endPos, flipH };
  }
  
  function animateGhost(ghost, positions) {
    const { startPos, peekPos, endPos, flipH } = positions;
    const peekInDuration = 800;
    const glideDuration = 4000 + Math.random() * 3000;
    const peekOutDuration = 800;
    const totalDuration = peekInDuration + glideDuration + peekOutDuration;
    
    // Apply horizontal flip if needed
    if (flipH) {
      ghost.style.transform = 'scaleX(-1)';
    }
    
    ghost.style.left = startPos.x + 'px';
    ghost.style.top = startPos.y + 'px';
    
    const startTime = Date.now();
    
    function update() {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / totalDuration, 1);
      
      let currentX, currentY, opacity;
      
      if (elapsed < peekInDuration) {
        // Peek in phase
        const peekProgress = elapsed / peekInDuration;
        currentX = startPos.x + (peekPos.x - startPos.x) * peekProgress;
        currentY = startPos.y + (peekPos.y - startPos.y) * peekProgress;
        opacity = peekProgress;
      } else if (elapsed < peekInDuration + glideDuration) {
        // Glide along edge phase
        const glideProgress = (elapsed - peekInDuration) / glideDuration;
        const eased = glideProgress < 0.5 
          ? 2 * glideProgress * glideProgress 
          : 1 - Math.pow(-2 * glideProgress + 2, 2) / 2;
        
        currentX = peekPos.x + (endPos.x - peekPos.x) * eased;
        currentY = peekPos.y + (endPos.y - peekPos.y) * eased;
        opacity = 1;
      } else {
        // Peek out phase
        const peekOutProgress = (elapsed - peekInDuration - glideDuration) / peekOutDuration;
        const hideX = endPos.x + (startPos.x - endPos.x) * 0.3;
        const hideY = endPos.y + (startPos.y - endPos.y) * 0.3;
        
        currentX = endPos.x + (hideX - endPos.x) * peekOutProgress;
        currentY = endPos.y + (hideY - endPos.y) * peekOutProgress;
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
          const index = activeGhosts.indexOf(ghost);
          if (index > -1) activeGhosts.splice(index, 1);
        }, 300);
      }
    }
    
    requestAnimationFrame(update);
  }
  
  function spawnGhost() {
    if (activeGhosts.length >= maxGhosts) return;
    
    const color = ghostColors[Math.floor(Math.random() * ghostColors.length)];
    const ghost = createPixelGhost(color);
    document.body.appendChild(ghost);
    activeGhosts.push(ghost);
    
    const positions = getEdgePosition();
    animateGhost(ghost, positions);
    
    // Schedule next ghost
    const nextDelay = 3000 + Math.random() * 5000;
    setTimeout(spawnGhost, nextDelay);
  }
  
  // Start the animation cycle
  setTimeout(spawnGhost, 2000);
  
  // Handle window resize
  window.addEventListener('resize', () => {
    // Clear all ghosts on resize and restart
    activeGhosts.forEach(ghost => {
      if (ghost.parentNode) {
        document.body.removeChild(ghost);
      }
    });
    activeGhosts.length = 0;
    setTimeout(spawnGhost, 1000);
  });
})();
