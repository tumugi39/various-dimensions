import { createFlatLayerGenerator } from "./generators/flatGenerator";
import type { CustomDimensionDefinition } from "./types";

export const OVERWORLD_KEY = "overworld";
export const OVERWORLD_ID = "minecraft:overworld";

const VANILLA_DISPLAY_NAMES: Readonly<Record<string, string>> = {
  [OVERWORLD_ID]: "オーバーワールド",
  "minecraft:nether": "ネザー",
  "minecraft:the_end": "ジ・エンド",
};

/**
 * Registry of all custom dimensions provided by this add-on.
 * Add new dimensions here after defining their JSON under behavior_packs/.../dimensions/.
 */
export const CUSTOM_DIMENSIONS: readonly CustomDimensionDefinition[] = [
  {
    key: "superflat",
    id: "various_dim:superflat",
    displayName: "スーパーフラット",
    description: "草原が広がる平坦なディメンション",
    spawnLocation: { x: 0.5, y: -60, z: 0.5 },
    chunkRadius: 4,
    generateChunk: createFlatLayerGenerator([
      { minY: -64, maxY: -64, blockId: "minecraft:bedrock" },
      { minY: -63, maxY: -62, blockId: "minecraft:dirt" },
      { minY: -61, maxY: -61, blockId: "minecraft:grass_block" },
    ]),
  },
];

const dimensionsById = new Map<string, CustomDimensionDefinition>(CUSTOM_DIMENSIONS.map((dim) => [dim.id, dim]));

const dimensionsByKey = new Map<string, CustomDimensionDefinition>(CUSTOM_DIMENSIONS.map((dim) => [dim.key, dim]));

/**
 * Looks up a custom dimension definition by its full namespaced identifier (e.g. "various_dim:superflat").
 */
export function getDimensionById(id: string): CustomDimensionDefinition | undefined {
  return dimensionsById.get(id);
}

/**
 * Looks up a custom dimension definition by its short command key (e.g. "superflat").
 */
export function getDimensionByKey(key: string): CustomDimensionDefinition | undefined {
  return dimensionsByKey.get(key);
}

/**
 * Returns a localized display name for any vanilla or custom dimension identifier.
 */
export function getDimensionDisplayName(dimensionId: string): string {
  const custom = dimensionsById.get(dimensionId);
  if (custom) {
    return custom.displayName;
  }
  return VANILLA_DISPLAY_NAMES[dimensionId] ?? dimensionId;
}
