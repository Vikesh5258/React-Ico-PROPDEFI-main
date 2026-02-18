import React, { useEffect, useState } from "react";
import Layout from "./Layouts/Sidebar";
import axios from "axios";
import { ICO } from "../../Utils/Configs";

export default function StakeHistory() {
  const [stakes, setStakes] = useState([]);
  const [filteredStakes, setFilteredStakes] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(5); // dynamic dropdown
  const [filterStatus, setFilterStatus] = useState("all"); // filter by stake_status

  useEffect(() => {
    const fetchStakes = async () => {
      await axios
        .get(`${ICO.SERVER_URL}/api/admin/getStakeDetails`)
        .then((res) => {
          if (res.data.status) {
            setStakes(res.data.userData);
            setFilteredStakes(res.data.userData);
          } else {
            setStakes([]);
            setFilteredStakes([]);
          }
        })
        .catch((err) => {
          console.error("Error fetching stakes:", err);
          setStakes([]);
          setFilteredStakes([]);
        });
    };
    fetchStakes();
  }, []);

  // Handle filter
  useEffect(() => {
    if (filterStatus === "all") {
      setFilteredStakes(stakes);
    } else {
      setFilteredStakes(stakes.filter((tx) => tx.withdraw_status === filterStatus));
    }
    setCurrentPage(1); // reset to page 1 on filter change
  }, [filterStatus, stakes]);

  // Pagination calculations
  const indexOfLast = currentPage * recordsPerPage;
  const indexOfFirst = indexOfLast - recordsPerPage;
  const currentRecords = filteredStakes.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredStakes.length / recordsPerPage);

  // Generate page numbers
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <Layout>
      <div className="glow-style text-gray-100 shadow-lg rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-3">
          <h2 className="text-xl font-semibold">Stake History</h2>

          <div className="glow-style flex items-center gap-3 rounded-xl p-4">
            {/* Records Per Page Dropdown */}
            <select
              value={recordsPerPage}
              onChange={(e) => {
                setRecordsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-[#041011] border border-white/10 text-white rounded-lg px-3 py-2 text-sm"
            >
              <option value={5}>5 / page</option>
              <option value={7}>7 / page</option>
              <option value={10}>10 / page</option>
              <option value={50}>50 / page</option>
            </select>

            {/* Filter by Stake Status */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-[#041011] border border-white/10 text-white rounded-lg px-3 py-2 text-sm"
            >
              <option value="all">All</option>
              <option value="SUCCESS">Completed</option>
              <option value="PENDING">In Progress</option>
            </select>
          </div>
        </div>

        <div className="glow-style overflow-x-auto rounded-xl p-4">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-white text-sm uppercase tracking-wide">
                <th className="px-4 py-3 text-left">S.No</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Wallet Address</th>
                <th className="px-4 py-3 text-left">Plan ID</th>
                <th className="px-4 py-3 text-left">Amount</th>
                {/* <th className="px-4 py-3 text-left">Reward Fee</th> */}
                <th className="px-4 py-3 text-left">Reward Amount</th>
                <th className="px-4 py-3 text-left">Stake Hash</th>
                <th className="px-4 py-3 text-left">Stake Status</th>
                <th className="px-4 py-3 text-left">Withdraw Hash</th>
                <th className="px-4 py-3 text-left">Withdraw Status</th>
                <th className="px-4 py-3 text-left">Valid Till</th>
              </tr>
            </thead>

            <tbody>
              {currentRecords.length > 0 ? (
                currentRecords.map((tx, idx) => (
                  <tr key={tx.id} className="bg-[#040203] hover:bg-[#040203]/80 transition">
                    <td className="px-4 py-3">{indexOfFirst + idx + 1}</td>
                    <td className="px-4 py-3 text-white">
                      {new Date(tx.created_at).toDateString()}
                    </td>
                    <td className="px-4 py-3 font-mono text-white">
                      {tx.wallet_address?.substring(0, 10)}...
                    </td>
                    <td className="px-4 py-3">{tx.plan_id}</td>
                    <td className="px-4 py-3 font-semibold text-emerald-400">
                      {tx.amount}
                    </td>
                    {/* <td className="px-4 py-3">{tx.rewardfee}</td> */}
                    <td className="px-4 py-3 text-[#53A5A7]">
                      {parseFloat(tx.rewardAmount)?.toFixed(4) + ' PPDF'}
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href={`https://testnet.bscscan.com/tx/${tx.stake_hash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2 py-1 text-xs rounded bg-[#53A5A7]/20 text-[#53A5A7] font-mono cursor-pointer hover:bg-[#53A5A7]/30 transition"
                      >
                        {tx.stake_hash?.substring(0, 10)}...
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 text-xs rounded-lg ${tx.stake_status === "PENDING"
                          ? "bg-yellow-500/20 text-yellow-400"
                          : tx.stake_status === "SUCCESS"
                            ? "bg-green-500/20 text-green-400"
                            : "bg-red-500/20 text-red-400"
                          }`}
                      >
                        {tx.stake_status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {tx.withdraw_hash ? (
                        <a
                          href={`https://testnet.bscscan.com/tx/${tx.withdraw_hash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-1 text-xs rounded bg-purple-500/20 text-purple-400 font-mono cursor-pointer hover:bg-purple-500/30 transition"
                        >
                          {tx.withdraw_hash?.substring(0, 10)}...
                        </a>
                      ) : (
                        <span className="text-orange-400">PENDING</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 text-xs rounded-lg ${tx.withdraw_status === "PENDING"
                          ? "bg-yellow-500/20 text-yellow-400"
                          : tx.withdraw_status === "SUCCESS"
                            ? "bg-green-500/20 text-green-400"
                            : "bg-red-500/20 text-red-400"
                          }`}
                      >
                        {tx.withdraw_status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-white">
                      {tx.valid_till
                        ? new Date(tx.valid_till).toLocaleString()
                        : "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="12"
                    className="text-center py-6 text-white italic"
                  >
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
                  : "bg-[#041011] text-white hover:bg-[#041011]/80"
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
