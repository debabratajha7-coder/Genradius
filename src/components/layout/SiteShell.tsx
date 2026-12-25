"use client";

import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PromoTicker } from "@/components/layout/PromoTicker";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { MobileOfferBar } from "@/components/layout/MobileOfferBar";
import { FestiveSalePopup } from "@/components/ui/FestiveSalePopup";
import type { FestivePopupSettings } from "@/lib/site-settings";
import type { CSSProperties, ReactNode } from "react";

export function SiteShell({
  children,
  promoTexts,
  textColor,
  festivePopup,
}: {
  children: ReactNode;
  promoTexts: string[];
  textColor?: string;
  festivePopup?: FestivePopupSettings | null;
}) {
  const themeStyle = textColor
    ? ({
        "--foreground": textColor,
        "--ink": textColor,
        color: textColor,
      } as CSSProperties)
    : undefined;

  return (
    <AuthProvider>
      <CartProvider>
        <div
          className="app-shell flex min-h-dvh flex-col bg-white"
          style={themeStyle}
        >
          <PromoTicker texts={promoTexts} />
          <Header />
          <main className="app-main flex-1 pb-2 lg:pb-0">{children}</main>
          <Footer />
          <MobileOfferBar texts={promoTexts} />
          <MobileTabBar />
          <CartDrawer />
          <FestiveSalePopup popup={festivePopup} />
        </div>
      </CartProvider>
    </AuthProvider>
  );
}
