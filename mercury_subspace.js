// Mercury Subspace - Compact emoji shooter with WebGPU particle chaos
// Core scaffold with empty arrays and helper functions

let enemies = [];
let bullets = [];
let particles = [];
let powerups = [];
let satellites = [];
let ships = [];

let player;
let score = 0;
let lives = 3;
let time = 0;
let difficulty = 1;
let globalScale = 1;
let currentShipIndex = 0;

// Game state
let invulnerable = false;
let invulnerableTime = 0;
let paused = false;
let mouseDown = false;

// Visual effects
let screenShake = 0;
let combo = 0;
let comboTimer = 0;
let backgroundStars = [];

function preload() {
  // No external assets needed - using emojis
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  textAlign(CENTER, CENTER);
  
  // Initialize background stars
  for (let i = 0; i < 300; i++) {
    backgroundStars.push({
      x: random(width),
      y: random(height),
      size: random(1, 3),
      speed: random(0.5, 3),
      layer: floor(random(3)) // 3 parallax layers
    });
  }
  
  // Initialize player
  player = {
    x: width / 2,
    y: height / 2,
    size: 30,
    hp: 3,
    fireRate: 200,
    lastFire: 0,
    powerups: {},
    vel: { x: 0, y: 0 }
  };
  
  // Initialize ship variants
  ships = [
    { name: "Peashooter", emoji: "🚀", firePattern: "single" },
    { name: "Triad", emoji: "🎯", firePattern: "triple" },
    { name: "Gatling", emoji: "🔫", firePattern: "rapid" },
    { name: "Sniper", emoji: "🎯", firePattern: "sniper" },
    { name: "Arc Thrower", emoji: "⚡", firePattern: "arc" },
    { name: "Missile Pod", emoji: "🚀", firePattern: "missile" },
    { name: "Laser Cannon", emoji: "🔦", firePattern: "laser" },
    { name: "Shotgun", emoji: "💥", firePattern: "shotgun" },
    { name: "Plasma Orb", emoji: "☢️", firePattern: "plasma" },
    { name: "Vortex Spinner", emoji: "🌀", firePattern: "vortex" },
    { name: "Doom Blaster", emoji: "💀", firePattern: "doom" },
    { name: "Omega Hybrid", emoji: "🌌", firePattern: "omega" }
  ];
}

function draw() {
  if (paused) return;
  
  // Update game state
  time++;
  difficulty = 1 + time * 0.0001;
  globalScale = 1 / (1 + time * 0.00003);
  
  // Handle continuous input
  handleMovement();
  
  // Spawn enemies
  spawnEnemies();
  
  // Update visual effects
  updateVisualEffects();
  
  // Clear and apply global scale
  background(10, 5, 20);
  
  // Apply screen shake
  if (screenShake > 0) {
    translate(random(-screenShake, screenShake), random(-screenShake, screenShake));
    screenShake *= 0.9;
  }
  
  scale(globalScale);
  
  // Draw background stars
  drawBackgroundStars();
  
  // Update all arrays
  updateArrays();
  
  // Handle collisions
  setCollisions();
  
  // Draw everything
  drawPlayer();
  drawEnemies();
  drawBullets();
  drawParticles();
  drawPowerups();
  drawSatellites();
  
  // Auto-fire when mouse is held down
  if (mouseDown) {
    autoFire();
  }
  
  // Draw UI (unscaled)
  drawUI();
  
  // Handle invulnerability
  if (invulnerable) {
    invulnerableTime--;
    if (invulnerableTime <= 0) {
      invulnerable = false;
    }
  }
}

