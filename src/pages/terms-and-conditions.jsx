import React, { useEffect } from "react";
import LandingFooter from '../components/landing/landing-footer';
import LandingHeader from '../components/landing/landing-header';

const TermAndCondition = () => {

  // Ensure we start at the top of the page
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <>
      <LandingHeader />
      <div className="max-w-9xl mx-auto px-6 py-12 mt-25">
        <div className="text-center">
          <h1 className="text-4xl font-bold">
            PropDeFi Token – Terms and Conditions
          </h1>
          <span className="mt-2"><strong>Last Updated:</strong> January 9, 2026</span>
        </div>
        <section className="mt-8 max-w-[1200px]">

          <p>These Terms and Conditions (“Terms”) govern the acquisition, holding, transfer, and use of
            the PropDeFi Token (“Token”). By acquiring, holding, or using the Token, you acknowledge that
            you have read, understood, and agreed to these Terms.</p>
          <p className="mt-8">If you do not agree, you must not acquire, hold, or use the Token.</p>
        </section>


        <section className="mt-6">
          <h2 className="text-2xl font-semibold mb-2">1. Nature of the PropDeFi Token</h2>
          <p>The PropDeFi Token is a blockchain-based utility and governance token designed solely for
            functional use within the PropDeFi ecosystem.</p>
          <span>The Token:</span>
          <ul className="list-disc list-inside font-bold">
            <li>
              Is not equity, debt, or a security
            </li>
            <li>
              Does not represent ownership, title, or interest in any real estate or asset
            </li>
            <li>Does not provide dividends, profit-sharing, revenue rights, or financial returns</li>
            <li>Does not constitute an investment contract</li>
          </ul>
          <p>No expectation of profit should arise solely from acquiring, holding, or using the Token.</p>
        </section>

        <section className="mt-6">
          <h2 className="text-2xl font-semibold mb-2">2. No Investment Purpose</h2>
          <p>The PropDeFi Token is not offered or intended as an investment.</p>
          <span>Nothing relating to the Token constitutes:</span>
          <ul className="list-disc list-inside font-bold">
            <li>
              An offer to sell or a solicitation to buy securities
            </li>
            <li>
              Financial, investment, legal, or tax advice
            </li>
            <li>A promise or expectation of appreciation, yield, or liquidity</li>
          </ul>
          <p>You acknowledge that any value associated with the Token is derived solely from its utility and
            usage within the ecosystem, not from speculative or investment characteristics.</p>
        </section>

        <section className="mt-6">
          <h2 className="text-2xl font-semibold mb-2">3. Token Utility</h2>
          <p>Subject to ecosystem rules and availability, the Token may be used for:</p>
          <ul className="list-disc list-inside font-bold">
            <li>
              Payment or settlement of ecosystem-related fees
            </li>
            <li>
              Staking for access privileges or participation roles
            </li>
            <li>Participation in non-binding governance processes</li>
            <li>Access-tier qualification within the ecosystem</li>
          </ul>
          <p>All utilities are functional in nature and may be modified, limited, or discontinued at any time.</p>
        </section>

        <section className="mt-6">
          <h2 className="text-2xl font-semibold mb-2">4. No Guarantee of Utility or Availability</h2>
          <p>The issuer makes no representation or warranty that:</p>
          <ul className="list-disc list-inside font-bold">
            <li>
              Any specific utility will be maintained
            </li>
            <li>
              The Token will be supported by any platform, exchange, or application
            </li>
            <li>Token functionality will remain unchanged</li>
          </ul>
          <p>Utilities may evolve, be restricted, or be removed entirely due to technical, regulatory, or operational
            considerations.</p>
        </section>

        <section className="mt-6">
          <h2 className="text-2xl font-semibold mb-2">5. No Transferability</h2>
          <p>The Token is generally transferable on compatible blockchain networks, subject to:</p>
          <ul className="list-disc list-inside font-bold">
            <li>
              Applicable laws and regulations
            </li>
            <li>
              Compliance requirements
            </li>
            <li>Technical or protocol-level restrictions</li>
          </ul>
          <p>Transferability does not imply liquidity, market demand, or price stability.</p>
        </section>

        <section className="mt-6">
          <h2 className="text-2xl font-semibold mb-2">6. Regulatory Status</h2>
          <p>TRegulatory treatment of digital tokens varies by jurisdiction and may change over time.</p>
          <span>You are solely responsible for:</span>
          <ul className="list-disc list-inside font-bold">
            <li>
              Determining whether acquisition or use of the Token is lawful in your jurisdiction
            </li>
            <li>
              Complying with all applicable laws, regulations, and tax obligations
            </li>
          </ul>
          <p>The issuer makes no representations regarding regulatory classification in any jurisdiction.</p>
        </section>

        <section className="mt-6">
          <h2 className="text-2xl font-semibold mb-2">7. No Rights or Claims</h2>
          <p>Holding the Token does not grant any rights to:</p>
          <ul className="list-disc list-inside font-bold">
            <li>
              Assets, revenues, or profits
            </li>
            <li>
              Voting rights in any legal entity
            </li>
            <li>Governance beyond non-binding, protocol-defined participation</li>
            <li>Claims against the issuer or any affiliated entity</li>
          </ul>
          <p>The Token does not create any fiduciary, partnership, or agency relationship.</p>
        </section>

        <section className="mt-6">
          <h2 className="text-2xl font-semibold mb-2">8. Risks</h2>
          <p>You acknowledge and accept that holding or using the Token involves risks, including but not limited
            to:</p>
          <ul className="list-disc list-inside font-bold">
            <li>
              Market volatility
            </li>
            <li>
              Loss of value
            </li>
            <li>Loss of access due to private key compromise</li>
            <li>Smart-contract or blockchain failures</li>
            <li>Regulatory changes</li>
          </ul>
          <p>You accept full responsibility for all risks associated with the Token.</p>
        </section>

        <section className="mt-6">
          <h2 className="text-2xl font-semibold mb-2">9. No Warranties</h2>
          <p>The Token is provided “as is” and “as available.”
            All warranties, express or implied, are expressly disclaimed, including fitness for a particular purpose
            or non-infringement.</p>
          <p>You accept full responsibility for all risks associated with the Token.</p>
        </section>

        <section className="mt-6">
          <h2 className="text-2xl font-semibold mb-2">10. Limitation of Liability</h2>
          <p>To the maximum extent permitted by law, the issuer and its affiliates shall not be liable for any:</p>
          <ul className="list-disc list-inside font-bold">
            <li>
              Direct or indirect losses
            </li>
            <li>
              Financial or economic damages
            </li>
            <li>Loss of tokens, access, or value</li>
            <li>Regulatory or tax consequences</li>
          </ul>
          <p>arising from possession, use, or transfer of the Token.</p>
        </section>

        <section className="mt-6">
          <h2 className="text-2xl font-semibold mb-2">11. Tax Responsibility</h2>
          <p>You are solely responsible for determining and fulfilling any tax obligations arising from:</p>
          <ul className="list-disc list-inside font-bold">
            <li>
              Holding the Token
            </li>
            <li>
              Transferring the Token
            </li>
            <li>Receiving any rewards or incentives</li>
          </ul>
          <p>No tax advice is provided.</p>
        </section>

        <section className="mt-6">
          <h2 className="text-2xl font-semibold mb-2">12. Amendments</h2>
          <p>These Terms may be amended at any time without prior notice.<br />
            Continued possession or use of the Token constitutes acceptance of the updated Terms.</p>
        </section>

        <section className="mt-6">
          <h2 className="text-2xl font-semibold mb-2">13. Governing Law</h2>
          <p>These Terms are governed by the laws applicable to the issuing entity, without regard to conflict-of-
            law principles.</p>
        </section>


        <section className="mt-6">
          <h2 className="text-2xl font-semibold mb-2">14. Final Acknowledgment</h2>
          <p>By acquiring, holding, or using the PropDeFi Token, you confirm that:</p>
          <ul className="list-disc list-inside font-bold">
            <li>
              You understand the Token is not an investment
            </li>
            <li>
              You assume all risks associated with the Token
            </li>
            <li>You have not relied on any representations outside these Terms</li>
          </ul>
        </section>
      </div>
      <LandingFooter />
    </>
  )
}

export default TermAndCondition;
