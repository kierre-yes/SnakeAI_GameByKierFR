class AIController {
  constructor(snake, difficulty) {
    this.snake = snake;
    this.difficulty = difficulty;
    this.isEnabled = false;
    this.target = null;
    this.algorithm = "greedy";
    this.path = [];
    this.lastFoodPosition = null;
    this.maxNodes = 1000;
    this.game = null;
  }

  enable() {
    this.isEnabled = true;
  }

  disable() {
    this.isEnabled = false;
  }

  toggle() {
    this.isEnabled = !this.isEnabled;
    return this.isEnabled;
  }

  setAlgorithm(algorithm) {
    this.algorithm = algorithm;
    this.path = [];
  }

  getNextDirection() {
    if (!this.isEnabled) return null;

    const head = this.snake.getHead();
    const food = this.game ? this.game.food.getPosition() : null;

    if (!food) return null;

    let direction;
    switch (this.algorithm) {
      case "greedy":
        direction = this.greedySearch(head, food);
        break;
      case "astar":
        direction = this.aStarSearch(head, food);
        break;
      case "astarforward":
        direction = this.aStarForwardSearch(head, food);
        break;
      default:
        direction = this.greedySearch(head, food);
    }
    console.log(
      `AI choosing direction: ${direction ? direction.name : "none"} using ${this.algorithm}`,
    );
    return direction;
  }

  getValidMoves(position) {
    const moves = [];
    const directions = [
      GameConfig.DIRECTIONS.UP,
      GameConfig.DIRECTIONS.DOWN,
      GameConfig.DIRECTIONS.LEFT,
      GameConfig.DIRECTIONS.RIGHT,
    ];

    for (const direction of directions) {
      const newPos = position.add(direction);

      if (this.isValidMove(newPos, direction)) {
        moves.push(direction);
      }
    }

    return moves;
  }

  isValidMove(position, direction) {
    // Check bounds
    if (
      !position.isValid({
        width: this.difficulty.gridWidth,
        height: this.difficulty.gridHeight,
      })
    ) {
      return false;
    }

    for (let i = 0; i < this.snake.body.length - 1; i++) {
      if (position.equals(this.snake.body[i])) {
        return false;
      }
    }

    if (GameConfig.isOppositeDirection(this.snake.direction, direction)) {
      return false;
    }

    return true;
  }

  chooseSafestMove(head, validMoves, target) {
    let bestMove = validMoves[0];
    let bestScore = -Infinity;

    for (const move of validMoves) {
      const newPos = head.add(move);
      const distanceToTarget = this.calculateDistance(newPos, target);
      const dangerScore = this.evaluatePosition(newPos);
      const score = 1000 / distanceToTarget - dangerScore;

      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
    }

    return bestMove;
  }

  calculateDistance(pos1, pos2) {
    const dx = pos1.x - pos2.x;
    const dy = pos1.y - pos2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  evaluatePosition(position) {
    let danger = 0;
    this.debugInfo.dangerZones = [];

    // Check proximity to walls
    if (
      position.x < this.dangerThreshold ||
      position.x >= this.difficulty.gridWidth - this.dangerThreshold
    )
      danger += 2;
    if (
      position.y < this.dangerThreshold ||
      position.y >= this.difficulty.gridHeight - this.dangerThreshold
    )
      danger += 2;

    // Check proximity to snake body
    for (const bodyPart of this.snake.body) {
      if (this.calculateDistance(position, bodyPart) < this.dangerThreshold) {
        danger += 3;
        this.debugInfo.dangerZones.push(bodyPart);
      }
    }

    return danger;
  }

  updateDebugInfo(target) {
    this.debugInfo.path = this.path;
    this.debugInfo.target = target;
    if (this.game) {
      this.game.updateAIDebug(this.debugInfo);
    }
  }

  setGame(game) {
    this.game = game;
  }

  findPathToFood(start, goal) {
    const queue = [[start]];
    const visited = new Set();
    const directions = [
      GameConfig.DIRECTIONS.UP,
      GameConfig.DIRECTIONS.RIGHT,
      GameConfig.DIRECTIONS.DOWN,
      GameConfig.DIRECTIONS.LEFT,
    ];

    while (queue.length > 0) {
      const path = queue.shift();
      const current = path[path.length - 1];

      if (current.equals(goal)) {
        return path.slice(1).map((pos, i) =>
          Vector2D.from({
            x: pos.x - path[i].x,
            y: pos.y - path[i].y,
            name: this.getDirectionName(pos.x - path[i].x, pos.y - path[i].y),
          }),
        );
      }

      for (const direction of directions) {
        const next = current.add(direction);
        const key = `${next.x},${next.y}`;

        if (!visited.has(key) && this.isValidMove(next, direction)) {
          visited.add(key);
          queue.push([...path, next]);
        }
      }
    }

    return [];
  }

  greedySearch(head, target) {
    const validMoves = this.getValidMoves(head);
    if (validMoves.length === 0) return null;

    let bestMove = validMoves[0];
    let bestDistance = this.manhattanDistance(head.add(bestMove), target);

    for (const move of validMoves) {
      const newPos = head.add(move);
      const distance = this.manhattanDistance(newPos, target);

      if (distance < bestDistance) {
        bestDistance = distance;
        bestMove = move;
      }
    }

    console.log(
      `Greedy search: distance=${bestDistance}, move=${bestMove.name}`,
    );
    return bestMove;
  }

  aStarSearch(head, target) {
    if (this.path.length > 0) {
      const nextMove = this.path[0];
      this.path = this.path.slice(1);
      return nextMove;
    }

    const path = this.findPath(head, target, false);
    if (path && path.length > 0) {
      this.path = path.slice(1);
      return this.path.length > 0 ? this.path.shift() : null;
    }

    return this.greedySearch(head, target);
  }

  aStarForwardSearch(head, target) {
    if (this.path.length > 0) {
      const nextMove = this.path[0];
      this.path = this.path.slice(1);
      return nextMove;
    }

    const path = this.findPath(head, target, true);
    if (path && path.length > 0) {
      this.path = path.slice(1);
      return this.path.length > 0 ? this.path.shift() : null;
    }

    return this.followTail();
  }

  findPath(start, goal, withForwardChecking) {
    const openSet = new Set([start.toString()]);
    const cameFrom = new Map();
    const gScore = new Map([[start.toString(), 0]]);
    const fScore = new Map([
      [start.toString(), this.manhattanDistance(start, goal)],
    ]);
    let nodesExplored = 0;

    while (openSet.size > 0 && nodesExplored < this.maxNodes) {
      nodesExplored++;
      let current = this.getLowestFScore(openSet, fScore);

      if (current.equals(goal)) {
        const path = this.reconstructPath(cameFrom, current);
        if (!withForwardChecking || !this.leadsToDeadEnd(path)) {
          return this.pathToDirections(path);
        }
      }

      openSet.delete(current.toString());

      for (const move of this.getValidMoves(current)) {
        const neighbor = current.add(move);
        const tentativeGScore = gScore.get(current.toString()) + 1;

        if (
          !gScore.has(neighbor.toString()) ||
          tentativeGScore < gScore.get(neighbor.toString())
        ) {
          cameFrom.set(neighbor.toString(), current);
          gScore.set(neighbor.toString(), tentativeGScore);
          fScore.set(
            neighbor.toString(),
            tentativeGScore + this.manhattanDistance(neighbor, goal),
          );
          openSet.add(neighbor.toString());
        }
      }
    }

    return null;
  }

  manhattanDistance(pos1, pos2) {
    return Math.abs(pos1.x - pos2.x) + Math.abs(pos1.y - pos2.y);
  }

  getLowestFScore(openSet, fScore) {
    let lowest = null;
    let lowestScore = Infinity;

    for (const posStr of openSet) {
      const score = fScore.get(posStr);
      if (score < lowestScore) {
        lowest = Vector2D.fromString(posStr);
        lowestScore = score;
      }
    }

    return lowest;
  }

  reconstructPath(cameFrom, current) {
    const path = [current];
    while (cameFrom.has(current.toString())) {
      current = cameFrom.get(current.toString());
      path.unshift(current);
    }
    return path;
  }

  pathToDirections(path) {
    const directions = [];
    for (let i = 1; i < path.length; i++) {
      const dx = path[i].x - path[i - 1].x;
      const dy = path[i].y - path[i - 1].y;
      directions.push(new Vector2D(dx, dy));
    }
    return directions;
  }

  leadsToDeadEnd(path) {
    const simulatedSnake = [...this.snake.body];
    for (const pos of path) {
      simulatedSnake.unshift(pos);
      simulatedSnake.pop();
    }

    const head = simulatedSnake[0];
    const validMoves = this.getValidMoves(head);
    return validMoves.length === 0;
  }

  followTail() {
    const head = this.snake.getHead();
    const tail = this.snake.body[this.snake.body.length - 1];
    return this.greedySearch(head, tail);
  }
}