// Core helper functions
function updateArrays() {
  // Update enemies
  for (let i = enemies.length - 1; i >= 0; i--) {
    let e = enemies[i];
    e.x += e.vel.x;
    e.y += e.vel.y;
    
    // Special enemy behaviors
    if (e.emoji === '🐍' && e.zigzagAmplitude) {
      // Zigzag movement
      e.y += sin(e.x * e.zigzagFreq) * e.zigzagAmplitude * 0.1;
    }
    
    if (e.emoji === '🕷' && e.homingStrength) {
      // Homing behavior
      let angle = atan2(player.y - e.y, player.x - e.x);
      e.vel.x = lerp(e.vel.x, cos(angle) * 2, e.homingStrength);
      e.vel.y = lerp(e.vel.y, sin(angle) * 2, e.homingStrength);
    }
    
    if (e.emoji === '🌀' && e.turnTimer !== undefined) {
      // Random turning
      e.turnTimer++;
      if (e.turnTimer >= e.turnInterval) {
        e.turnTimer = 0;
        e.vel.y = random(-3, 3);
      }
    }
    
    if (e.emoji === '🔄' && e.regenTimer !== undefined) {
      // Regeneration
      e.regenTimer++;
      if (e.regenTimer >= 60 && e.hp < e.maxHp) { // Heal every second
        e.hp = min(e.hp + 1, e.maxHp);
        e.regenTimer = 0;
      }
    }
    
    if (e.emoji === '🤖' && e.fireTimer !== undefined) {
      // Shooter enemy fires downward
      e.fireTimer++;
      if (e.fireTimer >= e.fireInterval) {
        e.fireTimer = 0;
        // Fire 3-shot spread
        for (let j = -1; j <= 1; j++) {
          bullets.push({
            x: e.x,
            y: e.y,
            vel: { x: j * 2, y: 5 },
            size: 6,
            damage: 1,
            life: 100,
            owner: "enemy"
          });
        }
      }
    }
    
    if (e.emoji === '🏓' && e.bounces !== undefined) {
      // Bounce off top/bottom edges
      if (e.y <= 50 || e.y >= height - 50) {
        e.vel.y *= -1;
        e.bounces--;
        if (e.bounces <= 0) {
          e.hp = 0; // Explode after bounces
        }
      }
    }
    
    if (e.emoji === '🌊' && e.callTimer !== undefined) {
      // Caller summons fodder
      e.callTimer++;
      if (e.callTimer >= e.callInterval) {
        e.callTimer = 0;
        // Summon 8 fodder enemies
        for (let j = 0; j < 8; j++) {
          let fodder = createEnemy('👽');
          fodder.x = e.x + 50; // Spawn to the right of caller
          fodder.y = e.y + random(-100, 100);
          enemies.push(fodder);
        }
        // Kamikaze dive after calling
        e.vel.x = -5; // Dive left
        e.vel.y = random(-2, 2);
      }
    }
    
    if (e.emoji === '🌀' && e.teleportTimer !== undefined && e.teleportInterval) {
      // Wormhole teleportation
      e.teleportTimer++;
      if (e.teleportTimer >= e.teleportInterval) {
        e.teleportTimer = 0;
        e.x = random(width * 0.3, width * 0.7);
        e.y = random(height * 0.2, height * 0.8);
        spawnParticles(e.x, e.y, 30); // Teleport effect
      }
    }
    
    if (e.emoji === '🔥' && e.spawnAllTypes && frameCount % 120 === 0) {
      // Apocalypse spawns all enemy types
      let spawnTypes = ['👽', '🐍', '⚡', '🕷', '🛡️', '🤖'];
      let spawnType = random(spawnTypes);
      let spawned = createEnemy(spawnType);
      spawned.x = e.x + random(-100, 100);
      spawned.y = e.y + random(-100, 100);
      enemies.push(spawned);
    }
    
    // Remove off-screen enemies
    if (e.x > width + 100 || e.x < -100 || e.y > height + 100 || e.y < -100) {
      enemies.splice(i, 1);
    }
  }
  
  // Update bullets
  for (let i = bullets.length - 1; i >= 0; i--) {
    let b = bullets[i];
    b.x += b.vel.x;
    b.y += b.vel.y;
    b.life--;
    
    // Special bullet behaviors
    if (b.homing && enemies.length > 0) {
      // Find nearest enemy
      let nearest = null;
      let minDist = Infinity;
      for (let e of enemies) {
        let d = dist(b.x, b.y, e.x, e.y);
        if (d < minDist) {
          minDist = d;
          nearest = e;
        }
      }
      if (nearest) {
        let angle = atan2(nearest.y - b.y, nearest.x - b.x);
        b.vel.x = lerp(b.vel.x, cos(angle) * 10, b.homingStrength || 0.03);
        b.vel.y = lerp(b.vel.y, sin(angle) * 10, b.homingStrength || 0.03);
      }
    }
    
    if (b.bouncing) {
      // Bounce off screen edges
      if (b.y <= 10 || b.y >= height - 10) {
        b.vel.y *= -1;
        b.bounces = (b.bounces || 0) + 1;
        if (b.bounces > 3) {
          b.life = 0;
        }
      }
    }
    
    if (b.chain && enemies.length > 0) {
      // Chain lightning effect
      for (let j = 0; j < min(3, enemies.length); j++) {
        let e = enemies[j];
        if (dist(b.x, b.y, e.x, e.y) < 100) {
          // Create chain effect
          stroke(255, 255, 0, 100);
          strokeWeight(2);
          line(b.x, b.y, e.x, e.y);
          e.hp -= 0.5;
        }
      }
    }
    
    if (b.explosive && b.life <= 1) {
      // Explode on death
      for (let j = enemies.length - 1; j >= 0; j--) {
        let e = enemies[j];
        if (dist(b.x, b.y, e.x, e.y) < (b.explosionRadius || 80)) {
          e.hp -= b.damage * 2;
          if (e.hp <= 0) {
            spawnParticles(e.x, e.y, e.particleCount || 20);
            score += e.points || 10;
            enemies.splice(j, 1);
          }
        }
      }
      spawnParticles(b.x, b.y, 30);
      screenShake = 5;
    }
    
    if (b.life <= 0 || b.x > width + 100 || b.x < -100 || b.y > height + 100 || b.y < -100) {
      bullets.splice(i, 1);
    }
  }
  
  // Update particles
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];
    p.x += p.vel.x;
    p.y += p.vel.y;
    p.vel.x *= 0.98;
    p.vel.y *= 0.98;
    p.life--;
    p.size *= 0.96;
    
    if (p.life <= 0 || p.size < 0.5) {
      particles.splice(i, 1);
    }
  }
  
  // Update powerups
  for (let i = powerups.length - 1; i >= 0; i--) {
    let p = powerups[i];
    p.y += p.vel.y;
    p.vel.y = min(p.vel.y + 0.5, 15);
    p.life--;
    p.hue = (p.hue + 2) % 360;
    
    // Magnet effect
    if (player.magnetRange && dist(player.x, player.y, p.x, p.y) < player.magnetRange) {
      let angle = atan2(player.y - p.y, player.x - p.x);
      p.vel.x = cos(angle) * 8;
      p.vel.y = sin(angle) * 8;
    }
    
    // Bounce on bottom
    if (p.y > height - 50) {
      p.y = height - 50;
      p.vel.y *= -0.6;
    }
    
    if (p.life <= 0) {
      powerups.splice(i, 1);
    }
  }
  
  // Update satellites
  for (let i = satellites.length - 1; i >= 0; i--) {
    let s = satellites[i];
    s.angle += s.rotSpeed;
    s.x = player.x + cos(s.angle) * s.radius;
    s.y = player.y + sin(s.angle) * s.radius;
    s.lastFire++;
    
    if (s.lastFire > s.fireRate) {
      s.lastFire = 0;
      // Auto-fire from satellite
      bullets.push({
        x: s.x,
        y: s.y,
        vel: { x: 10, y: 0 },
        size: 8,
        damage: 1,
        life: 60,
        owner: "satellite"
      });
    }
  }
}

