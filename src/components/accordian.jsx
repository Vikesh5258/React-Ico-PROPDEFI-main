import { useState } from 'react';

const AccordionItem = ({ index, title, content, openIndex, setOpenIndex }) => {
  const isOpen = openIndex === index;

  return (
    <div className="overflow-hidden border-b dark:border-[#E5E5E51A] py-[22px]">
      <button
        className="w-full flex justify-between items-center px-6 py-3 text-left outline-none focus:!outline-none focus:ring-0 !bg-transparent"
        onClick={() => setOpenIndex(isOpen ? null : index)}
      >
        <span className="text-[18px] font-bold text-[#164997] dark:text-white">{title}</span>
        <span className="text-lg bg-[#CCE5FF] dark:bg-[#CCE5FF1A] w-[56px] h-8 flex items-center justify-center rounded-[1rem] text-[#007CFF]">
          {isOpen ?
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" />
            </svg> :
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
          }
        </span>
      </button>
      <div
        className={`px-6 transition-all duration-300 ease-in-out overflow-hidden ${
            isOpen ? 'max-h-40 pb-4' : 'max-h-0'
          }`}
      >
        <p className="text-textGrayTwo dark:text-white text-base leading-6">{content}</p>
      </div>
    </div>
  );
};

export default function Accordion() {
  const [openIndex, setOpenIndex] = useState(0); // First item open by default

  const items = [
    { title: '1. What is CNSL?', content: 'CNSL is a blockchain-based utility token built on the Ethereum network, backed by the stability of Lending and Borrowing. ' },
    { title: '2. How can I buy CNSL tokens?', content: 'You can purchase PTC tokens through our platform using supported payment methods such as ETH and USDT. Simply create an account, connect your wallet, and complete your purchase.' },
    { title: '3. What is Ethereum?', content: 'Ethereum is a decentralized blockchain with smart contract functionality. Ether is the native cryptocurrency of the platform. Among cryptocurrencies, ether is second only to bitcoin in market capitalization.' },
    { title: '4. Is CNSL a secure platform?', content: 'Yes, PTC operates on blockchain technology, ensuring transparency, security, and decentralized transactions governed by smart contracts.' },
    { title: '5. Are there any transaction fees applicable?', content: 'Yes, Ethereum charges a small gas fee for transactions.' },
  ];

  return (
    <div className="max-w-[60rem] mx-auto mt-10 gap-x-10 gap-y-5">
    {items.map((item, index) => (
      <div key={index} className="w-full">
        <AccordionItem
          index={index}
          title={item.title}
          content={item.content}
          openIndex={openIndex}
          setOpenIndex={setOpenIndex}
        />
      </div>
    ))}
  </div>
  );
}
