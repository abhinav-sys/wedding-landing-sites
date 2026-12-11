"use client";

import { createKernelModule } from "@/templates/kernel/createKernelModule";
import { minimalFloralDef } from "@/templates/defs/minimal-floral";

const mod = createKernelModule(minimalFloralDef);
export const id = mod.id;
export const meta = mod.meta;
export const Render = mod.Render;
export const registerMessages = mod.registerMessages;
export default mod;
