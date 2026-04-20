import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "MoatYield Quant-Engine",
  description: "Real-time DeFi profitability calculator for Moat LP positions",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased dark scroll-smooth"
    >
      <body className="min-h-full flex flex-col bg-[#0A0A0A] text-[#F8F8F7] font-sans antialiased relative overflow-x-hidden selection:bg-[#FF3300] selection:text-white">
        {/* Noise overlay */}
        <div className="pointer-events-none fixed inset-0 z-[100] mix-blend-multiply opacity-[0.04] bg-noise" />
        
        {/* Vertical border lines */}
        <div className="pointer-events-none fixed inset-y-0 left-0 w-px bg-white/5 z-[90] ml-6 lg:ml-12" />
        <div className="pointer-events-none fixed inset-y-0 right-0 w-px bg-white/5 z-[90] mr-6 lg:mr-12" />
        
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
