import React from 'react'
import Layout from './Layouts/Sidebar'

// Basecoins data - can be moved to API or context later
export const basecoinsData = [
  {
    id: 1,
    timestamp: "2025-09-17 10:00:00",
    user: "admin",
    type: "BASE-COIN",
    symbol: "BNB",
    status: "Enabled",
    Name: "BNB (Binance Coin)",
    img: "https://cryptologos.cc/logos/binance-coin-bnb-logo.png?v=032"
  },
  {
    id: 2,
    timestamp: "2025-09-17 10:00:00",
    user: "admin",
    type: "BASE-TOKEN",
    symbol: "USDT",
    status: "Enabled",
    Name: "Tether (USDT)",
    img: "https://cdn3d.iconscout.com/3d/premium/thumb/tether-usdt-coin-3d-icon-png-download-6044470.png"
  },
  // {
  //   id: 3,
  //   timestamp: "2025-09-17 10:00:00",
  //   user: "admin",
  //   type: "BASE-TOKEN",
  //   symbol: "WETH",
  //   status: "Enabled",
  //   Name: "Wrapped Ether (WETH)",
  //   img: "/images/weth image.png"
  // },
  // {
  //   id: 4,
  //   timestamp: "2025-09-17 10:00:00",
  //   user: "admin",
  //   type: "BASE-TOKEN",
  //   symbol: "WBTC",
  //   status: "Enabled",
  //   Name: "Wrapped Bitcoin (WBTC)",
  //   img: "/images/wbtc logo.png"
  // },
];

export default function BasecoinsList() {
  const transactions = basecoinsData;

  return (
    <div>
      <Layout>
        <div className="glow-style text-white shadow-lg rounded-2xl p-6">
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            Base Coins
          </h2>

          <div className="glow-style overflow-x-auto rounded-xl p-4">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-white text-sm uppercase tracking-wide">
                  <th className="px-4 py-3 text-left">S.No</th>
                  <th className="px-4 py-3 text-left">Timestamp</th>
                  <th className="px-4 py-3 text-left">User</th>
                  <th className="px-4 py-3 text-left">Type</th>
                  <th className="px-4 py-3 text-left">Name</th>
                  <th className="px-4 py-3 text-left">Symbol</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Logo</th>

                </tr>
              </thead>

              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id} className="bg-[#040203] hover:bg-[#040203]/80 transition">
                    <td className="px-4 py-3">{tx.id}</td>
                    <td className="px-4 py-3 text-white">{tx.timestamp}</td>
                    <td className="px-4 py-3 font-medium text-white">{tx.user}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 text-xs rounded-lg bg-amber-500/20 text-amber-400 font-semibold">
                        {tx.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-white">{tx.Name}</td>
                    <td className="px-4 py-3 font-mono text-white">{tx.symbol}</td>
                    <td className="px-4 py-3 font-semibold text-emerald-400">
                      {tx.status}
                    </td>
                    <td className="px-4 py-3 font-semibold text-emerald-400">
                      <img src={tx.img} width={50} height={50} />
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Layout>
    </div>
  );
}
