import React from "react";
import { Badge, Button } from "@radix-ui/themes";

import {
  CodeSandboxLogoIcon,
  DrawingPinIcon,
  RocketIcon,
} from "@radix-ui/react-icons";
import {
  EIP6963EventNames,
  LOCAL_STORAGE_KEYS,
  SupportedChainId,
  isPreviouslyConnectedProvider,
  isSupportedChain,
  switchChain,
} from "./config";
import WalletButton from "./components/WalletButton";

function App() {
  const [injectedProviders, setInjectedProviders] = React.useState<
    Map<string, EIP6963ProviderDetail>
  >(new Map());

  const [connection, setConnection] = React.useState<{
    providerUUID: string;
    accounts: string[];
    chainId: number;
  } | null>(null);

  React.useEffect(() => {
    const onAnnounceProvider = (event: EIP6963AnnounceProviderEvent) => {
      const { icon, rdns, uuid, name } = event.detail.info;

      if (!icon || !rdns || !uuid || !name) {
        console.error("invalid eip6963 provider info received");
        return;
      }
      setInjectedProviders((prevProviders) => {
        const providers = new Map(prevProviders);
        providers.set(uuid, event.detail);
        return providers;
      });

      //This ensures that on page load the provider that was previously connnected is automatically connected
      //It help prevent the need to manually reconnect again when the page reloads

      if (isPreviouslyConnectedProvider(rdns)) {
        handleConnectProvider(event.detail);
      }
    };

    //Add event listener for EIP6963 announce provider events
    window.addEventListener(
      EIP6963EventNames.Announce,
      onAnnounceProvider as EventListener,
    );

    // Dispatch the request for EIP 6963 provider
    window.dispatchEvent(new Event(EIP6963EventNames.Request));

    return () => {
      window.removeEventListener(
        EIP6963EventNames.Announce,
        onAnnounceProvider as EventListener,
      );
      setInjectedProviders(new Map());
    };
  }, []);

  console.log(injectedProviders);

  async function handleConnectProvider(
    selectProviderDetails: EIP6963ProviderDetail,
  ) {
    const { provider, info } = selectProviderDetails;

    try {
      const accounts = (await provider.request({
        method: "eth_requestAccounts",
      })) as string[];
      const chainId = await provider.request({ method: "eth_chainId" });

      setConnection({
        providerUUID: info.uuid,
        accounts,
        chainId: Number(chainId),
      });
      localStorage.setItem(
        LOCAL_STORAGE_KEYS.PREVIOUSLY_CONNECTED_PROVIDER_RDNS,
        info.rdns,
      );
    } catch (error) {
      console.error(error);
      throw new Error("Failed to connect to provider");
    }
  }

  /**
   * @title handleSwitchChain
   * @dev Function to handle switching the chain.
   */
  const handleSwitchChain = async () => {
    try {
      if (!connection) return;
      const provider = injectedProviders.get(connection.providerUUID)!.provider;
      const chain = isSupportedChain(connection.chainId)
        ? connection.chainId === SupportedChainId.SEPOLIA
          ? SupportedChainId.MAINNET
          : SupportedChainId.SEPOLIA
        : SupportedChainId.SEPOLIA;
      await switchChain(chain, provider);
      setConnection({
        ...connection,
        chainId: chain,
      });
    } catch (error) {
      console.error(error);
    }
  };

  /**
   * @title handleDisconnect
   * @dev Function to handle disconnecting from the provider.
   */
  const handleDisconnect = () => {
    setConnection(null);
    localStorage.removeItem(
      LOCAL_STORAGE_KEYS.PREVIOUSLY_CONNECTED_PROVIDER_RDNS,
    );
  };

  const connectedInjectectProvider =
    connection && injectedProviders.get(connection.providerUUID);

  return (
    <div className="max-w-[1440px] mx-auto font-mono p-16">
      <div className="border-b p-4 flex flex-row gap-2">
        <CodeSandboxLogoIcon width={36} height={36} />
        <h1 className="font-bold text-4xl">EIP6963 Playground</h1>
      </div>
      <div className="w-full mx-auto py-4">
        <div className=" flex flex-col md:flex-row gap-4 p-4 md:p-0 justify-between">
          <div className="w-full md:w-1/2">
            <div className="flex flex-row gap-2 mb-4">
              <h2 className="text-2xl">Available Injected wallets</h2>
              <RocketIcon width={24} height={24} />
            </div>
            {injectedProviders.size === 0 ? (
              <div>
                You do not have any wallet extension installed on your browser
              </div>
            ) : (
              <div className="flex gap-2 mb-4 flex-wrap">
                {Array.from(injectedProviders).map(
                  // eslint-disable-next-line @typescript-eslint/no-unused-vars
                  ([_, { info, provider }]) => (
                    <WalletButton
                      key={info.uuid}
                      handleConnect={handleConnectProvider}
                      walletDetails={{ info, provider }}
                      isConnected={connection?.providerUUID === info.uuid}
                    />
                  ),
                )}
              </div>
            )}
          </div>
          <div className="w-full md:w-1/2">
            <div className="flex flex-row gap-2">
              <h2 className="text-2xl">Connection Details</h2>
              <DrawingPinIcon width={24} height={24} />
            </div>
            <div className="">
              {connectedInjectectProvider?.info ? (
                <div className="flex flex-col gap-2">
                  <div>
                    <span>Connected to:</span>
                    {
                      <div>
                        <span>
                          {}
                          {connectedInjectectProvider.info.name}
                        </span>{" "}
                        <img
                          className="w-5 h-5 rounded"
                          src={connectedInjectectProvider.info.icon}
                          alt={connectedInjectectProvider.info.name}
                        />
                      </div>
                    }
                  </div>
                  <div className="flex">
                    <span>Chain ID:</span>
                    <div className="flex flex-row gap-2">
                      <span>{connection?.chainId}</span>
                      {isSupportedChain(connection?.chainId) ? (
                        <Badge color="green">Supported</Badge>
                      ) : (
                        <Badge color="orange">Unsupported</Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-row gap-2">
                    <span>Accounts:</span>
                    <span>
                      {connection?.accounts.map((account) => (
                        <span key={account}>{account}</span>
                      ))}
                    </span>
                  </div>
                  <div>
                    <Button
                      onClick={handleSwitchChain}
                      className="cursor-pointer"
                    >
                      Switch Chain
                    </Button>
                  </div>
                  <div>
                    <Button onClick={handleDisconnect}>Disconnect</Button>
                  </div>
                  <div></div>
                </div>
              ) : (
                <div>Not connected</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