function setCollisions() {
  // Bullet-enemy collisions
  for (let i = bullets.length - 1; i >= 0; i--) {
    let b = bullets[i];
    if (b.owner === "player" || b.owner === "satellite") {
      let hitCount = 0;
      let maxHits = b.piercing || 1;
      
      for (let j = enemies.length - 1; j >= 0; j--) {
        let e = enemies[j];
        if (dist(b.x, b.y, e.x, e.y) < b.size + e.size) {
          e.hp -= b.damage;
          hitCount++;
          
          if (e.hp <= 0) {
            spawnParticles(e.x, e.y, e.particleCount || 20);
            
            // Update combo
            combo++;
            comboTimer = 120; // 2 seconds
            if (combo > 5) {
              screenShake = min(combo * 0.5, 10);
            }
            
            // Score with multipliers
            let points = e.points || 10;
            if (player.scoreMultiplier) points *= player.scoreMultiplier;
            if (combo > 10) points *= 2;
            if (combo > 20) points *= 3;
            score += points;
            
            // Chance to drop powerup
            let dropChance = e.powerupChance || 0.1;
            if (random() < dropChance) {
              spawnPowerup(e.x, e.y);
            }
            
            // Special enemy death effects
            if (e.emoji === '💥' && e.splitCount) {
              // Splitter bursts into mini-swarms
              for (let k = 0; k < e.splitCount; k++) {
                let mini = createEnemy('👽');
                mini.x = e.x;
                mini.y = e.y;
                mini.size = e.size * 0.4;
                mini.hp = 1;
                mini.maxHp = 1;
                let angle = random(TWO_PI);
                mini.vel.x = cos(angle) * 5;
                mini.vel.y = sin(angle) * 5;
                enemies.push(mini);
              }
            }
            
            if (e.emoji === '⛏️' && e.spikeCount) {
              // Miner drops ground spikes
              for (let k = 0; k < e.spikeCount; k++) {
                // Spike hazard objects would go here
              }
            }
            
            enemies.splice(j, 1);
            
            // Screen shake for big enemies
            if (e.maxHp >= 10) {
              screenShake = min(e.maxHp * 0.5, 15);
            }
          }
          
          if (hitCount >= maxHits) {
            bullets.splice(i, 1);
            break;
          }
        }
      }
    }
  }
  
  // Player-enemy collisions
  if (!invulnerable) {
    for (let i = enemies.length - 1; i >= 0; i--) {
      let e = enemies[i];
      if (dist(player.x, player.y, e.x, e.y) < player.size + e.size) {
        // Check shield first
        if (player.shieldHits > 0) {
          player.shieldHits--;
          enemies.splice(i, 1);
          spawnParticles(e.x, e.y, 15);
          screenShake = 5;
          break;
        }
        
        lives--;
        invulnerable = true;
        invulnerableTime = 120; // 2 seconds at 60fps
        combo = 0; // Reset combo
        enemies.splice(i, 1);
        spawnParticles(player.x, player.y, 30);
        screenShake = 10;
        
        if (lives <= 0) {
          gameOver();
        }
      }
    }
  }
  
  // Enemy bullet-player collisions
  if (!invulnerable) {
    for (let i = bullets.length - 1; i >= 0; i--) {
      let b = bullets[i];
      if (b.owner === "enemy" && dist(player.x, player.y, b.x, b.y) < player.size + b.size) {
        // Check shield first
        if (player.shieldHits > 0) {
          player.shieldHits--;
          bullets.splice(i, 1);
          spawnParticles(b.x, b.y, 10);
          break;
        }
        
        lives--;
        invulnerable = true;
        invulnerableTime = 120;
        combo = 0;
        bullets.splice(i, 1);
        spawnParticles(player.x, player.y, 20);
        screenShake = 8;
        
        if (lives <= 0) {
          gameOver();
        }
      }
    }
  }
  
  // Player-powerup collisions
  for (let i = powerups.length - 1; i >= 0; i--) {
    let p = powerups[i];
    if (dist(player.x, player.y, p.x, p.y) < player.size + p.size) {
      applyPowerup(p.type);
      powerups.splice(i, 1);
    }
  }
}

function spawnParticles(x, y, count) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: x,
      y: y,
      vel: {
        x: random(-200, 200),
        y: random(-200, 200)
      },
      size: random(5, 15),
      life: random(20, 60),
      color: random(['⭐', '💨', '🔥', '⚡', '✨'])
    });
  }
}

function spawnPowerup(x, y) {
  // Select powerup type based on category probabilities
  let rand = random();
  let type;
  
  // Offense Boosts (40%)
  if (rand < 0.4) {
    let offense = ['BulletSpeed', 'TripleShot', 'RapidFire', 'Pierce', 'Homing', 'Spread', 'Multiball', 'Explosive'];
    type = random(offense);
  }
  // Defense Boosts (25%)
  else if (rand < 0.65) {
    let defense = ['Shield', 'Regen', 'Barrier', 'DodgeRoll', 'TimeFreeze'];
    type = random(defense);
  }
  // Utility Boosts (20%)
  else if (rand < 0.85) {
    let utility = ['Satellite', 'Magnet', 'SizeBoost', 'CoinMagnet', 'ScoreStorm'];
    type = random(utility);
  }
  // Ultimate/Rare (15%)
  else {
    let ultimate = ['MegaBomb', 'ShipWarp', 'BlackHole', 'GodMode', 'EnemyReverse'];
    type = random(ultimate);
  }
  
  powerups.push({
    x: x,
    y: y,
    vel: { x: 0, y: 2 },
    size: 20,
    type: type,
    life: 1200, // 20 seconds at 60fps
    hue: 0,
    category: getCategory(type)
  });
}

