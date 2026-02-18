import { useEffect, useState } from "react";
import axios from "axios";
import { ICO } from "../Utils/Configs";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useSettings } from "../Context/SettingContext";
import { getTokenSymbol } from "../Utils/tokenUtils";

const TransactionHistory = () => {
  const { address, isConnected } = useAccount()
  const [transactions, setTransactions] = useState([]);
  const [filteredTx, setFilteredTx] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(5); // dynamic dropdown
  const [filterPayment, setFilterPayment] = useState("all"); // filter by payment type
  const { settings } = useSettings();
  const tokenSymbol = getTokenSymbol(settings);

  useEffect(() => {

    if (!address || !isConnected) {
      setTransactions([])
      setFilteredTx([])
    }
    const datas = async () => {
      try {
        await axios
          .get(`${ICO.SERVER_URL}/api/v2/getTransactionDetails?address=${address}`)
          .then((res) => {
            if (Array.isArray(res.data?.userData)) {
              setTransactions(res.data.userData);
              setFilteredTx(res.data.userData);
            } else {
              setTransactions([]);
              setFilteredTx([]);
              console.warn("Unexpected API response format:", res.data);
            }
          })
      } catch (err) {
        setTransactions([])
        setFilteredTx([])
      }

    }
    datas()

  }, [address, isConnected]);

  // Handle filter
  useEffect(() => {
    let filtered = transactions;

    // Filter by payment type
    if (filterPayment !== "all") {
      filtered = filtered.filter((tx) => tx.payment_type === filterPayment);
    }

    setFilteredTx(filtered);
    setCurrentPage(1); // reset to page 1 on filter change
  }, [filterPayment, transactions]);

  // Pagination calculations
  const indexOfLast = currentPage * recordsPerPage;
  const indexOfFirst = indexOfLast - recordsPerPage;
  const currentTransactions = filteredTx.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredTx.length / recordsPerPage);

  // Generate page numbers
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="glow-style flex flex-col gap-8 px-4 py-6 rounded-lg shadow-lg">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <h2 className="text-white text-2xl font-bold">Transaction History</h2>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Records Per Page Dropdown */}
          <div className="flex flex-col">
            <label className="text-xs text-white mb-1">Records per page</label>
            <select
              value={recordsPerPage}
              onChange={(e) => {
                setRecordsPerPage(Number(e.target.value));
                setCurrentPage(1); // reset to first page
              }}
              className="glow-style text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={5}>5 / page</option>
              <option value={7}>7 / page</option>
              <option value={10}>10 / page</option>
              <option value={50}>50 / page</option>
            </select>
          </div>

          {/* Payment Type Filter */}
          <div className="flex flex-col">
            <label className="text-xs text-white mb-1">Payment Type</label>
            <select
              value={filterPayment}
              onChange={(e) => setFilterPayment(e.target.value)}
              className="glow-style text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Payments</option>
              <option value="USDT">USDT</option>
              <option value="BNB">BNB</option>
              {/* <option value="WETH">WETH</option> */}
              {/* <option value="WBTC">WBTC</option> */}
            </select>
          </div>
        </div>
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
            <thead className="text-sm font-semibold text-white">
              <tr className="bg-transparent text-gray-400">
                <th className="px-6 py-3 text-base font-bold text-white">S.No</th>
                <th className="px-6 py-3 text-base font-bold text-white">Payment</th>
                <th className="px-6 py-3 text-base font-bold text-white">Tx Hash</th>
                <th className="px-6 py-3 text-base font-bold text-white">Amount</th>
                <th className="px-6 py-3 text-base font-bold text-white">{tokenSymbol} Purchased</th>
                <th className="px-6 py-3 text-base font-bold text-white">USD Value</th>
                <th className="px-6 py-3 text-base font-bold text-white">Date</th>
                <th className="px-6 py-3 text-base font-bold text-white">Status</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="bg-transparent divide-y divide-gray-700">
              {currentTransactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="text-center py-6 text-white font-medium"
                  >
                    No transactions found.
                  </td>
                </tr>
              ) : (
                currentTransactions.map((tx, index) => (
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
                      {tx.ptc_tokens}
                    </td>
                    <td className="px-6 py-4 text-white font-medium">
                      ${parseFloat(tx.usd_value_of_crypto).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-sm font-medium">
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center mt-6 gap-2 flex-wrap">
              {pageNumbers.map((num) => (
                <button
                  key={num}
                  onClick={() => setCurrentPage(num)}
                  className={`px-3 py-1 rounded ${currentPage === num
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 dark:bg-[#041011] text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-[#041011]/80"
                    }`}
                >
                  {num}
                </button>
              ))}
            </div>
          )}
        </div>
      )}



    </div>
  );
};

export default TransactionHistory;
