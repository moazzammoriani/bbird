// ----------------------
// Flappy Bird Clone (fullscreen + dynamic difficulty + mobile friendly)
// ----------------------

let bird;
let pipes = [];
let score = 0;
let gameOver = false;
let birdImage;
let fartSound;
let isTouchDevice = false;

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
  let frames = PIPE_SPAWN_FRAMES - score * 1.8;
  frames = constrain(frames, 55, PIPE_SPAWN_FRAMES);
  return frames;
}

// ---------------------------------------------------------------

function preload() {
  birdImage = loadImage("head.png");
  soundFormats("mp3");
  fartSound = loadSound("fart.mp3");
}

function setup() {
  // Better perf / consistency on high-DPI mobile screens
  pixelDensity(1);

  createCanvas(windowWidth, windowHeight);
  imageMode(CENTER); // draw sprites from their center to match bird position

  // Simple touch detection
  isTouchDevice =
    "ontouchstart" in window ||
    navigator.maxTouchPoints > 0 ||
    navigator.msMaxTouchPoints > 0;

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

  // Score (scale with screen size so it's readable on phones)
  fill(255);
  const scoreTextSize = min(width, height) * 0.05; // ~5% of smallest dimension
  textSize(scoreTextSize);
  textAlign(LEFT, TOP);
  text("Score: " + score, 20, 20);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  restart();
}

// ---------- Unified input handling (keyboard / mouse / touch) ----------

function handleInput() {
  if (!gameOver) {
    bird.up();
  } else {
    restart();
  }
}

function keyPressed() {
  if (key === " ") {
    handleInput();
  }
}

function mousePressed() {
  // On touch devices p5 can synthesize mouse events; ignore those
  if (isTouchDevice) return;
  handleInput();
}

function touchStarted() {
  handleInput();
  // Prevent page scroll / zoom on mobile when tapping the canvas
  return false;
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
    if (birdImage) {
      const spriteHeight = this.r * 3.2;
      const spriteWidth = spriteHeight * (birdImage.width / birdImage.height);
      image(birdImage, this.x, this.y, spriteWidth, spriteHeight);
    } else {
      // fallback in case the image fails to load
      fill(255, 255, 0);
      ellipse(this.x, this.y, this.r * 2);
    }
  }

  up() {
    this.vel += this.lift;
    if (fartSound && fartSound.isLoaded()) {
      fartSound.stop();
      fartSound.play();
    }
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

  const mainSize = min(width, height) * 0.08;
  const subSize = min(width, height) * 0.04;

  textSize(mainSize);
  text("GAME OVER", width / 2, height / 2 - mainSize * 0.6);

  textSize(subSize);
  text("Score: " + score, width / 2, height / 2 + subSize * 0.1);
  text("Tap / SPACE to restart", width / 2, height / 2 + subSize * 1.4);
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
