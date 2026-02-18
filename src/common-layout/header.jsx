import { ConnectButton } from "@rainbow-me/rainbowkit";

const Header = ({
  onMenuToggle = () => { },
  onMobileMenuToggle = () => { }
}) => {
  return (
    <header className="flex items-center p-4">
      <div className="glow-style rounded-lg px-4 py-2 flex items-center ml-auto gap-5">
        <ConnectButton />
      </div>
    </header>
  );
};

export default Header;
