class InputHandler {
  constructor() {
    this.keyMappings = this.createKeyMappings();
    this.currentInput = null;
    this.setupEventListeners();
  }

  createKeyMappings() {
    return new Map([
      [GameConfig.KEYS.ARROW_UP, GameConfig.DIRECTIONS.UP],
      [GameConfig.KEYS.W, GameConfig.DIRECTIONS.UP],
      [GameConfig.KEYS.ARROW_DOWN, GameConfig.DIRECTIONS.DOWN],
      [GameConfig.KEYS.S, GameConfig.DIRECTIONS.DOWN],
      [GameConfig.KEYS.ARROW_LEFT, GameConfig.DIRECTIONS.LEFT],
      [GameConfig.KEYS.A, GameConfig.DIRECTIONS.LEFT],
      [GameConfig.KEYS.ARROW_RIGHT, GameConfig.DIRECTIONS.RIGHT],
      [GameConfig.KEYS.D, GameConfig.DIRECTIONS.RIGHT],
    ]);
  }

  setupEventListeners() {
    document.addEventListener("keydown", (event) => {
      this.handleKeyDown(event);
    });
  }

  handleKeyDown(event) {
    const keyCode = event.code;
    const direction = this.keyMappings.get(keyCode);

    if (direction) {
      event.preventDefault();
      this.currentInput = direction;
    }
  }

  getInput() {
    const input = this.currentInput;
    this.currentInput = null;
    return input;
  }

  hasInput() {
    return this.currentInput !== null;
  }

  clearInput() {
    this.currentInput = null;
  }
}
