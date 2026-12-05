// Slime and bee sprites: SpritePilot Creatures, CC0
// https://spritepilot.com/free-game-assets/creatures

(function() {
  'use strict';
  
  // Respect prefers-reduced-motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  
  const isMobile = window.innerWidth < 600;
  const maxCreatures = isMobile ? 2 : 3;
  const spriteSize = isMobile ? 40 : 48;
  
  const activeCreatures = [];
  const occupiedEdges = new Set();
  
  const creatures = [
    { name: 'slime', src: 'assets/sprites/slime-32px_strip10.png', frames: 10, fps: 10 },
    { name: 'bee', src: 'assets/sprites/bee-32px_strip8.png', frames: 8, fps: 10 }
  ];
  
  let isFirstCreature = true;
  let lastSpawnKey = null;
  
  function createCreature(creatureType, showBubble) {
    const container = document.createElement('div');
    container.style.cssText = 'position:fixed;z-index:9999;opacity:0;';
    container.style.pointerEvents = 'auto';
    container.style.cursor = 'pointer';
    container.setAttribute('role', 'button');
    container.setAttribute('tabindex', '0');
    container.setAttribute('aria-label', 'Play Maze Chase');
    
    const canvas = document.createElement('canvas');
    canvas.width = spriteSize;
    canvas.height = spriteSize;
    canvas.style.cssText = `display:block;width:${spriteSize}px;height:${spriteSize}px;image-rendering:pixelated;image-rendering:crisp-edges;`;
    container.appendChild(canvas);
    
    if (showBubble) {
      const bubble = document.createElement('div');
      bubble.style.cssText = `position:absolute;background:#fff;border:1px solid #1a1a1a;padding:4px 8px;font-family:'EB Garamond',serif;font-size:13px;white-space:nowrap;pointer-events:none;font-style:italic;color:#1a1a1a;box-shadow:1px 1px 3px rgba(0,0,0,0.1);opacity:0;transition:opacity 0.4s ease;`;
      bubble.textContent = 'press me';
      bubble.className = 'speech-bubble';
      container.appendChild(bubble);
    }
    return container;
  }
  
  function getEdgePosition() {
    const w = window.innerWidth, h = window.innerHeight, inset = 8;
    let edge, position, attempts = 0;
    do {
      edge = Math.floor(Math.random() * 4);
      position = Math.floor(Math.random() * 100);
      const spawnKey = `${edge}-${Math.floor(position / 20)}`;
      if (spawnKey !== lastSpawnKey && !occupiedEdges.has(`edge-${edge}`)) {
        lastSpawnKey = spawnKey;
        break;
      }
      attempts++;
    } while (attempts < 20);
    
    let startPos, peekPos, endPos, rotation, flipH;
    switch(edge) {
      case 0: {
        const topX1 = w * 0.1 + (position / 100) * (w * 0.8);
        const glideDistX = (w * 0.3) + Math.random() * (w * 0.3);
        const topX2 = Math.random() < 0.5 ? topX1 + glideDistX : topX1 - glideDistX;
        flipH = topX2 < topX1; rotation = 0;
        startPos = { x: topX1, y: -spriteSize };
        peekPos = { x: topX1, y: inset };
        endPos = { x: Math.max(inset, Math.min(w - spriteSize - inset, topX2)), y: inset };
        break;
      }
      case 1: {
        const rightY1 = h * 0.1 + (position / 100) * (h * 0.8);
        const glideDistY1 = (h * 0.2) + Math.random() * (h * 0.4);
        const rightY2 = Math.random() < 0.5 ? rightY1 + glideDistY1 : rightY1 - glideDistY1;
        flipH = false; rotation = 270;
        startPos = { x: w, y: rightY1 };
        peekPos = { x: w - spriteSize - inset, y: rightY1 };
        endPos = { x: w - spriteSize - inset, y: Math.max(inset, Math.min(h - spriteSize - inset, rightY2)) };
        break;
      }
      case 2: {
        const botX1 = w * 0.1 + (position / 100) * (w * 0.8);
        const glideDistX2 = (w * 0.3) + Math.random() * (w * 0.3);
        const botX2 = Math.random() < 0.5 ? botX1 + glideDistX2 : botX1 - glideDistX2;
        flipH = botX2 < botX1; rotation = 0;
        startPos = { x: botX1, y: h };
        peekPos = { x: botX1, y: h - spriteSize - inset };
        endPos = { x: Math.max(inset, Math.min(w - spriteSize - inset, botX2)), y: h - spriteSize - inset };
        break;
      }
      case 3: {
        const leftY1 = h * 0.1 + (position / 100) * (h * 0.8);
        const glideDistY2 = (h * 0.2) + Math.random() * (h * 0.4);
        const leftY2 = Math.random() < 0.5 ? leftY1 + glideDistY2 : leftY1 - glideDistY2;
        flipH = true; rotation = 90;
        startPos = { x: -spriteSize, y: leftY1 };
        peekPos = { x: inset, y: leftY1 };
        endPos = { x: inset, y: Math.max(inset, Math.min(h - spriteSize - inset, leftY2)) };
        break;
      }
    }
    return { startPos, peekPos, endPos, rotation, flipH, edge };
  }
  
  function animateCreature(container, creatureType, positions) {
    const { startPos, peekPos, endPos, rotation, flipH, edge } = positions;
    const edgeKey = `edge-${edge}`;
    occupiedEdges.add(edgeKey);
    
    const canvas = container.querySelector('canvas'), ctx = canvas.getContext('2d');
    const img = new Image(); img.src = creatureType.src;
    
    const peekInDuration = 2000, lingerDuration = 1500, glideDuration = 8000 + Math.random() * 4000, lingerEndDuration = 1500, peekOutDuration = 2000;
    const totalDuration = peekInDuration + lingerDuration + glideDuration + lingerEndDuration + peekOutDuration;
    
    const bubble = container.querySelector('.speech-bubble');
    if (bubble) {
      switch(edge) {
        case 0: bubble.style.top = spriteSize + 'px'; bubble.style.left = '50%'; bubble.style.marginLeft = '-25px'; break;
        case 1: bubble.style.top = '50%'; bubble.style.marginTop = '-10px'; bubble.style.right = spriteSize + 'px'; bubble.style.left = 'auto'; break;
        case 2: bubble.style.bottom = spriteSize + 'px'; bubble.style.top = 'auto'; bubble.style.left = '50%'; bubble.style.marginLeft = '-25px'; break;
        case 3: bubble.style.top = '50%'; bubble.style.marginTop = '-10px'; bubble.style.left = spriteSize + 'px'; break;
      }
      setTimeout(() => { bubble.style.opacity = '1'; }, peekInDuration + 300);
    }
    
    container.style.left = startPos.x + 'px'; container.style.top = startPos.y + 'px';
    let currentFrame = 0, lastFrameTime = Date.now(), animationId;
    
    function renderFrame() {
      ctx.clearRect(0, 0, spriteSize, spriteSize); ctx.save();
      const isSlime = creatureType.name === 'slime', isTopEdge = edge === 0;
      ctx.translate(spriteSize / 2, spriteSize / 2);
      if (isTopEdge && isSlime) ctx.rotate(Math.PI);
      else if (rotation === 90) ctx.rotate(Math.PI / 2);
      else if (rotation === 270) ctx.rotate(-Math.PI / 2);
      if (flipH) ctx.scale(-1, 1);
      ctx.translate(-spriteSize / 2, -spriteSize / 2);
      if (img.complete) ctx.drawImage(img, currentFrame * 32, 0, 32, 32, 0, 0, spriteSize, spriteSize);
      ctx.restore();
    }
    
    function updateFrame() {
      const now = Date.now();
      if (now - lastFrameTime >= 1000 / creatureType.fps) {
        currentFrame = (currentFrame + 1) % creatureType.frames;
        lastFrameTime = now; renderFrame();
      }
      animationId = requestAnimationFrame(updateFrame);
    }
    
    img.onload = () => { renderFrame(); updateFrame(); };
    
    const startTime = Date.now();
    function animate() {
      const elapsed = Date.now() - startTime, t = Math.min(1, elapsed / totalDuration);
      let pos;
      if (elapsed < peekInDuration) {
        const tPeek = elapsed / peekInDuration, eased = 1 - Math.pow(1 - tPeek, 3);
        pos = { x: startPos.x + (peekPos.x - startPos.x) * eased, y: startPos.y + (peekPos.y - startPos.y) * eased };
        container.style.opacity = Math.min(1, tPeek * 2);
      } else if (elapsed < peekInDuration + lingerDuration) {
        pos = peekPos; container.style.opacity = '1';
      } else if (elapsed < peekInDuration + lingerDuration + glideDuration) {
        const tGlide = (elapsed - peekInDuration - lingerDuration) / glideDuration;
        const eased = tGlide < 0.5 ? 2 * tGlide * tGlide : 1 - Math.pow(-2 * tGlide + 2, 2) / 2;
        pos = { x: peekPos.x + (endPos.x - peekPos.x) * eased, y: peekPos.y + (endPos.y - peekPos.y) * eased };
      } else if (elapsed < peekInDuration + lingerDuration + glideDuration + lingerEndDuration) {
        pos = endPos;
      } else {
        const tPeekOut = (elapsed - peekInDuration - lingerDuration - glideDuration - lingerEndDuration) / peekOutDuration, eased = tPeekOut * tPeekOut * tPeekOut;
        const exitPos = edge === 0 || edge === 2 ? { x: endPos.x, y: edge === 0 ? -spriteSize : window.innerHeight } : { x: edge === 3 ? -spriteSize : window.innerWidth, y: endPos.y };
        pos = { x: endPos.x + (exitPos.x - endPos.x) * eased, y: endPos.y + (exitPos.y - endPos.y) * eased };
        container.style.opacity = Math.max(0, 1 - tPeekOut);
      }
      container.style.left = pos.x + 'px'; container.style.top = pos.y + 'px';
      if (t < 1) requestAnimationFrame(animate);
      else cleanup();
    }
    
    function cleanup() {
      cancelAnimationFrame(animationId); container.remove(); occupiedEdges.delete(edgeKey);
      const index = activeCreatures.indexOf(container);
      if (index > -1) activeCreatures.splice(index, 1);
    }
    requestAnimationFrame(animate);
  }
  
  function spawnCreature() {
    // Skip if page is hidden (background tab)
    if (document.hidden) {
      setTimeout(spawnCreature, 5000 + Math.random() * 4000);
      return;
    }
    
    // Only spawn if below max, but always reschedule
    if (activeCreatures.length < maxCreatures) {
      const positions = getEdgePosition();
      if (positions) {
        const hasHintBubble = activeCreatures.some(c => c.dataset.hasBubble === 'true');
        const showBubble = !hasHintBubble && (isFirstCreature || Math.random() < 0.5);
        if (isFirstCreature) isFirstCreature = false;
        const creatureType = creatures[Math.floor(Math.random() * creatures.length)];
        const creature = createCreature(creatureType, showBubble);
        if (showBubble) creature.dataset.hasBubble = 'true';
        creature.addEventListener('click', () => { window.location.href = 'pacman.html'; });
        creature.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); window.location.href = 'pacman.html'; } });
        document.body.appendChild(creature); activeCreatures.push(creature);
        animateCreature(creature, creatureType, positions);
      }
    }
    
    // Always reschedule: 5-9s for steady pace, aiming for 1-2 on screen most of the time
    setTimeout(spawnCreature, 5000 + Math.random() * 4000);
  }
  setTimeout(spawnCreature, 1000 + Math.random() * 2000);
})();
