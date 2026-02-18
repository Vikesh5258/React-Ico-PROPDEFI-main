import React, { useEffect, useState } from "react";
import Layout from "./Layouts/Sidebar";
import axios from "axios";
import { ICO } from "../../Utils/Configs";

export default function ReferralClaims() {
  const [claims, setClaims] = useState([]);
  const [filteredClaims, setFilteredClaims] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(5);
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    const fetchClaims = async () => {
      try {
        const res = await axios.get(`${ICO.SERVER_URL}/api/admin/getreferralClaimDetails`);
        if (res.data.status) {
          setClaims(res.data.claims);
          setFilteredClaims(res.data.claims);
        } else {
          setClaims([]);
          setFilteredClaims([]);
        }
      } catch (err) {
        console.error("Error fetching referral claims:", err);
        setClaims([]);
        setFilteredClaims([]);
      }
    };
    fetchClaims();
  }, []);

  // Filter by status
  useEffect(() => {
    if (filterStatus === "all") {
      setFilteredClaims(claims);
    } else {
      setFilteredClaims(claims.filter((c) => c.status === filterStatus));
    }
    setCurrentPage(1);
  }, [filterStatus, claims]);

  // Pagination
  const totalRecords = filteredClaims?.length || 0;
  const totalPages = Math.max(1, Math.ceil(totalRecords / recordsPerPage));

  const indexOfLast = currentPage * recordsPerPage;
  const indexOfFirst = indexOfLast - recordsPerPage;
  const currentRecords = filteredClaims?.slice(indexOfFirst, indexOfLast) || [];

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);


  return (
    <Layout>
      <div className="bg-[#040203] text-gray-100 shadow-lg rounded-2xl p-6 border border-white/10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-3">
          <h2 className="text-xl font-semibold">Referral Claims</h2>

          <div className="flex items-center gap-3">
            {/* Records per page */}
            <select
              value={recordsPerPage}
              onChange={(e) => {
                setRecordsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-[#041011] border border-white/10 text-gray-200 rounded-lg px-3 py-2 text-sm"
            >
              <option value={5}>5 / page</option>
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
            </select>

            {/* Status filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-[#041011] border border-white/10 text-white rounded-lg px-3 py-2 text-sm"
            >
              <option value="all">All</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="glow-style overflow-x-auto rounded-xl p-4">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-white text-sm uppercase tracking-wide">
                <th className="px-4 py-3 text-left">S.No</th>
                <th className="px-4 py-3 text-left">Referrer ID</th>
                <th className="px-4 py-3 text-left">Referred User ID</th>
                <th className="px-4 py-3 text-left">Amount</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Transaction ID</th>
                <th className="px-4 py-3 text-left">Created At</th>
                <th className="px-4 py-3 text-left">Updated At</th>
              </tr>
            </thead>
            <tbody>
              {currentRecords.length > 0 ? (
                currentRecords.map((c, idx) => (
                  <tr key={c.id} className="bg-[#040203] hover:bg-[#040203]/80 transition">
                    <td className="px-4 py-3">{indexOfFirst + idx + 1}</td>
                    <td className="px-4 py-3 font-mono">{c.referrer_id}</td>
                    <td className="px-4 py-3 font-mono">{c.referred_user_id}</td>
                    <td className="px-4 py-3 font-semibold text-emerald-400">{c.amount}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 text-xs rounded-lg ${c.status === "Pending"
                          ? "bg-yellow-500/20 text-yellow-400"
                          : c.status === "Approved"
                            ? "bg-green-500/20 text-green-400"
                            : "bg-red-500/20 text-red-400"
                          }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[#53A5A7]">
                      {c.transaction_id ? c.transaction_id.substring(0, 12) + "..." : "—"}
                    </td>
                    <td className="px-4 py-3 text-white">
                      {new Date(c.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-white">
                      {new Date(c.updated_at).toLocaleString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="text-center py-6 text-white italic">
                    No records found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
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
