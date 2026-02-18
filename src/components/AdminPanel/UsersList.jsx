import React, { useEffect } from 'react'
import Layout from './Layouts/Sidebar'
import axios from 'axios';
import { ICO } from '../../Utils/Configs';
import { useSettings } from '../../Context/SettingContext';
import { getTokenSymbol } from '../../Utils/tokenUtils';

export default function UsersList() {
  const [transactions, settransactions] = React.useState([]);
  const { settings } = useSettings();
  const tokenSymbol = getTokenSymbol(settings);
  useEffect(() => {
    const fetchStats = async () => {
      await axios.get(`${ICO.SERVER_URL}/api/admin/users-list`).then((res) => {
        if (res.data.status) {
          settransactions(res.data.users)
        } else {
          settransactions([])
        }
      });
    };
    fetchStats();
  }, []);
  console.log(transactions, 'transactions')
  // const transactions = [
  //     {
  //       id: 1,
  //       timestamp: "2025-08-21 07:22:26",
  //       user: "kshitij",
  //       type: "PRE-SALE",
  //       from: "0x7068...4BBaE0",
  //       to: "0xf4C8...749c8",
  //       qty: "3.445640",
  //       hash: "0xaf24321a2c2d23e8...",
  //     },
  //     {
  //       id: 2,
  //       timestamp: "2025-08-18 09:14:07",
  //       user: "kshitij",
  //       type: "PRE-SALE",
  //       from: "0x7068...4BBaE0",
  //       to: "0xf4C8...749c8",
  //       qty: "3.328040",
  //       hash: "0xa2879f38020c1dbf...",
  //     },
  //   ];
  return (
    <div>
      <Layout>
        <div className="glow-style text-white shadow-lg rounded-2xl p-6">
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            UsersList
          </h2>

          <div className="glow-style overflow-x-auto rounded-xl p-4">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-white text-sm uppercase tracking-wide">
                  <th className="px-4 py-3 text-left">S.No</th>
                  <th className="px-4 py-3 text-left">User</th>
                  <th className="px-4 py-3 text-left">Sale Type</th>
                  <th className="px-4 py-3 text-left">Total {tokenSymbol} Purchased</th>
                  <th className="px-4 py-3 text-left">Total USD value</th>
                  <th className="px-4 py-3 text-left">Status</th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((tx, idx) => (
                  <tr
                    key={tx.id}
                    className="bg-[#040203] hover:bg-[#040203]/80 transition"
                  >
                    <td className="px-4 py-3">{idx + 1}</td>
                    <td className="px-4 py-3 font-medium text-white">{tx.wallet_address}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 text-xs rounded-lg bg-amber-500/20 text-amber-400 font-semibold">
                        {tx.type || 'Pre-Sale'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-white text-center">{tx.ptc_tokens_purchased}</td>
                    <td className="px-4 py-3 font-mono text-white text-center">{tx.total_usd_invested}</td>

                    <td className="px-4 py-3">
                      <span className="px-2 py-1 text-xs rounded bg-green-500/20 text-green-400 font-mono cursor-pointer hover:bg-green-500/30 transition">
                        {tx.status || 'Active'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Layout>


    </div>
  )
}
