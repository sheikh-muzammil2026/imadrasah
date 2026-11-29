import { Suspense } from "react";
import LoginPage from "@/components/public/auth/login";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#E3F2FD] flex items-center justify-center">
          <div className="w-9 h-9 border-3 border-[#2196F3] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <LoginPage />
    </Suspense>
  );
}
