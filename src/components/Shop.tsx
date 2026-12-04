import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { ProductModal } from "./ProductModal";
import { CheckoutModal } from "./CheckoutModal";

type State = { kind: "product"; id: string } | { kind: "checkout"; id: string; choice?: string } | null;

interface ShopApi {
  openProduct: (id: string) => void;
  openCheckout: (id: string, choice?: string) => void;
  close: () => void;
}

const Ctx = createContext<ShopApi>({ openProduct: () => {}, openCheckout: () => {}, close: () => {} });
export const useShop = () => useContext(Ctx);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(null);
  const close = useCallback(() => setState(null), []);
  const api = useMemo<ShopApi>(() => ({
    openProduct: id => setState({ kind: "product", id }),
    openCheckout: (id, choice) => setState({ kind: "checkout", id, choice }),
    close,
  }), [close]);
  return (
    <Ctx.Provider value={api}>
      {children}
      <ProductModal id={state?.kind === "product" ? state.id : null} onClose={close}
                    onBuy={id => setState({ kind: "checkout", id })} />
      <CheckoutModal id={state?.kind === "checkout" ? state.id : null} initialChoice={state?.kind === "checkout" ? state.choice : undefined}
                     onClose={close} />
    </Ctx.Provider>
  );
}
