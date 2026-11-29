import Navbar from "@/components/public/shared/navbar/navbar";
import Footer from "@/components/public/shared/footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import FloatingChatbot from "@/components/FloatingChatbot";

export default function PublicLayout({ children }) {
  return (
    <div className="flex flex-col min-h-screen bg-[#E3F2FD]">
      <Navbar />
      <main className="flex-1">{children}</main>
      <FloatingChatbot />
      <WhatsAppButton />
      <Footer />
    </div>
  );
}
