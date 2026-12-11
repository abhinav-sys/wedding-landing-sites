"use client";

import { createKernelModule } from "@/templates/kernel/createKernelModule";
import { peacockGardenDef } from "@/templates/defs/peacock-garden";

const mod = createKernelModule(peacockGardenDef);
export const id = mod.id;
export const meta = mod.meta;
export const Render = mod.Render;
export const registerMessages = mod.registerMessages;
export default mod;
