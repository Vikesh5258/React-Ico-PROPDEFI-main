import { useEffect, useState } from "react";
import Layout from "./Layouts/Sidebar";
import { ICO } from "../../Utils/Configs";
import { showErrorToast, showSuccessToast } from "../../Utils/toast";

export default function SettingsPage() {
  const [kycEnabled, setKycEnabled] = useState(true);
  const [submitted, setsubmitted] = useState(false);
  const defaultTokenDecimals = ICO.TOKEN_DECIMALS ?? 18;

  const [formData, setFormData] = useState({
    siteName: null,
    ownerAddress: null,
    referral1: 0,
    referral2: 0,
    referral3: 0,
    tokenName: null,
    tokenSymbol: null,
    chain: "ETH",
    tokenDecimal: defaultTokenDecimals,
    contractAddress: null,
    cryptoDecimal: 4,
    fiatDecimal: 2,
    siteLogo: null,
    whitepaper: null,
    tokenLogo: null,
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setsubmitted(true)
        const res = await fetch(`${ICO.SERVER_URL}/api/admin/settings`);
        const data = await res.json();
        console.log(data)
        if (data.status) {
          const s = data.data;
          setFormData({
            siteName: s.site_name || "",
            ownerAddress: s.owner_address || "",
            referral1: s.referral_level1 || 0,
            referral2: s.referral_level2 || 0,
            referral3: s.referral_level3 || 0,
            tokenName: s.token_name || "",
            tokenSymbol: s.token_symbol || "",
            chain: s.chain || "ETH",
            tokenDecimal: s.token_decimal || defaultTokenDecimals,
            contractAddress: s.contract_address || "",
            cryptoDecimal: s.crypto_decimal || 4,
            fiatDecimal: s.fiat_decimal || 2,
            siteLogo: s.site_logo || null,
            whitepaper: s.whitepaper || null,
            tokenLogo: s.token_logo || null,
          });
          setKycEnabled(!!s.kyc_enabled);
        } else {
          setFormData({
            siteName: null,
            ownerAddress: null,
            referral1: 0,
            referral2: 0,
            referral3: 0,
            tokenName: null,
            tokenSymbol: null,
            chain: "ETH",
            tokenDecimal: defaultTokenDecimals,
            contractAddress: null,
            cryptoDecimal: 4,
            fiatDecimal: 2,
            siteLogo: null,
            whitepaper: null,
            tokenLogo: null,
          });
        }
      } catch (err) {
        console.error("Error fetching settings:", err);
        showErrorToast("Failed to fetch settings");

      } finally {
        setsubmitted(false)

      }
    };

    fetchSettings();
  }, []);
  // Handle text/number inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle file inputs
  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (files[0] && files[0].size > 10 * 1024 * 1024) {
      showErrorToast("File size must not exceed 10 MB.");
      e.target.value = "";
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: files[0] }));
  };

  // Submit handler
  const toBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.siteLogo) {
      showErrorToast("Site logo is required");
      return;
    }
    try {
      setsubmitted(true)
      const siteLogoBase64 =
        formData.siteLogo instanceof File ? await toBase64(formData.siteLogo) : formData.siteLogo;

      const whitepaperBase64 =
        formData.whitepaper instanceof File ? await toBase64(formData.whitepaper) : formData.whitepaper;

      const tokenLogoBase64 =
        formData.tokenLogo instanceof File ? await toBase64(formData.tokenLogo) : formData.tokenLogo;

      const payload = {
        site_name: formData.siteName,
        owner_address: formData.ownerAddress,
        referral_level1: formData.referral1,
        referral_level2: formData.referral2,
        referral_level3: formData.referral3,
        kyc_enabled: kycEnabled ? 1 : 0,
        token_name: formData.tokenName,
        token_symbol: formData.tokenSymbol,
        chain: formData.chain,
        token_decimal: formData.tokenDecimal,
        contract_address: formData.contractAddress,
        crypto_decimal: formData.cryptoDecimal,
        fiat_decimal: formData.fiatDecimal,
        site_logo: siteLogoBase64,
        whitepaper: whitepaperBase64,
        token_logo: tokenLogoBase64,
      };

      const res = await fetch(`${ICO.SERVER_URL}/api/admin/updatesettings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to save settings");
      showSuccessToast("Settings saved successfully");
      setTimeout(() => {
        location.reload();
      }, 500);
    } catch (err) {
      console.error(err);
      showErrorToast("Error saving settings");
    } finally {
      setsubmitted(false)

    }
  };


  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <h1 className="text-2xl font-semibold text-white dark:text-white">
          Site Settings
        </h1>

        {/* Settings Form */}
        <div className="glow-style shadow rounded-xl p-6">
          <h2 className="text-lg font-medium text-white mb-4">
            General Settings
          </h2>

          <form
            className="grid grid-cols-1 md:grid-cols-2 gap-6" encType="multipart/form-data"
            onSubmit={handleSubmit}
          >
            {/* Site Name */}
            <div>
              <label className="block text-sm font-medium text-white mb-1">
                Site Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="siteName"
                required
                value={formData.siteName}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 text-sm bg-[#040203] border-white/10 text-white focus:ring-2 focus:ring-sky-500"
              />
            </div>

            {/* Site Logo */}
            <div>
              <label className="block text-sm font-medium text-white mb-1">
                Site Logo
              </label>
              <input
                type="file"
                name="siteLogo"
                required={!formData.siteLogo}
                accept="image/*"
                onChange={handleFileChange}
                className="block w-full text-sm text-white file:mr-3 file:py-1.5 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-[#53A5A7] file:text-white hover:file:bg-[#53A5A7]/90"
              />
              {formData.siteLogo && typeof formData.siteLogo === "string" && (
                <img
                  src={`${formData.siteLogo}`}
                  alt="Site Logo"
                  className="mt-2 h-16"
                />
              )}
            </div>

            {/* Whitepaper */}
            <div className="col-span-2">
              <label className="block text-sm font-medium text-white mb-1">
                Whitepaper
              </label>
              <input
                type="file"
                name="whitepaper"
                required={!formData.whitepaper}

                accept="application/pdf" onChange={handleFileChange}
                className="block w-full text-sm text-white file:mr-3 file:py-1.5 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-[#53A5A7] file:text-white hover:file:bg-[#53A5A7]/90"
              />
              <p className="text-xs text-white mt-1">
                Note: File size must be less than 10 MB.
              </p>
              {formData.whitepaper && typeof formData.whitepaper === "string" && (
                <a
                  href={`${formData.whitepaper}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block mt-2 text-[#53A5A7] underline"
                >
                  View Whitepaper
                </a>
              )}
            </div>

            {/* Owner Address */}
            <div className="col-span-2">
              <label className="block text-sm font-medium text-white mb-1">
                Owner Address <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="ownerAddress"
                required
                value={formData.ownerAddress}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 text-sm bg-[#040203] border-white/10 text-white focus:ring-2 focus:ring-sky-500"
              />
            </div>

            {/* Referral Percentages */}
            {["Level 1"].map((level, i) => (
              <div key={i}>
                <label className="block text-sm font-medium text-white mb-1">
                  {level} Referral Percentage <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  name={`referral${i + 1}`}
                  value={formData[`referral${i + 1}`]}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2 text-sm bg-[#040203] border-white/10 text-white focus:ring-2 focus:ring-sky-500"
                />
              </div>
            ))}

            {/* KYC Toggle */}
            {/* <div className="col-span-2 flex items-center space-x-3">
              <span className="text-sm font-medium text-white">
                KYC
              </span>
              <button
                type="button"
                onClick={() => setKycEnabled(!kycEnabled)}
                className={`w-12 h-6 flex items-center rounded-full p-1 transition ${
                  kycEnabled ? "bg-[#53A5A7]" : "bg-gray-400"
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow transform transition ${
                    kycEnabled ? "translate-x-6" : ""
                  }`}
                />
              </button>
            </div> */}
          </form>
        </div>

        {/* Token Details */}
        <div className="glow-style shadow rounded-xl p-6">
          <h2 className="text-lg font-medium text-white mb-4">
            Token Details
          </h2>

          <form
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
            onSubmit={handleSubmit}
          >
            {[
              { name: "tokenName", label: "Token Name" },
              { name: "tokenSymbol", label: "Token Symbol" },
              { name: "chain", label: "Chain" },
              { name: "tokenDecimal", label: "Token Decimal" },
              { name: "contractAddress", label: "Contract Address" },
              { name: "cryptoDecimal", label: "Crypto Decimal" },
              { name: "fiatDecimal", label: "Fiat Decimal" },
            ].map((field, i) => (
              <div key={i}>
                <label className="block text-sm font-medium text-white mb-1">
                  {field.label} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name={field.name}
                  required
                  value={formData[field.name]}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2 text-sm bg-[#040203] border-white/10 text-white focus:ring-2 focus:ring-sky-500"
                />
              </div>
            ))}

            {/* Token Logo */}
            <div>
              <label className="block text-sm font-medium text-white mb-1">
                Token Logo
              </label>
              <input
                type="file"
                name="tokenLogo"
                required={!formData.tokenLogo}
                accept="image/*"
                onChange={handleFileChange}
                className="block w-full text-sm text-white file:mr-3 file:py-1.5 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-[#53A5A7] file:text-white hover:file:bg-[#53A5A7]/90"
              />
              {formData.tokenLogo && typeof formData.tokenLogo === "string" && (
                <img
                  src={`${formData.tokenLogo}`}
                  alt="Site Logo"
                  className="mt-2 h-16"
                />
              )}
            </div>

            {/* Submit */}
            <div className="col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={submitted}
                className={`bg-[#53A5A7] hover:bg-[#53A5A7]/90 text-white px-6 py-2 rounded-lg shadow ${submitted ? '!cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
              >
                {submitted ? 'processing' : 'Save Settings'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
