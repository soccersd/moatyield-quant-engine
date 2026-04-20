'use client';

import { ConnectButton } from '@rainbow-me/rainbowkit';

export default function ConnectWallet() {
  return (
    <ConnectButton.Custom>
      {({
        account,
        chain,
        openAccountModal,
        openChainModal,
        openConnectModal,
        authenticationStatus,
        mounted,
      }) => {
        const ready = mounted && authenticationStatus !== 'loading';
        const connected = ready && account && chain;

        return (
          <div
            {...(!ready && {
              'aria-hidden': true,
              style: {
                opacity: 0,
                pointerEvents: 'none',
                userSelect: 'none',
              },
            })}
          >
            {(() => {
              if (!connected) {
                return (
                  <button
                    onClick={openConnectModal}
                    className="btn-angular relative group overflow-hidden bg-[#FF3300] text-white px-6 py-2.5 font-mono text-xs uppercase tracking-widest flex items-center gap-2"
                  >
                    <span className="relative z-10 group-hover:text-white transition-colors duration-300">
                      Connect Wallet
                    </span>
                    <div className="hover-layer absolute inset-0 bg-[#0A0A0A] translate-y-[101%] z-0" />
                  </button>
                );
              }

              if (chain.unsupported) {
                return (
                  <button
                    onClick={openChainModal}
                    className="btn-angular relative group overflow-hidden bg-red-600 text-white px-6 py-2.5 font-mono text-xs uppercase tracking-widest"
                  >
                    <span className="relative z-10">Wrong network</span>
                    <div className="hover-layer absolute inset-0 bg-[#0A0A0A] translate-y-[101%] z-0" />
                  </button>
                );
              }

              return (
                <div className="flex items-center gap-2">
                  <button
                    onClick={openChainModal}
                    className="btn-angular relative group overflow-hidden bg-[#111] text-[#F8F8F7] px-4 py-2.5 font-mono text-xs uppercase tracking-widest border border-[#333] flex items-center gap-2 hover:border-[#FF3300]/50 transition-colors"
                  >
                    {chain.hasIcon && (
                      <div
                        style={{
                          background: chain.iconBackground,
                          width: 12,
                          height: 12,
                          borderRadius: 999,
                          overflow: 'hidden',
                          marginRight: 4,
                        }}
                      >
                        {chain.iconUrl && (
                          <img
                            alt={chain.name ?? 'Chain icon'}
                            src={chain.iconUrl}
                            style={{ width: 12, height: 12 }}
                          />
                        )}
                      </div>
                    )}
                    <span className="relative z-10">{chain.name}</span>
                  </button>

                  <button
                    onClick={openAccountModal}
                    className="btn-angular relative group overflow-hidden bg-[#111] text-[#F8F8F7] px-4 py-2.5 font-mono text-xs uppercase tracking-widest border border-[#333] hover:border-[#FF3300]/50 transition-colors"
                  >
                    <span className="relative z-10">{account.displayName}</span>
                  </button>
                </div>
              );
            })()}
          </div>
        );
      }}
    </ConnectButton.Custom>
  );
}
