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
    const peekAmount = spriteSize * 0.4; // Only peek in slightly
    
    let startPos, endPos, rotation;
    
    switch(edge) {
      case 0: // top - slides horizontally
        startPos = { x: Math.random() * (w * 0.3), y: -spriteSize + peekAmount };
        endPos = { x: w - Math.random() * (w * 0.3), y: -spriteSize + peekAmount };
        rotation = 0;
        break;
      case 1: // right - slides vertically
        startPos = { x: w - peekAmount, y: Math.random() * (h * 0.3) };
        endPos = { x: w - peekAmount, y: h - Math.random() * (h * 0.3) };
        rotation = -90;
        break;
      case 2: // bottom - slides horizontally
        startPos = { x: Math.random() * (w * 0.3), y: h - peekAmount };
        endPos = { x: w - Math.random() * (w * 0.3), y: h - peekAmount };
        rotation = 180;
        break;
      case 3: // left - slides vertically
        startPos = { x: -spriteSize + peekAmount, y: Math.random() * (h * 0.3) };
        endPos = { x: -spriteSize + peekAmount, y: h - Math.random() * (h * 0.3) };
        rotation = 90;
        break;
    }
    
    return { startPos, endPos, rotation, edge };
  }
  
  function animateGhost(ghost, positions) {
    const { startPos, endPos, rotation } = positions;
    const duration = 4000 + Math.random() * 3000;
    
    ghost.style.transform = `rotate(${rotation}deg)`;
    ghost.style.left = startPos.x + 'px';
    ghost.style.top = startPos.y + 'px';
    
    const startTime = Date.now();
    
    function update() {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease in-out
      const eased = progress < 0.5 
        ? 2 * progress * progress 
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      
      ghost.style.left = (startPos.x + (endPos.x - startPos.x) * eased) + 'px';
      ghost.style.top = (startPos.y + (endPos.y - startPos.y) * eased) + 'px';
      
      // Fade in then out
      if (progress < 0.2) {
        ghost.style.opacity = (progress / 0.2).toString();
      } else if (progress > 0.8) {
        ghost.style.opacity = ((1 - progress) / 0.2).toString();
      } else {
        ghost.style.opacity = '1';
      }
      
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
