import DonationClient from "@/components/public/donation/DonationClient";
import { siteConfig } from "@/config/siteConfig";

export const metadata = {
  title: "সদকা ও অনুদান | কুরআন কানন",
};

export default function DonationPage() {
  return (
    <DonationClient
      paymentAccounts={siteConfig.paymentAccounts}
      contact={siteConfig.contact}
    />
  );
}
