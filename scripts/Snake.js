class Snake {
  constructor(difficulty) {
    this.difficulty = difficulty;
    this.reset();
  }

  reset() {
    // Account for border when placing snake in center
    const borderCells = Math.ceil(
      (this.difficulty.borderWidth || 20) / this.difficulty.cellSize,
    );
    const centerX = Math.floor(this.difficulty.gridWidth / 2);
    const centerY = Math.floor(this.difficulty.gridHeight / 2);

    this.body = [new Vector2D(centerX, centerY)];
    this.direction = this.createDirectionVector(GameConfig.DIRECTIONS.RIGHT);
    this.nextDirection = this.createDirectionVector(
      GameConfig.DIRECTIONS.RIGHT,
    );
  }

  getHead() {
    return this.body[0];
  }

  move() {
    this.direction = this.createDirectionVector(this.nextDirection);
    const newHead = this.getHead().add(this.direction);
    this.body.unshift(newHead);
    this.body.pop();
  }

  grow() {
    const tail = this.body[this.body.length - 1];
    this.body.push(Vector2D.from(tail));
  }

  changeDirection(newDirection) {
    if (!GameConfig.isOppositeDirection(this.direction, newDirection)) {
      this.nextDirection = this.createDirectionVector(newDirection);
    }
  }

  checkCollision() {
    const head = this.getHead();

    const borderWidth = this.difficulty.borderWidth || 20;
    const x = head.x * this.difficulty.cellSize;
    const y = head.y * this.difficulty.cellSize;

    // Check collision with walls (including border)
    if (
      x < borderWidth ||
      y < borderWidth ||
      x > this.difficulty.gridWidth * this.difficulty.cellSize - borderWidth ||
      y > this.difficulty.gridHeight * this.difficulty.cellSize - borderWidth
    ) {
      return true;
    }

    for (let i = 1; i < this.body.length; i++) {
      if (head.equals(this.body[i])) {
        return true;
      }
    }

    return false;
  }

  getPosition() {
    return this.getHead();
  }

  getDirectionName() {
    return this.direction.name;
  }

  createDirectionVector(direction) {
    return Vector2D.from(direction);
  }
}
