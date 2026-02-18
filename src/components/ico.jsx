import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useAccount, useBalance, useReadContract } from "wagmi";
import { parseUnits, formatUnits } from "viem";
import { ICO, generatePaymentOptions } from "../Utils/Configs";
import { basecoinsData } from "./AdminPanel/BasecoinsList";
import { showErrorToast, showSuccessToast, showLoadingToast } from "../Utils/toast";
import { BigNumber, ethers, utils } from 'ethers';
import { createPublicClient, http, formatEther, erc20Abi } from 'viem'
import { readContract, waitForTransactionReceipt, writeContract } from '@wagmi/core';
import { config } from "../main";
import axios from "axios";
import { getTokenSymbol } from "../Utils/tokenUtils";
// import newLogo from "/images/456.png";
// import newLogo from "/images/456.png";
const newLogo = "/one.png";
import { Loader2, CheckCircle } from 'lucide-react';
import Timer from "../common-layout/timer";
import { useSettings } from "../Context/SettingContext";

const DEFAULT_SALE_QUANTITY = 101000000;

const Ico = () => {
  const [activeTab, setActiveTab] = useState("USDT");
  const { address, isConnected } = useAccount();
  const { settings, loading } = useSettings();
  const tokenSymbol = getTokenSymbol(settings || {});
  const tokenDecimals = ICO.TOKEN_DECIMALS ?? 18;

  const formatBalance = (value, fractionDigits = 4) => {
    const num = parseFloat(value ?? "0");
    if (Number.isNaN(num)) {
      return "0.00";
    }
    return num >= 1 ? num.toFixed(2) : num.toFixed(fractionDigits);
  };

  const paymentOptions = useMemo(
    () => generatePaymentOptions(basecoinsData),
    []
  );

  const [paymentMethod, setPaymentMethod] = useState(paymentOptions[0]?.key ?? "USDT");
  const selectedPayment = paymentOptions.find((option) => option.key === paymentMethod) ?? paymentOptions[0];
  const tabs = paymentOptions.map((option) => option.key);
  const [tokenBalances, setTokenBalances] = useState({});
  const [nativeBalance, setNativeBalance] = useState("0.00");
  const [ethBalance, setethBalance] = useState("0.00");
  const [conversionRates, setConversionRates] = useState({});
  const [amount, setAmount] = useState("");
  const [saleStatus, setsaleStatus] = useState("nosale");
  const tokenRate = loading ? "0" : settings?.token_price ? parseFloat(settings.token_price) : 0;
  const tokenPriceUSD = 1 / tokenRate;
  const [usdtBalance, setusdtBalance] = useState("0.00");
  const [usdAmount, setUsdAmount] = useState(0);
  const [ptusd, setPtusd] = useState(0.0);
  const selectedRate = useMemo(
    () => conversionRates[paymentMethod] ?? (paymentMethod === "USDT" ? 1 : 0),
    [conversionRates, paymentMethod]
  );

  const ptusdValue = Number.isNaN(parseFloat(ptusd)) ? 0 : parseFloat(ptusd);
  const selectedBalanceRaw = selectedPayment?.type === "token"
    ? tokenBalances[selectedPayment?.key] ?? "0"
    : nativeBalance ?? "0";
  const selectedBalanceDisplay = formatBalance(selectedBalanceRaw);
  const selectedBalanceLabel = selectedPayment
    ? `${selectedPayment.label ?? selectedPayment.key} Balance`
    : "Balance";
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableTokens, setavailableTokens] = useState(DEFAULT_SALE_QUANTITY);
  const [minPurchase, setminPurchase] = useState(settings?.sales ? settings.sales[0].minimum_purchase : 0)
  const [maxPurchase, setmaxPurchase] = useState(settings?.sales ? settings.sales[0].maximum_purchase : 0)
  const ref_percent = parseFloat(settings?.referral_level1 ?? 3) || 3;
  const saleTokenQuantity = useMemo(() => {
    const rawQuantity = settings?.sales?.[0]?.token_quantity;
    const parsedQuantity = rawQuantity === null || rawQuantity === undefined ? NaN : parseFloat(rawQuantity);
    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      return DEFAULT_SALE_QUANTITY;
    }
    return parsedQuantity;
  }, [settings?.sales]);
  const urlParams = new URLSearchParams(window.location.search);
  const refId = urlParams.get('ref');
  console.log(refId, 'urlparams')
  const [userData, setuserData] = useState([])
  useEffect(() => {
    const fetchRates = async () => {
      const entries = await Promise.all(
        paymentOptions.map(async (option) => {
          const symbol = option.fetchSymbol;
          if (!symbol) return [option.key, 0];
          if (symbol.toUpperCase() === "USDT") return [option.key, 1];
          try {
            const res = await axios.get(
              `https://min-api.cryptocompare.com/data/price?fsym=${symbol}&tsyms=USD`
            );
            return [option.key, res.data?.USD ?? 0];
          } catch (err) {
            console.error(`Failed to fetch ${symbol} to USD:`, err);
            return [option.key, 0];
          }
        })
      );

      setConversionRates((prev) => ({
        ...prev,
        ...Object.fromEntries(entries),
      }));
    };

    fetchRates();
  }, [paymentOptions]);
  useEffect(() => {
    if (tokenRate <= 0) {
      console.error('No Active Sale going on, Please try again later');
    }
  }, [tokenRate])

  useEffect(() => {
    if (settings?.sales && settings.sales.length > 0) {
      const sale = settings.sales[0];
      setminPurchase(sale.minimum_purchase || 0);
      setmaxPurchase(sale.maximum_purchase || 0);
    }
  }, [settings]);
  useEffect(() => {
    console.log(refId, 'refid')
    const RegisterUser = async () => {
      try {
        const res = await axios.get(
          `${ICO.SERVER_URL}/api/v2/RegisterNewUser`,
          {
            params: {
              wallet_address: address,
              ref_id: refId
            }
          }
        );

        if (res.data.status === true) {
          console.log(res.data);
          setuserData(res.data.userData)
        } else {
          console.warn('Error – unable to register');
          showErrorToast(res.data.msg);
        }
      } catch (err) {
        console.error(err);
        showErrorToast(err?.response?.data?.msg || 'Network error');
      }
    };

    if (address && isConnected) {
      RegisterUser();
    }
  }, [address, isConnected]);
  useEffect(() => {
    const fetchAvailableTokens = async () => {
      try {
        const res = await axios.get(`${ICO.SERVER_URL}/api/admin/getTokensAvailable`);
        if (res.data.status == true) {
          const soldTokensRaw = res?.data?.data?.total_tokens;
          const soldTokens = soldTokensRaw === null || soldTokensRaw === undefined ? 0 : parseFloat(soldTokensRaw);
          const remainingTokens = Math.max(saleTokenQuantity - (Number.isFinite(soldTokens) ? soldTokens : 0), 0);
          setavailableTokens(remainingTokens);
        } else {
          setavailableTokens(saleTokenQuantity);
        }
      } catch (err) {
        console.error("Error fetching available tokens:", err);
      }
    };

    const fetchBalances = async () => {
      if (!address || !isConnected) {
        setTokenBalances({});
        setusdtBalance("0.00");
        return;
      }

      try {
        const balances = {};
        for (const option of paymentOptions) {
          if (option.type === "token" && option.address) {
            const balanceRaw = await readContract(config, {
              abi: erc20Abi,
              address: option.address,
              functionName: "balanceOf",
              args: [address],
            });

            const formatted = ethers.utils.formatUnits(
              balanceRaw.toString(),
              option.decimals ?? 18
            );
            balances[option.key] = formatted;

            if (option.key === "USDT") {
              setusdtBalance(parseFloat(formatted).toFixed(2));
            }
          }
        }
        setTokenBalances(balances);
      } catch (err) {
        console.error("Error fetching token balances:", err);
        setTokenBalances({});
        setusdtBalance("0.00");
      }
    };

    fetchAvailableTokens();
    fetchBalances();
  }, [address, isConnected, paymentOptions, saleTokenQuantity]);

  const {
    data: balanceData,
    isLoading,
    isError,
  } = useBalance({
    address,
    watch: true,
  });

  useEffect(() => {
    if (isConnected && balanceData?.formatted) {
      setNativeBalance(balanceData.formatted);
      setethBalance(balanceData.formatted);
    } else {
      setNativeBalance("0.00");
      setethBalance("0.00");
    }
  }, [isConnected, balanceData]);
  const handleAmountChange = () => {
    const inputAmount = amount;
    if (!inputAmount || isNaN(inputAmount) || parseFloat(inputAmount) <= 0) {
      setUsdAmount(0);
      setPtusd(0);
      return;
    }

    const rate = selectedRate || 0;
    const usd = parseFloat(inputAmount) * rate;

    const calculatedPtusd = usd * tokenRate;

    setUsdAmount(usd);
    setPtusd(calculatedPtusd.toFixed(2));
  };

  useEffect(() => {
    handleAmountChange();
  }, [paymentMethod, amount, selectedRate, tokenRate]);
  const formatNumber = (num) => {
    if (isNaN(num)) return "0.00";
    if (num >= 1_000_000_000) {
      return (num / 1_000_000_000).toFixed(2) + "B";
    } else if (num >= 1_000_000) {
      return (num / 1_000_000).toFixed(2) + "M";
    } else if (num >= 1_000) {
      return (num / 1_000).toFixed(2) + "K";
    } else {
      return num.toFixed(2);
    }
  };



  const paywithWallet = async () => {
    if (!selectedPayment) {
      showErrorToast("Select a payment method");
      return;
    }

    try {
      if (ptusdValue < minPurchase) {
        showErrorToast(`Minimum purchase value is ${parseInt(minPurchase)} ${tokenSymbol}`);
        return;
      }

      if (ptusdValue > maxPurchase) {
        showErrorToast(`Maximum purchase value per transaction is ${parseInt(maxPurchase)} ${tokenSymbol}`);
        return;
      }

      if (!address || !isConnected) {
        showErrorToast("Please connect your wallet and try again");
        return;
      }

      const inputAmount = parseFloat(amount ?? "0");
      if (!inputAmount || Number.isNaN(inputAmount) || inputAmount <= 0) {
        showErrorToast("Enter a valid amount");
        return;
      }

      const decimals = selectedPayment.decimals ?? 18;
      let cryptoAmount;
      try {
        cryptoAmount = selectedPayment.type === "token"
          ? ethers.utils.parseUnits(amount.toString(), decimals)
          : ethers.utils.parseEther(amount.toString());
      } catch (parseErr) {
        showErrorToast("Unable to parse the entered amount");
        return;
      }

      if (selectedPayment.type === "token") {
        const balanceRaw = await readContract(config, {
          abi: erc20Abi,
          address: selectedPayment.address,
          functionName: "balanceOf",
          args: [address],
        });

        const balanceBN = BigNumber.from(balanceRaw.toString());
        if (balanceBN.lt(cryptoAmount)) {
          showErrorToast(`Insufficient ${selectedPayment.label} balance`);
          return;
        }
      } else {
        const nativeBalanceBN = balanceData?.value
          ? BigNumber.from(balanceData.value.toString())
          : BigNumber.from(0);

        if (nativeBalanceBN.lt(cryptoAmount)) {
          showErrorToast("Insufficient BNB balance");
          return;
        }
      }

      setIsSubmitting(true);
      showLoadingToast("Please wait while the transaction is in progress");

      const tokenAmount = ethers.utils.parseUnits(ptusdValue.toString(), tokenDecimals);

      const bodyParams = {
        index: selectedPayment.index ?? 0,
        address,
        caller: address,
        amount: cryptoAmount.toString(),
      };

      const signature = await axios
        .post(`${ICO.SERVER_URL}/api/v2/createSign`, bodyParams)
        .then((resp) => (resp.data.status ? resp.data.signature : null));

      if (!signature) {
        showErrorToast("Signature verification failed");
        return;
      }

      if (selectedPayment.type === "token") {
        if (!selectedPayment.address) {
          showErrorToast("Payment token address unavailable");
          return;
        }

        const allowance = await readContract(config, {
          abi: erc20Abi,
          address: selectedPayment.address,
          functionName: "allowance",
          args: [address, ICO.ICO_CONTRACT],
        });

        const allowanceBN = BigNumber.from(allowance.toString());

        console.log(
          "Current Allowance:",
          ethers.utils.formatUnits(allowanceBN, selectedPayment.decimals ?? 18),
          selectedPayment.label
        );

        if (allowanceBN.lt(cryptoAmount)) {
          console.log("Approving payment tokens...");
          const approveTx = await writeContract(config, {
            abi: erc20Abi,
            address: selectedPayment.address,
            functionName: "approve",
            args: [ICO.ICO_CONTRACT, cryptoAmount],
            gasLimit: "200000",
          });

          await waitForTransactionReceipt(config, {
            hash: approveTx,
            confirmations: 1,
          });
        }

        let hash = await writeContract(config, {
          abi: ICO.ICO_ABI,
          address: ICO.ICO_CONTRACT,
          functionName: "buyToken",
          args: [address, selectedPayment.index ?? 0, cryptoAmount, signature],
          gasLimit: "200000",
        });

        hash = await waitForTransactionReceipt(config, {
          hash: hash,
          confirmations: 1,
        });

        if (hash.status === "success") {
          const successParams = {
            address,
            CryptoValue: `${amount}`,
            payment_type: paymentMethod,
            PTC_tokens: `${ptusdValue}`,
            transHash: hash.transactionHash,
            USDvalue_of_crypto_purchased: `${usdAmount}`,
            sale_type: "presale",
            referrer_bonus:
              userData.referred_by !== "ADMIN"
                ? `${(ptusdValue * ref_percent) / 100}`
                : "0",
            referrer_address:
              userData.referred_by === "ADMIN"
                ? ICO.OWNER_WALLET
                : userData.referrer_address,
          };

          const saveData = await axios.post(
            `${ICO.SERVER_URL}/api/v2/savePurchases`,
            successParams
          );

          if (saveData.data.status === true) {
            showSuccessToast(`${ptusdValue} ${tokenSymbol} tokens purchased successfully`);
            setTimeout(() => window.location.reload(), 500);
          } else {
            console.error("Save purchase failed:", saveData.data);
            showErrorToast(saveData.data?.message || "Failed to save transaction. Please contact support.");
          }
        } else {
          showErrorToast("Transaction failed");
        }
      } else {
        let hashes = await writeContract(config, {
          abi: ICO.ICO_ABI,
          address: ICO.ICO_CONTRACT,
          functionName: "buyToken",
          args: [address, selectedPayment.index ?? 0, tokenAmount, signature],
          gasLimit: "200000",
          value: cryptoAmount,
        });

        hashes = await waitForTransactionReceipt(config, {
          hash: hashes,
          confirmations: 1,
        });

        if (hashes.status === "success") {
          const successParams = {
            address,
            CryptoValue: `${amount}`,
            payment_type: paymentMethod,
            PTC_tokens: `${ptusdValue}`,
            transHash: hashes.transactionHash,
            USDvalue_of_crypto_purchased: `${usdAmount}`,
            sale_type: "presale",
            referrer_bonus:
              userData.referred_by !== "ADMIN"
                ? `${(ptusdValue * ref_percent) / 100}`
                : "0",
            referrer_address:
              userData.referred_by === "ADMIN"
                ? ICO.OWNER_WALLET
                : userData.referrer_address,
          };

          const saveData = await axios.post(
            `${ICO.SERVER_URL}/api/v2/savePurchases`,
            successParams
          );
          if (saveData.data.status === true) {
            showSuccessToast(`${ptusdValue} ${tokenSymbol} tokens purchased successfully`);
            setTimeout(() => window.location.reload(), 500);
          } else {
            console.error("Save purchase failed:", saveData.data);
            showErrorToast(saveData.data?.message || "Failed to save transaction. Please contact support.");
          }
        } else {
          showErrorToast("Transaction failed");
        }
      }
    } catch (err) {
      console.error("Transaction error:", err);
      if (
        err?.code === 4001 ||
        err?.message?.toLowerCase().includes("user denied") ||
        err?.message?.toLowerCase().includes("user rejected")
      ) {
        showErrorToast("Transaction cancelled");
      } else if (err?.message?.toLowerCase().includes("insufficient funds")) {
        showErrorToast("Insufficient funds for transaction");
      } else if (err?.message?.toLowerCase().includes("gas")) {
        showErrorToast("Gas estimation failed. Try again");
      } else {
        showErrorToast(err?.message || "Transaction failed. Please try again");
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  const isDisabled =
    ptusdValue < 1 ||
    isSubmitting ||
    !isConnected ||
    !tokenRate ||
    tokenRate <= 0 ||
    availableTokens <= 0 || availableTokens === 0 || availableTokens < ptusdValue ||
    saleStatus === "nosale" ||
    saleStatus === "ended" ||
    saleStatus === "upcoming";
  return (
    <>
      <section className="hidden flex-col gap-4">
        <div className="bg-[#041011] px-5 py-6.5 rounded-2xl pb-[75px] shadow-[25px_25px_80px_10px_rgba(0,0,0,0.08)] border border-white/10">
          <div className="relative mb-6">
            <h2 className="text-4xl font-bold text-center bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent drop-shadow-lg animate-pulse">
              Buy Tokens
            </h2>
            <div className="absolute inset-0 blur-xl bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-pink-600/20 -z-10"></div>
          </div>
          <div className="flex flex-col gap-[21px] justify-center items-center w-[402px] mx-auto">
            <ul className="flex justify-center gap-2 bg-[#0A0A0A] rounded-xl p-1.5 w-full relative border border-white/5">
              {/* Animated background slider */}
              <div
                className="absolute top-1.5 bottom-1.5 bg-skyblue rounded-[8px] transition-all duration-300 ease-out shadow-lg"
                style={{
                  left: `${(tabs.indexOf(paymentMethod) / tabs.length) * 100}%`,
                  width: `${(100 / tabs.length)}%`,
                  transform: 'translateX(0)'
                }}
              />
              {tabs.map((tab) => (
                <li
                  key={tab}
                  className={`cursor-pointer px-4 py-2.5 font-medium text-base transition-all duration-300 ease-out w-full rounded-[8px] text-center relative z-10 ${paymentMethod === tab
                    ? "text-white dark:text-white transform scale-105"
                    : "text-white hover:text-blue-500 hover:transform hover:scale-105"
                    }`}
                  onClick={() => {
                    setPaymentMethod(tab);
                  }}
                >
                  <span className="relative z-10">{tab}</span>
                </li>
              ))}
            </ul>
            {/* <div>Timer</div> */}
            <div className="flex items-center gap-2">
              <span className="bg-gradient-to-r from-[#164997] via-[#164997] to-[#007CFF] bg-[267deg] size-6 rounded-full text-white text-[9px] font-medium grid place-content-center">
                PT
              </span>
              <span className="text-base font-normal text-white">
                1 ${tokenSymbol} = $0.5
              </span>
            </div>
            <span className="text-base font-normal text-white">
              Buy ${tokenSymbol} via ETH or USDT(ERC-20)
            </span>

            <div className="w-full bg-[#53A5A7]/20 border-l-4 border-[#53A5A7] p-3 rounded-md mt-4">
              <span className="text-base font-medium text-white">
                <strong className="text-red-400">Note *</strong>: Minimum Purchase Amount is <strong>{parseInt(minPurchase)} ${tokenSymbol}</strong>
              </span>
            </div>


            <div className="w-full mb-4 transition-all duration-300 ease-out">
              <h3 className="text-lg font-semibold text-white mb-2 text-center">Available Balance</h3>

              <ul className="flex items-stretch gap-4 w-full">
                <li className={`flex-1 flex items-center justify-center gap-[10px] border p-4 rounded-lg text-base font-medium bg-[#0A0A0A] transition-all duration-300 ease-out ${paymentMethod === 'ETH'
                  ? 'border-skyblue shadow-lg transform scale-105'
                  : 'border-white/10 opacity-75'
                  }`}>
                  <span className="transition-transform duration-300">
                    <img
                      src="https://www.svgrepo.com/show/367470/eth.svg"
                      width={24}
                      height={24}
                      alt="ETH"
                      className={`${paymentMethod === 'ETH' ? 'animate-pulse' : ''}`}
                    />
                  </span>
                  <span className="text-white">ETH Balance: {ethBalance ? Number(ethBalance).toFixed(2) : 0.00} </span>
                </li>
                <li className={`flex-1 min-w-0 flex items-center justify-start gap-3 border p-4 rounded-lg text-base font-medium bg-[#0A0A0A] transition-all duration-300 ease-out ${paymentMethod === 'USDT'
                  ? 'border-skyblue shadow-lg transform scale-105'
                  : 'border-gray-300 dark:border-gray-600 opacity-75'
                  }`}>
                  <img
                    src="https://www.svgrepo.com/download/375719/usdt-alt.svg"
                    width="24"
                    height="24"
                    alt="USDT"
                    className={`flex-shrink-0 transition-transform duration-300 ${paymentMethod === 'USDT' ? 'animate-pulse' : ''}`}
                  />
                  <span className="text-white w-full">
                    USDT Balance: {usdtBalance ? parseFloat(usdtBalance) : "0.00"}
                  </span>
                </li>
              </ul>
            </div>


            <br />

            <div className="flex flex-col gap-3 p-4 bg-[#0A0A0A] rounded-xl shadow-md w-full transition-all duration-300 ease-out border border-white/10">
              {/* Amount Input */}
              <div className="flex flex-col gap-1 transition-all duration-300 ease-out">
                <label className="text-sm font-medium text-white">
                  Enter amount in <span className="text-skyblue font-semibold">{paymentMethod}</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    placeholder={`e.g. 100`}
                    value={amount}
                    disabled={isSubmitting || !isConnected || !address}
                    onChange={(e) => { setAmount(e.target.value); handleAmountChange() }}
                    className="w-full rounded-lg border border-white/10 bg-black/50 px-4 py-2 text-base text-white focus:outline-none focus:ring-2 focus:ring-skyblue focus:border-transparent transition-all duration-300 ease-out focus:transform focus:scale-[1.02]"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-white dark:text-white text-sm transition-all duration-300">
                    {paymentMethod}
                  </span>
                </div>
              </div>

              {/* Calculated Result */}
              <div className="text-sm text-white dark:text-white bg-[#0A0A0A] dark:bg-[#0A0A0A] p-3 rounded-lg flex items-center justify-between transition-all duration-300 ease-out border border-white/10">
                <span>You will receive:</span>
                <span className="font-semibold text-skyblue text-base transition-all duration-300 ease-out">{ptusd} ${tokenSymbol}</span>
              </div>
            </div>

            <button
              onClick={() => paywithWallet()}
              disabled={ptusd < 1 || isSubmitting || !isConnected || !tokenRate || tokenRate <= 0}
              className={`text-white text-base font-medium rounded-lg h-9 w-full grid place-content-center transition-all
      ${ptusd < 1 || isSubmitting || !isConnected ? 'bg-skyblue !cursor-not-allowed opacity-60' : 'bg-skyblue hover:bg-skyblue/90 cursor-pointer'}`}
            >
              {isSubmitting ? "Processing..." : !tokenRate || tokenRate <= 0 ? 'No Active sale' : isConnected ? "Buy Token" : "Please connect Wallet"}
            </button>


          </div>
        </div>

        {/* <div className="bg-cardWhite dark:bg-cardBlue px-4 py-5 rounded-lg shadow-[25px_25px_80px_10px_rgba(0,0,0,0.08)] dark:border dark:border-darkBorder">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-skyblue dark:text-white">
              Pre-Sale
            </h3>
            <span className="text-xs font-bold text-success bg-successBg rounded-[40px] p-2">
              Active
            </span>
          </div>

          <ul className="grid grid-cols-3 grid-rows-2 gap-y-6">
            {[...Array(6)].map(() => (
              <li className="flex flex-col items-start justify-baseline gap-2">
                <span className="text-sm font-medium text-subText">
                  Token Price
                </span>
                <span className="text-base text-textGrayTwo font-medium dark:text-white">
                  $0.045
                </span>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-1.5 mt-6">
              <div className="flex items-center justify-between">
                  <span className="text-base font-normal text-textGrayTwo dark:text-white">Progress</span>
                  <span className="text-base font-normal text-textGrayTwo dark:text-white">65%</span>
              </div>
              <div className="h-2 bg-emptyRange dark:bg-darkBlueFive rounded-4xl overflow-hidden">
              <div className="h-2 bg-skyblue w-[65%]"></div>
              </div>
          </div>
        </div>
        <div>
          <StakingTransaction/>
        </div> */}
      </section>

      <section>
        <div className="glow-style flex flex-col gap-4 px-5 py-6.5 rounded-lg pb-[75px] shadow-lg">
          <h3 className="text-2xl font-medium text-white mb-6">
            Buy Tokens
          </h3>
          <div className="flex flex-col justify-center items-center max-w-[31rem] w-full mx-auto">
            <ul className="w-[33.33%] flex justify-center gap-4 bg-[#040203] border border-white/10 rounded-xl p-1 w-full">
              {tabs.map((tab) => (
                <li
                  key={tab}
                  className={`cursor-pointer px-4 py-2 font-medium text-base transition-all w-full rounded-[10px] text-center ${paymentMethod === tab
                    ? "bg-skyblue text-white"
                    : "text-white hover:text-blue-500"
                    }`}
                  onClick={() => {
                    setPaymentMethod(tab);
                  }}
                >
                  {tab}
                </li>
              ))}
            </ul>
          </div>
          {settings?.sales?.[0] && (
            <Timer
              startAt={settings?.sales[0]?.start_at}
              endAt={settings?.sales[0]?.end_at}
              onSaleStatusChange={(status) => setsaleStatus(status)}
            />
          )}
          <div className="bg-[#040203] border border-white/10 p-5 rounded-xl flex flex-col gap-4 max-w-[31rem] mx-auto w-full">
            <div className="flex flex-col gap-1 w-full">
              <label className="text-sm font-medium text-white">
                Enter amount
              </label>
              <div className="relative z-[1]">
                <input
                  type="text"
                  step="any"
                  value={amount}
                  disabled={isSubmitting || !isConnected || !address}
                  onChange={(e) => {
                    const value = e.target.value;
                    const regex = /^\d*\.?\d{0,4}$/; // digits, optional dot, up to 4 decimals

                    if (!regex.test(value)) return; // block invalid input

                    // Always allow empty
                    if (value === "") {
                      setAmount(value);
                      handleAmountChange();
                      return;
                    }

                    // Allow "." → convert to "0."
                    if (value === ".") {
                      setAmount("0.");
                      handleAmountChange();
                      return;
                    }

                    // Allow "0" or "0.xxx" or any number ending with "."
                    if (value === "0" || (value.startsWith("0") && value.includes("."))) {
                      setAmount(value);
                      handleAmountChange();
                      return;
                    }

                    // Any positive number > 0
                    if (parseFloat(value) > 0) {
                      setAmount(value);
                      handleAmountChange();
                    }
                  }}

                  className={`w-full rounded-lg border border-white/10 bg-black/50 p-2.5 text-base text-white focus:outline-none focus:ring-2 focus:ring-skyblue focus:border-transparent transition-all ${isSubmitting || !isConnected || !address
                    ? "!cursor-not-allowed opacity-60"
                    : "cursor-pointer"
                    }`}
                />
                <div className="icon absolute right-0 top-0 w-12 flex justify-center items-center bottom-0 z-[1]">
                  <img
                    src={selectedPayment?.icon || "/images/image.png"}
                    className="w-7 h-7 object-contain"
                    alt={`${selectedPayment?.label || 'payment'} icon`}
                  />
                </div>

                {/* <div className="icon absolute right-0 top-0 w-12 flex justify-center items-center bottom-0 z-[1]">
                  <div className="w-9 h-9 rounded-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 flex items-center justify-center shadow-sm">
                    <img
                      src={selectedPayment?.icon || "/images/image.png"}
                      className="w-6 h-6 object-contain"
                      alt={`${selectedPayment?.label || 'payment'} icon`}
                    />
                  </div>
                </div> */}
              </div>
            </div>
            <div className="flex flex-col gap-1 w-full">
              <label className="text-sm font-medium text-white">
                You’ll Receive
              </label>
              <div className="relative z-[1]">
                <input
                  type="text"
                  value={ptusd + ' ' + tokenSymbol}
                  readOnly
                  disabled
                  className="w-full rounded-lg border border-[#53A5A7] dark:border-[#53A5A7] bg-transparent p-2.5 text-base text-white focus:outline-none focus:ring-2 focus:ring-[#53A5A7] focus:border-transparent transition-all"
                />
                {/* <div className="icon absolute right-0 top-0 w-12 flex justify-center items-center bottom-0 z-[1]">
                  <img
                    src={newLogo}
                    className="w-7 h-7 object-contain"
                    alt={`${tokenSymbol} icon`}
                  />
                </div> */}

                <div className="icon absolute right-0 top-0 w-12 flex justify-center items-center bottom-0 z-[1]">
                  <div className="w-9 h-9 rounded-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 flex items-center justify-center shadow-sm">
                    <img
                      src={newLogo}
                      className="w-6 h-6 object-contain"
                      alt={`${tokenSymbol} icon`}
                    />
                  </div>
                </div>
              </div>
            </div>
            {address && isConnected && userData?.referrer_address && userData.referred_by !== 'ADMIN' && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: '14px',
                marginTop: '16px',
                fontFamily: 'Inter, sans-serif',
                fontSize: '15px',
                color: '#fff',
                background: 'rgba(102, 187, 106, 0.15)',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 8px 20px rgba(66, 165, 245, 0.15)',
                border: '1.5px solid rgba(102, 187, 106, 0.3)'
              }}>

                <CheckCircle
                  size={28}
                  className="text-white"
                  strokeWidth={2}
                  style={{ flexShrink: 0, filter: 'drop-shadow(0 0 2px rgba(67,160,71,0.6))' }}
                />
                <span className="text-white">
                  Referred by:{' '}
                  <strong className="text-white" style={{ fontWeight: '600' }}>
                    {userData.referrer_address.substring(0, 6)}...
                    {userData.referrer_address.slice(-4)}
                  </strong>
                </span>
              </div>
            )}
            {/* based on condition enable below div */}
            <ul className="flex flex-col gap-4 list-none p-0">
              <li className="flex items-center justify-between gap-4 px-4">
                <span className="text-base text-white">{`${paymentMethod == 'USDT' ? 'USDT Balance' : paymentMethod == 'ETH' ? 'ETH Balance' : 'BNB Payment'}`} </span>
                <span className="text-base text-white">{paymentMethod === "USDT"
                  ? (parseFloat(usdtBalance ?? "0.00")).toFixed(4)
                  : paymentMethod === "ETH"
                    ? (parseFloat(ethBalance ?? "0.00")).toFixed(4)
                    : "BNB Payment"}
                </span>
              </li>
              <li className="flex items-center justify-between gap-4 px-4">
                <span className="text-base text-white">1 {tokenSymbol}</span>
                <span className="text-base text-white">{loading
                  ? "loading..."
                  : settings?.token_price
                    ? `${(1 / parseFloat(settings.token_price)).toFixed(2)} $`
                    : "No sale"}</span>
              </li>
              <li className="flex items-center justify-between gap-4 px-4">
                <span className="text-base text-white">Min Purchase</span>
                <span className="text-base text-white">{parseInt(minPurchase)}</span>
              </li>
              <li className="flex items-center justify-between gap-4 px-4">
                <span className="text-base text-white">Max Purchase</span>
                <span className="text-base text-white">{parseInt(maxPurchase)}</span>
              </li>
              {/* Only show available tokens when sale is active */}
              {saleStatus !== "nosale" && saleStatus !== "ended" && saleStatus !== "upcoming" && tokenRate > 0 && (
                <li className="flex items-center justify-between gap-4 px-4">
                  <span className="text-base text-white">Available {tokenSymbol} Tokens</span>
                  <span className="text-base text-white">{availableTokens || 0} {tokenSymbol}</span>
                </li>
              )}
            </ul>
            <button
              onClick={() => !isDisabled && paywithWallet()} // prevent accidental clicks
              disabled={isDisabled}
              className={`text-white text-base font-medium rounded-lg h-9 w-full grid place-content-center transition-all
    ${isDisabled ? 'bg-skyblue !cursor-not-allowed opacity-60' : 'bg-skyblue hover:bg-skyblue/90 cursor-pointer'}`}
            >
              {isSubmitting
                ? "Processing..."
                : !tokenRate || tokenRate <= 0
                  ? "No Active Sale"
                  : saleStatus === "nosale" || saleStatus === "ended"
                    ? "Sale Ended"
                    : saleStatus === "upcoming"
                      ? "Sale Not Started"
                      : !isConnected
                        ? "Connect Wallet"
                        : availableTokens <= 0 || availableTokens === 0 || availableTokens < ptusd ? 'Insufficient PTC Tokens' :
                          "Buy Token"}
            </button>
          </div>
        </div>
      </section>
    </>
  );
};

export default Ico;
