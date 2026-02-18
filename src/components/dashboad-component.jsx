import { ConnectButton } from "@rainbow-me/rainbowkit";
import {
  ArrowRight,
  Wallet2
} from "lucide-react";
import { useEffect, useState } from "react";
import TransactionHistory from "./Transactions";
import { useAccount } from "wagmi";
import axios from "axios";
import { ICO } from "../Utils/Configs";
import { useAppContext } from "../Context/AppContext";
import { showSuccessToast } from "../Utils/toast";
import { useSettings } from "../Context/SettingContext";
import { useTokenSymbol, formatWithTokenSymbol } from "../Utils/tokenUtils";

const DashboardComponent = () => {
  const [shaPurchased, setshaPurchased] = useState(0.00);
  const { settings, loading } = useSettings()
  const tokenSymbol = useTokenSymbol();
  console.log(settings, 'settings')
  const [shausdvalue, setshausdvalue] = useState(0.00);
  const [referralBonus, setreferralBonus] = useState(0.00);
  const { address, isConnected } = useAccount()
  const [transactions, setTransactions] = useState([]);
  const { sha_balance } = useAppContext()
  const [referralLink, setreferralLink] = useState('')
  useEffect(() => {

    if (!address || !isConnected) {
      setTransactions([])
    }
    const datas = async () => {
      try {
        await axios
          .get(`${ICO.SERVER_URL}/api/v2/getTransactionDetails?address=${address}`)
          .then((res) => {
            console.log(res, 'res')
            if (Array.isArray(res.data?.userData)) {
              setTransactions(res.data.userData);
              const purchased = res.data.userData.reduce((total, item) => total + parseFloat(item.ptc_tokens), 0);
              setshaPurchased(purchased);
              const usdval = res.data.userData.reduce((total, item) => total + parseFloat(item.usd_value_of_crypto), 0);
              setshausdvalue(usdval);

            } else {
              setTransactions([]);
              setshaPurchased(0.00)
              setshausdvalue(0.00)
              console.warn("Unexpected API response format:", res.data);
            }
            if (Array.isArray(res.data?.referralData)) {
              const referrData = res.data.referralData.reduce((total, item) => total + parseFloat(item.amount), 0);
              setreferralBonus(referrData)
            } else {
              setreferralBonus(0)
            }
            setreferralLink(`https://buy.peopletrust.io/ico?ref=${res.data.referralLink ?? ''}`)
          })
      } catch (err) {
        setTransactions([])
        setshaPurchased(0.00)
        setshausdvalue(0.00)
      }

    }
    datas()

  }, [address, isConnected]);
  const formatToken = (value, fractionDigits = 2) => {
    if (!Number.isFinite(value)) return "0.00";
    return value.toFixed(fractionDigits);
  };

  const formatCurrency = (value) => {
    if (!Number.isFinite(value)) return "$0.00";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatCompactNumber = (value, tokenSymbol = '') => {
    if (!Number.isFinite(value)) return `0.00 ${tokenSymbol}`;

    // Handle very large numbers
    if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B ${tokenSymbol}`;
    if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M ${tokenSymbol}`;
    if (value >= 1_000) return `${(value / 1_000).toFixed(2)}K ${tokenSymbol}`;

    // For smaller numbers, limit to 4 decimal places to prevent overflow
    if (value < 0.0001) return `<0.0001 ${tokenSymbol}`;
    if (value < 1) return `${value.toFixed(4)} ${tokenSymbol}`;

    return `${value.toFixed(2)} ${tokenSymbol}`;
  };

  const cardsData = [
    {
      title: "Token Price",
      value: loading
        ? "Loading..."
        : settings?.token_price
          ? `${(1 / parseFloat(settings.token_price)).toFixed(4)} $`
          : "No sale",
      subtitle: "Current presale rate"
    },
    {
      title: `${tokenSymbol} Balance`,
      value: `${formatToken(parseFloat(sha_balance))} ${tokenSymbol}`,
      subtitle: "In your wallet"
    },
    {
      title: `Total ${tokenSymbol} Purchased`,
      value: formatWithTokenSymbol(shaPurchased, tokenSymbol),
      subtitle: "Across all transactions"
    },
    {
      title: "Purchase USD Value",
      value: formatCurrency(shausdvalue),
      subtitle: "Total fiat spent"
    },
    // {
    //   title: "Referral Bonus",
    //   value: formatWithTokenSymbol(referralBonus, tokenSymbol),
    //   subtitle: "Earned from referrals"
    // },
  ];

  const [copied, setCopied] = useState(false);


  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    showSuccessToast("Referral link copied!");
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <section>
      {/* First Section Start */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

        {/* === DASHBOARD CARDS === */}
        {/* <h2 className="text-2xl">Dashboard</h2> */}
        <div className="lg:col-span-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
            {cardsData.map((card, index) => (
              <div
                key={index}
                className="token-card px-5 py-6 flex flex-col justify-between min-h-[160px]"
              >
                <div className="mt-1 text-center">
                  <h5 className="text-sm text-white font-medium tracking-wide uppercase font-[Rajdhani]">
                    {card.title}
                  </h5>
                  <p className={`text-2xl font-semibold mt-3 text-white dark:text-white`}>{card.value}</p>
                  {card.subtitle && (
                    <p className="mt-1 text-sm text-white font-medium">
                      {card.subtitle}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="col-span-full">
          {/* <div className="w-full bg-[#ffff] dark:bg-ptblue-900 rounded-2xl border border-gray-200 dark:border-ptblue-800 p-6 shadow-md mt-6">
  <h2 className="text-aruzeblue-400 text-2xl font-medium">
      Your Referral Link
    </h2>
   
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
      {isConnected && address ? (
        <>
        <input
        type="text"
        readOnly
        value={referralLink}
        className="w-full sm:flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm text-gray-700 dark:text-black bg-gray-100 dark:bg-bgBlue"
      />
      <button
        onClick={handleCopy}
        className="px-4 py-2 text-sm font-semibold bg-[#1C4496] hover:bg-blue-700 text-white rounded-md transition"
      >
        {copied ? 'Copied!' : 'Copy'}
      </button></>
      ):(
        <>
      <div className="flex flex-col justify-center items-center py-16 w-full">
      <div className="glow-style rounded-lg px-4 py-2">
      <ConnectButton label="Click here to connect your wallet" />
      </div>
     
    </div>
        </>
      )}

    </div>
  </div> */}
        </div>

        {/* === RECENT TRANSACTIONS === */}
        <div className="glow-style lg:col-span-5 px-5 py-4 shadow-lg rounded-lg mt-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-white text-2xl font-medium">Recent Transactions</h2>
          </div>

          {!isConnected || !address ? (
            <div className="flex flex-col justify-center items-center py-16">
              <div className="glow-style rounded-lg px-4 py-2">
                <ConnectButton label="Connect Wallet" />
              </div>
              {/* <h3 className="text-textGrayTwo dark:text-white text-center text-2xl font-semibold py-2">
        Connect your wallet
      </h3>
      <p className="text-textGrayTwo dark:text-white text-center text-base font-normal">
        Connect your wallet to view your balance and transactions.
      </p> */}
            </div>
          ) : (
            <div className="glow-style overflow-x-auto rounded-xl shadow-md p-4">
              <table className="w-full text-sm text-left">
                {/* Table Head */}
                <thead className="text-sm font-semibold bg-transparent">
                  <tr>
                    <th className="px-6 py-3 text-base font-bold text-textGrayTwo dark:text-white">S No</th>
                    <th className="px-6 py-3 text-base font-bold text-textGrayTwo dark:text-white">Payment</th>
                    <th className="px-6 py-3 text-base font-bold text-textGrayTwo dark:text-white">Tx Hash</th>
                    <th className="px-6 py-3 text-base font-bold text-textGrayTwo dark:text-white">Amount</th>
                    <th className="px-6 py-3 text-base font-bold text-textGrayTwo dark:text-white">{tokenSymbol} Purchased</th>
                    <th className="px-6 py-3 text-base font-bold text-textGrayTwo dark:text-white">USD Value</th>
                    <th className="px-6 py-3 text-base font-bold text-textGrayTwo dark:text-white">Date</th>
                    <th className="px-6 py-3 text-base font-bold text-textGrayTwo dark:text-white">Status</th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody className="bg-transparent divide-y divide-gray-700">
                  {transactions.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="text-center py-6 text-gray-400 font-medium"
                      >
                        No transactions found.
                      </td>
                    </tr>
                  ) : (
                    transactions.slice(0, 4).map((tx, index) => (
                      <tr
                        key={tx.trans_hash}
                        className="bg-black/50 hover:bg-white/5 transition"
                      >
                        <td className="px-6 py-4 font-medium text-white">
                          {index + 1}
                        </td>
                        <td className="px-6 py-4 uppercase font-bold text-blue-400">
                          {tx.payment_type}
                        </td>
                        <td className="px-6 py-4 truncate">
                          <a
                            href={`https://testnet.bscscan.com/tx/${tx.trans_hash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:underline font-mono font-bold text-blue-300"
                          >
                            {tx.trans_hash.slice(0, 6)}...{tx.trans_hash.slice(-4)}
                          </a>
                        </td>
                        <td className="px-6 py-4 text-white font-medium">
                          {tx.crypto_value}
                        </td>
                        <td className="px-6 py-4 text-white font-medium">
                          {tx.ptc_tokens} {tokenSymbol}
                        </td>
                        <td className="px-6 py-4 text-white font-medium">
                          ${parseFloat(tx.usd_value_of_crypto).toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-white text-sm font-medium">
                          {new Date(tx.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${tx.status === "success"
                              ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                              : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300"
                              }`}
                          >
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

    </section>
  );
};

export default DashboardComponent;
{/* <div className="col-start-1 col-end-6 lg:col-span-3 bg-cardWhite dark:bg-ptblue-900 shadow-[25px_25px_80px_10px_rgba(0,0,0,0.08)] py-4 px-5 dark:border border-ptblue-800 rounded-lg h-[421px] row-span-2">
          <h2 className="text-aruzeblue-400 text-2xl font-medium">
            Token Price
          </h2>
        </div>
        <div className="col-start-1 lg:col-start-4 shrink-0 p-5 lg:px-5  dark:border border-ptblue-800 opacity-[0.88] bg-cardWhite dark:bg-ptblue-900 shadow-[25px_25px_80px_10px_rgba(0,0,0,0.08)] rounded-lg border-solid">
          <div className="flex justify-end mt-4 ">
            <p className="text-green-500 text-xs font-normal border border-green-500 bg-green-500/10 px-2 py-1.5 rounded-[40px] border-solid ">
              +5.7%
            </p>
          </div>
          <h5 className="text-gray-500 text-base font-normal mt-[14.5px]">
            Current Price
          </h5>
          <p className="text-textGrayTwo dark:text-white text-2xl font-medium mt-5">
            $0.052
          </p>
        </div>
        <div className="col-start-2 lg:col-start-5 shrink-0 p-5 lg:px-5  dark:border border-ptblue-800 opacity-[0.88] bg-cardWhite dark:bg-ptblue-900 shadow-[25px_25px_80px_10px_rgba(0,0,0,0.08)] rounded-lg border-solid">
          <div className="flex justify-end mt-4 ">
            <p className="text-green-500 text-xs font-normal border border-green-500 bg-green-500/10 px-2 py-1.5 rounded-[40px] border-solid ">
              +12.5%
            </p>
          </div>
          <h5 className="text-gray-500 text-base font-normal mt-[14.5px]">
            Market Cap
          </h5>
          <p className="text-textGrayTwo dark:text-white text-2xl font-medium mt-5">
            $5.2M
          </p>
        </div>
        <div className="col-start-1 lg:col-start-4 row-start-4 lg:row-start-2 shrink-0 p-5 lg:px-5  dark:border border-ptblue-800 opacity-[0.88] bg-cardWhite dark:bg-ptblue-900 shadow-[25px_25px_80px_10px_rgba(0,0,0,0.08)] rounded-lg border-solid">
          <div className="flex justify-end mt-4 ">
            <p className="text-green-500 text-xs font-normal border border-green-500 bg-green-500/10 px-2 py-1.5 rounded-[40px] border-solid ">
              +5.7%
            </p>
          </div>
          <h5 className="text-gray-500 text-base font-normal mt-[14.5px]">
            Circulating Supply
          </h5>
          <p className="text-textGrayTwo dark:text-white text-2xl font-medium mt-5">
            100M TGX
          </p>
        </div>
        <div className="col-start-2 lg:col-start-5 row-start-4 lg:row-start-2 shrink-0 p-5 lg:px-5  dark:border border-ptblue-800 opacity-[0.88] bg-cardWhite dark:bg-ptblue-900 shadow-[25px_25px_80px_10px_rgba(0,0,0,0.08)] rounded-lg border-solid">
          <div className="flex justify-end mt-4 ">
            <p className="text-green-500 text-xs font-normal border border-green-500 bg-green-500/10 px-2 py-1.5 rounded-[40px] border-solid ">
              +5.7%
            </p>
          </div>
          <h5 className="text-gray-500 text-base font-normal mt-[14.5px]">
            Total Holders
          </h5>
          <p className="text-textGrayTwo dark:text-white text-2xl font-medium mt-5">
            12,450
          </p>
        </div> */}
