(function() {
  'use strict';
  
  // Respect prefers-reduced-motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  
  const isMobile = window.innerWidth < 600;
  const maxGhosts = isMobile ? 1 : 2;
  const spriteSize = 22;
  
  function createGhost(color) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', spriteSize);
    svg.setAttribute('height', spriteSize);
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.style.cssText = 'position:fixed;pointer-events:none;z-index:9999;transition:opacity 0.3s;opacity:0;';
    
    // Body
    const body = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    body.setAttribute('d', 'M12,3 C7,3 3,7 3,12 L3,21 L6,18 L9,21 L12,18 L15,21 L18,18 L21,21 L21,12 C21,7 17,3 12,3');
    body.setAttribute('fill', color);
    
    // Eyes
    const eye1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    eye1.setAttribute('cx', '9');
    eye1.setAttribute('cy', '11');
    eye1.setAttribute('r', '2');
    eye1.setAttribute('fill', 'white');
    
    const eye2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    eye2.setAttribute('cx', '15');
    eye2.setAttribute('cy', '11');
    eye2.setAttribute('r', '2');
    eye2.setAttribute('fill', 'white');
    
    const pupil1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    pupil1.setAttribute('cx', '9');
    pupil1.setAttribute('cy', '11');
    pupil1.setAttribute('r', '1');
    pupil1.setAttribute('fill', '#1a1a1a');
    
    const pupil2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    pupil2.setAttribute('cx', '15');
    pupil2.setAttribute('cy', '11');
    pupil2.setAttribute('r', '1');
    pupil2.setAttribute('fill', '#1a1a1a');
    
    svg.appendChild(body);
    svg.appendChild(eye1);
    svg.appendChild(eye2);
    svg.appendChild(pupil1);
    svg.appendChild(pupil2);
    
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
    const ghost = createGhost(color);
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
