import React, { useEffect, useState } from 'react'
import { showErrorToast, showLoadingToast, showSuccessToast } from '../Utils/toast';
import { useAccount } from 'wagmi';
import { useAppContext } from '../Context/AppContext';
import { readContract, waitForTransactionReceipt, writeContract } from '@wagmi/core';
import { config } from '../main';
import { ICO } from '../Utils/Configs';
import { BigNumber, ethers } from 'ethers';
import axios from 'axios';

function StakingCard({ planDetail }) {
  const { address, isConnected } = useAccount()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [staked, setStaked] = useState(false)
  const [amount, setAmount] = useState(0)
  const { ptcBalance } = useAppContext()
  const tokenDecimals = ICO.TOKEN_DECIMALS ?? 18;
  const isPlanActive = planDetail?.isActive;

  const checkStaked = async () => {
    if (!address || !planDetail?.plan_id) {
      setStaked(false)
      return
    }

    // 1. On-chain verification (authoritative)
    try {
      await readContract(config, {
        abi: ICO.STAKING_ABI,
        address: ICO.STAKING_CONTRACT,
        functionName: "getUserDetails",
        args: [address, BigInt(planDetail.plan_id)],
      })
      setStaked(true)
      return
    } catch (chainErr) {
      console.log(chainErr)
      const reason = (
        chainErr?.shortMessage ??
        chainErr?.metaMessages?.join?.(" ") ??
        chainErr?.message ??
        ""
      ).toLowerCase()

      if (reason.includes("no stake") || reason.includes("no stake")) {
        setStaked(false)
        return
      }
    }

    // 2. Backend fallback (legacy data)
    try {
      const res = await axios.get(`${ICO.SERVER_URL}/api/v2/checkStake`, {
        params: {
          address,
          plan_id: planDetail.plan_id,
        },
      })

      if (res.data?.status && res.data?.staked === true) {
        setStaked(true)
      } else {
        setStaked(false)
      }
    } catch (err) {
      setStaked(false)
      console.log(err)
    }
  }
  useEffect(() => {
    if (address && isConnected && planDetail?.isActive) {
      checkStaked();
    }
  }, [address, isConnected, planDetail?.plan_id, planDetail?.isActive])


  const handleStake = async () => {
    try {
      const currentBalance = parseFloat(ptcBalance ?? "0");

      if (!isPlanActive) {
        showErrorToast(`This staking plan is currently inactive.`);
        return;
      }
      if (amount < parseFloat(planDetail.minPurchase)) {
        showErrorToast(`Min Purchase Amount is ${planDetail.minPurchase} PPDF`);
        return
      }
      console.log(`PPDF Balance: ${ptcBalance}, Amount: ${amount}`);
      console.log(`Parsed PPDF Balance: ${currentBalance}, Parsed Amount: ${parseFloat(amount)}`);

      if (!Number.isFinite(currentBalance) || currentBalance < parseFloat(amount)) {
        showErrorToast(`Insufficient PPDF Balance to Stake`);
        return
      }
      setIsSubmitting(true)
      showLoadingToast('Please wait While Transaction is in Progress!!!')
      const tokenAmount = ethers.utils.parseUnits(amount.toString(), tokenDecimals)
      const allowance = await readContract(config, {
        abi: ICO.TOKEN_ABI,
        address: ICO.TOKEN_CONTRACT,
        functionName: "allowance",
        args: [address, ICO.STAKING_CONTRACT],
      });

      const allowanceBN = BigNumber.from(allowance.toString());
      console.log("Current Allowance:", ethers.utils.formatUnits(allowanceBN, tokenDecimals), "PPDF");

      if (allowanceBN.lt(tokenAmount)) {
        console.log("Approving tokens...");
        const approveTx = await writeContract(config, {
          abi: ICO.TOKEN_ABI,
          address: ICO.TOKEN_CONTRACT,
          functionName: "approve",
          args: [ICO.STAKING_CONTRACT, tokenAmount],
          gasLimit: "200000",
        });

        await waitForTransactionReceipt(config, {
          hash: approveTx,
          confirmations: 1,
        });

        console.log(approveTx, 'hash for USDT approval');
        console.log("Approval successful!");
      } else {
        console.log("Approval already exists, skipping...");
      }
      let hash = await writeContract(config, {
        abi: ICO.STAKING_ABI,
        address: ICO.STAKING_CONTRACT,
        functionName: "stake",
        args: [
          tokenAmount,
          planDetail.plan_id,
        ],
        gasLimit: "200000",
      });
      hash = await waitForTransactionReceipt(config, {
        hash: hash,
        confirmations: 1,
      });
      console.log(hash, 'hash for PPDF purchase');

      if (hash.status == 'success') {
        const successParams = {
          address,
          amount: amount.toString(),
          plan_id: planDetail.plan_id,
          transHash: hash.transactionHash,
          duration: (planDetail.durationMinutes ?? planDetail.duration ?? 0)?.toString(),
          reward: planDetail.rewards?.toString?.() ?? planDetail.rewards

        };
        console.log(successParams, 'success Parms')
        const saveData = await axios.post(`${ICO.SERVER_URL}/api/v2/stakePTC`, successParams);
        if (saveData.data.status == true) {
          showSuccessToast(` PPDF Tokens Staked Successfully!!!!`);
          setTimeout(() => {
            window.location.reload()
          }, 500);
        } else {
          showErrorToast('Something went wrong..Please try Again later');
          return;
        }
      }


    } catch (err) {
      if (
        err?.code === 4001 || // Standard MetaMask error code for user rejection
        err?.message?.toLowerCase().includes("user denied") ||
        err?.message?.toLowerCase().includes("user rejected")
      ) {
        showErrorToast("Transaction cancelled !");
      } else {
        showErrorToast("Something went wrong!!!!");
      }
    } finally {
      setIsSubmitting(false)
    }
  }
  return (
    <div className="glow-style flex flex-col gap-8 px-4 py-6 rounded-lg shadow-lg">
      <div className="flex justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-white text-xl font-medium font-[Zen Dots]">
            {planDetail.planName}
          </p>
          <span className="text-white">
            Lock-in period: {planDetail.durationDisplay}
          </span>
        </div>
        <div className="flex flex-col gap-1 text-right">
          <p className="text-white text-xl font-medium">
            {planDetail.rewardSplit}
          </p>
          <span className="text-white text-base">Total Reward</span>
        </div>
      </div>
      <div className="flex justify-between items-end flex-wrap gap-2">
        <div>
          <div className="flex flex-col gap-1">
            <span className="text-white text-xs font-medium">
              Minimum Stake
            </span>
            <p className="text-white text-xl font-medium">
              {planDetail.minPurchase} PPDF
            </p>
          </div>
          <div className="flex flex-col gap-1 mt-2">
            <span className="text-white text-xs font-medium">
              Enter Amount to Stake
            </span>
            <input
              type="text"
              placeholder={`e.g. 100`}
              value={amount}
              step="any"
              disabled={!isConnected || !address || staked || !isPlanActive}
              onChange={(e) => {
                const value = e.target.value;
                const regex = /^\d*\.?\d{0,4}$/; // digits, optional dot, up to 4 decimals

                if (!regex.test(value)) return; // block invalid input

                // Always allow empty
                if (value === "") {
                  setAmount(value);
                  return;
                }

                // Allow "." → convert to "0."
                if (value === ".") {
                  setAmount("0.");
                  return;
                }

                // Allow "0" or "0.xxx" or any number ending with "."
                if (value === "0" || (value.startsWith("0") && value.includes("."))) {
                  setAmount(value);
                  return;
                }

                // Any positive number > 0
                if (parseFloat(value) > 0) {
                  setAmount(value);
                }
              }}
              className="w-full rounded-lg border border-white/10 bg-black/50 px-4 py-2 text-base text-white focus:outline-none focus:ring-2 focus:ring-skyblue focus:border-transparent transition-all"
            />
            {/* <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-300 text-sm">
        PTC
      </span> */}
          </div>
        </div>


        <div className="flex flex-col gap-1 text-right">
          <span className="text-white text-xs font-medium">
            Rewards distribution
          </span>
          <p className="text-white text-xl font-medium">
            Available after {planDetail.durationDisplay}
          </p>
        </div>
        <button
          onClick={handleStake}
          disabled={!isConnected || !address || staked || !isPlanActive}
          className={`text-base text-white bg-skyblue p-2.5 rounded-lg h-9 flex items-center  ${isSubmitting || !isConnected || !isPlanActive ? 'bg-skyblue !cursor-not-allowed opacity-60' : 'bg-skyblue hover:bg-skyblue/90 cursor-pointer'}`}
        >
          {isSubmitting
            ? "Processing..."
            : !isPlanActive
              ? "Plan Inactive"
              : isConnected && !staked
                ? "Stake PPDF"
                : isConnected && staked
                  ? "Already Staked"
                  : "Connect Wallet"}
        </button>
      </div>
    </div>
  )
}

export default StakingCard;
