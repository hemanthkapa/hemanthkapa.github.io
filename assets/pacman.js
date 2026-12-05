(function() {
  'use strict';
  
  // Respect prefers-reduced-motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  
  const isMobile = window.innerWidth < 600;
  const maxGhosts = isMobile ? 1 : 2;
  const spriteSize = 22;
  
  // Create SVG sprites
  function createPacman() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', spriteSize);
    svg.setAttribute('height', spriteSize);
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.style.cssText = 'position:fixed;pointer-events:none;z-index:9999;transition:opacity 0.5s,transform 0.1s;opacity:0;';
    
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '12');
    circle.setAttribute('cy', '12');
    circle.setAttribute('r', '10');
    circle.setAttribute('fill', '#ffd700');
    
    const mouth = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    mouth.setAttribute('d', 'M12,12 L22,7 L22,17 Z');
    mouth.setAttribute('fill', '#1a1a1a');
    mouth.style.animation = 'chomp 0.3s infinite';
    
    svg.appendChild(circle);
    svg.appendChild(mouth);
    
    // Add chomp animation
    if (!document.getElementById('pacman-chomp-style')) {
      const style = document.createElement('style');
      style.id = 'pacman-chomp-style';
      style.textContent = `
        @keyframes chomp {
          0%, 100% { d: path('M12,12 L22,7 L22,17 Z'); }
          50% { d: path('M12,12 L22,12 L22,12 Z'); }
        }
      `;
      document.head.appendChild(style);
    }
    
    return svg;
  }
  
  function createGhost(color) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', spriteSize);
    svg.setAttribute('height', spriteSize);
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.style.cssText = 'position:fixed;pointer-events:none;z-index:9999;transition:opacity 0.5s;opacity:0;';
    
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
  const activeSprites = [];
  let pacmanElement = null;
  
  function getRandomEdgePoint() {
    const edge = Math.floor(Math.random() * 4); // 0=top, 1=right, 2=bottom, 3=left
    const w = window.innerWidth;
    const h = window.innerHeight;
    
    switch(edge) {
      case 0: // top
        return { x: Math.random() * w, y: -spriteSize, edge: 'top' };
      case 1: // right
        return { x: w + spriteSize, y: Math.random() * h, edge: 'right' };
      case 2: // bottom
        return { x: Math.random() * w, y: h + spriteSize, edge: 'bottom' };
      case 3: // left
        return { x: -spriteSize, y: Math.random() * h, edge: 'left' };
    }
  }
  
  function getTargetPoint(startEdge) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const margin = 100;
    
    // Move inward from edge
    switch(startEdge) {
      case 'top':
        return { x: Math.random() * w, y: Math.random() * margin + margin };
      case 'right':
        return { x: w - margin - Math.random() * margin, y: Math.random() * h };
      case 'bottom':
        return { x: Math.random() * w, y: h - margin - Math.random() * margin };
      case 'left':
        return { x: Math.random() * margin + margin, y: Math.random() * h };
    }
  }
  
  function animateSprite(sprite, start, target, duration, onComplete) {
    sprite.style.left = start.x + 'px';
    sprite.style.top = start.y + 'px';
    sprite.style.opacity = '0';
    
    const startTime = Date.now();
    
    function update() {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease in-out
      const eased = progress < 0.5 
        ? 2 * progress * progress 
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      
      sprite.style.left = (start.x + (target.x - start.x) * eased) + 'px';
      sprite.style.top = (start.y + (target.y - start.y) * eased) + 'px';
      
      // Fade in then out
      if (progress < 0.3) {
        sprite.style.opacity = (progress / 0.3).toString();
      } else if (progress > 0.7) {
        sprite.style.opacity = ((1 - progress) / 0.3).toString();
      } else {
        sprite.style.opacity = '1';
      }
      
      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        sprite.style.opacity = '0';
        if (onComplete) onComplete();
      }
    }
    
    requestAnimationFrame(update);
  }
  
  function spawnGhost() {
    if (activeSprites.length >= maxGhosts) return;
    
    const color = ghostColors[Math.floor(Math.random() * ghostColors.length)];
    const ghost = createGhost(color);
    document.body.appendChild(ghost);
    activeSprites.push(ghost);
    
    const start = getRandomEdgePoint();
    const target = getTargetPoint(start.edge);
    const duration = 3000 + Math.random() * 2000;
    
    animateSprite(ghost, start, target, duration, () => {
      document.body.removeChild(ghost);
      const index = activeSprites.indexOf(ghost);
      if (index > -1) activeSprites.splice(index, 1);
      
      // Maybe spawn Pac-Man chasing
      if (Math.random() < 0.3) {
        setTimeout(spawnPacmanChase, 1000);
      }
      
      // Schedule next ghost
      setTimeout(spawnGhost, 2000 + Math.random() * 4000);
    });
  }
  
  function spawnPacmanChase() {
    if (pacmanElement) return;
    
    pacmanElement = createPacman();
    document.body.appendChild(pacmanElement);
    
    const ghostStart = getRandomEdgePoint();
    const ghostTarget = getTargetPoint(ghostStart.edge);
    
    // Pac-Man starts behind ghost
    const dx = ghostTarget.x - ghostStart.x;
    const dy = ghostTarget.y - ghostStart.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const offset = 60;
    
    const pacmanStart = {
      x: ghostStart.x - (dx / dist) * offset,
      y: ghostStart.y - (dy / dist) * offset
    };
    
    const pacmanTarget = {
      x: ghostTarget.x - (dx / dist) * offset,
      y: ghostTarget.y - (dy / dist) * offset
    };
    
    // Rotate Pac-Man to face direction
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    pacmanElement.style.transform = `rotate(${angle}deg)`;
    
    // Create a ghost to chase
    const color = ghostColors[Math.floor(Math.random() * ghostColors.length)];
    const ghost = createGhost(color);
    document.body.appendChild(ghost);
    
    const duration = 3000 + Math.random() * 1000;
    
    animateSprite(ghost, ghostStart, ghostTarget, duration, () => {
      document.body.removeChild(ghost);
    });
    
    animateSprite(pacmanElement, pacmanStart, pacmanTarget, duration, () => {
      document.body.removeChild(pacmanElement);
      pacmanElement = null;
    });
  }
  
  // Start the animation cycle
  setTimeout(() => {
    spawnGhost();
    
    // Randomly spawn more ghosts
    setInterval(() => {
      if (Math.random() < 0.4) {
        spawnGhost();
      }
    }, 5000);
  }, 1000);
})();
