import type { Dimension, Vector3 } from "@minecraft/server";

/**
 * A horizontal block layer inside a flat dimension.
 */
export interface FlatLayer {
  readonly minY: number;
  readonly maxY: number;
  readonly blockId: string;
}

/**
 * Generates terrain for a single chunk (16x16 in XZ).
 * Returns true if the chunk was loaded and filled, or false to retry later.
 */
export type ChunkGenerator = (dimension: Dimension, chunkX: number, chunkZ: number) => boolean;

/**
 * Metadata and chunk generator registration for a custom dimension.
 */
export interface CustomDimensionDefinition {
  readonly key: string;
  readonly id: string;
  readonly displayName: string;
  readonly description: string;
  readonly spawnLocation: Vector3;
  readonly chunkRadius: number;
  readonly generateChunk: ChunkGenerator;
}
