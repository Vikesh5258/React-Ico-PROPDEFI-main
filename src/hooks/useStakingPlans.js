import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { readContract } from "@wagmi/core";
import { config } from "../main";
import { ICO } from "../Utils/Configs";

const DEFAULT_PLAN_NAMES = ["Basic", "Growth", "Impact", "Legacy", "Legend", "Ultra Legend"];
const DEFAULT_MIN_PURCHASE = 1;

function formatRewardPercent(percent) {
  if (Number.isNaN(percent)) return "0";
  return Number.isInteger(percent)
    ? percent.toString()
    : percent.toFixed(2).replace(/\.00$/, "");
}

function formatDuration(durationSeconds = 0) {
  if (!durationSeconds || durationSeconds < 0) {
    return { minutes: 0, label: "Instant" };
  }

  if (durationSeconds < 60) {
    return {
      minutes: Math.max(1, Math.round(durationSeconds / 60)),
      label: `${durationSeconds} secs`,
    };
  }

  const minutesFloat = durationSeconds / 60;
  if (durationSeconds < 3600) {
    const roundedMinutes = Math.max(1, Math.round(minutesFloat));
    return {
      minutes: roundedMinutes,
      label: `${roundedMinutes} mins`,
    };
  }

  const hours = durationSeconds / 3600;
  const roundedMinutes = Math.max(1, Math.round(minutesFloat));
  return {
    minutes: roundedMinutes,
    label: `${hours.toFixed(hours % 1 === 0 ? 0 : 1)} hrs`,
  };
}

export function useStakingPlans() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const fetchPlans = useCallback(async () => {
    if (!ICO?.STAKING_CONTRACT) {
      if (isMountedRef.current) {
        setPlans([]);
        setLoading(false);
        setError("Staking contract address not configured");
      }
      return;
    }

    if (isMountedRef.current) {
      setLoading(true);
      setError(null);
    }

    try {
      const totalPlansBigInt = await readContract(config, {
        abi: ICO.STAKING_ABI,
        address: ICO.STAKING_CONTRACT,
        functionName: "totalPlans",
      });

      const totalPlans = Number(totalPlansBigInt || 0n);

      if (!totalPlans) {
        if (isMountedRef.current) {
          setPlans([]);
          setLoading(false);
        }
        return;
      }

      const fetchedPlans = await Promise.all(
        Array.from({ length: totalPlans }, async (_, index) => {
          const level = BigInt(index + 1);
          const planDetails = await readContract(config, {
            abi: ICO.STAKING_ABI,
            address: ICO.STAKING_CONTRACT,
            functionName: "getPlanDetails",
            args: [level],
          });

          const rewardRaw = planDetails?.rewardPercent ?? planDetails?.[0] ?? 0n;
          const durationRaw = planDetails?.durationLimit ?? planDetails?.[1] ?? 0n;
          const isActive = Boolean(planDetails?.active ?? planDetails?.[2] ?? false);

          const rewardBps = Number(rewardRaw);
          const rewardPercent = rewardBps / 100;
          const rewardPercentFormatted = formatRewardPercent(rewardPercent);
          const durationSeconds = Number(durationRaw);
          const { minutes: durationMinutes, label: durationDisplay } =
            formatDuration(durationSeconds);

          return {
            plan_id: index + 1,
            planName: DEFAULT_PLAN_NAMES[index] ?? `Plan ${index + 1}`,
            rewards: rewardPercent,
            rewardPercentFormatted,
            rewardBps,
            rewardSplit: `${rewardPercentFormatted}% total reward`,
            durationSeconds,
            durationMinutes,
            durationDisplay,
            duration: durationMinutes,
            minPurchase: DEFAULT_MIN_PURCHASE,
            isActive,
          };
        })
      );

      if (isMountedRef.current) {
        setPlans(fetchedPlans);
        setLoading(false);
      }
    } catch (err) {
      console.error("Failed to fetch staking plans", err);
      if (isMountedRef.current) {
        setError(err.message ?? "Failed to fetch staking plans");
        setPlans([]);
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  const activePlans = useMemo(
    () => plans.filter((plan) => plan.isActive),
    [plans]
  );

  const refreshPlans = useCallback(() => {
    fetchPlans();
  }, [fetchPlans]);

  return { plans, activePlans, loading, error, refreshPlans };
}
