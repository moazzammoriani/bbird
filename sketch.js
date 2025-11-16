// ----------------------
// Flappy Bird Clone (fullscreen + dynamic difficulty)
// ----------------------

let bird;
let pipes = [];
let score = 0;
let gameOver = false;

// Base difficulty constants (for score = 0)
const GAP_SIZE_FACTOR = 0.40;      // base % of screen height for gap size
const MAX_GAP_SHIFT_FACTOR = 0.16; // how far the gap can move between pipes
const PIPE_SPEED = 2;              // base pipe speed
const PIPE_SPAWN_FRAMES = 110;     // base frames between pipes

let currentGapCenter;
let pipeTimer = 0;

// ------------- Difficulty helpers (depend on score) -------------

function getGapSize() {
  const baseGap = height * GAP_SIZE_FACTOR;
  // shrink gap ~2% per point, but not below 60% of base
  let scale = 1 - score * 0.02;
  scale = constrain(scale, 0.6, 1);
  return baseGap * scale;
}

function getPipeSpeed() {
  // increase speed ~3% per point, max ~2.2x base
  let scale = 1 + score * 0.03;
  scale = constrain(scale, 1, 2.2);
  return PIPE_SPEED * scale;
}

function getSpawnFrames() {
  // reduce spawn interval as score rises, but not below 55 frames
  let frames = PIPE_SPAWN_FRAMES - score * 3;
  frames = constrain(frames, 55, PIPE_SPAWN_FRAMES);
  return frames;
}

// ---------------------------------------------------------------

function setup() {
  createCanvas(windowWidth, windowHeight);
  restart();
}

function draw() {
  background(135, 206, 250); // sky blue

  if (gameOver) {
    showGameOver();
    return;
  }

  // Pipes
  for (let i = pipes.length - 1; i >= 0; i--) {
    pipes[i].update();
    pipes[i].show();

    if (pipes[i].hits(bird)) {
      gameOver = true;
    }

    if (!pipes[i].passed && pipes[i].x + pipes[i].w < bird.x) {
      score++;
      pipes[i].passed = true;
    }

    if (pipes[i].offscreen()) {
      pipes.splice(i, 1);
    }
  }

  // Spawn pipes using our own timer (avoids double spawn at start)
  pipeTimer++;
  if (pipeTimer >= getSpawnFrames()) {
    pipes.push(new Pipe());
    pipeTimer = 0;
  }

  // Bird
  bird.update();
  bird.show();

  // Top/bottom collision
  if (bird.y + bird.r > height || bird.y - bird.r < 0) {
    gameOver = true;
  }

  // Score
  fill(255);
  textSize(32);
  textAlign(LEFT, TOP);
  text("Score: " + score, 20, 20);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  restart();
}

// Controls
function keyPressed() {
  if (key === ' ' && !gameOver) {
    bird.up();
  } else if (key === ' ' && gameOver) {
    restart();
  }
}

function mousePressed() {
  if (!gameOver) {
    bird.up();
  } else {
    restart();
  }
}

// ----------------------
// Bird
// ----------------------
class Bird {
  constructor() {
    this.x = width * 0.25;
    this.y = height / 2;

    this.r = min(width, height) * 0.03;

    this.vel = 0;

    // Your snappy settings
    this.gravity = 0.7;
    this.lift = -25;
  }

  show() {
    fill(255, 255, 0);
    ellipse(this.x, this.y, this.r * 2);
  }

  up() {
    this.vel += this.lift;
  }

  update() {
    this.vel += this.gravity;
    this.vel *= 0.9;
    this.y += this.vel;
  }
}

// ----------------------
// Pipe
// ----------------------
class Pipe {
  constructor() {
    const gapSize = getGapSize();
    const maxShift = height * MAX_GAP_SHIFT_FACTOR;

    const minCenter = gapSize / 2 + 40;
    const maxCenter = height - gapSize / 2 - 40;

    if (currentGapCenter === undefined) {
      currentGapCenter = height / 2;
    }

    const low = max(minCenter, currentGapCenter - maxShift);
    const high = min(maxCenter, currentGapCenter + maxShift);
    currentGapCenter = random(low, high);

    this.top = currentGapCenter - gapSize / 2;
    this.bottom = height - (currentGapCenter + gapSize / 2);

    this.x = width;
    this.w = max(60, width * 0.08);
    this.speed = getPipeSpeed();
    this.passed = false;
  }

  show() {
    fill(34, 139, 34);
    rect(this.x, 0, this.w, this.top);
    rect(this.x, height - this.bottom, this.w, this.bottom);
  }

  update() {
    this.x -= this.speed;
  }

  offscreen() {
    return this.x < -this.w;
  }

  hits(bird) {
    if (bird.x + bird.r > this.x && bird.x - bird.r < this.x + this.w) {
      if (bird.y - bird.r < this.top || bird.y + bird.r > height - this.bottom) {
        return true;
      }
    }
    return false;
  }
}

// ----------------------
// Game Over & Restart
// ----------------------
function showGameOver() {
  background(0, 0, 0, 150);
  fill(255);
  textAlign(CENTER, CENTER);

  textSize(48);
  text("GAME OVER", width / 2, height / 2 - 40);

  textSize(24);
  text("Score: " + score, width / 2, height / 2 + 5);
  text("Press SPACE or click to restart", width / 2, height / 2 + 40);
}

function restart() {
  bird = new Bird();
  pipes = [];
  score = 0;
  gameOver = false;

  currentGapCenter = height / 2;
  pipeTimer = 0;
  pipes.push(new Pipe());
}
