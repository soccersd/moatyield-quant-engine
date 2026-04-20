'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import type { QuantInput, QuantOutput } from '@/types';
import type * as WasmModule from '@/lib/quant_engine';

export function useQuantEngine() {
  const wasmRef = useRef<typeof WasmModule | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadWasm() {
      try {
        const wasm = await import('@/lib/quant_engine.js');
        await wasm.default({ module_or_path: '/quant_engine_bg.wasm' });  // explicit URL to public/ file
        if (!cancelled) {
          wasmRef.current = wasm;
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load WASM');
          setIsLoading(false);
        }
      }
    }
    loadWasm();
    return () => { cancelled = true; };
  }, []);

  const runStressTest = useCallback(async (input: QuantInput): Promise<QuantOutput | null> => {
    if (!wasmRef.current) return null;
    try {
      const resultJson = wasmRef.current.run_simulation(JSON.stringify(input));
      return JSON.parse(resultJson) as QuantOutput;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Simulation failed');
      return null;
    }
  }, []);

  const calculatePenalty = useCallback(async (input: QuantInput): Promise<QuantOutput | null> => {
    // Same as runStressTest - full simulation includes penalty calc
    return runStressTest(input);
  }, [runStressTest]);

  const calculateIL = useCallback((priceChangePct: number): number | null => {
    if (!wasmRef.current) return null;
    return wasmRef.current.calculate_il_only(priceChangePct);
  }, []);

  return { runStressTest, calculatePenalty, calculateIL, isLoading, error };
}