function getCategory(type) {
  const categories = {
    'BulletSpeed': 'offense',
    'TripleShot': 'offense',
    'RapidFire': 'offense',
    'Pierce': 'offense',
    'Homing': 'offense',
    'Spread': 'offense',
    'Multiball': 'offense',
    'Explosive': 'offense',
    'Shield': 'defense',
    'Regen': 'defense',
    'Barrier': 'defense',
    'DodgeRoll': 'defense',
    'TimeFreeze': 'defense',
    'Satellite': 'utility',
    'Magnet': 'utility',
    'SizeBoost': 'utility',
    'CoinMagnet': 'utility',
    'ScoreStorm': 'utility',
    'MegaBomb': 'ultimate',
    'ShipWarp': 'ultimate',
    'BlackHole': 'ultimate',
    'GodMode': 'ultimate',
    'EnemyReverse': 'ultimate'
  };
  return categories[type] || 'utility';
}

function applyPowerup(type) {
  // Initialize powerup if not exists
  if (!player.powerups[type]) {
    player.powerups[type] = { count: 0, duration: 0 };
  }
  
  player.powerups[type].count++;
  player.powerups[type].duration = getPowerupDuration(type);
  
  // Apply immediate effects
  switch(type) {
    case 'BulletSpeed':
      // Increase bullet velocity
      break;
      
    case 'TripleShot':
      // Already handled in firing pattern
      break;
      
    case 'RapidFire':
      player.fireRate = max(50, player.fireRate - 30);
      break;
      
    case 'Shield':
      player.shieldHits = (player.shieldHits || 0) + 3;
      break;
      
    case 'Regen':
      lives++;
      player.hp = min(player.hp + 1, 3);
      break;
      
    case 'Barrier':
      // Create vertical forcefield
      break;
      
    case 'DodgeRoll':
      player.dodgeSpeed = 10;
      player.dodgeInvuln = 300; // 5 seconds
      break;
      
    case 'TimeFreeze':
      // Freeze all enemies
      for (let e of enemies) {
        e.frozen = true;
        e.frozenTimer = 240; // 4 seconds
      }
      break;
      
    case 'Satellite':
      satellites.push({
        x: player.x,
        y: player.y,
        angle: random(TWO_PI),
        radius: 60,
        rotSpeed: 0.05,
        fireRate: 48, // 800ms at 60fps
        lastFire: 0
      });
      break;
      
    case 'Magnet':
      player.magnetRange = 200;
      break;
      
    case 'SizeBoost':
      player.size = min(player.size * 1.5, 60);
      break;
      
    case 'CoinMagnet':
      player.coinMultiplier = (player.coinMultiplier || 1) + 1;
      break;
      
    case 'ScoreStorm':
      player.scoreMultiplier = (player.scoreMultiplier || 1) * 3;
      break;
      
    case 'MegaBomb':
      // Instant clear screen
      for (let i = enemies.length - 1; i >= 0; i--) {
        spawnParticles(enemies[i].x, enemies[i].y, 40);
        score += enemies[i].points || 10;
      }
      enemies = [];
      spawnParticles(width/2, height/2, 200); // Massive explosion
      break;
      
    case 'ShipWarp':
      // Unlock next ship variant
      currentShipIndex = (currentShipIndex + 1) % ships.length;
      break;
      
    case 'BlackHole':
      // Create vortex that pulls enemies
      for (let e of enemies) {
        e.pulled = true;
        e.pullStrength = 0.1;
      }
      break;
      
    case 'GodMode':
      player.godMode = true;
      player.godModeTimer = 1200; // 20 seconds
      player.fireRate = 50;
      invulnerable = true;
      invulnerableTime = 1200;
      break;
      
    case 'EnemyReverse':
      // Reverse enemy direction
      for (let e of enemies) {
        e.vel.x *= -1;
        e.reversed = true;
        e.reverseTimer = 480; // 8 seconds
      }
      break;
  }
  
  // Visual feedback
  spawnParticles(player.x, player.y, 15);
}

function getPowerupDuration(type) {
  const durations = {
    'BulletSpeed': 600,
    'TripleShot': 600,
    'RapidFire': 600,
    'Pierce': 600,
    'Homing': 600,
    'Spread': 600,
    'Multiball': 600,
    'Explosive': 600,
    'Shield': 800,
    'Regen': 1000,
    'Barrier': 600,
    'DodgeRoll': 300,
    'TimeFreeze': 480,
    'Satellite': 1200,
    'Magnet': 800,
    'SizeBoost': 1000,
    'CoinMagnet': 1200,
    'ScoreStorm': 1800,
    'MegaBomb': 0, // Instant
    'ShipWarp': 0, // Permanent
    'BlackHole': 300,
    'GodMode': 1200,
    'EnemyReverse': 480
  };
  return durations[type] || 600;
}

function updateVisualEffects() {
  // Update combo timer
  if (comboTimer > 0) {
    comboTimer--;
    if (comboTimer <= 0) {
      combo = 0;
    }
  }
  
  // Update background stars
  for (let star of backgroundStars) {
    star.x -= star.speed * (star.layer + 1);
    if (star.x < 0) {
      star.x = width;
      star.y = random(height);
    }
  }
}

function drawBackgroundStars() {
  for (let star of backgroundStars) {
    push();
    translate(star.x, star.y);
    scale(globalScale);
    
    // Draw star with parallax effect
    let alpha = map(star.layer, 0, 2, 100, 255);
    fill(255, alpha);
    noStroke();
    circle(0, 0, star.size);
    pop();
    
    // Update star position based on layer speed
    star.x -= star.speed * star.layer * 0.5;
    if (star.x < 0) star.x = width;
  }
}

