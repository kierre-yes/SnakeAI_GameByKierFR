class Vector2D {
  constructor(x = 0, y = 0, name = "") {
    this.x = x;
    this.y = y;
    this.name = name;
  }

  static from(point) {
    return new Vector2D(point.x, point.y, point.name);
  }

  static zero() {
    return new Vector2D(0, 0, "NONE");
  }

  add(vector) {
    return new Vector2D(this.x + vector.x, this.y + vector.y, this.name);
  }

  equals(vector) {
    return this.x === vector.x && this.y === vector.y;
  }

  clone() {
    return new Vector2D(this.x, this.y, this.name);
  }

  isValid(bounds) {
    return (
      this.x >= 0 &&
      this.x < bounds.width &&
      this.y >= 0 &&
      this.y < bounds.height
    );
  }

  toString() {
    return `${this.x},${this.y}`;
  }

  static fromString(str) {
    const [x, y] = str.split(",").map(Number);
    return new Vector2D(x, y);
  }

  display() {
    return `(${this.x}, ${this.y})`;
  }
}
