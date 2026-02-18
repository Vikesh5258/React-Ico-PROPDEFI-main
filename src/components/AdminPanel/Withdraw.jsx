import React, { useEffect, useMemo, useState } from "react";
import Layout from "./Layouts/Sidebar";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import {
  readContract,
  writeContract,
  waitForTransactionReceipt,
  getBalance,
} from "@wagmi/core";
import { ethers } from "ethers";
import { config } from "../../main";
import { ICO } from "../../Utils/Configs";
import { showErrorToast, showSuccessToast } from "../../Utils/toast";
import axios from "axios";
import { erc20Abi } from "viem";

export default function WithdrawFunds() {
  const { address, isConnected } = useAccount();
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState(null);

  const withdrawAssets = useMemo(
    () => [
      {
        key: "BNB",
        label: "BNB",
        type: "native",
        decimals: 18,
        withdrawLabel: "Withdraw BNB",
      },
      {
        key: "USDT",
        label: "USDT",
        type: "token",
        address: ICO.USDT_CONTRACT,
        decimals: 6,
        withdrawLabel: "Withdraw USDT",
      },
    ],
    []
  );

  const [balances, setBalances] = useState(() =>
    withdrawAssets.reduce((acc, asset) => {
      acc[asset.key] = "0";
      return acc;
    }, {})
  );

  const txs = async () => {
    try {
      const res = await axios.get(
        `${ICO.SERVER_URL}/api/admin/getWithdrawHistory`
      );
      if (res.data.status) {
        setTransactions(res.data.data);
      } else {
        setTransactions([]);
      }
    } catch (err) {
      console.error("Error fetching transactions:", err);
      setTransactions([]);
    }
  };

  const formatBalance = (value) => {
    const parsed = parseFloat(value ?? "0");
    if (Number.isNaN(parsed)) return "0.00";
    return parsed >= 1 ? parsed.toFixed(4) : parsed.toFixed(6);
  };

  const fetchBalances = async () => {
    if (!isConnected) {
      setBalances(() =>
        withdrawAssets.reduce((acc, asset) => {
          acc[asset.key] = "0";
          return acc;
        }, {})
      );
      return;
    }

    try {
      setBalanceLoading(true);

      const balanceEntries = await Promise.all(
        withdrawAssets.map(async (asset) => {
          if (asset.type === "native") {
            const balance = await getBalance(config, {
              address: ICO.ICO_CONTRACT,
            });
            return [asset.key, balance.formatted];
          }

          const tokenBalance = await readContract(config, {
            abi: erc20Abi,
            address: asset.address,
            functionName: "balanceOf",
            args: [ICO.ICO_CONTRACT],
          });

          return [
            asset.key,
            ethers.utils.formatUnits(tokenBalance, asset.decimals),
          ];
        })
      );

      setBalances(Object.fromEntries(balanceEntries));
    } catch (err) {
      console.error("Error fetching balances:", err);
      showErrorToast("Failed to fetch balances");
    } finally {
      setBalanceLoading(false);
    }
  };

  const checkOwner = async () => {
    try {
      const owner = await readContract(config, {
        abi: ICO.ICO_ABI,
        address: ICO.ICO_CONTRACT,
        functionName: "owner",
      });

      setIsOwner(owner.toLowerCase() === address?.toLowerCase());
    } catch (err) {
      console.error("Error fetching owner:", err);
      setIsOwner(false);
    }
  };

  const handleWithdraw = async (asset) => {
    if (!isOwner) {
      showErrorToast("You are not the contract owner");
      return;
    }

    try {
      setLoading(true);
      let txHash;

      const available = parseFloat(balances[asset.key] ?? "0");
      if (available <= 0) {
        showErrorToast(`No ${asset.label} balance in contract`);
        setLoading(false);
        return;
      }

      if (asset.type === "native") {
        txHash = await writeContract(config, {
          abi: ICO.ICO_ABI,
          address: ICO.ICO_CONTRACT,
          functionName: "recoverBNB",
          args: [address],
        });
      } else {
        txHash = await writeContract(config, {
          abi: ICO.ICO_ABI,
          address: ICO.ICO_CONTRACT,
          functionName: "recoverToken",
          args: [asset.address, address],
        });
      }

      // Wait for confirmation
      const receipt = await waitForTransactionReceipt(config, {
        hash: txHash,
        confirmations: 1,
      });

      if (receipt.status !== "success") {
        showErrorToast("Transaction failed");
        setLoading(false);
        return;
      }

      // Log withdraw on backend
      await axios.get(`${ICO.SERVER_URL}/api/admin/logWithdraw`, {
        params: {
          coin: asset.label,
          amount: balances[asset.key], // full balance
          to: address.toString(),
          txHash: receipt.transactionHash,
        },
      });

      showSuccessToast(`${asset.label} withdrawn successfully`);
      setSelectedAsset(null);
      txs();
      fetchBalances();
    } catch (err) {
      console.error("Withdraw error:", err);
      showErrorToast("Withdraw failed");
    } finally {
      setLoading(false);
    }
  };

  const handleWithdrawClick = (asset) => {
    setSelectedAsset(asset);
    handleWithdraw(asset);
  };

  useEffect(() => {
    if (isConnected) {
      checkOwner();
      fetchBalances();
      if (!isOwner) showErrorToast("Please connect to Owner Wallet");
    }
    txs();
  }, [isConnected, address]);

  const isDisabled = !isOwner || loading || !isConnected || balanceLoading;

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold">Admin Wallet</h2>
          <div className="glow-style rounded-lg px-4 py-2">
            <ConnectButton />
          </div>
        </div>

        {/* Wallet Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {withdrawAssets.map((asset) => (
            <div
              key={asset.key}
              className="glow-style shadow rounded-xl p-6"
            >
              <h3 className="text-lg font-semibold">{asset.label}</h3>
              <p className="text-white">
                Balance: {formatBalance(balances[asset.key])} {asset.label}
              </p>

              <button
                onClick={() => handleWithdrawClick(asset)}
                disabled={isDisabled}
                className={`mt-4 px-4 py-2 rounded text-white ${isDisabled
                  ? "bg-[#53A5A7]/50 cursor-not-allowed"
                  : "bg-[#53A5A7] hover:bg-[#53A5A7]/90"
                  }`}
              >
                {loading && selectedAsset?.key === asset.key
                  ? "Processing..."
                  : asset.withdrawLabel}
              </button>
            </div>
          ))}
        </div>

        {/* Withdraw History */}
        <div className="glow-style text-white shadow-lg rounded-2xl p-6">
          <h2 className="text-xl font-semibold mb-6">Withdraw History</h2>

          <div className="glow-style overflow-x-auto rounded-xl p-4">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-white text-sm uppercase tracking-wide">
                  <th className="px-4 py-3 text-left">S.No</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Withdraw type</th>
                  <th className="px-4 py-3 text-left">Wallet</th>
                  <th className="px-4 py-3 text-left">Amount</th>
                  <th className="px-4 py-3 text-left">Hash</th>
                </tr>
              </thead>

              <tbody>
                {transactions && transactions.length > 0 ? (
                  transactions.map((tx) => (
                    <tr key={tx.id} className="bg-[#040203] hover:bg-[#040203]/80 transition">
                      <td className="px-4 py-3">{tx.id}</td>
                      <td className="px-4 py-3 text-white">
                        {tx.created_at}
                      </td>
                      <td className="px-4 py-3 font-medium text-white">
                        {tx.coin}
                      </td>
                      <td className="px-4 py-3">{tx.to_address}</td>
                      <td className="px-4 py-3 font-mono text-white">
                        {tx.amount}
                      </td>
                      <td className="px-4 py-3">
                        <a
                          href={`https://testnet.bscscan.com/tx/${tx.tx_hash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-1 text-xs rounded bg-[#53A5A7]/20 text-[#53A5A7] font-mono hover:bg-[#53A5A7]/30"
                        >
                          {tx.tx_hash.substring(0, 10)}...
                        </a>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-4 py-6 text-center text-gray-400 italic"
                    >
                      No records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
