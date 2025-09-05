import { Button } from "@/components/ui/button";
import { Circle } from "lucide-react";

const WalletButton: React.FC<{
  handleConnect: (walletDetails: EIP6963ProviderDetail) => void;
  walletDetails: EIP6963ProviderDetail;
  isConnected?: boolean;
}> = ({ walletDetails, handleConnect, isConnected }) => {
  return (
    <Button
      onClick={() => handleConnect(walletDetails)}
      className="flex"
      disabled={isConnected}
    >
      <img
        className="w-5 h-5 rounded"
        src={walletDetails.info.icon}
        alt={walletDetails.info.name}
      />
      <span>{walletDetails.info.name}</span>
      {isConnected && <Circle fill="green" size={24} strokeWidth={0} />}
    </Button>
  );
};

export default WalletButton;
