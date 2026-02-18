import { useSettings } from "../Context/SettingContext";

/**
 * Hook to get the current token symbol from settings
 * @returns {string} Token symbol (e.g., "SHA", "PPDF", etc.)
 */
export const useTokenSymbol = () => {
  const { settings } = useSettings();
  
  // Return token symbol from settings, fallback to "SHA"
  return settings?.token_symbol || "PPDF";
};

/**
 * Format amount with token symbol
 * @param {number|string} amount - The amount to format
 * @param {string} symbol - Optional token symbol override
 * @returns {string} Formatted amount with symbol (e.g., "1,234.56 SHA")
 */
export const formatWithTokenSymbol = (amount, symbol = null) => {
  const tokenSymbol = symbol || "PPDF";
  if (amount === null || amount === undefined || amount === "") {
    return `0.00 ${tokenSymbol}`;
  }
  
  const numAmount = parseFloat(amount);
  if (isNaN(numAmount)) {
    return `0.00 ${tokenSymbol}`;
  }
  
  const formattedAmount = numAmount.toLocaleString('en-US', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  });
  
  return `${formattedAmount} ${tokenSymbol}`;
};

/**
 * Get token symbol for use in components
 * @param {object} settings - Settings object
 * @returns {string} Token symbol
 */
export const getTokenSymbol = (settings) => {
  return settings?.token_symbol || "PPDF";
};
