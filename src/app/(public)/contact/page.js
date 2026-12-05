import ContactComponent from "@/components/public/contact/ContactComponent";
import { siteConfig } from "@/config/siteConfig";

export const metadata = {
  title: siteConfig.pageMetadata.contact.title,
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex items-center justify-center">
      <div className="w-full">
        <ContactComponent />
      </div>
    </div>
  );
}
