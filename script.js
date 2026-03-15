// Classic Snake game logic in vanilla JavaScript
const board = document.getElementById('gameArea');
const scoreEl = document.getElementById('score');
const restartBtn = document.getElementById('restart');
const difficultySelect = document.getElementById('difficulty');

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const WIDTH = GRID_SIZE * CELL_SIZE;
const HEIGHT = GRID_SIZE * CELL_SIZE;

let snake = [{x: 10, y: 10}];
let dir = {x: 1, y: 0};
let food = {x: 15, y: 8};
let score = 0;
let obstacles = [];
let gameLoopId;
let isGameOver = false;
let tickRate = 110;

function createObstacles() {
  obstacles = [
    {x: 6, y: 6},
    {x: 13, y: 5},
    {x: 14, y: 14},
    {x: 5, y: 13}
  ];
}

function setDifficulty() {
  const mode = difficultySelect?.value || 'medium';
  if (mode === 'easy') tickRate = 140;
  else if (mode === 'medium') tickRate = 110;
  else if (mode === 'hard') tickRate = 80;
}

function startGame() {
  snake = [{x: 10, y: 10}];
  dir = {x: 1, y: 0};
  score = 0;
  isGameOver = false;
  createObstacles();
  setDifficulty();
  food = randomFood();
  updateScore();
  clearGame();
  draw();
  if (gameLoopId) clearInterval(gameLoopId);
  gameLoopId = setInterval(gameTick, tickRate);
}

function clearGame() {
  board.innerHTML = '';
  board.style.width = WIDTH + 'px';
  board.style.height = HEIGHT + 'px';
}

function updateScore() {
  scoreEl.textContent = `Score: ${score}`;
}

function randomFood() {
  while (true) {
    const x = Math.floor(Math.random() * GRID_SIZE);
    const y = Math.floor(Math.random() * GRID_SIZE);
    if (!snake.some(part => part.x === x && part.y === y) && !obstacles.some(o => o.x === x && o.y === y)) {
      return {x, y};
    }
  }
}

function drawObstacles() {
  obstacles.forEach((obs) => {
    const o = document.createElement('div');
    o.style.position = 'absolute';
    o.style.width = `${CELL_SIZE}px`;
    o.style.height = `${CELL_SIZE}px`;
    o.style.left = `${obs.x * CELL_SIZE}px`;
    o.style.top = `${obs.y * CELL_SIZE}px`;
    o.style.background = '#9a2d2d';
    o.style.border = '1px solid #5f1a1a';
    o.style.borderRadius = '3px';
    board.appendChild(o);
  });
}

function draw() {
  clearGame();
  const foodEl = document.createElement('div');
  foodEl.style.position = 'absolute';
  foodEl.style.width = `${CELL_SIZE}px`;
  foodEl.style.height = `${CELL_SIZE}px`;
  foodEl.style.left = `${food.x * CELL_SIZE}px`;
  foodEl.style.top = `${food.y * CELL_SIZE}px`;
  foodEl.style.background = '#31d63d';
  foodEl.style.borderRadius = '4px';
  board.appendChild(foodEl);

  drawObstacles();

  snake.forEach((part, i) => {
    const seg = document.createElement('div');
    seg.style.position = 'absolute';
    seg.style.width = `${CELL_SIZE}px`;
    seg.style.height = `${CELL_SIZE}px`;
    seg.style.left = `${part.x * CELL_SIZE}px`;
    seg.style.top = `${part.y * CELL_SIZE}px`;
    seg.style.background = i === 0 ? '#f5f079' : '#f9b736';
    seg.style.border = '1px solid #d78f00';
    seg.style.borderRadius = '4px';
    board.appendChild(seg);
  });
}

function gameTick() {
  if (isGameOver) return;
  let head = {x: snake[0].x + dir.x, y: snake[0].y + dir.y};

  // Wrap-around boundaries (through walls)
  if (head.x < 0) head.x = GRID_SIZE - 1;
  if (head.x >= GRID_SIZE) head.x = 0;
  if (head.y < 0) head.y = GRID_SIZE - 1;
  if (head.y >= GRID_SIZE) head.y = 0;

  if (snake.some((segment, idx) => idx > 0 && segment.x === head.x && segment.y === head.y)) {
    gameOver();
    return;
  }

  if (obstacles.some(obs => obs.x === head.x && obs.y === head.y)) {
    gameOver();
    return;
  }

  snake.unshift(head);
  if (head.x === food.x && head.y === food.y) {
    score += 1;
    food = randomFood();
    updateScore();
  } else {
    snake.pop();
  }
  draw();
}

function gameOver() {
  isGameOver = true;
  clearInterval(gameLoopId);
  const msg = document.createElement('div');
  msg.textContent = 'Game Over! Press Restart.';
  msg.style.color = '#fff';
  msg.style.position = 'absolute';
  msg.style.left = '50%';
  msg.style.top = '50%';
  msg.style.transform = 'translate(-50%, -50%)';
  msg.style.background = 'rgba(0, 0, 0, 0.6)';
  msg.style.padding = '10px 14px';
  msg.style.borderRadius = '8px';
  board.appendChild(msg);
}

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if ((key === 'ArrowUp' || key === 'w' || key === 'W') && dir.y !== 1) {
    dir = {x: 0, y: -1};
  } else if ((key === 'ArrowDown' || key === 's' || key === 'S') && dir.y !== -1) {
    dir = {x: 0, y: 1};
  } else if ((key === 'ArrowLeft' || key === 'a' || key === 'A') && dir.x !== 1) {
    dir = {x: -1, y: 0};
  } else if ((key === 'ArrowRight' || key === 'd' || key === 'D') && dir.x !== -1) {
    dir = {x: 1, y: 0};
  }
});

difficultySelect?.addEventListener('change', () => {
  if (!isGameOver) {
    setDifficulty();
    clearInterval(gameLoopId);
    gameLoopId = setInterval(gameTick, tickRate);
  }
});

restartBtn.addEventListener('click', startGame);
startGame();