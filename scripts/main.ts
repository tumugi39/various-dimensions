import { registerDimensionCommands } from "./commands/dimensionCommand";
import { startDimensionGeneratorLoop } from "./dimensions/generatorLoop";
import { startSafeLandingLoop } from "./dimensions/travel";

registerDimensionCommands();
startDimensionGeneratorLoop();
startSafeLandingLoop();
