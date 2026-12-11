"use client";

import { createKernelModule } from "@/templates/kernel/createKernelModule";
import { mughalMarbleDef } from "@/templates/defs/mughal-marble";

const mod = createKernelModule(mughalMarbleDef);
export const id = mod.id;
export const meta = mod.meta;
export const Render = mod.Render;
export const registerMessages = mod.registerMessages;
export default mod;
