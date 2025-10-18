class Food {
  constructor(difficulty) {
    this.difficulty = difficulty;
    this.position = null;
    this.image = new Image();
    this.image.src = "assets/apple.png";
    this.isImageLoaded = false;
    this.image.onload = () => {
      this.isImageLoaded = true;
    };
    this.generateNewPosition([]);
  }

  generateNewPosition(occupiedPositions) {
    const availablePositions = [];
    const borderWidth = this.difficulty.borderWidth || 20;

    // Account for border width when generating positions
    for (let x = 1; x < this.difficulty.gridWidth - 1; x++) {
      for (let y = 1; y < this.difficulty.gridHeight - 1; y++) {
        const position = new Vector2D(x, y);
        // Check if position is not in the border area and not occupied
        if (
          !this.isPositionOccupied(position, occupiedPositions) &&
          !this.isInBorder(position, borderWidth)
        ) {
          availablePositions.push(position);
        }
      }
    }

    if (availablePositions.length > 0) {
      const randomIndex = Math.floor(Math.random() * availablePositions.length);
      this.position = availablePositions[randomIndex];
    }
  }

  isPositionOccupied(position, occupiedPositions) {
    return occupiedPositions.some((pos) => pos.equals(position));
  }

  isInBorder(position, borderWidth) {
    const cellSize = this.difficulty.cellSize;
    const x = position.x * cellSize;
    const y = position.y * cellSize;

    // Check if position is within border area
    return (
      x < borderWidth ||
      y < borderWidth ||
      x > this.difficulty.gridWidth * cellSize - borderWidth ||
      y > this.difficulty.gridHeight * cellSize - borderWidth
    );
  }

  getPosition() {
    return this.position;
  }

  draw(context, cellSize) {
    if (!this.position || !this.isImageLoaded) return;

    const x = this.position.x * cellSize;
    const y = this.position.y * cellSize;

    try {
      // Draw the apple image to fit the cell size
      context.drawImage(this.image, x + 1, y + 1, cellSize - 2, cellSize - 2);
    } catch (error) {
      // Fallback to red rectangle if image fails
      context.fillStyle = "#ff0000";
      context.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
    }
  }
}
