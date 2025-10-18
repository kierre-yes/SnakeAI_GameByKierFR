class GameConfig {
  static BORDER_WIDTH = 20;

  static DIFFICULTIES = {
    easy: {
      gridWidth: 20,
      gridHeight: 20,
      cellSize: 20,
      speed: 200,
      borderWidth: GameConfig.BORDER_WIDTH,
    },
    medium: {
      gridWidth: 60,
      gridHeight: 60,
      cellSize: 20,
      speed: 150,
      borderWidth: GameConfig.BORDER_WIDTH,
    },
    hard: {
      gridWidth: 120,
      gridHeight: 120,
      cellSize: 20,
      speed: 100,
      borderWidth: GameConfig.BORDER_WIDTH,
    },
    extreme: {
      gridWidth: 220,
      gridHeight: 220,
      cellSize: 20,
      speed: 50,
      borderWidth: GameConfig.BORDER_WIDTH,
    },
  };

  static DIRECTIONS = {
    UP: { x: 0, y: -1, name: "UP" },
    DOWN: { x: 0, y: 1, name: "DOWN" },
    LEFT: { x: -1, y: 0, name: "LEFT" },
    RIGHT: { x: 1, y: 0, name: "RIGHT" },
  };

  static COLORS = {
    BACKGROUND: "#001100",
    GRID_LINE: "#003300",
    SNAKE_HEAD: "#00ff00",
    SNAKE_BODY: "#00cc00",
    WALL: "#333333",
    WALL_PATTERN: "#225522",
    FOOD: "#ff0000",
    DEBUG_PATH: "rgba(255, 255, 0, 0.3)",
    DEBUG_TARGET: "rgba(255, 0, 0, 0.3)",
    DEBUG_DANGER: "rgba(255, 0, 0, 0.2)",
  };

  static KEYS = {
    ARROW_UP: "ArrowUp",
    ARROW_DOWN: "ArrowDown",
    ARROW_LEFT: "ArrowLeft",
    ARROW_RIGHT: "ArrowRight",
    W: "KeyW",
    A: "KeyA",
    S: "KeyS",
    D: "KeyD",
    SPACE: "Space",
    ESCAPE: "Escape",
  };

  static getDifficulty(level) {
    return this.DIFFICULTIES[level] || this.DIFFICULTIES.easy;
  }

  static isOppositeDirection(current, next) {
    return current.x === -next.x && current.y === -next.y;
  }

  static calculateWindowSize(difficulty) {
    const border = difficulty.borderWidth || GameConfig.BORDER_WIDTH;
    const playableWidth = difficulty.gridWidth * difficulty.cellSize;
    const playableHeight = difficulty.gridHeight * difficulty.cellSize;
    return {
      width: playableWidth + border * 2,
      height: playableHeight + border * 2,
    };
  }

  static isDebugMode() {
    return true;
  }
}