function drawPlayer() {
  push();
  translate(player.x, player.y);
  
  // Draw ship thrust glow
  if (frameCount % 3 === 0) {
    particles.push({
      x: player.x - 15,
      y: player.y,
      vel: { x: random(-50, -20), y: random(-10, 10) },
      size: random(3, 8),
      life: 20,
      color: '🔥'
    });
  }
  
  // Draw shield if active
  if (player.shieldHits > 0) {
    noFill();
    stroke(100, 200, 255, 150);
    strokeWeight(2);
    circle(0, 0, player.size * 2.5);
  }
  
  // Flash when invulnerable
  if (invulnerable && frameCount % 10 < 5) {
    fill(255, 100);
  }
  
  textSize(player.size);
  text(ships[currentShipIndex].emoji, 0, 0);
  pop();
}

function drawEnemies() {
  for (let e of enemies) {
    push();
    translate(e.x, e.y);
    
    // Draw enemy auras for tanks/bosses
    if (e.emoji === '🛡️' || e.emoji === '👹' || e.emoji === '☁️') {
      noFill();
      let pulse = sin(frameCount * 0.1) * 0.3 + 0.7;
      if (e.emoji === '🛡️') stroke(255, 215, 0, pulse * 100); // Gold
      else if (e.emoji === '👹') stroke(255, 0, 0, pulse * 150); // Red
      else if (e.emoji === '☁️') stroke(150, 150, 255, pulse * 100); // Blue
      strokeWeight(1);
      circle(0, 0, e.size * 2);
    }
    
    // Frozen effect
    if (e.frozen) {
      fill(150, 200, 255);
    }
    
    // Size boost effect
    if (e.sizeBoost) {
      scale(1.2);
    }
    
    textSize(e.size);
    text(e.emoji, 0, 0);
    pop();
  }
}

function drawBullets() {
  for (let b of bullets) {
    push();
    translate(b.x, b.y);
    
    // Bullet trails for fast shots
    if (abs(b.vel.x) > 10 || abs(b.vel.y) > 10) {
      stroke(255, 255, 0, 100);
      strokeWeight(b.size * 0.8);
      line(0, 0, -b.vel.x * 2, -b.vel.y * 2);
    }
    
    // Homing bullet glow
    if (b.homing) {
      noFill();
      stroke(255, 100, 100, 100);
      circle(0, 0, b.size * 2);
    }
    
    fill(255, 255, 0);
    noStroke();
    circle(0, 0, b.size);
    pop();
  }
}

function drawParticles() {
  blendMode(ADD);
  for (let p of particles) {
    push();
    translate(p.x, p.y);
    let alpha = map(p.life, 0, 60, 0, 255);
    fill(255, alpha);
    textSize(p.size);
    text(p.color, 0, 0);
    pop();
  }
  blendMode(BLEND);
}

function drawPowerups() {
  for (let p of powerups) {
    push();
    translate(p.x, p.y);
    
    // Rainbow glow effect
    colorMode(HSB);
    fill(p.hue, 80, 100, 150);
    noStroke();
    circle(0, 0, p.size * 2.5);
    colorMode(RGB);
    
    // Powerup trail
    stroke(p.hue, 80, 100, 50);
    strokeWeight(3);
    line(0, 0, 0, -20);
    
    textSize(p.size);
    text(getPowerupEmoji(p.type), 0, 0);
    pop();
  }
}

function drawSatellites() {
  for (let s of satellites) {
    push();
    translate(s.x, s.y);
    
    // Satellite glow
    noFill();
    stroke(100, 255, 255, 100);
    circle(0, 0, 20);
    
    textSize(15);
    text("🛰️", 0, 0);
    pop();
  }
}

function drawUI() {
  // Score and lives
  fill(255);
  textSize(20);
  textAlign(LEFT, TOP);
  text(`Score: ${score}`, 20, 20);
  text(`Lives: ${lives}`, 20, 50);
  text(`Ship: ${ships[currentShipIndex].name}`, 20, 80);
  
  // Combo indicator
  if (combo > 5) {
    push();
    textAlign(CENTER, TOP);
    textSize(30);
    fill(255, 255, 0);
    text(`${combo}x COMBO!`, width/2, 50);
    pop();
  }
  
  // Powerup indicators
  let y = 120;
  for (let [type, data] of Object.entries(player.powerups)) {
    if (data.duration > 0) {
      data.duration--;
      
      // Pulsing effect for active powerups
      let pulse = sin(frameCount * 0.2) * 0.3 + 0.7;
      fill(255, 255, 255, pulse * 255);
      text(`${getPowerupEmoji(type)} ${type}: ${data.count}`, 20, y);
      
      // Duration bar
      push();
      noFill();
      stroke(255, 100);
      rect(200, y + 5, 100, 10);
      fill(255, 200, 0);
      rect(200, y + 5, (data.duration / getPowerupDuration(type)) * 100, 10);
      pop();
      
      y += 30;
    }
  }
  
  // Boss health bar
  for (let e of enemies) {
    if (e.maxHp >= 20) { // Boss tier enemies
      push();
      textAlign(CENTER, TOP);
      textSize(16);
      fill(255);
      text(`${e.emoji} BOSS`, width/2, 20);
      
      // Health bar
      noFill();
      stroke(255);
      rect(width/2 - 150, 45, 300, 20);
      fill(255, 0, 0);
      rect(width/2 - 150, 45, (e.hp / e.maxHp) * 300, 20);
      pop();
      break; // Only show one boss bar at a time
    }
  }
  
  // Difficulty indicator
  push();
  textAlign(RIGHT, TOP);
  textSize(16);
  fill(255, 200, 0);
  text(`Difficulty: ${difficulty.toFixed(2)}x`, width - 20, 20);
  text(`Scale: ${(globalScale * 100).toFixed(0)}%`, width - 20, 45);
  pop();
}

