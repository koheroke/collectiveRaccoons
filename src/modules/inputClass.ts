class input {
  public keys: Record<string, boolean> = {};
  private keyStack: string[] = [];
  handleKeyDown = (e: KeyboardEvent) => {
    const key = e.key;
    this.keys[key] = true;
    if (this.isDirectionKey(key) && !this.keyStack.includes(key)) {
      this.keyStack.push(key);
    }
  };
  handleKeyUp = (e: KeyboardEvent) => {
    const key = e.key;
    this.keys[key] = false;
    this.keyStack = this.keyStack.filter(k => k !== key);
  };
  private isDirectionKey(key: string): boolean {
    return ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"].includes(key);
  }

  onMountKey() {
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
  }

  onUnmountedKey() {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
  }

  get onCrossKey() {
    if (this.keyStack.length === 0) return { x: 0, y: 0 };
    const lastKey = this.keyStack[this.keyStack.length - 1];
    if (lastKey === "ArrowLeft" || lastKey === "a") return { x: -1, y: 0 };
    if (lastKey === "ArrowRight" || lastKey === "d") return { x: 1, y: 0 };
    if (lastKey === "ArrowUp" || lastKey === "w") return { x: 0, y: -1 };
    if (lastKey === "ArrowDown" || lastKey === "s") return { x: 0, y: 1 };

    return { x: 0, y: 0 };
  }

  get isShiftPressed(): boolean {
    return !!(this.keys["Shift"] || this.keys["ShiftLeft"] || this.keys["ShiftRight"]);
  }
  get is_Zpressed(): boolean {
    return !!(this.keys["Z"]);
  }
}

export default input;