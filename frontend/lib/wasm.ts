import type { QuantInput, QuantOutput } from '@/types';
import type * as WasmModule from './quant_engine';

let wasmModule: typeof WasmModule | null = null;

export async function initWasm(): Promise<typeof WasmModule> {
  if (wasmModule) return wasmModule;
  
  const wasm = await import('./quant_engine.js');
  await wasm.default({ module_or_path: '/quant_engine_bg.wasm' });  // explicit URL to public/ file
  wasmModule = wasm;
  return wasm;
}

export async function runStressTest(input: QuantInput): Promise<QuantOutput> {
  const wasm = await initWasm();
  const resultJson = wasm.run_simulation(JSON.stringify(input));
  return JSON.parse(resultJson) as QuantOutput;
}

export async function calculateIL(priceChangePct: number): Promise<number> {
  const wasm = await initWasm();
  return wasm.calculate_il_only(priceChangePct);
}