function getPowerupEmoji(type) {
  const emojis = {
    // Offense Boosts
    'BulletSpeed': '🔥',
    'TripleShot': '🎯',
    'RapidFire': '⚡',
    'Pierce': '🔪',
    'Homing': '📍',
    'Spread': '🌈',
    'Multiball': '🎾',
    'Explosive': '💣',
    // Defense Boosts
    'Shield': '🛡️',
    'Regen': '❤️',
    'Barrier': '🧱',
    'DodgeRoll': '🌀',
    'TimeFreeze': '⏸️',
    // Utility Boosts
    'Satellite': '🛰️',
    'Magnet': '🧲',
    'SizeBoost': '📏',
    'CoinMagnet': '💰',
    'ScoreStorm': '🌪️',
    // Ultimate/Rare
    'MegaBomb': '☄️',
    'ShipWarp': '🚀',
    'BlackHole': '🕳️',
    'GodMode': '✨',
    'EnemyReverse': '🔄'
  };
  return emojis[type] || '⭐';
}

function gameOver() {
  // Save high score
  let highScore = localStorage.getItem('mercury_highscore') || 0;
  if (score > highScore) {
    localStorage.setItem('mercury_highscore', score);
  }
  
  // Reset game state
  enemies = [];
  bullets = [];
  particles = [];
  powerups = [];
  satellites = [];
  score = 0;
  lives = 3;
  time = 0;
  difficulty = 1;
  globalScale = 1;
  player.hp = 3;
  player.powerups = {};
  player.shieldHits = 0;
  combo = 0;
  comboTimer = 0;
  screenShake = 0;
  currentShipIndex = 0;
  
  // Show game over message
  fill(255, 0, 0);
  textSize(60);
  text("GAME OVER", width/2, height/2);
  textSize(30);
  fill(255);
  text(`High Score: ${highScore}`, width/2, height/2 + 60);
  text("Click to restart", width/2, height/2 + 100);
  
  noLoop(); // Pause the game
}

function autoFire() {
  let ship = ships[currentShipIndex];
  let now = millis();
  
  if (now - player.lastFire > player.fireRate) {
    player.lastFire = now;
    
    switch(ship.firePattern) {
      case 'single': // Peashooter 🚀
        bullets.push({
          x: player.x,
          y: player.y,
          vel: { x: 15, y: 0 }, // Fire RIGHT toward enemies
          size: 10,
          damage: 1,
          life: 60,
          owner: "player",
          original: true
        });
        break;
        
      case 'triple': // Triad 🎯
        for (let i = -1; i <= 1; i++) {
          bullets.push({
            x: player.x,
            y: player.y,
            vel: { x: 15, y: i * 3 }, // Fire RIGHT with spread
            size: 8,
            damage: 1,
            life: 60,
            owner: "player",
            original: true
          });
        }
        break;
        
      case 'rapid': // Gatling 🔫
        for (let i = 0; i < 3; i++) {
          setTimeout(() => {
            bullets.push({
              x: player.x,
              y: player.y + random(-5, 5),
              vel: { x: 12, y: random(-2, 2) }, // Fire RIGHT
              size: 6,
              damage: 0.5,
              life: 40,
              owner: "player",
              original: true
            });
          }, i * 50);
        }
        break;
        
      case 'sniper': // Sniper 🎯
        bullets.push({
          x: player.x,
          y: player.y,
          vel: { x: 30, y: 0 }, // Fire RIGHT fast
          size: 12,
          damage: 3,
          life: 80,
          owner: "player",
          piercing: 3,
          original: true
        });
        break;
        
      case 'arc': // Arc Thrower ⚡
        let chainBullets = [];
        for (let i = 0; i < 5; i++) {
          chainBullets.push({
            x: player.x + i * 20,
            y: player.y,
            vel: { x: 8, y: sin(i) * 2 }, // Fire RIGHT
            size: 8,
            damage: 1,
            life: 60,
            owner: "player",
            chain: true,
            original: true
          });
        }
        bullets.push(...chainBullets);
        break;
        
      case 'missile': // Missile Pod 🚀
        for (let i = 0; i < 4; i++) {
          bullets.push({
            x: player.x,
            y: player.y + (i - 1.5) * 15,
            vel: { x: 10, y: 0 }, // Fire RIGHT
            size: 10,
            damage: 2,
            life: 100,
            owner: "player",
            homing: true,
            homingStrength: 0.05,
            original: true
          });
        }
        break;
        
      case 'laser': // Laser Cannon 🔦
        // Continuous beam - handled in draw loop
        player.laserActive = true;
        player.laserTimer = 30; // 0.5 second burst
        break;
        
      case 'shotgun': // Shotgun 💥
        for (let i = 0; i < 15; i++) {
          let angle = random(-PI/6, PI/6);
          bullets.push({
            x: player.x,
            y: player.y,
            vel: { 
              x: cos(angle) * 15, // Fire RIGHT in cone
              y: sin(angle) * 15 
            },
            size: 6,
            damage: 0.8,
            life: 30,
            owner: "player",
            original: true
          });
        }
        break;
        
      case 'plasma': // Plasma Orb ☢️
        bullets.push({
          x: player.x,
          y: player.y,
          vel: { x: 8, y: 0 }, // Fire RIGHT
          size: 15,
          damage: 2,
          life: 120,
          owner: "player",
          bouncing: true,
          splits: 2,
          original: true
        });
        break;
        
      case 'vortex': // Vortex Spinner 🌀
        for (let i = 0; i < 12; i++) {
          let angle = (TWO_PI / 12) * i;
          bullets.push({
            x: player.x,
            y: player.y,
            vel: { 
              x: cos(angle) * 10, // Fire in all directions
              y: sin(angle) * 10 
            },
            size: 7,
            damage: 1,
            life: 60,
            owner: "player",
            vortex: true,
            original: true
          });
        }
        break;
        
      case 'doom': // Doom Blaster 💀
        player.doomCharge = (player.doomCharge || 0) + 1;
        if (player.doomCharge >= 5) {
          // Screen nuke
          player.doomCharge = 0;
          for (let i = enemies.length - 1; i >= 0; i--) {
            spawnParticles(enemies[i].x, enemies[i].y, 30);
            score += enemies[i].points || 10;
          }
          enemies = [];
          spawnParticles(width/2, height/2, 150);
          screenShake = 20;
        } else {
          // Normal shot
          bullets.push({
            x: player.x,
            y: player.y,
            vel: { x: 20, y: 0 }, // Fire RIGHT
            size: 15,
            damage: 5,
            life: 100,
            owner: "player",
            doom: true,
            original: true
          });
        }
        break;
        
      case 'omega': // Omega Hybrid 🌌
        let patterns = ['single', 'triple', 'spread', 'missile'];
        let pattern = random(patterns);
        // Recursively call with selected pattern
        ships[currentShipIndex].firePattern = pattern;
        autoFire();
        ships[currentShipIndex].firePattern = 'omega';
        break;
        
      case 'spread': // Spread 🌈 (used by Omega)
        for (let i = 0; i < 9; i++) {
          let angle = map(i, 0, 8, -PI/4, PI/4);
          bullets.push({
            x: player.x,
            y: player.y,
            vel: { 
              x: cos(angle) * 12, // Fire RIGHT in wide cone
              y: sin(angle) * 12 
            },
            size: 7,
            damage: 1,
            life: 50,
            owner: "player",
            original: true
          });
        }
        break;
    }
    
    // Apply powerup modifications
    applyPowerupMods();
  }
}

