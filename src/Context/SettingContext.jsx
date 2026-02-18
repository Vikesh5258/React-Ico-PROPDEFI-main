import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { ICO } from "../Utils/Configs";

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchSettings = async () => {
    try {
      setLoading(true);

      // 🔹 Fetch settings
      const settingsRes = await axios.get(`${ICO.SERVER_URL}/api/admin/settings`);
      let settingsData = null;

      if (settingsRes.data && settingsRes.data.status === true) {
        settingsData = settingsRes.data.data;
      }

      // 🔹 Fetch active sales
      const salesRes = await axios.get(`${ICO.SERVER_URL}/api/admin/getActiveSales`);
      let tokenPrice = null;
      let salesData = [];

      if (salesRes.data && salesRes.data.status === true && Array.isArray(salesRes.data.sales) && salesRes.data.sales.length > 0) {
        const rawSales = salesRes.data.sales;
        const normalizedSales = Array.isArray(rawSales[0]) ? rawSales.flat() : rawSales;

        salesData = Array.isArray(normalizedSales) ? normalizedSales : [];

        if (salesData.length > 0) {
          const activeSale = salesData.find((sale) => sale?.status === "active") || salesData[0];
          tokenPrice = activeSale?.price ?? null;
        }
      }

      console.log("Fetched settings:", settingsData);
      console.log("Fetched sales:", salesData);

      // 🔹 Merge sales + token_price into settings
      if (!settingsData) {
        settingsData = {};
      }

      settingsData = {
        ...settingsData,
        token_price: tokenPrice,
        sales: salesData,
      };

      setSettings(settingsData);
    } catch (err) {
      console.error("Error fetching settings or sales:", err);
      setSettings(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, setSettings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
