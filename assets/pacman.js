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
  
  function createPixelGhost(color, eyeDirection) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', spriteSize);
    svg.setAttribute('height', spriteSize);
    svg.setAttribute('viewBox', `0 0 ${gridSize} ${gridSize}`);
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.style.cssText = 'position:fixed;pointer-events:none;z-index:9999;transition:opacity 0.5s;opacity:0;image-rendering:pixelated;image-rendering:crisp-edges;';
    
    // Original ghost body design (rounded dome, wavy skirt)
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
    
    // Frame 2 for skirt animation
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
    
    // Helper to draw body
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
    
    // Helper to draw eyes based on direction
    function drawEyes(group, direction) {
      // Large white eyeballs (4x5)
      const leftEyeX = 2;
      const rightEyeX = 9;
      const eyeY = 4;
      
      // Draw left eyeball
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
      
      // Draw right eyeball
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
      
      // Position pupils based on direction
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
      
      // Draw pupils (2x2 blue)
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
    
    // Animate between frames (slower)
    group2.style.display = 'none';
    let frame = 0;
    setInterval(() => {
      frame = 1 - frame;
      group1.style.display = frame === 0 ? 'block' : 'none';
      group2.style.display = frame === 1 ? 'block' : 'none';
    }, 500);
    
    return svg;
  }
  
  const ghostColors = [
    '#FF0000',  // Red
    '#FFB8FF',  // Pink
    '#00FFFF',  // Cyan
    '#FFB852'   // Orange
  ];
  const activeGhosts = [];
  
  function getEdgePosition() {
    const edge = Math.floor(Math.random() * 4); // 0=top, 1=right, 2=bottom, 3=left
    const w = window.innerWidth;
    const h = window.innerHeight;
    const inset = 8;
    
    let startPos, peekPos, endPos, rotation, eyeDirection;
    
    switch(edge) {
      case 0: // top - hangs upside down from ceiling
        const topX1 = w * 0.2 + Math.random() * (w * 0.3);
        const topX2 = w * 0.5 + Math.random() * (w * 0.3);
        eyeDirection = topX2 > topX1 ? 'right' : 'left';
        rotation = 180; // Upside down
        
        startPos = { x: topX1, y: -spriteSize };
        peekPos = { x: topX1, y: inset };
        endPos = { x: topX2, y: inset };
        break;
        
      case 1: // right - stays upright, looks left into page
        const rightY1 = h * 0.2 + Math.random() * (h * 0.3);
        const rightY2 = h * 0.4 + Math.random() * (h * 0.4);
        eyeDirection = 'left'; // Looks into page
        rotation = 0;
        
        startPos = { x: w, y: rightY1 };
        peekPos = { x: w - spriteSize - inset, y: rightY1 };
        endPos = { x: w - spriteSize - inset, y: rightY2 };
        break;
        
      case 2: // bottom - stays upright, rises up
        const botX1 = w * 0.2 + Math.random() * (w * 0.3);
        const botX2 = w * 0.5 + Math.random() * (w * 0.3);
        eyeDirection = botX2 > botX1 ? 'right' : 'left';
        rotation = 0;
        
        startPos = { x: botX1, y: h };
        peekPos = { x: botX1, y: h - spriteSize - inset };
        endPos = { x: botX2, y: h - spriteSize - inset };
        break;
        
      case 3: // left - stays upright, looks right into page
        const leftY1 = h * 0.2 + Math.random() * (h * 0.3);
        const leftY2 = h * 0.4 + Math.random() * (h * 0.4);
        eyeDirection = 'right'; // Looks into page
        rotation = 0;
        
        startPos = { x: -spriteSize, y: leftY1 };
        peekPos = { x: inset, y: leftY1 };
        endPos = { x: inset, y: leftY2 };
        break;
    }
    
    return { startPos, peekPos, endPos, rotation, eyeDirection };
  }
  
  function animateGhost(ghost, positions) {
    const { startPos, peekPos, endPos, rotation } = positions;
    
    // Much slower timings
    const peekInDuration = 2000;    // Slow slide in
    const lingerDuration = 1500;    // Linger when fully visible
    const glideDuration = 8000 + Math.random() * 4000; // Slow glide (20-40px/s)
    const lingerEndDuration = 1500; // Linger before leaving
    const peekOutDuration = 2000;   // Slow slide out
    const totalDuration = peekInDuration + lingerDuration + glideDuration + lingerEndDuration + peekOutDuration;
    
    // Apply rotation for top edge (upside down)
    if (rotation !== 0) {
      ghost.style.transform = `rotate(${rotation}deg)`;
      ghost.style.transformOrigin = 'center center';
    }
    
    ghost.style.left = startPos.x + 'px';
    ghost.style.top = startPos.y + 'px';
    
    const startTime = Date.now();
    
    function update() {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / totalDuration, 1);
      
      let currentX, currentY, opacity;
      
      if (elapsed < peekInDuration) {
        // Slow peek in
        const peekProgress = elapsed / peekInDuration;
        const eased = peekProgress < 0.5 ? 2 * peekProgress * peekProgress : 1 - Math.pow(-2 * peekProgress + 2, 2) / 2;
        currentX = startPos.x + (peekPos.x - startPos.x) * eased;
        currentY = startPos.y + (peekPos.y - startPos.y) * eased;
        opacity = peekProgress;
      } else if (elapsed < peekInDuration + lingerDuration) {
        // Linger at start
        currentX = peekPos.x;
        currentY = peekPos.y;
        opacity = 1;
      } else if (elapsed < peekInDuration + lingerDuration + glideDuration) {
        // Slow glide along edge
        const glideProgress = (elapsed - peekInDuration - lingerDuration) / glideDuration;
        const eased = glideProgress < 0.5 ? 2 * glideProgress * glideProgress : 1 - Math.pow(-2 * glideProgress + 2, 2) / 2;
        currentX = peekPos.x + (endPos.x - peekPos.x) * eased;
        currentY = peekPos.y + (endPos.y - peekPos.y) * eased;
        opacity = 1;
      } else if (elapsed < peekInDuration + lingerDuration + glideDuration + lingerEndDuration) {
        // Linger at end
        currentX = endPos.x;
        currentY = endPos.y;
        opacity = 1;
      } else {
        // Slow peek out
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
          const index = activeGhosts.indexOf(ghost);
          if (index > -1) activeGhosts.splice(index, 1);
        }, 500);
      }
    }
    
    requestAnimationFrame(update);
  }
  
  function spawnGhost() {
    if (activeGhosts.length >= maxGhosts) return;
    
    const positions = getEdgePosition();
    const color = ghostColors[Math.floor(Math.random() * ghostColors.length)];
    const ghost = createPixelGhost(color, positions.eyeDirection);
    document.body.appendChild(ghost);
    activeGhosts.push(ghost);
    
    animateGhost(ghost, positions);
    
    // Much longer gap between appearances
    const nextDelay = 8000 + Math.random() * 12000;
    setTimeout(spawnGhost, nextDelay);
  }
  
  // Start the animation cycle
  setTimeout(spawnGhost, 3000);
  
  // Handle window resize
  window.addEventListener('resize', () => {
    activeGhosts.forEach(ghost => {
      if (ghost.parentNode) {
        document.body.removeChild(ghost);
      }
    });
    activeGhosts.length = 0;
    setTimeout(spawnGhost, 2000);
  });
})();