function applyPowerupMods() {
  let modifiedBullets = [];
  
  for (let b of bullets) {
    if (b.owner === "player") {
      // Bullet Speed
      if (player.powerups.BulletSpeed) {
        let speedBoost = 1 + (player.powerups.BulletSpeed.count * 0.5);
        b.vel.x *= speedBoost;
        b.vel.y *= speedBoost;
      }
      
      // Triple Shot
      if (player.powerups.TripleShot && b.original) {
        // Already handled in firing pattern
      }
      
      // Pierce
      if (player.powerups.Pierce) {
        b.piercing = (b.piercing || 0) + player.powerups.Pierce.count * 2;
      }
      
      // Homing
      if (player.powerups.Homing) {
        b.homing = true;
        b.homingStrength = 0.03 * (1 + player.powerups.Homing.count * 0.2);
      }
      
      // Multiball
      if (player.powerups.Multiball && b.original) {
        let multiballCount = 2 + player.powerups.Multiball.count;
        for (let i = 1; i <= multiballCount; i++) {
          modifiedBullets.push({
            x: b.x,
            y: b.y,
            vel: { 
              x: b.vel.x + random(-2, 2), 
              y: b.vel.y + random(-2, 2) 
            },
            size: b.size * 0.8,
            damage: b.damage * 0.7,
            life: b.life,
            owner: "player",
            multiball: true
          });
        }
      }
      
      // Explosive
      if (player.powerups.Explosive) {
        b.explosive = true;
        b.explosionRadius = 80 * (1 + player.powerups.Explosive.count * 0.3);
      }
      
      b.original = false; // Mark as processed
    }
  }
  
  bullets.push(...modifiedBullets);
}

function keyPressed() {
  if (key === 'p' || key === 'P') {
    paused = !paused;
  }
  
  if (key === 'z' || key === 'Z') {
    currentShipIndex = (currentShipIndex - 1 + ships.length) % ships.length;
  }
  
  if (key === 'x' || key === 'X') {
    currentShipIndex = (currentShipIndex + 1) % ships.length;
  }
  
  if (key === 'f' || key === 'F') {
    // Fullscreen toggle
    if (fullscreen()) {
      fullscreen(false);
    } else {
      fullscreen(true);
    }
  }
  
  if (key === 'r' || key === 'R') {
    // Manual restart
    gameOver();
    loop();
  }
}

function mousePressed() {
  if (!isLooping()) {
    // Restart game
    loop();
    return;
  }
  
  mouseDown = true;
}

function mouseReleased() {
  mouseDown = false;
}

function handleMovement() {
  // Mouse-only movement - ship follows mouse position
  player.x = lerp(player.x, mouseX, 0.15);
  player.y = lerp(player.y, mouseY, 0.15);
  
  // Keep player on screen
  player.x = constrain(player.x, 50, width - 50);
  player.y = constrain(player.y, 50, height - 50);
  
  // Reset dodge speed
  if (player.dodgeInvuln) {
    player.dodgeInvuln--;
    if (player.dodgeInvuln <= 0) {
      player.dodgeSpeed = 5;
      invulnerable = false;
    }
  }
}

function spawnEnemies() {
  // Calculate spawn rate based on difficulty
  let spawnRate = 0.015 * pow(difficulty, 0.4);
  spawnRate = min(spawnRate, 0.08);
  
  if (random() < spawnRate) {
    let enemyType = selectEnemyType();
    let enemy = createEnemy(enemyType);
    
    // Spawn from the right edge of visible area (before scaling)
    // The expansion happens in rendering, not in spawn coordinates
    enemy.x = width;
    enemy.y = random(height * 0.2, height * 0.8);
    
    enemies.push(enemy);
  }
}

function selectEnemyType() {
  let rand = random();
  
  // Swarm Fodder (60% spawn rate)
  if (rand < 0.6) {
    let fodder = ['👽', '🐍', '🤝'];
    return random(fodder);
  }
  // Dodgers (20% spawn rate)
  else if (rand < 0.8) {
    let dodgers = ['⚡', '🕷', '🌀'];
    return random(dodgers);
  }
  // Tanks (10% spawn rate)
  else if (rand < 0.9) {
    let tanks = ['🛡️', '🔄', '🪞'];
    return random(tanks);
  }
  // Specialists (8% spawn rate)
  else if (rand < 0.98) {
    let specialists = ['🤖', '🏓', '⛏️'];
    return random(specialists);
  }
  // Wave Makers (1.5% spawn rate)
  else if (rand < 0.995) {
    let waveMakers = ['💥', '🌊', '☣️'];
    return random(waveMakers);
  }
  // Boss Tier (0.5% spawn rate)
  else {
    let bosses = ['👹', '☁️', '🌀', '🔥'];
    return random(bosses);
  }
}

