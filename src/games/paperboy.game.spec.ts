import { paperboy } from "./paperboy.game.ts";
import { gameSourceGraph } from "./test-support.ts";

gameSourceGraph(paperboy.target);
console.log('paperboy.game.spec: source machine graph passed');
