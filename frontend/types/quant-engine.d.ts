declare module 'quant-engine' {
  export default function init(module_or_path?: string | RequestInfo | URL): Promise<void>;
  export function run_simulation(input_json: string): string;
  export function calculate_il_only(price_change_pct: number): number;
}