function createEnemy(type) {
  let enemy = {
    x: width, // Spawn from RIGHT edge
    y: random(height * 0.2, height * 0.8),
    size: 25,
    vel: { x: -2, y: 0 }, // Move LEFT toward player
    hp: 1,
    maxHp: 1,
    emoji: type,
    points: 10,
    powerupChance: 0.1,
    particleCount: 20
  };
  
  // Configure enemy based on type
  switch(type) {
    case '👽': // Basic
      enemy.vel.x = -2;
      enemy.hp = 1;
      enemy.points = 10;
      break;
      
    case '🐍': // Zigzag
      enemy.vel.x = -1.5;
      enemy.hp = 1;
      enemy.points = 15;
      enemy.zigzagAmplitude = 40;
      enemy.zigzagFreq = 0.05;
      break;
      
    case '🤝': // Cluster
      enemy.vel.x = -1.8;
      enemy.hp = 1;
      enemy.points = 12;
      enemy.clusterSize = random(3, 5);
      break;
      
    case '⚡': // Fast
      enemy.vel.x = -3.6;
      enemy.hp = 1;
      enemy.points = 20;
      enemy.size = 18;
      break;
      
    case '🕷': // Homing
      enemy.vel.x = -1.2;
      enemy.hp = 2;
      enemy.points = 25;
      enemy.homingStrength = 0.02;
      break;
      
    case '🌀': // Evader
      enemy.vel.x = -2;
      enemy.hp = 1;
      enemy.points = 18;
      enemy.turnTimer = 0;
      enemy.turnInterval = 120; // 2 seconds at 60fps
      break;
      
    case '🛡️': // Armored
      enemy.vel.x = -1.2;
      enemy.hp = 5;
      enemy.maxHp = 5;
      enemy.points = 40;
      enemy.size = 35;
      enemy.powerupChance = 0.15;
      break;
      
    case '🔄': // Regen
      enemy.vel.x = -1;
      enemy.hp = 3;
      enemy.maxHp = 3;
      enemy.points = 35;
      enemy.regenTimer = 0;
      break;
      
    case '🪞': // Reflector
      enemy.vel.x = -1.5;
      enemy.hp = 4;
      enemy.maxHp = 4;
      enemy.points = 45;
      enemy.reflectChance = 0.2;
      break;
      
    case '🤖': // Shooter
      enemy.vel.x = -0.8;
      enemy.hp = 3;
      enemy.maxHp = 3;
      enemy.points = 50;
      enemy.fireTimer = 0;
      enemy.fireInterval = 180; // 3 seconds
      break;
      
    case '🏓': // Bouncer
      enemy.vel.x = -2.5;
      enemy.vel.y = random(-2, 2);
      enemy.hp = 2;
      enemy.maxHp = 2;
      enemy.points = 30;
      enemy.bounces = 5;
      break;
      
    case '⛏️': // Miner
      enemy.vel.x = -1.3;
      enemy.hp = 3;
      enemy.maxHp = 3;
      enemy.points = 38;
      enemy.spikeCount = random(5, 10);
      break;
      
    case '💥': // Splitter
      enemy.vel.x = -1.5;
      enemy.hp = 8;
      enemy.maxHp = 8;
      enemy.points = 60;
      enemy.splitCount = random(6, 10);
      break;
      
    case '🌊': // Caller
      enemy.vel.x = -1;
      enemy.hp = 10;
      enemy.maxHp = 10;
      enemy.points = 70;
      enemy.callTimer = 0;
      enemy.callInterval = 600; // 10 seconds
      break;
      
    case '☣️': // Corruptor
      enemy.vel.x = -1.4;
      enemy.hp = 5;
      enemy.maxHp = 5;
      enemy.points = 55;
      enemy.corruptPowerups = true;
      break;
      
    case '👹': // Juggernaut
      enemy.vel.x = -0.5;
      enemy.hp = 50;
      enemy.maxHp = 50;
      enemy.points = 200;
      enemy.size = 60;
      enemy.powerupChance = 0.5;
      enemy.particleCount = 60;
      break;
      
    case '☁️': // Sky Fortress
      enemy.x = width / 2;
      enemy.y = 100;
      enemy.vel.x = 0;
      enemy.vel.y = 0;
      enemy.hp = 80;
      enemy.maxHp = 80;
      enemy.points = 250;
      enemy.size = 50;
      enemy.powerupChance = 0.6;
      enemy.droneCount = 20;
      break;
      
    case '🌀': // Wormhole
      enemy.vel.x = -1.8;
      enemy.hp = 40;
      enemy.maxHp = 40;
      enemy.points = 180;
      enemy.size = 45;
      enemy.teleportTimer = 0;
      enemy.teleportInterval = 300; // 5 seconds
      break;
      
    case '🔥': // Apocalypse
      enemy.vel.x = -0.3;
      enemy.hp = 100;
      enemy.maxHp = 100;
      enemy.points = 500;
      enemy.size = 70;
      enemy.powerupChance = 0.8;
      enemy.particleCount = 100;
      enemy.spawnAllTypes = true;
      break;
  }
  
  // Apply difficulty multiplier to velocity (but not expansion)
  enemy.vel.x *= (1 + difficulty * 0.08);
  
  return enemy;
}

function gameOver() {
  // Reset game state
  enemies = [];
  bullets = [];
  particles = [];
  powerups = [];
  satellites = [];
  score = 0;
  lives = 3;
  time = 0;
  difficulty = 1;
  globalScale = 1;
  player.hp = 3;
  player.powerups = {};
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
