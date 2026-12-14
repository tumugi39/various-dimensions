import { system, world, type Dimension } from "@minecraft/server";
import { isChunkGenerated, markChunkGenerated } from "./chunkStore";
import { getDimensionById } from "./registry";
import type { CustomDimensionDefinition } from "./types";

interface ChunkOffset {
  readonly dx: number;
  readonly dz: number;
}

const MAX_CHUNKS_PER_RUN = 4;
const GENERATOR_INTERVAL_TICKS = 2;

const offsetCache = new Map<number, readonly ChunkOffset[]>();

function getSortedOffsets(radius: number): readonly ChunkOffset[] {
  const cached = offsetCache.get(radius);
  if (cached) {
    return cached;
  }

  const offsets: ChunkOffset[] = [];
  for (let dx = -radius; dx <= radius; dx++) {
    for (let dz = -radius; dz <= radius; dz++) {
      offsets.push({ dx, dz });
    }
  }

  offsets.sort((a, b) => a.dx * a.dx + a.dz * a.dz - (b.dx * b.dx + b.dz * b.dz));
  offsetCache.set(radius, offsets);
  return offsets;
}

/**
 * Generates a single chunk if it has not been generated yet.
 * Returns true if the chunk is now generated (either previously or in this call).
 */
export function tryGenerateChunk(
  def: CustomDimensionDefinition,
  dimension: Dimension,
  chunkX: number,
  chunkZ: number
): boolean {
  if (isChunkGenerated(def.key, chunkX, chunkZ)) {
    return true;
  }

  const generated = def.generateChunk(dimension, chunkX, chunkZ);
  if (generated) {
    markChunkGenerated(def.key, chunkX, chunkZ);
  }
  return generated;
}

/**
 * Starts the background interval that incrementally generates chunks around players in custom dimensions.
 */
export function startDimensionGeneratorLoop(): void {
  system.runInterval(() => {
    let remainingBudget = MAX_CHUNKS_PER_RUN;

    for (const player of world.getAllPlayers()) {
      if (remainingBudget <= 0) {
        break;
      }

      const def = getDimensionById(player.dimension.id);
      if (!def) {
        continue;
      }

      const playerChunkX = Math.floor(player.location.x / 16);
      const playerChunkZ = Math.floor(player.location.z / 16);
      const offsets = getSortedOffsets(def.chunkRadius);

      for (const { dx, dz } of offsets) {
        if (remainingBudget <= 0) {
          break;
        }

        const cx = playerChunkX + dx;
        const cz = playerChunkZ + dz;
        if (isChunkGenerated(def.key, cx, cz)) {
          continue;
        }

        if (tryGenerateChunk(def, player.dimension, cx, cz)) {
          remainingBudget--;
        }
      }
    }
  }, GENERATOR_INTERVAL_TICKS);
}
