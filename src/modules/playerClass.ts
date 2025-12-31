import * as PIXI from "pixi.js";
import type inputClass from "@/modules/inputClass"; // 型だけインポート

interface Pos {
  x: number;
  y: number;
}

export default class PlayerClass {
  private player: PIXI.AnimatedSprite | null = null;
  private sheet: any = null;
  private chipSize: number = 32;
  private direction: string = "right";
  private moveSpeed: number = 0.08;
  private isMoving: boolean = false;
  private startPos: Pos = { x: 0, y: 0 };
  public targetPos: Pos = { x: 0, y: 0 };
  private progress: number = 0;
  private playerPos: Pos = { x: 0, y: 0 };
  private mapData: number[][] | null = null;
  private tileConfigs: Record<string, { isWall: boolean }> | null = null;
  private inputClass: inputClass;
  constructor(input: inputClass) {
    this.inputClass = input;
  }
  setMapContext(mapData: number[][], tileConfigs: Record<string, { isWall: boolean }>){
    this.mapData =mapData;
    this.tileConfigs = tileConfigs;
  }
  async loadCharacter(layer: PIXI.Container) {
    this.sheet = await PIXI.Assets.load(
      "/assets/images/characters/spriteSheets/araisan_sheet.json"
    );
    this.player = new PIXI.AnimatedSprite((this.sheet.animations["stay_"+this.direction]));
    this.player.width = this.chipSize;
    this.player.height = this.chipSize*2;
    this.player.anchor.set(0, 0.5)
    this.player.play();
    this.player.animationSpeed = this.sheet.data.animations.animationSpeed || 0.1;
    layer.addChild(this.player);
  }

  get worldPos(): Pos {
    return this.playerPos;
  }
  update(ticker: PIXI.Ticker) {
    if (!this.player || !this.sheet) return;
    if (this.isMoving) {
      this.positionCalculation(ticker.deltaTime);
    } else {
      this.handleInput();
    }
  }
private changeDirection(pos: Pos) {
  if (pos.x === 0 && pos.y === 0) return;
  if (pos.x === 1) {
    this.direction = "right";
  } else if (pos.x === -1) {
    this.direction = "left";
  } else if (pos.y === 1) {
    this.direction = "down";
  } else if (pos.y === -1) {
    this.direction = "up";
  }
}

  private handleInput() {
    const crossKey = this.inputClass.onCrossKey;
    this.changeDirection(crossKey)
    if (crossKey.x !== 0 || crossKey.y !== 0) {
      this.isMoving = true;
      this.progress = 0;
      this.startPos = { x: this.playerPos!.x, y: this.playerPos!.y };
      this.targetPos = {
        x: this.startPos.x + crossKey.x * this.chipSize,
        y: this.startPos.y + crossKey.y * this.chipSize,
      };
      this.updateAnimation("walk");
    } else {
      this.updateAnimation("stay");
    }
    if(this.canMoveTo()){
      this.targetPos=this.startPos;
      return
    }
  }
  private positionCalculation(deltaTime: number) {
    const isRunning = this.inputClass.isShiftPressed;
    const currentSpeed = isRunning ? this.moveSpeed * 1.6 : this.moveSpeed;
    this.progress += currentSpeed * deltaTime;
    if (this.progress >= 1) {
      this.progress = 1;
      this.isMoving = false;
      this.playerPos!.x = this.targetPos.x;
      this.playerPos!.y = this.targetPos.y;
      this.handleInput();
    } else {
      const t = this.progress;
      this.playerPos!.x = this.startPos.x + (this.targetPos.x - this.startPos.x) * t;
      this.playerPos!.y = this.startPos.y + (this.targetPos.y - this.startPos.y) * t;
    }
    this.move()
  }
  private move(){
    this.player!.x = this.playerPos.x;
    this.player!.y = this.playerPos.y;
  }

  private updateAnimation(condition: string) {
    if (this.player && this.player.textures !== (this.sheet.animations[condition+"_"+this.direction])) {
      this.player.textures = (this.sheet.animations[condition+"_"+this.direction]);
      this.player.play();
    }
  }

  worp(worpPos: Pos){
    this.isMoving=false
    //参照させてるから初期化しないで３
    this.playerPos.x=worpPos.x*this.chipSize,        
    this.playerPos.y=worpPos.y*this.chipSize,
    this.move()
  }
  private canMoveTo(): boolean {
    if (!this.mapData || !this.tileConfigs) return false;
    const targetPos_Array:Pos={
      x:  this.targetPos.x/this.chipSize,
      y:  this.targetPos.y/this.chipSize
    }
    const tileId = this.mapData[targetPos_Array.y][targetPos_Array.x];
    const config = this.tileConfigs[tileId];
    return config ? config.isWall : false;
  }
}