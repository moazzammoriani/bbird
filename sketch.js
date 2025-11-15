const COLORS = {
  background: "#0f1b2c",
  horizon: "#10253d",
  platform: "#375a7f",
  player: "#f4d35e",
  text: "#f7fff7",
};

const PHYSICS = {
  gravity: 0.7,
  moveSpeed: 5,
  jumpStrength: 14,
};

const controls = {
  left: false,
  right: false,
  jumpQueued: false,
};

let player;
let platforms = [];

function setup() {
  createCanvas(windowWidth, windowHeight);
  rectMode(CENTER);
  initLevel();
}

function draw() {
  drawBackground();

  platforms.forEach((platform) => platform.draw());
  player.update(platforms);

  drawHud();
}

function initLevel() {
  const groundHeight = 48;
  // Single stretch of ground centered horizontally for a very small arena.
  const platformWidth = min(width * 0.7, 520);
  const platformX = (width - platformWidth) / 2;

  platforms = [
    new Platform(platformX, height - groundHeight, platformWidth, groundHeight),
  ];

  const spawnX = platformX + platformWidth * 0.25;
  player = new Player(spawnX, height - groundHeight - 50);
}

function drawBackground() {
  background(COLORS.background);
  noStroke();
  fill(COLORS.horizon);
  rectMode(CORNER);
  rect(0, height * 0.55, width, height * 0.45);
  rectMode(CENTER);
}

function drawHud() {
  push();
  fill(COLORS.text);
  textSize(16);
  textAlign(LEFT, TOP);
  text("←/→ or A/D to move", 24, 24);
  text("Space or W/↑ to jump", 24, 44);
  pop();
}

class Player {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.vel = createVector(0, 0);
    this.size = createVector(42, 50);
    this.onGround = false;
  }

  update(levelPlatforms) {
    this.handleInput();
    this.applyGravity();
    this.moveAndCollide(levelPlatforms);
    this.draw();
  }

  handleInput() {
    const direction = (controls.right ? 1 : 0) - (controls.left ? 1 : 0);
    this.vel.x = direction * PHYSICS.moveSpeed;

    if (controls.jumpQueued && this.onGround) {
      this.vel.y = -PHYSICS.jumpStrength;
      controls.jumpQueued = false;
    }
  }

  applyGravity() {
    this.vel.y += PHYSICS.gravity;
  }

  moveAndCollide(levelPlatforms) {
    this.onGround = false;
    this.moveHorizontally(levelPlatforms);
    this.moveVertically(levelPlatforms);
  }

  moveHorizontally(levelPlatforms) {
    this.pos.x += this.vel.x;
    let bounds = this.getBounds();

    levelPlatforms.forEach((platform) => {
      const platformBounds = platform.getBounds();
      if (!rectsOverlap(bounds, platformBounds)) {
        return;
      }

      if (this.vel.x > 0) {
        const correction = bounds.right - platformBounds.left;
        this.pos.x -= correction;
      } else if (this.vel.x < 0) {
        const correction = platformBounds.right - bounds.left;
        this.pos.x += correction;
      } else {
        // If we spawn intersecting, push toward the closest edge.
        const pushLeft = bounds.right - platformBounds.left;
        const pushRight = platformBounds.right - bounds.left;
        if (pushLeft < pushRight) {
          this.pos.x -= pushLeft;
        } else {
          this.pos.x += pushRight;
        }
      }

      this.vel.x = 0;
      bounds = this.getBounds();
    });
  }

  moveVertically(levelPlatforms) {
    this.pos.y += this.vel.y;
    let bounds = this.getBounds();

    levelPlatforms.forEach((platform) => {
      const platformBounds = platform.getBounds();
      if (!rectsOverlap(bounds, platformBounds)) {
        return;
      }

      if (this.vel.y > 0) {
        const correction = bounds.bottom - platformBounds.top;
        this.pos.y -= correction;
        this.vel.y = 0;
        this.onGround = true;
      } else if (this.vel.y < 0) {
        const correction = platformBounds.bottom - bounds.top;
        this.pos.y += correction;
        this.vel.y = 0;
      } else {
        return;
      }

      bounds = this.getBounds();
    });
  }

  getBounds() {
    const halfW = this.size.x / 2;
    const halfH = this.size.y / 2;
    return {
      left: this.pos.x - halfW,
      right: this.pos.x + halfW,
      top: this.pos.y - halfH,
      bottom: this.pos.y + halfH,
    };
  }

  draw() {
    push();
    noStroke();
    fill(COLORS.player);
    rectMode(CENTER);
    rect(this.pos.x, this.pos.y, this.size.x, this.size.y, 10);
    pop();
  }
}

class Platform {
  constructor(x, y, w, h) {
    this.pos = createVector(x, y);
    this.size = createVector(w, h);
  }

  getBounds() {
    return {
      left: this.pos.x,
      right: this.pos.x + this.size.x,
      top: this.pos.y,
      bottom: this.pos.y + this.size.y,
    };
  }

  draw() {
    push();
    noStroke();
    fill(COLORS.platform);
    rectMode(CORNER);
    rect(this.pos.x, this.pos.y, this.size.x, this.size.y, 6);
    pop();
  }
}

function rectsOverlap(a, b) {
  return (
    a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
  );
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  initLevel();
}

function keyPressed() {
  toggleControls(key, keyCode, true);
}

function keyReleased() {
  toggleControls(key, keyCode, false);
}

function toggleControls(currentKey, code, pressed) {
  if (isLeftKey(currentKey, code)) {
    controls.left = pressed;
  }

  if (isRightKey(currentKey, code)) {
    controls.right = pressed;
  }

  if (isJumpKey(currentKey, code)) {
    controls.jumpQueued = pressed;
  }
}

function isLeftKey(k, code) {
  return code === LEFT_ARROW || k === "a" || k === "A";
}

function isRightKey(k, code) {
  return code === RIGHT_ARROW || k === "d" || k === "D";
}

function isJumpKey(k, code) {
  return code === UP_ARROW || code === 32 || k === "w" || k === "W";
}
