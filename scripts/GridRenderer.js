class GridRenderer {
  constructor(canvas, difficulty) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    this.difficulty = difficulty;
    this.foodPosition = null;
    this.aiDebugInfo = null;
    this.food = null;
    this.wallTexture = new Image();
    this.wallTexture.src = "assets/azalea_leaves.png";
    this.wallPattern = null;
    this.wallTexture.onload = () => {
      this.wallPattern = this.context.createPattern(this.wallTexture, "repeat");
    };
    this.setupCanvas();
  }

  setupCanvas() {
    const windowSize = GameConfig.calculateWindowSize(this.difficulty);
    this.canvas.width = windowSize.width;
    this.canvas.height = windowSize.height;
    this.canvas.style.width = `${windowSize.width}px`;
    this.canvas.style.height = `${windowSize.height}px`;
  }

  clear() {
    this.context.fillStyle = GameConfig.COLORS.BACKGROUND;
    this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawGrid() {
    this.context.strokeStyle = GameConfig.COLORS.GRID_LINE;
    this.context.lineWidth = 1;

    for (let x = 0; x <= this.difficulty.gridWidth; x++) {
      const xPos = x * this.difficulty.cellSize;
      this.context.beginPath();
      this.context.moveTo(xPos, 0);
      this.context.lineTo(xPos, this.canvas.height);
      this.context.stroke();
    }

    for (let y = 0; y <= this.difficulty.gridHeight; y++) {
      const yPos = y * this.difficulty.cellSize;
      this.context.beginPath();
      this.context.moveTo(0, yPos);
      this.context.lineTo(this.canvas.width, yPos);
      this.context.stroke();
    }
  }

  drawBoundaries() {
    const borderWidth = this.difficulty.borderWidth || 20;
    const playAreaX = borderWidth;
    const playAreaY = borderWidth;
    const playAreaWidth = this.canvas.width - borderWidth * 2;
    const playAreaHeight = this.canvas.height - borderWidth * 2;

    if (this.wallPattern) {
      this.context.save();
      this.context.fillStyle = this.wallPattern;

      // Draw full background with wall pattern
      this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);

      // Clear play area
      this.context.clearRect(
        playAreaX,
        playAreaY,
        playAreaWidth,
        playAreaHeight,
      );

      // Draw play area background
      this.context.fillStyle = GameConfig.COLORS.BACKGROUND;
      this.context.fillRect(
        playAreaX,
        playAreaY,
        playAreaWidth,
        playAreaHeight,
      );

      this.context.restore();
    } else {
      // Fallback if pattern isn't loaded
      this.context.strokeStyle = GameConfig.COLORS.WALL;
      this.context.lineWidth = borderWidth;
      this.context.strokeRect(
        playAreaX,
        playAreaY,
        playAreaWidth,
        playAreaHeight,
      );
    }
  }

  drawCell(position, color) {
    const borderWidth = this.difficulty.borderWidth || 20;
    const x = position.x * this.difficulty.cellSize + borderWidth;
    const y = position.y * this.difficulty.cellSize + borderWidth;

    this.context.fillStyle = color;
    this.context.fillRect(
      x + 1,
      y + 1,
      this.difficulty.cellSize - 2,
      this.difficulty.cellSize - 2,
    );
  }

  drawFood() {
    if (this.food && this.foodPosition) {
      this.food.draw(this.context, this.difficulty.cellSize);
    }
  }

  drawAIDebug() {
    if (!GameConfig.isDebugMode() || !this.aiDebugInfo) return;

    const { path, dangerZones, target } = this.aiDebugInfo;

    // Draw path
    if (path && path.length > 0) {
      let current = path[0];
      this.context.strokeStyle = GameConfig.COLORS.DEBUG_PATH;
      this.context.lineWidth = 2;
      this.context.beginPath();
      this.context.moveTo(
        current.x * this.difficulty.cellSize + this.difficulty.cellSize / 2,
        current.y * this.difficulty.cellSize + this.difficulty.cellSize / 2,
      );

      for (let i = 1; i < path.length; i++) {
        current = path[i];
        this.context.lineTo(
          current.x * this.difficulty.cellSize + this.difficulty.cellSize / 2,
          current.y * this.difficulty.cellSize + this.difficulty.cellSize / 2,
        );
      }
      this.context.stroke();
    }

    // Draw danger zones
    if (dangerZones) {
      dangerZones.forEach((pos) => {
        this.drawCell(pos, GameConfig.COLORS.DEBUG_DANGER);
      });
    }

    // Draw target
    if (target) {
      this.drawCell(target, GameConfig.COLORS.DEBUG_TARGET);
    }
  }

  setFood(food) {
    this.food = food;
    this.foodPosition = food.getPosition();
  }

  setAIDebugInfo(debugInfo) {
    this.aiDebugInfo = debugInfo;
  }

  render(snake) {
    this.clear();
    this.drawGrid();
    this.drawBoundaries();
    this.drawFood();
    this.drawSnake(snake);
    this.drawAIDebug();
  }

  drawSnake(snake) {
    if (snake.body.length === 0) return;

    this.drawCell(snake.body[0], GameConfig.COLORS.SNAKE_HEAD);

    for (let i = 1; i < snake.body.length; i++) {
      this.drawCell(snake.body[i], GameConfig.COLORS.SNAKE_BODY);
    }
  }
}
