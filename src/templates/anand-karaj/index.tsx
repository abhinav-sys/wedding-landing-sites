"use client";

import { createKernelModule } from "@/templates/kernel/createKernelModule";
import { anandKarajDef } from "@/templates/defs/anand-karaj";

const mod = createKernelModule(anandKarajDef);
export const id = mod.id;
export const meta = mod.meta;
export const Render = mod.Render;
export const registerMessages = mod.registerMessages;
export default mod;
