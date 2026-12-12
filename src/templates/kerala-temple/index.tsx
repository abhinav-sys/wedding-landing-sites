"use client";

import { createKernelModule } from "@/templates/kernel/createKernelModule";
import { keralaTempleDef } from "@/templates/defs/kerala-temple";

const mod = createKernelModule(keralaTempleDef);
export const id = mod.id;
export const meta = mod.meta;
export const Render = mod.Render;
export const registerMessages = mod.registerMessages;
export default mod;
