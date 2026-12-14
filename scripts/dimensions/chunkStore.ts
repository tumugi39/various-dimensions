import { world } from "@minecraft/server";

const REGION_CHUNK_SIZE = 16;
const REGION_WORDS = 8; // 8 * 32 = 256 bits (16x16 chunks)
const REGION_HEX_LENGTH = REGION_WORDS * 8;
const KEY_PREFIX = "vd:r:";

const regionCache = new Map<string, Uint32Array>();

function getRegionCoords(
  chunkX: number,
  chunkZ: number
): {
  regionX: number;
  regionZ: number;
  wordIndex: number;
  bitMask: number;
} {
  const regionX = Math.floor(chunkX / REGION_CHUNK_SIZE);
  const regionZ = Math.floor(chunkZ / REGION_CHUNK_SIZE);
  const localX = ((chunkX % REGION_CHUNK_SIZE) + REGION_CHUNK_SIZE) % REGION_CHUNK_SIZE;
  const localZ = ((chunkZ % REGION_CHUNK_SIZE) + REGION_CHUNK_SIZE) % REGION_CHUNK_SIZE;
  const bitIndex = localZ * REGION_CHUNK_SIZE + localX;
  const wordIndex = bitIndex >>> 5;
  const bitMask = (1 << (bitIndex & 31)) >>> 0;
  return { regionX, regionZ, wordIndex, bitMask };
}

function decodeRegion(encoded: string): Uint32Array {
  const words = new Uint32Array(REGION_WORDS);
  if (encoded.length !== REGION_HEX_LENGTH) {
    return words;
  }
  for (let i = 0; i < REGION_WORDS; i++) {
    const slice = encoded.slice(i * 8, (i + 1) * 8);
    const parsed = Number.parseInt(slice, 16);
    words[i] = Number.isNaN(parsed) ? 0 : parsed >>> 0;
  }
  return words;
}

function encodeRegion(words: Uint32Array): string {
  let out = "";
  for (let i = 0; i < REGION_WORDS; i++) {
    out += (words[i] >>> 0).toString(16).padStart(8, "0");
  }
  return out;
}

function loadRegion(storageKey: string): Uint32Array {
  const cached = regionCache.get(storageKey);
  if (cached) {
    return cached;
  }

  const raw = world.getDynamicProperty(storageKey);
  const words = typeof raw === "string" ? decodeRegion(raw) : new Uint32Array(REGION_WORDS);
  regionCache.set(storageKey, words);
  return words;
}

/**
 * Checks whether a chunk in the given custom dimension has already been generated.
 */
export function isChunkGenerated(dimKey: string, chunkX: number, chunkZ: number): boolean {
  const { regionX, regionZ, wordIndex, bitMask } = getRegionCoords(chunkX, chunkZ);
  const storageKey = `${KEY_PREFIX}${dimKey}:${regionX},${regionZ}`;
  const words = loadRegion(storageKey);
  return (words[wordIndex] & bitMask) !== 0;
}

/**
 * Marks a chunk in the given custom dimension as generated and persists it to world dynamic properties.
 */
export function markChunkGenerated(dimKey: string, chunkX: number, chunkZ: number): void {
  const { regionX, regionZ, wordIndex, bitMask } = getRegionCoords(chunkX, chunkZ);
  const storageKey = `${KEY_PREFIX}${dimKey}:${regionX},${regionZ}`;
  const words = loadRegion(storageKey);
  if ((words[wordIndex] & bitMask) !== 0) {
    return;
  }
  words[wordIndex] = (words[wordIndex] | bitMask) >>> 0;
  world.setDynamicProperty(storageKey, encodeRegion(words));
}
