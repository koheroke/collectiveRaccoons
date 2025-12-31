import * as PIXI from "pixi.js";

export default class Camera {
  private mapLayer: PIXI.Container;
  public mask: PIXI.Graphics; // 外部から参照できるように public にするか get を使う
  private target: { x: number; y: number } | null = null;
  private cameraSize: { width: number; height: number };
  private mapSize: { width: number; height: number };

  constructor(mapLayer: PIXI.Container,cameraSize: { width: number; height: number }) {
    this.mapLayer = mapLayer;
    this.cameraSize=  cameraSize
    this.mask = new PIXI.Graphics()
      .rect(0, 0, cameraSize.width , cameraSize.height) 
      .fill({ color: 0xffffff });
    this.mapLayer.mask = this.mask;
  }

  setTarget(target: { x: number; y: number } ,mapSize: { width: number; height: number }) {
    this.target = target;
    this.mapSize = mapSize
  }
  update() {
    if (!this.target) return;
    const idealX = Math.floor(this.cameraSize.width / 2) - this.target.x;
    const idealY = Math.floor(this.cameraSize.height / 2) - this.target.y;
    const minX = this.cameraSize.width - this.mapSize.width; 
    const minY = this.cameraSize.height - this.mapSize.height;
    const maxX = 0;
    const maxY = 0;
    this.mapLayer.x = Math.max(minX, Math.min(maxX, idealX));
    this.mapLayer.y = Math.max(minY, Math.min(maxY, idealY));
  }
}
