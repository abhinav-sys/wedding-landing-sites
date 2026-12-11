"use client";

import { createKernelModule } from "@/templates/kernel/createKernelModule";
import { rajasthaniPalaceDef } from "@/templates/defs/rajasthani-palace";

const mod = createKernelModule(rajasthaniPalaceDef);
export const id = mod.id;
export const meta = mod.meta;
export const Render = mod.Render;
export const registerMessages = mod.registerMessages;
export default mod;
