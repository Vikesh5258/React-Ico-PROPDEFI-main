import React, { useEffect } from 'react'
import LandingHeader from '../components/landing/landing-header';
import LandingFooter from '../components/landing/landing-footer';

const PrivacyPolicy = () => {

  // Ensure we start at the top of the page
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <LandingHeader />
      <div className="max-w-9xl mx-auto px-6 py-12 text-white mt-25">
        <div className='text-center'>
          <h1 className="text-4xl font-bold">PropDeFi Privacy Policy</h1>
          <span><strong>Last Updated:</strong> January 9, 2026</span>
        </div>
        <section className="mt-8 max-w-[1200px]">
          
          <p className='mb-8 '>
            This Privacy Policy explains how information is collected, used, disclosed, and protected in
            connection with the PropDeFi website and related online services (collectively, the “Services”).
            By accessing or using the Services, you acknowledge that you have read and understood this
            Privacy Policy.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-2xl font-semibold mb-2">1. Scope of This Policy</h2>
          <p>This Privacy Policy applies solely to information collected through:</p>
          <ul className="list-disc list-inside font-bold">
            <li>
              The PropDeFi website
            </li>
            <li>
              Related online interfaces and communication channels
            </li>
          </ul>
          <p>It does not apply to third-party websites, blockchain networks, wallets, or external services that may
            be linked or referenced.</p>
        </section>

        <section className="mb-6">
          <h2 className="text-2xl font-semibold mb-2">2. Information We Collect</h2>
          <div>
            <strong>2.1 Information You Provide Voluntarily</strong>
            <p>We may collect information you choose to provide, including:</p>
            <ul className="list-disc list-inside font-bold">
              <li>Name, email address, or contact details</li>
              <li>Communications sent via forms, email, or support channels</li>
              <li>Information submitted in connection with inquiries, updates, or notices</li>
            </ul>
            <p>You are not required to provide personal information to browse the website.</p>
          </div>

          <div className='my-6'>
            <strong>2.2 Automatically Collected Information</strong>
            <p>When you access the Services, we may automatically collect limited technical data, including:</p>
            <ul className="list-disc list-inside font-bold">
              <li>IP address</li>
              <li>Browser type and device information</li>
              <li>Pages visited, timestamps, and interaction data</li>
              <li>Referring URLs</li>
            </ul>
            <p>This data is used for security, analytics, and service improvement.</p>
          </div>

          <div>
            <strong>2.3 Blockchain Data</strong>
            <p>Blockchain networks are <strong>public and decentralized.</strong></p>
            <p>Information recorded on a blockchain (such as wallet addresses and transaction hashes):</p>
            <ul className="list-disc list-inside font-bold">
              <li>Is not collected or controlled by PropDeFi</li>
              <li>Is publicly accessible and immutable</li>
              <li>Is not personal data controlled by PropDeFi</li>
            </ul>
            <p>Users are responsible for safeguarding their wallet information and private keys.</p>
          </div>


        </section>

        <section className="mb-6">
          <h2 className="text-2xl font-semibold mb-2">3. How We Use Information</h2>
          <p>
            We use collected information solely for legitimate business purposes, including:
          </p>
          <ul className="list-disc list-inside font-bold">
            <li>Operating and maintaining the Services</li>
            <li>Responding to inquiries or communications</li>
            <li>Improving website functionality and user experience</li>
            <li>
              Ensuring security, fraud prevention, and system integrity
            </li>
            <li>Complying with legal and regulatory obligations</li>
          </ul>
          <p>We do not sell personal information.</p>
        </section>

        <section className="mb-6">
          <h2 className="text-2xl font-semibold mb-2">4. Cookies and Tracking Technologies</h2>
          <p>
            The Services may use cookies or similar technologies to:
          </p>
          <ul className="list-disc list-inside font-bold">
            <li>Enable basic website functionality</li>
            <li>Analyze traffic and usage patterns</li>
            <li>Improve performance and security</li>
            <p>You may disable cookies through your browser settings, though some features may not function
              properly.</p>
          </ul>
        </section>

        <section className="mb-6">
          <h2 className="text-2xl font-semibold mb-2">5. Information Sharing and Disclosure</h2>
          <p>We do not sell, rent, or trade personal information.</p>
          <span>We may share information only:</span>
          <ul className="list-disc list-inside font-bold">
            <li>With service providers performing functions on our behalf (e.g., hosting, analytics), subject to
              confidentiality obligations</li>
            <li>To comply with legal requirements, court orders, or lawful requests</li>
            <li>To protect the rights, security, or integrity of the Services</li>
          </ul>
        </section>

        <section className="mb-6">
          <h2 className="text-2xl font-semibold mb-2">6. Data Retention</h2>
          <p>
            We retain personal information only for as long as reasonably necessary to:
          </p>
          <ul className="list-disc list-inside font-bold">
            <li>Fulfill the purposes described in this Policy</li>
            <li>Comply with legal or regulatory requirements</li>
            <li>Resolve disputes or enforce agreements</li>
          </ul>
        </section>

        <section className="mb-6">
          <h2 className="text-2xl font-semibold mb-2">7. Data Security</h2>
          <p>
            We implement reasonable administrative, technical, and organizational safeguards to protect
            information.
          </p>
          <span>However, no method of transmission or storage is completely secure.
            You acknowledge and accept that information may be subject to risks beyond our control.</span>
        </section>

        <section className="mb-6">
          <h2 className="text-2xl font-semibold mb-2">8. International Users</h2>
          <p>
            If you access the Services from outside the country where PropDeFi operates, you acknowledge
            that:
          </p>
          <ul className="list-disc list-inside font-bold">
            <li>Your information may be transferred to and processed in other jurisdictions</li>
            <li>Data protection laws may differ from those in your location</li>

          </ul>
          <p>By using the Services, you consent to such transfers.</p>
        </section>

        <section className="mb-6">
          <h2 className="text-2xl font-semibold mb-2">9. Your Rights</h2>
          <p>
            Depending on your jurisdiction, you may have rights to:</p>
          <ul className="list-disc list-inside font-bold">
            <li>Request access to personal information</li>
            <li>Request correction or deletion</li>
            <li>Object to or restrict certain processing</li>
          </ul>
          <p>Requests may be subject to legal limitations and verification requirements.</p>
        </section>

        <section className="mb-6">
          <h2 className="text-2xl font-semibold mb-2">10. Children’s Privacy</h2>
          <p>
            The Services are not intended for individuals under the age of 18.<br />
            We do not knowingly collect personal information from minors.</p>

        </section>

        <section className="mb-6">
          <h2 className="text-2xl font-semibold mb-2">11. Third-Party Links</h2>
          <p>
            The Services may contain links to third-party websites or tools.<br />
            We are not responsible for the privacy practices or content of third parties.</p>
        </section>

        <section className="mb-6">
          <h2 className="text-2xl font-semibold mb-2">12. Changes to This Privacy Policy</h2>
          <p>
            TWe may update this Privacy Policy at any time.<br />
            Changes become effective upon posting to the website..</p>
          <span>Continued use of the Services constitutes acceptance of the revised Policy.</span>
        </section>

        <section className="mb-6">
          <h2 className="text-2xl font-semibold mb-2">13. Contact</h2>
          <p>For privacy-related inquiries, you may contact:</p>
          <strong>PropDeFi</strong><br />
          <a className='text-blue-100' href="mailto:propdefi@gmail.com">propdefi@gmail.com</a>
        </section>
      </div>
      <LandingFooter />

    </>
  )
}

export default PrivacyPolicy;
