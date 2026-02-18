import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Autoplay, Mousewheel, FreeMode } from 'swiper/modules';
import LandingHeader from './landing-header';
import './landing.css';
import LandingFooter from './landing-footer';

const Landing = () => {

  const [activeIndex, setActiveIndex] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();



  useEffect(() => {
    // Check if the page was reloaded
    const navEntry = performance.getEntriesByType("navigation")[0];
    if (navEntry && navEntry.type === "reload") {
      window.history.scrollRestoration = 'manual';
      window.scrollTo(0, 0);
      navigate("/", { replace: true });
    }
  }, []);

  useEffect(() => {
    if (location.state && location.state.scrollTo) {
      const id = location.state.scrollTo;
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    } else if (location.hash) {
      const id = location.hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location]);

  const faqs = [
    {
      question: "What is PropDefi?",
      answer:
        "PropDeFi is a decentralized property-finance platform that allows users to access real-estate value through transparent, asset-backed mechanisms. It uses on-chain logic and structured safeguards to reduce uncertainty, helping homeowners and investors participate in property-based finance in a clear, secure, and accountable way. ",
    },
    {
      question: "Why PropDefi built on BSC ?",
      answer:
        "PropDefi utilizes BSC for its fast transaction speeds, low gas fees, and strong ecosystem, ensuring seamless user experience and efficient token transactions. ",
    },
    {
      question: "Is PropDefi a secure platform?",
      answer:
        "Yes, PropDefi operates on blockchain technology, ensuring transparency, security, and decentralized transactions governed by smart contracts.",
    },
    {
      question: "What payment options are available for PropDefi?",
      answer:
        "PropDefi supports payments using BNB (Binance Coin) and USDT (Tether) on the Binance Smart Chain (BSC).",
    },
    {
      question: "Are there any transaction fees when paying with BNB or USDT?",
      answer:
        "Yes, BSC charges a small gas fee for transactions, which is significantly lower compared to other blockchain networks.",
    },
  ];

  const toggleFAQ = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <div className='bg-[#040203] landing-page-wrapper'>
      <LandingHeader />
      <section id="home" className="hero-sec">
        <div className="container">
          <div className="main-banner-img">
            <div className="banner-main-con">
              <h2>Where Real-World Value Meets DeFi</h2>
              <p>
                We transform real estate, commodities, and other tangible assets
                into tokenized opportunities on the blockchain. Backed by real
                value, our ecosystem brings security, transparency, and stability to
                decentralized finance.
              </p>

              <div className="banner-btn">
                <button onClick={() => window.location.href = 'http://34.171.170.203/dashboard'}>
                  <span>Go to App</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="mission" className="section-padding">
        <div className="container">
          <div className="mission-vision">
            <div className="mission-con">
              <div className="mission-sec">
                <h5>Mission</h5>
                <p>
                  Our mission is to bridge traditional real estate finance with the
                  speed, transparency, and inclusivity of blockchain technology.
                  <br />
                  We are dedicated to transforming illiquid property assets into
                  accessible digital opportunities, empowering homeowners with fair
                  financial solutions and enabling investors worldwide to
                  participate in markets once closed to them.
                </p>
              </div>

              <div className="mission-sec-2">
                <h5>$25M+</h5>
                <p>In real-world assets set for tokenization</p>
              </div>
            </div>

            <div className="vision-con">
              <div className="vision-sec">
                <img src="./assets/images/vision-img-inside.png" alt="" />
              </div>

              <div className="vision-sec-2">
                <div className="vision-para">
                  <h5>Vision</h5>
                  <p>
                    Our vision is to create a world where every property, mortgage,
                    and asset can be seamlessly digitized, traded, and invested in —
                    securely and transparently. We aspire to unlock the $12 trillion
                    real estate equity market and build a global financial ecosystem.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="roadmap" className="roadmap-section">
        <div className="step-sec">
          <div className="step-con">
            <h2>
              Here’s how we’re building the future of real-world assets step by step.
            </h2>
          </div>

          <div className="step-step-con">
            <Swiper
              modules={[ Mousewheel, FreeMode]}
              slidesPerView={1}
              mousewheel={{
                forceToAxis: true,
              }}
              freeMode={{
                enabled: true,
                momentum: true,
              }}
              simulateTouch={true}
              breakpoints={{
                640: {
                  slidesPerView: 1,
                },
                768: {
                  slidesPerView: 2,
                },
                1024: {
                  slidesPerView: 2.4,
                },
              }}
            >

              <SwiperSlide>
                <div className="step-boxes first-child">
                  <div className="boxes">
                    <button>
                      <p>Q4 2025</p>
                    </button>
                  </div>

                  <div className="box-con">
                    <h5>Pilot Program Launch</h5>
                    <ul>
                      <li>Deploy the first mortgage-backed RWA tokens on BSC.</li>
                      <li>
                        Integrate Arc + Nexus infrastructure for tokenization and
                        real-time compliance.
                      </li>
                      <li>
                        Establish regulatory and legal frameworks for compliant
                        operations.
                      </li>
                    </ul>
                  </div>
                </div>
              </SwiperSlide>
              <SwiperSlide>
                <div className="step-boxes second-child">
                  <div className="boxes">
                    <button>
                      <p>Q1 2026</p>
                    </button>
                  </div>

                  <div className="box-con">
                    <h5>CHED (Crypto Home Equity Drawdown)</h5>
                    <ul>
                      <li>Enable automated stablecoin payouts via smart contracts.</li>
                      <li>
                        Integrate AI-powered valuations and oracle feeds for transparency.
                      </li>
                    </ul>
                  </div>
                </div>
              </SwiperSlide>
              <SwiperSlide>
                <div className="step-boxes third-child">
                  <div className="boxes">
                    <button>
                      <p>H1 2026</p>
                    </button>
                  </div>

                  <div className="box-con">
                    <h5>Liquidity Expansion</h5>
                    <ul>
                      <li>List tokenized assets on compliant DEX and ATS platforms.</li>
                      <li>
                        Onboard institutional liquidity providers.
                      </li>
                      <li>
                        Enable cross-chain interoperability and broader DeFi integrations.
                      </li>
                    </ul>
                  </div>
                </div>
              </SwiperSlide>
              <SwiperSlide>
                <div className="step-boxes second-child">
                  <div className="boxes">
                    <button>
                      <p>2027</p>
                    </button>
                  </div>

                  <div className="box-con">
                    <h5>Beyond — Global Scaling</h5>
                    <ul>
                      <li>Expand into international real estate and mortgage markets.</li>
                      <li>
                        Implement DAO governance to empower community-driven decisions.
                      </li>
                      <li>
                        Extend beyond mortgages into additional real-world asset classes.
                      </li>
                    </ul>
                  </div>
                </div>
              </SwiperSlide>
            </Swiper>
          </div>
        </div>
      </section>

      <section id="tokenomics" className="section-padding">
        <div className="container">
          <div className="token-sec">
            <div className="token-head">
              <div className="token-head-con">
                <h2>Utility with purpose. Value with vision.</h2>
                <p>Token Utility</p>
              </div>
              <div className="token-head-img">
                <img src="./assets/images/token-head-img.png" alt="" />
              </div>
            </div>

            <div className="token-box-con">
              {[
                ["token-Icons-1.png", "Transaction Medium", "Pay origination, servicing, and platform fees."],
                ["token-Icons-2.png", "Discount Mechanism", "10-25% fee discount when using OFA for payments."],
                ["token-Icons-3.png", "Staking & Rewards", "Stake OFA to earn a share of platform revenue and liquidity incentives."],
                ["token-Icons-3.png", "Governance", "Token holders vote on ecosystem proposals."],
                ["token-Icons-3.png", "Ecosystem Fuel", "Powering CHED payouts, liquidity pools, and investor access."]
              ].map(([img, title, desc], i) => (
                <div className="token-box" key={i}>
                  <img src={`./assets/images/${img}`} alt="" />
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="tokenomics">
            <img src="./assets/images/Tokenomics.png" alt="" />
          </div>
        </div>
      </section>

      <section className="section-padding faq-section">
        <div className="container">
          <div className="question-sec">
            <div className="question-con">
              <h2>Frequently Asked Questions</h2>
              <p>
                Have questions about our platform? We’ve gathered the most common
                queries to help you understand how our ecosystem works, how our
                token brings real-world assets on-chain, and how you can get started
                with confidence.
              </p>
            </div>
            <div className="question-boxes">
              {faqs.map((faq, index) => (
                <div
                  key={index}
                  className="question-con-icons cursor-pointer"
                  style={{ marginTop: index !== 0 ? "10px" : "0" }}
                  onClick={() => toggleFAQ(index)}
                >
                  <div className="question-para">
                    <h5>{index + 1}. {faq.question}</h5>

                    {activeIndex === index && (
                      <p>{faq.answer}</p>
                    )}
                  </div>

                  <div className="question-icons">
                    <i
                      className={`fa-solid ${activeIndex === index ? "fa-xmark" : "fa-plus"
                        }`}
                    ></i>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div style={{ background: "linear-gradient(180deg, #040203 0%, #2F6364 100%)" }}>
        <section className="section-padding contact-us-section">
          <div className="container">
            <div className="contact-us-container">
              <div className="contact-form-wrapper">
                <h2>Contact Us</h2>
                <form onSubmit={(e) => e.preventDefault()}>
                  <div className="input-group">
                    <label>Name</label>
                    <input type="text" placeholder="Enter your name" />
                  </div>
                  <div className="input-group">
                    <label>Email</label>
                    <input type="email" placeholder="Enter your email ID" />
                  </div>
                  <div className="input-group">
                    <label>Message</label>
                    <textarea placeholder="Enter your Message"></textarea>
                  </div>
                  <button className="send-msg-btn">Send Message</button>
                </form>
              </div>
              <div className="contact-logo-wrapper">
                <img src="/uploads/contact_icon.png" alt="PropDefi Logo" />
              </div>
            </div>
          </div>
        </section>

        {/* <section className="section-padding footer-padding">
          <div className="container">

            <div className="footer">
              <div className="footer-sec spread-out">
                <div className="legal-left">
                  <p onClick={() => navigate("/terms-and-conditions")} style={{ cursor: 'pointer' }}>Terms & Conditions</p>
                </div>

                <div className="footer-con-center">
                  <h6>Follow Us</h6>
                  <p>
                    <a href="mailto:Propdefi@gmail.com" className="footer-email">Propdefi@gmail.com</a>
                  </p>
                </div>

                <div className="legal-right">
                  <p onClick={() => navigate("/privacy-policy")} style={{ cursor: 'pointer' }}>Privacy Policy</p>
                </div>
              </div>
            </div>

            <div className="footer-last">
              <div className="footer-para">
                <p>© 2025 PropDeFi. All rights reserved.</p>
                <h6>PropDeFi</h6>
              </div>
            </div>
          </div>
        </section> */}
        <LandingFooter />
      </div>

    </div>
  )
}

export default Landing;
