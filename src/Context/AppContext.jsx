import React, { createContext, useContext, useEffect, useState } from 'react';
import { ICO } from '../Utils/Configs';
import { useAccount, useBalance } from 'wagmi';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [sha_balance, setSHABalance] = useState("0.00"); 
  const [ptcBalance, setPtcBalance] = useState("0.00");
  const [siteSettings, setSiteSettings] = useState(null);
  const { address, isConnected } = useAccount();
  const { data: tokenBalance } = useBalance({
    address,
    token: ICO.TOKEN_CONTRACT,
    watch: true,
    enabled: Boolean(address && isConnected),
  });

  useEffect(() => {
    if (isConnected && tokenBalance?.formatted) {
      const formatted = Number(tokenBalance.formatted);
      const formattedString = Number.isFinite(formatted)
        ? formatted.toFixed(2)
        : "0.00";
      setSHABalance(formattedString);
      setPtcBalance(formattedString);
    } else if (!isConnected) {
      setSHABalance("0.00");
      setPtcBalance("0.00");
    }
  }, [isConnected, tokenBalance]);

  useEffect(() => {
    const fetchSiteSettings = async () => {
      try {
        const res = await fetch(`${ICO.SERVER_URL}/api/admin/settings`);
        const data = await res.json();
        if (data.status) {
          setSiteSettings(data.data);
        }
      } catch (err) {
        console.error("Error fetching site settings:", err);
      }
    };

    fetchSiteSettings();
  }, []);

  return (
    <AppContext.Provider value={{ sha_balance, setSHABalance, ptcBalance, setPtcBalance, siteSettings, setSiteSettings }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
