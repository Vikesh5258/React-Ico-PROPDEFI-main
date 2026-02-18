import React, { useMemo, useState } from "react";
import Layout from "./Layouts/Sidebar";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useStakingPlans } from "../../hooks/useStakingPlans";
import { ICO } from "../../Utils/Configs";
import { showErrorToast, showLoadingToast, showSuccessToast } from "../../Utils/toast";
import { writeContract, waitForTransactionReceipt } from "@wagmi/core";
import { config } from "../../main";
import { Loader2, Pencil, Plus, RefreshCcw, X, Check } from "lucide-react";

const INITIAL_ADD_FORM = {
  rewardPercent: "",
  durationMinutes: "",
  active: true,
};

const INITIAL_EDIT_FORM = {
  rewardPercent: "",
  durationMinutes: "",
  active: true,
};

const parseNumberInput = (value) => {
  if (value === null || value === undefined) return "";
  if (Number.isNaN(Number(value))) return "";
  return value.toString();
};

const toBasisPoints = (percent) => {
  const num = Number(percent);
  if (!Number.isFinite(num) || num < 0) {
    throw new Error("Reward percent must be a positive number");
  }
  return BigInt(Math.round(num * 100));
};

const toSeconds = (minutes) => {
  const num = Number(minutes);
  if (!Number.isFinite(num) || num <= 0) {
    throw new Error("Duration must be greater than zero");
  }
  return BigInt(Math.round(num * 60));
};

const formatPercent = (bps) => {
  return (Number(bps) / 100).toFixed(2).replace(/\.00$/, "");
};

