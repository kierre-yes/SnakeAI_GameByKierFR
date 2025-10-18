document.addEventListener("DOMContentLoaded", () => {
  const game = new Game();

  console.log("Snake Initialized");
  console.log("Available difficulties:", Object.keys(GameConfig.DIFFICULTIES));
  console.log("Controls: Arrow Keys or WASD");
});
