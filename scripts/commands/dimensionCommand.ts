import {
  CommandPermissionLevel,
  CustomCommandParamType,
  CustomCommandStatus,
  Player,
  system,
  type CustomCommand,
  type CustomCommandOrigin,
  type CustomCommandResult,
} from "@minecraft/server";
import { CUSTOM_DIMENSIONS, OVERWORLD_KEY } from "../dimensions/registry";
import { openDimensionMenu, teleportToDimensionByKey } from "../dimensions/travel";

const DIMENSION_ENUM_NAME = "various_dim:dimension_key";

/**
 * Registers the /various_dim:dim custom command and dimension key enum during startup.
 */
export function registerDimensionCommands(): void {
  system.beforeEvents.startup.subscribe((init) => {
    const registry = init.customCommandRegistry;

    registry.registerEnum(DIMENSION_ENUM_NAME, [OVERWORLD_KEY, ...CUSTOM_DIMENSIONS.map((dim) => dim.key)]);

    const dimCommand: CustomCommand = {
      name: "various_dim:dim",
      description: "ディメンション移動メニューを開く、または指定したディメンションへ移動します",
      permissionLevel: CommandPermissionLevel.Any,
      cheatsRequired: false,
      optionalParameters: [
        {
          name: DIMENSION_ENUM_NAME,
          type: CustomCommandParamType.Enum,
        },
      ],
    };

    registry.registerCommand(dimCommand, (origin: CustomCommandOrigin, ...args: unknown[]): CustomCommandResult => {
      const executor = origin.sourceEntity ?? origin.initiator;
      if (!(executor instanceof Player)) {
        return {
          status: CustomCommandStatus.Failure,
          message: "プレイヤーのみ実行できます。",
        };
      }

      const targetKey = typeof args[0] === "string" ? args[0] : undefined;
      system.run(() => {
        if (!executor.isValid) {
          return;
        }
        if (targetKey) {
          teleportToDimensionByKey(executor, targetKey);
        } else {
          openDimensionMenu(executor);
        }
      });

      return {
        status: CustomCommandStatus.Success,
      };
    });
  });
}
