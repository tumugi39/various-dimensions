import { system, world, type Dimension, type Player, type Vector3 } from "@minecraft/server";
import { ActionFormData, FormCancelationReason } from "@minecraft/server-ui";
import { tryGenerateChunk } from "./generatorLoop";
import { CUSTOM_DIMENSIONS, OVERWORLD_ID, OVERWORLD_KEY, getDimensionByKey, getDimensionDisplayName } from "./registry";
import type { CustomDimensionDefinition } from "./types";

interface PendingLanding {
  readonly player: Player;
  readonly def: CustomDimensionDefinition;
  readonly targetDim: Dimension;
  readonly targetLocation: Vector3;
  ticksLeft: number;
}

const OVERWORLD_RETURN_POS_KEY = "vd:overworld_pos";
const SAFE_LANDING_TIMEOUT_TICKS = 100;
const pendingSafeLandings = new Map<string, PendingLanding>();

function isVector3(value: unknown): value is Vector3 {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as Vector3).x === "number" &&
    typeof (value as Vector3).y === "number" &&
    typeof (value as Vector3).z === "number"
  );
}

function getOverworldReturnLocation(): Vector3 {
  const spawn = world.getDefaultSpawnLocation();
  if (spawn.y < -64 || spawn.y > 320) {
    return { x: spawn.x, y: 64, z: spawn.z };
  }
  return spawn;
}

function teleportToOverworld(player: Player): void {
  pendingSafeLandings.delete(player.id);

  const savedPos = player.getDynamicProperty(OVERWORLD_RETURN_POS_KEY);
  const destination = isVector3(savedPos) ? savedPos : getOverworldReturnLocation();
  const overworld = world.getDimension(OVERWORLD_ID);

  player.teleport(destination, { dimension: overworld });
  player.sendMessage(`§a${getDimensionDisplayName(OVERWORLD_ID)}§r に移動しました。`);
}

function teleportToCustomDimension(player: Player, def: CustomDimensionDefinition): void {
  if (player.dimension.id === OVERWORLD_ID) {
    player.setDynamicProperty(OVERWORLD_RETURN_POS_KEY, player.location);
  }

  let targetDim: Dimension;
  try {
    targetDim = world.getDimension(def.id);
  } catch {
    player.sendMessage(`§cディメンション「${def.displayName}」(${def.id}) を読み込めませんでした。`);
    return;
  }

  const targetLocation = def.spawnLocation;
  player.teleport(targetLocation, { dimension: targetDim });
  player.addEffect("slow_falling", 40, { showParticles: false });

  pendingSafeLandings.set(player.id, {
    player,
    def,
    targetDim,
    targetLocation,
    ticksLeft: SAFE_LANDING_TIMEOUT_TICKS,
  });
}

/**
 * Teleports a player to either the Overworld or one of the registered custom dimensions by short key.
 */
export function teleportToDimensionByKey(player: Player, key: string): boolean {
  if (key === OVERWORLD_KEY) {
    teleportToOverworld(player);
    return true;
  }

  const def = getDimensionByKey(key);
  if (!def) {
    player.sendMessage(`§c不明なディメンションキーです: ${key}`);
    return false;
  }

  teleportToCustomDimension(player, def);
  return true;
}

/**
 * Opens an interactive UI menu allowing the player to choose a destination dimension.
 */
export function openDimensionMenu(player: Player): void {
  const form = new ActionFormData()
    .title("ディメンション移動")
    .body(`現在地: §b${getDimensionDisplayName(player.dimension.id)}§r\n移動先のディメンションを選択してください。`);

  const keys: string[] = [OVERWORLD_KEY];
  const isInOverworld = player.dimension.id === OVERWORLD_ID;
  form.button(`${getDimensionDisplayName(OVERWORLD_ID)}${isInOverworld ? " §7(現在地)" : ""}\n§8元の世界へ戻る`);

  for (const dim of CUSTOM_DIMENSIONS) {
    keys.push(dim.key);
    const isCurrent = player.dimension.id === dim.id;
    form.button(`${dim.displayName}${isCurrent ? " §7(現在地)" : ""}\n§8${dim.description}`);
  }

  const showFormWhenReady = (attempt = 0): void => {
    if (!player.isValid) {
      return;
    }

    void form.show(player).then((response) => {
      if (response.canceled && response.cancelationReason === FormCancelationReason.UserBusy && attempt < 20) {
        system.runTimeout(() => showFormWhenReady(attempt + 1), 5);
        return;
      }
      if (response.canceled || response.selection === undefined) {
        return;
      }
      const selectedKey = keys[response.selection];
      if (selectedKey) {
        teleportToDimensionByKey(player, selectedKey);
      }
    });
  };

  showFormWhenReady();
}

/**
 * Starts the tick loop that waits for the destination spawn chunk to load and lands players safely.
 */
export function startSafeLandingLoop(): void {
  system.runInterval(() => {
    for (const [playerId, entry] of pendingSafeLandings) {
      const { player, def, targetDim, targetLocation } = entry;
      if (!player.isValid) {
        pendingSafeLandings.delete(playerId);
        continue;
      }

      const cx = Math.floor(targetLocation.x / 16);
      const cz = Math.floor(targetLocation.z / 16);

      if (tryGenerateChunk(def, targetDim, cx, cz)) {
        for (let dx = -1; dx <= 1; dx++) {
          for (let dz = -1; dz <= 1; dz++) {
            if (dx !== 0 || dz !== 0) {
              tryGenerateChunk(def, targetDim, cx + dx, cz + dz);
            }
          }
        }

        player.teleport(targetLocation, { dimension: targetDim });
        player.sendMessage(`§a${def.displayName}§r に移動しました。`);
        pendingSafeLandings.delete(playerId);
        continue;
      }

      entry.ticksLeft--;
      if (entry.ticksLeft > 0) {
        player.teleport(targetLocation, { dimension: targetDim });
      } else {
        player.sendMessage(`§e${def.displayName} の足場生成に時間がかかっています。周囲の読み込みをお待ちください。`);
        pendingSafeLandings.delete(playerId);
      }
    }
  }, 1);
}
