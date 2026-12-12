"use client";

import { createKernelModule } from "@/templates/kernel/createKernelModule";
import { lotusPondDef } from "@/templates/defs/lotus-pond";

const mod = createKernelModule(lotusPondDef);
export const id = mod.id;
export const meta = mod.meta;
export const Render = mod.Render;
export const registerMessages = mod.registerMessages;
export default mod;
