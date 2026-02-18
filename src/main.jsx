
import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { BrowserRouter as Router } from 'react-router-dom';
import { AppProvider } from './Context/AppContext.jsx'
import { ThemeProvider } from './components/ThemeContext.jsx';
import { Toaster } from 'react-hot-toast';
import '@rainbow-me/rainbowkit/styles.css';
import {
  getDefaultConfig,
  RainbowKitProvider,
  midnightTheme,
  lightTheme,
  darkTheme
} from '@rainbow-me/rainbowkit';
import {
  WagmiProvider,
  useChainId,
  useSwitchChain,
  useAccount
} from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { bscTestnet } from 'wagmi/chains';
import { SettingsProvider } from './Context/SettingContext.jsx';

const customTheme = lightTheme({
  accentColor: '#53A5A7',
  accentColorForeground: 'white',
  borderRadius: 'large',
  overlayBlur: 'large',
  fontStack: 'inherit',
});

const NetworkChecker = () => {


  const chainId = useChainId();
  const { switchChain } = useSwitchChain();

  useEffect(() => {
    if (chainId !== 97 && switchChain) {
      switchChain({ chainId: 97 });
    }
  }, [chainId, switchChain]);

  return null;
};

const TrustWalletWarning = () => {
  const { connector } = useAccount();
  const [visible, setVisible] = useState(true);

  const isTrustWallet = connector?.name?.toLowerCase?.().includes('trust');

  if (!isTrustWallet || !visible) return null;

  return (
    <div style={{
      padding: 12,
      backgroundColor: '#ffcc00',
      borderRadius: 8,
      margin: '12px 0',
      position: 'relative'
    }}>
      Trust Wallet has limited support for Testnets. Please switch to MetaMask or another supported wallet for accurate display and transactions.
      <button
        onClick={() => setVisible(false)}
        style={{
          position: 'absolute',
          top: 8,
          right: 10,
          background: 'none',
          border: 'none',
          fontWeight: 'bold',
          fontSize: '16px',
          cursor: 'pointer',
          color: '#333',
        }}
        aria-label="Close warning"
      >
        ×
      </button>
    </div>
  );
};
const client = new QueryClient();

export const config = getDefaultConfig({
  appName: 'PeopleTrust - ICO Dashboard for OnRamp Token Purchase',
  projectId: 'bc375bedd339481c19a1e23cac3fd380', // WalletConnect ID
  chains: [bscTestnet],
  ssr: true,
});


ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Router>
      <ThemeProvider>
        <Toaster position="bottom-center"
          toastOptions={{
            duration: 2000,
          }}
        />
        <WagmiProvider config={config}>
          <QueryClientProvider client={client}>
            <RainbowKitProvider coolMode showRecentTransactions={true} theme={customTheme} modalSize="compact" locale="en-US"
              appInfo={{
                appName: 'People Trust - ICO',
                learnMoreUrl: 'https://buy.peopletrust.io',
              }}
            >
              <NetworkChecker />
              <TrustWalletWarning />
              <AppProvider>
                <SettingsProvider>
                  <App />
                </SettingsProvider>
              </AppProvider>
            </RainbowKitProvider>
          </QueryClientProvider>
        </WagmiProvider>
      </ThemeProvider>
    </Router>
  </React.StrictMode>
);
