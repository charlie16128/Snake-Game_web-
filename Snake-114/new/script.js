// 常數定義
const GRID_SIZE = 30;
const INIT_SPEED = 200;
const MIN_SPEED = 10;
const SPEED_INCREMENT = 2;
const CELL_SIZE = 20;

// 遊戲狀態變數
let snake = [];
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let food = {};
let score = 0;
let speed = INIT_SPEED;
let gameInterval = null;
let isRunning = false;

// DOM 元素快取
const gameBoard = document.getElementById('gameBoard');
const scoreDisplay = document.getElementById('score');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');

// 初始化棋盤
function initBoard() {
  gameBoard.innerHTML = '';
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.setAttribute('data-x', x);
      cell.setAttribute('data-y', y);
      gameBoard.appendChild(cell);
    }
  }
}

// 獲取指定位置的格子元素
function getCell(x, y) {
  return document.querySelector(`[data-x="${x}"][data-y="${y}"]`);
}

// 邊界穿牆處理
function wrapPosition(x, y) {
  return {
    x: (x + GRID_SIZE) % GRID_SIZE,
    y: (y + GRID_SIZE) % GRID_SIZE
  };
}

// 檢測碰撞
function isCollision(head) {
  return snake.some(segment => segment.x === head.x && segment.y === head.y);
}

// 生成隨機食物
function generateFood() {
  let newFood;
  do {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    };
  } while (isCollision(newFood));
  return newFood;
}

// 蛇移動邏輯
function moveSnake() {
  // 更新移動方向
  direction = { ...nextDirection };

  // 計算新蛇頭位置
  let newHead = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  // 邊界穿牆
  newHead = wrapPosition(newHead.x, newHead.y);

  // 檢測自撞
  if (isCollision(newHead)) {
    endGame();
    return;
  }

  // 插入新蛇頭
  snake.unshift(newHead);

  // 檢測吃到食物
  if (newHead.x === food.x && newHead.y === food.y) {
    handleFood();
  } else {
    // 沒吃到食物，移除尾巴
    snake.pop();
  }
}

// 處理吃食物
function handleFood() {
  score++;
  updateScore();

  // 加速
  speed = Math.max(MIN_SPEED, speed - SPEED_INCREMENT);

  // 生成新食物
  food = generateFood();

  // 重新啟動計時器以套用新速度
  if (gameInterval !== null) {
    clearInterval(gameInterval);
    gameInterval = setInterval(gameLoop, speed);
  }
}

// 更新和繪製
function update() {
  moveSnake();
  draw();
}

// 繪製遊戲狀態
function draw() {
  // 清除所有格子的 class
  document.querySelectorAll('.cell').forEach(cell => {
    cell.classList.remove('snake', 'food');
  });

  // 繪製食物
  if (food.x !== undefined) {
    getCell(food.x, food.y)?.classList.add('food');
  }

  // 繪製蛇身
  snake.forEach(segment => {
    getCell(segment.x, segment.y)?.classList.add('snake');
  });
}

// 更新分數顯示
function updateScore() {
  scoreDisplay.textContent = `Score: ${score}`;
}

// 遊戲循環
function gameLoop() {
  if (isRunning) {
    update();
  }
}

// 開始遊戲
function startGame() {
  // 清除既有計時器
  if (gameInterval !== null) {
    clearInterval(gameInterval);
    gameInterval = null;
  }

  // 重新初始化狀態
  snake = [
    { x: 2, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 0 }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  speed = INIT_SPEED;
  updateScore();

  // 生成食物
  food = generateFood();

  // 設定遊戲狀態為執行中
  isRunning = true;

  // 初始繪製
  draw();

  // 啟動遊戲循環計時器
  gameInterval = setInterval(gameLoop, speed);
}

// 暫停/繼續
function togglePause() {
  if (!isRunning) {
    return;
  }

  if (gameInterval !== null) {
    // 暫停：清除計時器
    clearInterval(gameInterval);
    gameInterval = null;
  } else {
    // 繼續：重新啟動計時器
    gameInterval = setInterval(gameLoop, speed);
  }
}

// 結束遊戲
function endGame() {
  isRunning = false;
  if (gameInterval !== null) {
    clearInterval(gameInterval);
    gameInterval = null;
  }
  alert('Game Over');
}

// 鍵盤輸入處理
function handleKey(event) {
  const key = event.key;

  if (key === 'ArrowUp' && direction.y === 0) {
    nextDirection = { x: 0, y: -1 };
  } else if (key === 'ArrowDown' && direction.y === 0) {
    nextDirection = { x: 0, y: 1 };
  } else if (key === 'ArrowLeft' && direction.x === 0) {
    nextDirection = { x: -1, y: 0 };
  } else if (key === 'ArrowRight' && direction.x === 0) {
    nextDirection = { x: 1, y: 0 };
  }
}

// 頁面載入時初始化
window.addEventListener('DOMContentLoaded', () => {
  initBoard();
  draw();

  // 按鈕事件綁定
  startBtn.addEventListener('click', startGame);
  pauseBtn.addEventListener('click', togglePause);

  // 鍵盤事件綁定
  document.addEventListener('keydown', handleKey);
});
