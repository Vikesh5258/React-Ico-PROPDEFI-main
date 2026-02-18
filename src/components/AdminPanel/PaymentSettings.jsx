import { useEffect, useState } from "react";
import Layout from "./Layouts/Sidebar";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { readContract, waitForTransactionReceipt, writeContract } from "@wagmi/core";
import { useAccount } from "wagmi";
import { ethers } from "ethers";
import { config } from "../../main";
import { ICO } from "../../Utils/Configs";
import { showErrorToast, showSuccessToast } from "../../Utils/toast";
import axios from "axios";
import { getTokenSymbol } from "../../Utils/tokenUtils";

export default function PaymentSettings() {
  const { address, isConnected } = useAccount();
  const [currentRate, setCurrentRate] = useState("Loading...");
  const [newRate, setNewRate] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [checkingOwner, setCheckingOwner] = useState(false);
  const [ownerError, setOwnerError] = useState("");
  const [tokenSymbol, setTokenSymbol] = useState("SHA");
  const tokenDecimals = ICO.TOKEN_DECIMALS ?? 18;
  const fetchRate = async () => {
    try {
      const rate = await readContract(config, {
        abi: ICO.ICO_ABI,
        address: ICO.ICO_CONTRACT,
        functionName: "tokenAmountPerUSD",
      });

      const formattedRate = ethers.utils.formatUnits(
        rate?.toString ? rate.toString() : rate,
        tokenDecimals
      );

      setCurrentRate(formattedRate);

      const rateForApi = parseFloat(formattedRate);
      if (!Number.isNaN(rateForApi)) {
        try {
          await axios.get(
            `${ICO.SERVER_URL}/api/admin/updateTokenPrice?price=${rateForApi}`
          );
        } catch (syncErr) {
          console.error("Failed to sync price with backend:", syncErr?.response?.data ?? syncErr);
        }
      }
    } catch (err) {
      console.error("Error fetching rate:", err);
      setCurrentRate("Error");
    }
  };

  const checkOwner = async () => {
    try {
      if (!address) return;

      setCheckingOwner(true);
      setOwnerError(""); // reset previous error

      const owner = await readContract(config, {
        abi: ICO.ICO_ABI,
        address: ICO.ICO_CONTRACT,
        functionName: "owner",
      });

      if (owner.toLowerCase() === address.toLowerCase()) {
        setIsOwner(true);
        setOwnerError(""); // hide error if correct
      } else {
        setIsOwner(false);
        setOwnerError("You are not the contract owner.");
      }
    } catch (err) {
      console.error("Error fetching owner:", err);
      setIsOwner(false);
      setOwnerError("Failed to check ownership.");
    } finally {
      setCheckingOwner(false);
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isOwner) {
      showErrorToast("You are not the contract owner ");
      return;
    }
    const trimmedRate = newRate.trim();
    if (!trimmedRate || Number(trimmedRate) <= 0 || Number.isNaN(Number(trimmedRate))) {
      showErrorToast("Please enter a valid rate ");
      return;
    }

    try {
      setLoading(true);
      let txHash = await writeContract(config, {
        abi: ICO.ICO_ABI,
        address: ICO.ICO_CONTRACT,
        functionName: "setTokenPricePerUSD",
        args: [ethers.utils.parseUnits(trimmedRate, tokenDecimals)],
      });
      console.log("Tx sent:", txHash);
      txHash = await waitForTransactionReceipt(config, {
        hash: txHash,
        confirmations: 1,
      });
      if (txHash.status === 'reverted') {
        showErrorToast("Transaction Failed ");
        setLoading(false);
        return;
      }
      else if (txHash.status === 'success') {
        await axios
          .get(`${ICO.SERVER_URL}/api/admin/updateTokenPrice?price=${trimmedRate}`)
          .then((res) => {
            if (res.data.status == true) {
              showSuccessToast("Price Updated ");
              setNewRate("");
            } else {
              showErrorToast("Failed to Update Price");

            }
          })
      } else {
        showErrorToast("Transaction Failed ");
      }
      fetchRate();
    } catch (err) {
      console.error("Error setting rate:", err);
      showErrorToast("Error updating rate ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRate();
    if (isConnected && address) {
      checkOwner();
    }

    // Fetch settings for token symbol
    const fetchSettings = async () => {
      try {
        const settingsRes = await axios.get(`${ICO.SERVER_URL}/api/admin/settings`);
        if (settingsRes.data && settingsRes.data.status === true) {
          setTokenSymbol(settingsRes.data.data?.token_symbol || "SHA");
        }
      } catch (err) {
        console.error("Error fetching settings:", err);
        setTokenSymbol("SHA");
      }
    };
    fetchSettings();

    // Refresh settings every 10 seconds to pick up changes
    const settingsInterval = setInterval(fetchSettings, 10000);

    return () => clearInterval(settingsInterval);
  }, [isConnected, address]);

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Page Header */}
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-white">
            PAYMENT SETTINGS
          </h2>

          <div className="glow-style rounded-lg px-4 py-2">
            <ConnectButton />
          </div>
        </div>

        {/* Card */}
        <div className="glow-style border border-white/10 rounded-md shadow p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Current Rate */}
            <div className="flex items-center gap-2 text-white dark:text-white">
              <span className="font-medium">Current Tokens per USD:</span>
              <span className="text-[#53A5A7] font-semibold">{currentRate != 'Loading...' && currentRate != 'Error' ? currentRate + ' ' + tokenSymbol : 'Checking Price....'}</span>
            </div>
            <div>
              <label className="block text-white dark:text-white text-sm mb-1">
                Tokens per USD
              </label>
              <input
                type="text"
                value={newRate}
                onChange={(e) => setNewRate(e.target.value)}
                placeholder="Enter new rate"
                className="w-full border border-white/10 rounded-md px-3 py-2 focus:ring-2 focus:ring-sky-500 focus:outline-none bg-[#040203] text-white"
                disabled={!isOwner || loading || !isConnected || !address}
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || !isOwner || !isConnected || !address || checkingOwner}
              className={`px-4 py-2 rounded-md transition ${isOwner || !loading || isConnected || address || !checkingOwner
                ? "bg-[#53A5A7] hover:bg-[#53A5A7]/90 text-white"
                : "bg-gray-400 text-gray-200 cursor-not-allowed"
                }`}
            >
              {loading ? "Updating..." : "Set Token Price"}
            </button>

            {checkingOwner && (
              <p className="text-[#53A5A7] text-sm mt-2">Checking ownership...</p>
            )}
            {ownerError && !checkingOwner && (
              <p className="text-red-500 text-sm mt-2">{ownerError}</p>
            )}
          </form>
        </div>
      </div>
    </Layout>
  );
}
