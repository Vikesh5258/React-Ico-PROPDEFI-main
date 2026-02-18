import axios from "axios";
import { Users, Receipt, CheckCircle, XCircle, Lock, Gift } from "lucide-react";
import React, { useMemo, useState, useEffect } from "react";
import { ethers } from "ethers";
import { ICO } from "../../Utils/Configs";

export default function AdminDashboard() {
  const [statss, setStatss] = React.useState([]);
  const [transactions, settransactions] = React.useState([]);
  const [tokenSymbol, setTokenSymbol] = useState("ST");
  const [settings, setSettings] = useState({});
  useEffect(() => {
    const fetchStats = async () => {
      await axios.get(`${ICO.SERVER_URL}/api/admin/dashboard`).then((res) => {
        if (res.data.status) {
          setStatss(res.data.stats);
        }
        settransactions(res.data.lastTransactions)

      });
    };

    const fetchSettings = async () => {
      try {
        const settingsRes = await axios.get(`${ICO.SERVER_URL}/api/admin/settings`);
        if (settingsRes.data && settingsRes.data.status === true) {
          setSettings(settingsRes.data.data);
          // Use token symbol from database settings
          setTokenSymbol(settingsRes.data.data?.token_symbol || "ST");
        }
      } catch (err) {
        console.error("Error fetching settings:", err);
        // Fallback to ST if settings fail
        setTokenSymbol("ST");
      }
    };

    fetchStats();
    fetchSettings();
    fetchTokenData();

    const interval = setInterval(fetchTokenData, 10000);
    const settingsInterval = setInterval(fetchSettings, 10000);
    return () => {
      clearInterval(interval);
      clearInterval(settingsInterval);
    };
  }, []);

  const [lockedTokens, setLockedTokens] = useState("0.00");
  const [referralTokens, setReferralTokens] = useState("0.00");
  const [stakingTokens, setStakingTokens] = useState("0.00");
  const [lockedTokensRaw, setLockedTokensRaw] = useState("0");
  const [totalSupplyRaw, setTotalSupplyRaw] = useState("0");
  const [totalSupplyFormatted, setTotalSupplyFormatted] = useState("0.00");

  // Contract addresses
  const tokenContractAddress = ICO.TOKEN_CONTRACT;
  const referralContractAddress = ICO.REFERRAL_CONTRACT;
  const stakingContractAddress = ICO.STAKING_CONTRACT;
  const icoContractAddress = ICO.ICO_CONTRACT;
  const tokenDecimals = ICO.TOKEN_DECIMALS ?? 18;

  const tokenAbi = [
    "function balanceOf(address) view returns (uint256)",
    "function allowance(address owner, address spender) view returns (uint256)",
    "function totalSupply() view returns (uint256)",
  ];

  const fetchTokenData = async () => {
    try {
      const provider = new ethers.providers.JsonRpcProvider("https://data-seed-prebsc-1-s1.binance.org:8545");
      const tokenContract = new ethers.Contract(tokenContractAddress, tokenAbi, provider);

      const [icoBalance, referralBalance, stakedBalance, totalSupplyValue] = await Promise.all([
        tokenContract.balanceOf(icoContractAddress).catch((err) => {
          console.error("ICO balance error:", err);
          return ethers.constants.Zero;
        }),
        tokenContract.balanceOf(referralContractAddress).catch((err) => {
          console.error("Referral balance error:", err);
          return ethers.constants.Zero;
        }),
        tokenContract.balanceOf(stakingContractAddress).catch((err) => {
          console.error("Staking balance error:", err);
          return ethers.constants.Zero;
        }),
        tokenContract.totalSupply().catch((err) => {
          console.error("Total supply error:", err);
          return ethers.constants.Zero;
        }),
      ]);

      const lockedValue = Number(ethers.utils.formatUnits(icoBalance, tokenDecimals));
      const referralValue = Number(ethers.utils.formatUnits(referralBalance, tokenDecimals));
      const stakingValue = Number(ethers.utils.formatUnits(stakedBalance, tokenDecimals));
      const totalSupplyNumber = Number(ethers.utils.formatUnits(totalSupplyValue, tokenDecimals));

      setLockedTokens(lockedValue.toFixed(2));
      setLockedTokensRaw(icoBalance?.toString() || "0");
      setReferralTokens(referralValue.toFixed(2));
      setStakingTokens(stakingValue.toFixed(2));
      setTotalSupplyRaw(totalSupplyValue?.toString() || "0");
      setTotalSupplyFormatted(totalSupplyNumber.toString());
    } catch (err) {
      console.error("Error fetching contract data:", err);
      setLockedTokens("0.00");
      setLockedTokensRaw("0");
      setReferralTokens("0.00");
      setStakingTokens("0.00");
      setTotalSupplyRaw("0");
      setTotalSupplyFormatted("0.00");
    }
  };

  const lockedTokensNumber = useMemo(() => {
    try {
      return parseFloat(ethers.utils.formatUnits(lockedTokensRaw || 0, tokenDecimals)) || 0;
    } catch (err) {
      console.error("Locked tokens format error:", err);
      return 0;
    }
  }, [lockedTokensRaw, tokenDecimals]);

  const totalSupplyNumber = useMemo(() => {
    const parsed = parseFloat(totalSupplyFormatted || "0");
    return Number.isFinite(parsed) ? parsed : 0;
  }, [totalSupplyFormatted]);

  const progressPercentage = useMemo(() => {
    if (totalSupplyNumber <= 0) return 0;
    return Math.min((lockedTokensNumber / totalSupplyNumber) * 100, 100);
  }, [lockedTokensNumber, totalSupplyNumber]);

  const stats = [
    {
      title: "Number of Users",
      value: statss.total_users ? parseInt(statss.total_users).toLocaleString() : "0",
      icon: <Users size={20} />,
      color: "bg-[#53A5A7]"
    },
    {
      title: "Total Transactions",
      value: statss.total_transactions ? parseInt(statss.total_transactions).toLocaleString() : "0",
      icon: <Receipt size={20} />,
      color: "bg-indigo-500"
    },
    {
      title: "Success Transaction",
      value: statss.successful_transactions ? parseInt(statss.successful_transactions).toLocaleString() : "0",
      icon: <CheckCircle size={20} />,
      color: "bg-green-500"
    },
    {
      title: "Failed Transaction",
      value: statss.failed_transactions ? parseInt(statss.failed_transactions).toLocaleString() : "0",
      icon: <XCircle size={20} />,
      color: "bg-red-500"
    },
    {
      title: `Locked Tokens in ICO Contract`,
      value: `${parseFloat(lockedTokens || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${tokenSymbol}`,
      icon: <Lock size={20} />,
      color: "bg-[#53A5A7]"
    },
    // { 
    //   title: "Claim Contract Balance", 
    //   value: `${parseFloat(referralTokens || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${tokenSymbol}`, 
    //   icon: <Gift size={20} />, 
    //   color: "bg-pink-500" 
    // },
    {
      title: "Locked Tokens in Staking Contract",
      value: `${parseFloat(stakingTokens || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${tokenSymbol}`,
      icon: <Lock size={20} />,
      color: "bg-[#53A5A7]"
    },
  ];


  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-8 text-white">Dashboard</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5 mb-6">
        {stats.map((item, idx) => (
          <div
            key={idx}
            className="token-card p-6 flex items-center gap-4 min-h-[120px]"
          >
            <div className={`${item.color} p-3 rounded-lg text-white flex-shrink-0`}>
              {item.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm mb-1 truncate">{item.title}</p>
              <p className="text-xl font-bold text-white break-words">{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Token Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <div className="token-card p-6">
          <p className="text-white text-sm">Sale in Live</p>
          <p className="text-2xl font-bold text-white">{tokenSymbol}-Presale</p>
        </div>
        <div className="token-card p-6">
          <p className="text-white text-sm">Total Supply (Token Contract)</p>
          <p className="text-2xl font-bold text-white">
            {Number(totalSupplyNumber || 0).toLocaleString("en-US", { maximumFractionDigits: 0 })} {tokenSymbol}
          </p>
        </div>
        <div className="token-card p-6 col-span-1 lg:col-span-1">
          <p className="text-white text-sm mb-2">Tokens Remaining</p>
          <p className="text-2xl font-bold text-white mb-2">
            {new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(lockedTokensNumber)} {tokenSymbol}
          </p>
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 h-3 rounded-lg overflow-hidden">
            <div
              className="bg-[#53A5A7] h-3 transition-all duration-500"
              style={{
                width: `${progressPercentage}%`,
              }}
            ></div>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="glow-style text-white shadow-lg rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
          Recent Transactions
        </h2>

        <div className="glow-style overflow-x-auto rounded-xl p-4">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-transparent text-white text-sm uppercase tracking-wide">
                <th className="px-4 py-3 text-left">S.No</th>
                <th className="px-4 py-3 text-left">Timestamp</th>
                <th className="px-4 py-3 text-left">User</th>
                <th className="px-4 py-3 text-left">Sale Type</th>
                <th className="px-4 py-3 text-left">Payment Type</th>
                <th className="px-4 py-3 text-left">Tokens Purchased</th>
                <th className="px-4 py-3 text-left">USD Value</th>
                <th className="px-4 py-3 text-left">Hash</th>
              </tr>
            </thead>

            <tbody>
              {transactions.map((tx, idx) => (
                <tr
                  key={tx.id}
                  className="bg-[#040203] hover:bg-[#040203]/80 transition"
                >
                  <td className="px-4 py-3">{idx + 1}</td>
                  <td className="px-4 py-3 text-white">{tx.created_at}</td>
                  <td className="px-4 py-3 font-medium text-white">{tx.address?.substring(0, 5)}...</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 text-xs rounded-lg bg-amber-500/20 text-amber-400 font-semibold">
                      {tx.sale_type}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-white">{tx.payment_type}</td>
                  <td className="px-4 py-3 font-mono text-white">
                    {tx.ptc_tokens ? parseFloat(tx.ptc_tokens).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'} {tokenSymbol}
                  </td>
                  <td className="px-4 py-3 font-semibold text-emerald-400">
                    {tx.usd_value_of_crypto ? parseFloat(tx.usd_value_of_crypto).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2, style: 'currency', currency: 'USD' }) : '$0.00'}
                  </td>
                  <td className="px-4 py-3">
                    <a
                      href={`https://testnet.bscscan.com/tx/${tx.trans_hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="px-2 py-1 text-xs rounded bg-[#53A5A7]/20 text-[#53A5A7] font-mono cursor-pointer hover:bg-[#53A5A7]/30 transition">
                        {tx.trans_hash?.substring(0, 10)}...
                      </span>
                    </a>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
