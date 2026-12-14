import { BlockVolume } from "@minecraft/server";
import type { ChunkGenerator, FlatLayer } from "../types";

/**
 * Creates a chunk generator that fills horizontal block layers across each 16x16 chunk.
 */
export function createFlatLayerGenerator(layers: readonly FlatLayer[]): ChunkGenerator {
  return (dimension, chunkX, chunkZ) => {
    if (layers.length === 0) {
      return true;
    }

    const baseX = chunkX * 16;
    const baseZ = chunkZ * 16;

    if (!dimension.isChunkLoaded({ x: baseX, y: layers[0].minY, z: baseZ })) {
      return false;
    }

    try {
      for (const layer of layers) {
        const volume = new BlockVolume(
          { x: baseX, y: layer.minY, z: baseZ },
          { x: baseX + 15, y: layer.maxY, z: baseZ + 15 }
        );
        dimension.fillBlocks(volume, layer.blockId);
      }
      return true;
    } catch {
      return false;
    }
  };
}
