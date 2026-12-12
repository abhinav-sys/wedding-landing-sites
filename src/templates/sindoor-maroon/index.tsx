"use client";

import { createKernelModule } from "@/templates/kernel/createKernelModule";
import { sindoorMaroonDef } from "@/templates/defs/sindoor-maroon";

const mod = createKernelModule(sindoorMaroonDef);
export const id = mod.id;
export const meta = mod.meta;
export const Render = mod.Render;
export const registerMessages = mod.registerMessages;
export default mod;
