import axios from "axios";
import React, { useEffect, useState } from "react";
import { showErrorToast, showSuccessToast } from "../Utils/toast";
import { useAccount } from "wagmi";
import { useSettings } from "../Context/SettingContext";
import { getTokenSymbol } from "../Utils/tokenUtils";
import { ICO } from "../Utils/Configs";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import TreeNode from "./TreeNode";
import { readContract, waitForTransactionReceipt, writeContract } from '@wagmi/core';
import { ethers } from "ethers";
import { config } from "../main";

const ReferralPage = () => {
  const { settings } = useSettings();
  const tokenSymbol = getTokenSymbol(settings);
  const tokenDecimals = ICO.TOKEN_DECIMALS ?? 18;

  const [treeRoots, setTreeRoots] = useState([]);
  const [referralBonus, setreferralBonus] = useState(0.00);
  const [referralLink, setreferralLink] = useState('')
  const [referralHistory, setreferralHistory] = useState([]);
  const [referralData, setreferralData] = useState([]);

  const [submitted, setsubmitted] = useState(false);

  const { address, isConnected } = useAccount();

  useEffect(() => {

    if (!address || !isConnected) {
      setreferralBonus(0)
      setreferralLink('')
      setreferralHistory([]);
      setreferralData([])
    }
    const datas = async () => {
      try {
        await axios
          .get(`${ICO.SERVER_URL}/api/v2/getreferralDetails?address=${address}`)
          .then((res) => {
            console.log(res, 'res')
            if (Array.isArray(res.data?.referralData)) {
              setreferralHistory(res.data.referralData);
              const referrData = res.data.referralData.reduce((total, item) => total + parseFloat(item.amount), 0);
              setreferralBonus(referrData)
              setreferralLink(res.data.userData[0].PTC_REF_ID)
              setreferralData(res.data.treeData)
            } else {
              setreferralBonus(0)
              setreferralLink('')
              setreferralHistory([]);
              setreferralData([])
            }
          })
      } catch (err) {
        setreferralBonus(0)
        setreferralLink('')
        setreferralHistory([]);
        setreferralData([])
      }

    }
    datas()

  }, [address, isConnected]);


  const [copied, setCopied] = useState(false);
  console.log(treeRoots, 'roots')

  const handleCopy = () => {
    navigator.clipboard.writeText(`https://buy.peopletrust.io/ico?ref=${referralLink}`);
    setCopied(true);
    showSuccessToast("Referral link copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const claimRewards = async (id, amount) => {
    try {
      if (!id || !amount) {
        showErrorToast('Cant able to Claim..try again later')
        return
      }
      if (!address || !isConnected) {
        showErrorToast('Please connect your wallet')
        return
      }
      setsubmitted(true)
      const tokenAmount = ethers.utils.parseUnits(amount.toString(), tokenDecimals)

      console.log('Parsed amounts:', {
        cryptoAmount: tokenAmount.toString()
      });

      const bodyParams = {
        address,
        caller: address,
        amount: amount,
      };

      console.log(bodyParams, 'body params');

      const signature = await axios.post(`${ICO.SERVER_URL}/api/v2/createSignClaim`, bodyParams).then((resp) => {
        if (resp.data.status == true) {
          return resp.data.signature;
        } else {
          return null;
        }
      });

      if (!signature) {
        showErrorToast('Signature Verification Failed');
        return;
      }
      console.log('Signature:', signature);

      let hash = await writeContract(config, {
        abi: ICO.REFERRAL_ABI,
        address: ICO.REFERRAL_CONTRACT,
        functionName: "claim",
        args: [
          tokenAmount,
          address,
          signature,
        ],
        gasLimit: "200000",
      });
      hash = await waitForTransactionReceipt(config, {
        hash: hash,
        confirmations: 1,
      });
      console.log(hash, 'hash for USDT purchase');
      if (hash.status == 'success') {
        const successParams = {
          id,
          transHash: hash.transactionHash,
        };
        console.log(successParams, 'success Parms')
        const saveData = await axios.post(`${ICO.SERVER_URL}/api/v2/updateReferralClaims`, successParams);
        console.log(saveData, 'data res')
        if (saveData.data.status == true) {
          showSuccessToast(`${amount} ${tokenSymbol} Tokens Claimed Successfully!!!!`);
          setTimeout(() => {
            window.location.reload()
          }, 500);
        } else {
          showErrorToast('Something went wrong..Please try Again later');
          return;
        }
      } else {
        showErrorToast('Something went wrong while claiming rewards!!!')
      }
    } catch (err) {
      console.log(err);
      showErrorToast('Something went wrong while claiming rewards!!!')
    } finally {
      setsubmitted(false)
    }
  }

  return (
    <div class="flex flex-wrap justify-between gap-4">
      <div class="w-full md:w-[calc(50%-1rem)] xl:w-[calc(33.33%-1rem)] px-5 py-4 bg-cardWhite dark:border border-white/10 opacity-[0.88] dark:bg-[#041011] shadow-[25px_25px_80px_10px_rgba(0,0,0,0.08)] rounded-lg border-solid">
        <h2 className="text-aruzeblue-400 text-2xl font-medium">
          Total Referrals
        </h2>
        <div className="p-2.5 flex justify-center items-center gap-2 py-10 ">
          <span className="flex text-2xl font-bold flex-col justify-center items-center p-2.5">{referralData.length}</span>
        </div>
      </div>
      <div class="w-full md:w-[calc(50%-1rem)] xl:w-[calc(33.33%-1rem)] px-5 py-4 bg-cardWhite dark:border border-white/10 opacity-[0.88] dark:bg-[#041011] shadow-[25px_25px_80px_10px_rgba(0,0,0,0.08)] rounded-lg border-solid">
        <h2 className="text-aruzeblue-400 text-2xl font-medium">Referral Earnings</h2>
        <div className="p-2.5 flex justify-center items-center gap-2 py-10 ">
          <span className="flex text-2xl font-bold flex-col justify-center items-center p-2.5">{referralBonus} PTC</span>
        </div>
      </div>
      <div className="w-full md:w-[calc(50%-1rem)] xl:w-[calc(33.33%-1rem)] px-5 py-4 bg-cardWhite dark:border border-white/10 opacity-[0.88] dark:bg-[#041011] shadow-[25px_25px_80px_10px_rgba(0,0,0,0.08)] rounded-lg border-solid">
        <h2 className="text-aruzeblue-400 text-2xl font-medium">Referral Link</h2>

        <div className="p-2.5 flex justify-center items-center gap-2 py-10">
          {isConnected && address ? (
            <div className="flex w-full flex-col sm:flex-row gap-2 items-center">
              <input
                type="text"
                readOnly
                value={`https://buy.peopletrust.io/ico?ref=${referralLink}`}
                className="w-full sm:flex-1 px-4 py-2 border border-white/10 rounded-md text-sm text-white bg-[#040203]"
              />
              <button
                onClick={handleCopy}
                className="px-4 py-2 text-sm font-semibold bg-[#1C4496] hover:bg-blue-700 text-white rounded-md transition"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
          ) : (
            <div className="flex flex-col justify-center items-center w-full">
              <div className="glow-style rounded-lg px-4 py-2">
                <ConnectButton label="Connect your wallet" />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="glow-style flex flex-col gap-8 px-4 py-6 rounded-lg shadow-lg">
        <h2 className="text-aruzeblue-400 text-2xl font-medium">
          Referral Rewards history
        </h2>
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
          <div className="glow-style overflow-x-auto mt-6 rounded-lg shadow p-4">
            <table className="w-full text-sm text-left">
              {/* Table Head */}
              <thead className="bg-transparent">
                <tr>
                  <th className="px-6 py-3 text-base font-bold text-white">S No</th>
                  <th className="px-6 py-3 text-base font-bold text-white">Referred User</th>
                  <th className="px-6 py-3 text-base font-bold text-white">Level</th>
                  <th className="px-6 py-3 text-base font-bold text-white">Amount</th>
                  <th className="px-6 py-3 text-base font-bold text-white">Status</th>
                  <th className="px-6 py-3 text-base font-bold text-white">Tx Hash</th>
                  <th className="px-6 py-3 text-base font-bold text-white">Date</th>
                  <th className="px-6 py-3 text-base font-bold text-white">Action</th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="bg-[#041011] divide-y divide-white/10">
                {referralHistory.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-4 text-center text-white font-medium">
                      No referral claim records found
                    </td>
                  </tr>
                ) : (
                  referralHistory.map((tx, idx) => (
                    <tr key={tx.id} className="hover:bg-gray-50 dark:hover:bg-[#040203] transition">
                      <td className="px-6 py-3 dark:text-white font-medium">{idx + 1}</td>
                      <td className="px-6 py-3 truncate dark:text-white font-medium">{tx.referred_user_id}</td>
                      <td className="px-6 py-3 dark:text-white font-medium">Level 1 (Direct)</td>
                      <td className="px-6 py-3 text-green-600 dark:text-white font-medium">{tx.amount} PTC</td>
                      <td className="px-6 py-3">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${tx.status === "Success"
                            ? "bg-green-100 text-green-800"
                            : tx.status === "Pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                            }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                      <td className="px-6 py-3 truncate">
                        {tx.status === "Success" ? (
                          <a
                            href={`https://sepolia.etherscan.io/tx/${tx.transaction_id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="glow-style hover:translate-y-[-2px] transition-all duration-300 font-bold dark:text-white"
                          >
                            {tx.transaction_id.slice(0, 6)}...{tx.transaction_id.slice(-4)}
                          </a>
                        ) : (
                          <span className="dark:text-white">Claim Pending</span>
                        )}
                      </td>
                      <td className="px-6 py-3 dark:text-white font-medium">
                        {new Date(tx.created_at).toISOString().split("T")[0]}
                      </td>
                      <td className="px-6 py-3">
                        {tx.status !== "Success" ? (
                          <button
                            disabled={submitted || !address || !isConnected}
                            onClick={() => claimRewards(tx.id, tx.amount)}
                            className={`text-base text-white bg-skyblue px-4 py-2 rounded-lg ${submitted || !isConnected
                              ? "opacity-60 cursor-not-allowed"
                              : "hover:bg-skyblue/90"
                              }`}
                          >
                            {submitted ? "Processing..." : "Claim PTC"}
                          </button>
                        ) : (
                          <button
                            disabled
                            className="bg-blue-500 text-white px-4 py-2 rounded-lg cursor-not-allowed shadow-md border border-blue-600"
                          >
                            Claimed
                          </button>
                        )}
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
  );
};
export default ReferralPage;
