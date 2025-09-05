/// <reference types="vite/client" />
/**
 *
 *
 */
interface EIP1193Provider {
  request: (args: RequestArguments) => Promise<unknown>;
  on?: (eventName: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (
    eventName: string,
    listener: (...args: unknown[]) => void,
  ) => void;
  isMetamask?: boolean;
  isCoinbaseWallet?: boolean;
  providers?: EIP1193Provider[];
  chainId?: ProviderConnectionInfo;
}

interface RequestArguments {
  method: string;
  readonly params?: readonly unknown[] | object;
}

interface ProviderConnectionInfo {
  readonly chainId: string;
}

/**
 * Represents the assets needed to display a wallet
 */
interface EIP6963ProviderInfo {
  uuid: string;
  name: string;
  icon: string;
  rdns: string;
}

interface EIP6963ProviderDetail {
  info: EIP6963ProviderInfo;
  provider: EIP1193Provider;
}

interface EIP6963RequestProviderEvent extends Event {
  type: "eip6963:requestProvider";
}

interface EIP6963AnnounceProviderEvent extends CustomEvent {
  type: "eip6963:announceProvider";
  detail: EIP6963ProviderDetail;
}
