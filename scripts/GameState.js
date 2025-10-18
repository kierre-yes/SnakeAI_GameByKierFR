class GameState {
  constructor() {
    this.states = {
      MENU: "menu",
      PLAYING: "playing",
      PAUSED: "paused",
      GAME_OVER: "game_over",
    };

    this.currentState = this.states.MENU;
    this.score = 0;
    this.frameCount = 0;
    this.lastFrameTime = 0;
    this.fps = 0;
  }

  setState(newState) {
    this.currentState = newState;
  }

  isState(state) {
    return this.currentState === state;
  }

  resetGame() {
    this.score = 0;
    this.frameCount = 0;
    this.lastFrameTime = performance.now();
    this.fps = 0;
  }

  incrementScore(points = 1) {
    this.score += points;
  }

  updateFPS(currentTime) {
    this.frameCount++;

    if (currentTime - this.lastFrameTime >= 1000) {
      this.fps = Math.round(
        (this.frameCount * 1000) / (currentTime - this.lastFrameTime),
      );
      this.frameCount = 0;
      this.lastFrameTime = currentTime;
    }
  }

  getScore() {
    return this.score;
  }

  getFPS() {
    return this.fps;
  }

  canPlay() {
    return this.isState(this.states.PLAYING);
  }

  isPaused() {
    return this.isState(this.states.PAUSED);
  }

  isGameOver() {
    return this.isState(this.states.GAME_OVER);
  }

  isInMenu() {
    return this.isState(this.states.MENU);
  }
}
