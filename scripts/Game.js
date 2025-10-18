class Game {
  constructor() {
    this.canvas = document.getElementById("game-canvas");
    this.gameState = new GameState();
    this.inputHandler = new InputHandler();

    this.difficulty = null;
    this.snake = null;
    this.renderer = null;
    this.food = null;
    this.aiController = null;
    this.isAIEnabled = false;
    this.currentAlgorithm = "greedy";
    this.zoomLevel = 1;
    this.minZoom = 0.25;
    this.maxZoom = 2;

    this.lastMoveTime = 0;
    this.animationId = null;

    this.setupUI();
  }

  setupUI() {
    this.setupDifficultyButtons();
    this.setupGameControls();
    this.setupGameOverButtons();
  }

  setupDifficultyButtons() {
    const buttons = document.querySelectorAll(".difficulty-btn");
    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const difficultyLevel = button.getAttribute("data-difficulty");
        this.startGame(difficultyLevel);
      });
    });
  }

  setupGameControls() {
    document.getElementById("pause-btn").addEventListener("click", () => {
      this.togglePause();
    });

    document.getElementById("restart-btn").addEventListener("click", () => {
      this.restartGame();
    });

    document.getElementById("back-btn").addEventListener("click", () => {
      this.backToMenu();
    });

    document.getElementById("ai-toggle-btn").addEventListener("click", () => {
      this.toggleAI();
    });

    document.getElementById("zoom-in-btn").addEventListener("click", () => {
      this.adjustZoom(0.1);
    });

    document.getElementById("zoom-out-btn").addEventListener("click", () => {
      this.adjustZoom(-0.1);
    });

    document
      .getElementById("ai-algorithm-select")
      .addEventListener("change", (e) => {
        this.currentAlgorithm = e.target.value;
        if (this.aiController) {
          this.aiController.setAlgorithm(this.currentAlgorithm);
        }
      });
  }

  setupGameOverButtons() {
    document.getElementById("play-again-btn").addEventListener("click", () => {
      this.restartGame();
    });

    document.getElementById("menu-btn").addEventListener("click", () => {
      this.backToMenu();
    });
  }

  startGame(difficultyLevel) {
    this.difficulty = GameConfig.getDifficulty(difficultyLevel);
    this.snake = new Snake(this.difficulty);
    this.renderer = new GridRenderer(this.canvas, this.difficulty);

    this.food = new Food(this.difficulty);
    this.aiController = new AIController(this.snake, this.difficulty);
    this.aiController.setAlgorithm(this.currentAlgorithm);
    console.log("Game initialized with algorithm:", this.currentAlgorithm);
    this.aiController.game = this;

    this.gameState.resetGame();
    this.gameState.setState(this.gameState.states.PLAYING);

    this.lastMoveTime = performance.now();
    this.inputHandler.clearInput();

    const controlsMsg = document.createElement("div");
    controlsMsg.id = "controls-message";
    controlsMsg.className = "controls-message";
    controlsMsg.textContent = "Controls: Use WASD or Arrow Keys to move";
    document
      .getElementById("game-area")
      .insertBefore(controlsMsg, document.getElementById("game-canvas"));

    this.showGameArea();
    this.startGameLoop();
  }

  restartGame() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }

    this.snake.reset();
    this.gameState.resetGame();
    this.gameState.setState(this.gameState.states.PLAYING);

    this.lastMoveTime = performance.now();
    this.inputHandler.clearInput();

    this.hideGameOver();
    this.showGameArea();
    this.startGameLoop();
  }

  togglePause() {
    if (this.gameState.canPlay()) {
      this.gameState.setState(this.gameState.states.PAUSED);
      document.getElementById("pause-btn").textContent = "Resume";
    } else if (this.gameState.isPaused()) {
      this.gameState.setState(this.gameState.states.PLAYING);
      document.getElementById("pause-btn").textContent = "Pause";
      this.lastMoveTime = performance.now();
    }
  }

  backToMenu() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }

    this.gameState.setState(this.gameState.states.MENU);
    this.showMenu();
    document.getElementById("pause-btn").textContent = "Pause";
  }

  startGameLoop() {
    this.gameLoop();
  }

  gameLoop() {
    const currentTime = performance.now();

    this.gameState.updateFPS(currentTime);
    this.updateUI();

    if (this.gameState.canPlay()) {
      this.processInput();

      if (currentTime - this.lastMoveTime >= this.difficulty.speed) {
        this.updateGame();
        this.lastMoveTime = currentTime;
      }

      this.render();
    }

    if (!this.gameState.isGameOver() && !this.gameState.isInMenu()) {
      this.animationId = requestAnimationFrame(() => this.gameLoop());
    }
  }

  processInput() {
    if (this.isAIEnabled && this.aiController) {
      // AI makes the decision
      console.log("Food position:", this.food.getPosition().display());
      const aiDirection = this.aiController.getNextDirection();
      if (aiDirection) {
        console.log("AI choosing direction:", aiDirection.name);
        this.snake.changeDirection(aiDirection);
      }
    } else {
      // Human player input
      if (this.inputHandler.hasInput()) {
        const direction = this.inputHandler.getInput();
        this.snake.changeDirection(direction);
      }
    }
  }

  toggleAI() {
    if (this.aiController) {
      this.isAIEnabled = !this.isAIEnabled;
      const button = document.getElementById("ai-toggle-btn");
      button.textContent = this.isAIEnabled ? "Disable AI" : "Enable AI";
      const controlsMsg = document.getElementById("controls-message");
      if (controlsMsg) {
        controlsMsg.style.display = this.isAIEnabled ? "none" : "block";
      }
      if (this.isAIEnabled) {
        button.classList.add("ai-enabled");
        this.aiController.enable();
        console.log("AI Enabled:", this.currentAlgorithm);
      } else {
        button.classList.remove("ai-enabled");
        this.aiController.disable();
        console.log("AI Disabled");
      }
    }
  }

  updateGame() {
    this.snake.move();

    if (this.snake.checkCollision()) {
      this.gameOver();
      return;
    }

    if (this.food && this.snake.getHead().equals(this.food.getPosition())) {
      this.snake.grow();
      this.gameState.incrementScore();
      this.food.generateNewPosition(this.snake.body);
    }

    const controlsMsg = document.getElementById("controls-message");
    if (controlsMsg) {
      controlsMsg.style.display = this.isAIEnabled ? "none" : "block";
    }
  }

  adjustZoom(delta) {
    const newZoom = Math.max(
      this.minZoom,
      Math.min(this.maxZoom, this.zoomLevel + delta),
    );
    if (newZoom !== this.zoomLevel) {
      this.zoomLevel = newZoom;
      const gameArea = document.getElementById("game-area");
      gameArea.style.transform = `scale(${this.zoomLevel})`;
      document.getElementById("zoom-level").textContent =
        `${Math.round(this.zoomLevel * 100)}%`;
    }
  }

  render() {
    if (this.food) {
      this.renderer.setFood(this.food);
    }
    if (this.aiDebugInfo) {
      this.renderer.setAIDebugInfo(this.aiDebugInfo);
    }
    this.renderer.render(this.snake);
  }



  isPositionOccupied(position) {
    if (!this.snake) return false;
    return this.snake.body.some((segment) => segment.equals(position));
  }

  updateAIDebug(debugInfo) {
    this.aiDebugInfo = debugInfo;
  }

  updateUI() {
    const position = this.snake ? this.snake.getPosition() : new Vector2D(0, 0);
    const direction = this.snake ? this.snake.getDirectionName() : "UNKNOWN";

    const aiStatus = this.isAIEnabled
      ? `AI (${this.currentAlgorithm})`
      : "MANUAL";

    document.getElementById("position").textContent =
      `Position: ${position.display()}`;
    document.getElementById("direction").textContent =
      `Direction: ${direction} (${aiStatus})`;
    document.getElementById("mode").textContent = `Mode: ${aiStatus}`;
    document.getElementById("score").textContent =
      `Score: ${this.gameState.getScore()}`;
    document.getElementById("grid-size").textContent =
      `Grid: ${this.difficulty.gridWidth}x${this.difficulty.gridHeight}`;
    document.getElementById("frame-rate").textContent =
      `FPS: ${this.gameState.getFPS()}`;
  }

  gameOver() {
    this.gameState.setState(this.gameState.states.GAME_OVER);
    document.getElementById("final-score").textContent =
      `Score: ${this.gameState.getScore()}`;
    this.showGameOver();
  }

  showMenu() {
    document.getElementById("difficulty-selection").classList.remove("hidden");
    document.getElementById("game-area").classList.add("hidden");
    document.getElementById("game-over").classList.add("hidden");
  }

  showGameArea() {
    document.getElementById("difficulty-selection").classList.add("hidden");
    document.getElementById("game-area").classList.remove("hidden");
    document.getElementById("game-over").classList.add("hidden");
  }

  showGameOver() {
    document.getElementById("game-area").classList.add("hidden");
    document.getElementById("game-over").classList.remove("hidden");
  }

  hideGameOver() {
    document.getElementById("game-over").classList.add("hidden");
  }
}
