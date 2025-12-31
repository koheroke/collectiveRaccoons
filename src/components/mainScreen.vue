<template>
  <div class="parent">
    <div ref="pixiContainer" class="game-container"></div>
  </div>
</template>

<script lang="ts" setup>
import * as PIXI from "pixi.js";
import { ref, onMounted, onUnmounted } from "vue";
import input from "@/modules/inputClass";
import Map from "@/modules/mapClass";
import Player from "@/modules/playerClass";
import Camera from "@/modules/cameraClass";
const pixiContainer = ref<HTMLElement | null>(null);
const app = new PIXI.Application();

interface MapData {
  chipSize: number;
  mapSize: {
    width: number;
    height: number;
  };
  Visible_size: {
    width: number;
    height: number;
  };
  initialPosition: {
    x: number;
    y: number;
  };
  data: number[][];
  tileConfig: {
    [key: string]: { frame: string; isWall: boolean; asset: string };
  };
}
//** レイヤー*/
const worldLayer = new PIXI.Container();
const mapLayer = new PIXI.Container();
const charLayer = new PIXI.Container();
const objectLayer = new PIXI.Container();
//** モジュールのクラスインスタンス*/
const inputClass = new input();
const mapClass = new Map();
const playerClass = new Player(inputClass);
const camera = new Camera(worldLayer, { width: 330, height: 330 });
app.stage.addChild(worldLayer);
worldLayer.addChild(mapLayer);
worldLayer.addChild(charLayer);

//*初期セットアップ//

onMounted(async () => {
  const mapData: MapData = await mapClass.loadMap("debugStage", mapLayer);
  await playerClass.loadCharacter(charLayer);
  camera.setTarget(playerClass.worldPos, {
    width: mapData.chipSize * mapData.mapSize.width,
    height: mapData.chipSize * mapData.mapSize.height,
  });
  playerClass.worp({
    x: mapData.initialPosition.x,
    y: mapData.initialPosition.y,
  });
  playerClass.setMapContext(mapData.data, mapData.tileConfig);
  await app.init({
    resizeTo: pixiContainer.value || window,
    backgroundColor: 0x101010,
    resolution: window.devicePixelRatio || 1,
    autoDensity: true,
    width: 330,
    height: 330,
  });
  if (pixiContainer.value) {
    pixiContainer.value.appendChild(app.canvas);
  }
  app.ticker.add((ticker) => {
    playerClass.update(ticker);
    camera.update();
  });
  inputClass.onMountKey();
});

onUnmounted(() => {
  inputClass.onUnmountedKey();
  app.destroy(true, { children: true, texture: true });
});
</script>

<style scoped>
.parent {
  position: relative;
  width: 100vw;
  height: 100vh;
  background-color: rgb(0, 0, 0);
}
.game-container {
  position: absolute;
  width: 330px;
  height: 330px;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}
:deep(canvas) {
  display: block;
}
</style>