export default function StakingPlans() {
  const { isConnected, address } = useAccount();
  const { plans, loading, error, refreshPlans } = useStakingPlans();
  const [addForm, setAddForm] = useState(INITIAL_ADD_FORM);
  const [editForm, setEditForm] = useState(INITIAL_EDIT_FORM);
  const [editingPlanId, setEditingPlanId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sortedPlans = useMemo(() => {
    return [...plans].sort((a, b) => a.plan_id - b.plan_id);
  }, [plans]);

  const resetAddForm = () => setAddForm(INITIAL_ADD_FORM);

  const handleAddPlan = async (event) => {
    event.preventDefault();

    if (!isConnected || !address) {
      showErrorToast("Connect your admin wallet first");
      return;
    }

    try {
      setIsSubmitting(true);
      showLoadingToast("Submitting new staking plan...");

      const rewardBps = toBasisPoints(addForm.rewardPercent);
      const durationSeconds = toSeconds(addForm.durationMinutes);

      const txHash = await writeContract(config, {
        abi: ICO.STAKING_ABI,
        address: ICO.STAKING_CONTRACT,
        functionName: "addPlan",
        args: [rewardBps, durationSeconds, addForm.active],
      });

      await waitForTransactionReceipt(config, {
        hash: txHash,
        confirmations: 1,
      });

      showSuccessToast("Staking plan added successfully");
      resetAddForm();
      refreshPlans();
    } catch (err) {
      console.error("Failed to add staking plan", err);
      showErrorToast(err?.shortMessage || err?.message || "Add plan failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEditing = (plan) => {
    setEditingPlanId(plan.plan_id);
    setEditForm({
      rewardPercent: parseNumberInput(plan.rewards),
      durationMinutes: parseNumberInput(plan.durationMinutes),
      active: Boolean(plan.isActive),
    });
  };

  const cancelEditing = () => {
    setEditingPlanId(null);
    setEditForm(INITIAL_EDIT_FORM);
  };

  const handleUpdatePlan = async (event) => {
    event.preventDefault();

    if (!editingPlanId) {
      showErrorToast("Select a plan to update");
      return;
    }

    if (!isConnected || !address) {
      showErrorToast("Connect your admin wallet first");
      return;
    }

    try {
      setIsSubmitting(true);
      showLoadingToast("Updating staking plan...");

      const rewardBps = toBasisPoints(editForm.rewardPercent);
      const durationSeconds = toSeconds(editForm.durationMinutes);

      const txHash = await writeContract(config, {
        abi: ICO.STAKING_ABI,
        address: ICO.STAKING_CONTRACT,
        functionName: "updatePlan",
        args: [BigInt(editingPlanId), rewardBps, durationSeconds, editForm.active],
      });

      await waitForTransactionReceipt(config, {
        hash: txHash,
        confirmations: 1,
      });

      showSuccessToast("Plan updated successfully");
      cancelEditing();
      refreshPlans();
    } catch (err) {
      console.error("Failed to update staking plan", err);
      showErrorToast(err?.shortMessage || err?.message || "Update failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderWalletGate = () => (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      <div className="glow-style rounded-lg px-4 py-2">
        <ConnectButton label="Connect Admin Wallet" />
      </div>
      <p className="text-sm text-gray-400 text-center max-w-md">
        Connect the admin wallet with permission to manage staking plans before making updates.
      </p>
    </div>
  );

  return (
    <Layout>
      <div className="p-6 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-white">Staking Plans</h1>
            <p className="text-sm text-white">
              Manage the on-chain staking plans. Reward rates are entered as percentages and durations in minutes.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => refreshPlans()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-skyblue/40 px-3 py-2 text-sm text-skyblue hover:bg-skyblue/10 transition disabled:opacity-50"
            >
              <RefreshCcw size={16} />
              Refresh
            </button>
            <div className="hidden sm:block glow-style rounded-lg px-4 py-2">
              <ConnectButton />
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-red-200">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center gap-3 text-black-300">
            <Loader2 className="animate-spin" size={18} />
            Fetching staking plans...
          </div>
        ) : (
          <div className="glow-style border border-white/10 rounded-2xl overflow-hidden p-4">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#040203] text-white uppercase text-xs">
                  <tr>
                    <th className="px-4 py-3">Plan ID</th>
                    <th className="px-4 py-3">Display Name</th>
                    <th className="px-4 py-3">Reward %</th>
                    <th className="px-4 py-3">Lock Duration</th>
                    <th className="px-4 py-3">Active</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedPlans.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-white">
                        No staking plans found.
                      </td>
                    </tr>
                  ) : (
                    sortedPlans.map((plan) => (
                      <tr key={plan.plan_id} className="border-t border-white/10 text-white">
                        <td className="px-4 py-3 font-mono text-xs">{plan.plan_id}</td>
                        <td className="px-4 py-3">{plan.planName}</td>
                        <td className="px-4 py-3">{formatPercent(plan.rewardBps)}%</td>
                        <td className="px-4 py-3">{plan.durationDisplay}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${plan.isActive
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-gray-500/20 text-white"
                              }`}
                          >
                            <span className="size-2 rounded-full bg-current" />
                            {plan.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => startEditing(plan)}
                            className="inline-flex items-center gap-2 rounded-lg border border-skyblue/40 px-3 py-1.5 text-xs text-skyblue hover:bg-skyblue/10 transition"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="glow-style border border-white/10 rounded-2xl p-6">
          <h2 className="text-lg font-medium text-white flex items-center gap-2">
            <Plus size={16} /> Add New Plan
          </h2>
          <p className="text-sm text-white mt-1">
            Enter the reward as a percentage (e.g., 12.5) and the lock duration in minutes. Plans are stored on-chain immediately after submission.
          </p>
          {!isConnected ? (
            renderWalletGate()
          ) : (
            <form className="mt-4 grid gap-4 md:grid-cols-3" onSubmit={handleAddPlan}>
              <div className="flex flex-col gap-2">
                <label className="text-sm text-white">Reward %</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={addForm.rewardPercent}
                  onChange={(e) => setAddForm((prev) => ({ ...prev, rewardPercent: e.target.value }))}
                  className="rounded-lg border border-white/10 bg-[#040203] px-3 py-2 text-sm text-white focus:border-skyblue focus:outline-none"
                  placeholder="e.g. 10"
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm text-white">Lock Duration (minutes)</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={addForm.durationMinutes}
                  onChange={(e) => setAddForm((prev) => ({ ...prev, durationMinutes: e.target.value }))}
                  className="rounded-lg border border-white/10 bg-[#040203] px-3 py-2 text-sm text-white focus:border-skyblue focus:outline-none"
                  placeholder="e.g. 60"
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm text-gray-300">Status</label>
                <select
                  value={addForm.active ? "active" : "inactive"}
                  onChange={(e) => setAddForm((prev) => ({ ...prev, active: e.target.value === "active" }))}
                  className="rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white focus:border-skyblue focus:outline-none"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="md:col-span-3 flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-skyblue px-4 py-2 text-sm font-medium text-white hover:bg-skyblue/90 transition disabled:opacity-60"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : <Check size={16} />}
                  Submit Plan
                </button>
              </div>
            </form>
          )}
        </div>

        {editingPlanId && (
          <div className="glow-style border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-medium text-white flex items-center gap-2">
                  <Pencil size={16} /> Update Plan #{editingPlanId}
                </h2>
                <p className="text-sm text-gray-400 mt-1">
                  Adjust the reward percentage or lock duration. Use the status selector to enable or pause the plan.
                </p>
              </div>
              <button
                type="button"
                onClick={cancelEditing}
                className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-3 py-1.5 text-xs text-red-300 hover:bg-red-500/10"
              >
                <X size={14} /> Cancel
              </button>
            </div>

            {!isConnected ? (
              renderWalletGate()
            ) : (
              <form className="mt-4 grid gap-4 md:grid-cols-3" onSubmit={handleUpdatePlan}>
                <div className="flex flex-col gap-2">
                  <label className="text-sm text-gray-300">Reward %</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editForm.rewardPercent}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, rewardPercent: e.target.value }))}
                    className="rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white focus:border-skyblue focus:outline-none"
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm text-gray-300">Lock Duration (minutes)</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={editForm.durationMinutes}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, durationMinutes: e.target.value }))}
                    className="rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white focus:border-skyblue focus:outline-none"
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm text-gray-300">Status</label>
                  <select
                    value={editForm.active ? "active" : "inactive"}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, active: e.target.value === "active" }))}
                    className="rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white focus:border-skyblue focus:outline-none"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div className="md:col-span-3 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={cancelEditing}
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-700 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800"
                  >
                    <X size={14} /> Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-600 transition disabled:opacity-60"
                  >
                    {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : <Check size={16} />}
                    Save Changes
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        <div className="sm:hidden glow-style rounded-lg px-4 py-2">
          <ConnectButton />
        </div>
      </div>
    </Layout>
  );
}
