
import * as PIXI from "pixi.js";
interface TileSetting {
  frame: string;
  isWall: boolean;
  asset: string;
  trigger?: string;
}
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
    [key: string]: TileSetting;
  };
  useAssets: string[];
  scroll: boolean;
}
class Map {
  async loadMap(mapName: string,maplayer:PIXI.Container) {
    const resMapData = await fetch(`/assets/maps/${mapName}.json`);
    const mapData = (await resMapData.json()) as MapData;
    await this.addPrivateAsset(mapData, mapName);
    this.drawMap(mapData, mapName ,maplayer);
    return {
      chipSize: mapData.chipSize,
      mapSize: mapData.mapSize,
      Visible_size: mapData.Visible_size,
      initialPosition: mapData.initialPosition,
      data: mapData.data,
      tileConfig:mapData.tileConfig,
    };
  }
  async addPrivateAsset(mapData: MapData, mapName: string) {
    const assetDefinitions: Record<string, string> = {};
    mapData.useAssets.forEach((asset) => {
      assetDefinitions[asset] = `/assets/images/maps/${asset}/map_sheet.json`;
    });

    PIXI.Assets.addBundle(mapName, assetDefinitions);
  }
  async drawMap(mapData: MapData, mapName: string , maplayer:PIXI.Container) {
    const sheets = await PIXI.Assets.loadBundle(mapName);
    const mapContent = new PIXI.Container();
    mapContent.label = mapName; 
    mapData.data.forEach((row, y) => {
      row.forEach((tileId, x) => {
        const config = mapData.tileConfig[tileId];
        if (!config) return;
        const targetTexture = sheets[config.asset].textures[config.frame];
        const sprite = new PIXI.Sprite(targetTexture);
        let chipWidth: number = mapData.chipSize;
        sprite.x = x * chipWidth;
        sprite.y = y * chipWidth;
        sprite.width = chipWidth;
        sprite.height = chipWidth;
        mapContent.addChild(sprite);
      });
    });
    maplayer.addChild(mapContent);
  }
  ManegimentMapList(mapName: string) {}
  deleteMap(mapName: string) {}
  responseTileType(pos: { x: number; y: number }) {}
  scroll() {}
}
export default Map;