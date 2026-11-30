import type { ReactElement } from "react";
import type { WorksheetType } from "../types";
import type { Engine, EngineProps } from "./common";
import { konzentrationEngine } from "./konzentration";
import { labyrinthEngine } from "./labyrinth";
import { musterEngine } from "./muster";
import { nachfahrenEngine } from "./nachfahren";
import { punkteEngine } from "./punkte";
import { schneidenEngine } from "./schneiden";
import { schwungEngine } from "./schwung";
import { spiegelEngine } from "./spiegel";
import { wahrnehmungEngine } from "./wahrnehmung";

export const ENGINES: Record<WorksheetType, Engine> = {
  schwung: schwungEngine,
  nachfahren: nachfahrenEngine,
  labyrinth: labyrinthEngine,
  punkte: punkteEngine,
  muster: musterEngine,
  spiegel: spiegelEngine,
  schneiden: schneidenEngine,
  wahrnehmung: wahrnehmungEngine,
  konzentration: konzentrationEngine,
};

/** Rendert den Inhaltsbereich eines Arbeitsblatts als SVG-Gruppe (deterministisch). */
export function renderEngine(props: EngineProps): ReactElement {
  const engine = ENGINES[props.options.type] ?? schwungEngine;
  return engine(props);
}

export { fontFamilyFor, makePalette } from "./common";
export type { Area, Engine, EngineProps, Palette, Pt } from "./common";
