import React, { useEffect, useState } from "react";
import Layout from "./Layouts/Sidebar";
import axios from "axios";
import { ICO } from "../../Utils/Configs";
import { useSettings } from "../../Context/SettingContext";
import { getTokenSymbol } from "../../Utils/tokenUtils";

export default function TransHistory() {
  const [transactions, setTransactions] = useState([]);
  const [filteredTx, setFilteredTx] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(5); // dynamic dropdown
  const [filterStatus, setFilterStatus] = useState("all"); // filter by status
  const [filterPayment, setFilterPayment] = useState("all"); // filter by payment type
  const { settings } = useSettings();
  const tokenSymbol = getTokenSymbol(settings);

  useEffect(() => {
    const fetchTransactions = async () => {
      await axios
        .get(`${ICO.SERVER_URL}/api/v2/getTransactionDetails`)
        .then((res) => {
          console.log('Admin transactions response:', res);
          if (res.data.status) {
            setTransactions(res.data.userData || []);
            setFilteredTx(res.data.userData || []);
          } else {
            setTransactions([]);
            setFilteredTx([]);
          }
        })
        .catch((err) => {
          console.error("Error fetching transactions:", err);
          setTransactions([]);
          setFilteredTx([]);
        });
    };
    fetchTransactions();
  }, []);

  // Handle filter
  useEffect(() => {
    let filtered = transactions;

    // Filter by status
    if (filterStatus !== "all") {
      filtered = filtered.filter((tx) => tx.status === filterStatus);
    }

    // Filter by payment type
    if (filterPayment !== "all") {
      filtered = filtered.filter((tx) => tx.payment_type === filterPayment);
    }

    setFilteredTx(filtered);
    setCurrentPage(1); // reset to page 1 on filter change
  }, [filterStatus, filterPayment, transactions]);

  // Pagination calculations
  const indexOfLast = currentPage * recordsPerPage;
  const indexOfFirst = indexOfLast - recordsPerPage;
  const currentRecords = filteredTx.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredTx.length / recordsPerPage);

  // Generate page numbers
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <Layout>
      <div className="glow-style text-gray-100 shadow-lg rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
          <h2 className="text-xl font-semibold text-gray-100">ICO Transaction History</h2>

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
                className="glow-style text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#53A5A7]"
              >
                <option value={5}>5 / page</option>
                <option value={7}>7 / page</option>
                <option value={10}>10 / page</option>
                <option value={50}>50 / page</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex flex-col">
              <label className="text-xs text-white mb-1">Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="glow-style text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#53A5A7]"
              >
                <option value="all">All Status</option>
                <option value="success">Success</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>
            </div>

            {/* Payment Type Filter */}
            <div className="flex flex-col">
              <label className="text-xs text-white mb-1">Payment Type</label>
              <select
                value={filterPayment}
                onChange={(e) => setFilterPayment(e.target.value)}
                className="glow-style text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#53A5A7]"
              >
                <option value="all">All Payments</option>
                <option value="USDT">USDT</option>
                <option value="BNB">BNB</option>
                {/* <option value="WETH">WETH</option>
                <option value="WBTC">WBTC</option> */}
              </select>
            </div>
          </div>
        </div>

        <div className="glow-style overflow-x-auto rounded-xl p-4">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-transparent text-white">
                <th className="px-4 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">S.No</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">Timestamp</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">User Address</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">Sale Type</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">Payment Type</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">Crypto Value</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">PPDF Tokens</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">Hash</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-700">
              {currentRecords.length > 0 ? (
                currentRecords.map((tx, idx) => (
                  <tr key={tx.id} className="bg-[#040203] hover:bg-[#040203]/80 transition">
                    <td className="px-4 py-4 text-white font-medium">{indexOfFirst + idx + 1}</td>
                    <td className="px-4 py-4 text-white text-sm">
                      {new Date(tx.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-4">
                      <div className="font-mono text-sm text-white bg-[#041011] px-2 py-1 rounded inline-block border border-white/5">
                        {tx.address?.substring(0, 10)}...{tx.address?.substring(tx.address.length - 8)}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="px-2 py-1 text-xs rounded-lg bg-amber-500/20 text-amber-400 font-semibold">
                        {tx.sale_type}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-white">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${tx.payment_type === 'USDT' ? 'bg-green-500' :
                          tx.payment_type === 'BNB' ? 'bg-yellow-500' :
                            tx.payment_type === 'WETH' ? 'bg-blue-500' :
                              tx.payment_type === 'WBTC' ? 'bg-orange-500' : 'bg-gray-500'
                          }`}></div>
                        {tx.payment_type}
                      </div>
                    </td>
                    <td className="px-4 py-4 font-semibold text-emerald-400">
                      {tx.crypto_value}
                    </td>
                    <td className="px-4 py-4 font-semibold text-[#53A5A7]">
                      {tx.ptc_tokens}
                    </td>
                    <td className="px-4 py-4">
                      <a
                        href={`https://testnet.bscscan.com/tx/${tx.trans_hash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2 py-1 text-xs rounded bg-[#53A5A7]/20 text-[#53A5A7] font-mono cursor-pointer hover:bg-[#53A5A7]/30 transition-colors duration-150 inline-block"
                      >
                        {tx.trans_hash.substring(0, 10)}...{tx.trans_hash.substring(tx.trans_hash.length - 8)}
                      </a>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`px-2 py-1 text-xs rounded-lg font-medium ${tx.status === "pending"
                        ? "bg-yellow-500/20 text-yellow-400"
                        : tx.status === "success"
                          ? "bg-green-500/20 text-green-400"
                          : "bg-red-500/20 text-red-400"
                        }`}>
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="text-center py-6 text-white italic">
                    No records found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Numbers */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center mt-6 gap-2 flex-wrap">
            {pageNumbers.map((num) => (
              <button
                key={num}
                onClick={() => setCurrentPage(num)}
                className={`px-3 py-1 rounded ${currentPage === num
                  ? "bg-[#53A5A7] text-white"
                  : "bg-[#040203] text-white hover:bg-[#040203]/80"
                  }`}
              >
                {num}
              </button>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
