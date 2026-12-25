import { SiteShell } from "@/components/layout/SiteShell";
import { getPromos } from "@/lib/products";
import { getCheckoutSettings } from "@/lib/site-settings";

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [promos, settings] = await Promise.all([
    getPromos(),
    getCheckoutSettings().catch(() => null),
  ]);
  const promoTexts = promos.map((p) => p.text);

  return (
    <SiteShell
      promoTexts={promoTexts}
      textColor={settings?.textColor}
      festivePopup={settings?.festivePopup}
    >
      {children}
    </SiteShell>
  );
}
