import StakingCard from "./staking-card";
import StakingTransaction from "./staking-transaction";
import { useStakingPlans } from "../hooks/useStakingPlans";

const StakingPage = () => {
  const { activePlans, loading, error } = useStakingPlans();

  return (
    <>
      <div className="flex flex-col gap-4">
        <h2 className="justify-start text-white text-2xl font-bold font-[Zen Dots]">
          Stake Plans
        </h2>
        {loading ? (
          <div className="rounded-lg border border-dashed border-skyblue/40 bg-white dark:bg-[#041011] p-6 text-center text-textGrayTwo dark:text-white">
            Fetching latest staking plans...
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-300 bg-red-50 dark:bg-red-900/40 p-6 text-center text-red-600 dark:text-red-200">
            {error}
          </div>
        ) : activePlans.length === 0 ? (
          <div className="rounded-lg border border-skyblue/40 bg-white dark:bg-[#041011] p-6 text-center text-textGrayTwo dark:text-white">
            No active staking plans available right now. Please check back soon.
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 md:grid-cols-1 gap-4">
            {activePlans.map((plan) => (
              <StakingCard key={plan.plan_id} planDetail={plan} />
            ))}
          </div>
        )}
      </div>
      <div className="mt-5">
        <StakingTransaction />
      </div>
    </>
  );
}

export default StakingPage;
