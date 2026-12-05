import DonationClient from "@/components/public/donation/DonationClient";
import { siteConfig } from "@/config/siteConfig";

export const metadata = {
  title: siteConfig.pageMetadata.donation.title,
};

export default function DonationPage() {
  return (
    <DonationClient
      paymentAccounts={siteConfig.paymentAccounts}
      contact={siteConfig.contact}
    />
  );
}
