import AdminFinanceClient from "@/components/dashboard/AdminFinanceClient";
import { siteConfig } from "@/config/siteConfig";
import {
  getServerSessionUser,
  fetchFinanceCategoriesServer,
  fetchFinanceTransactionsServer,
} from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: siteConfig.pageMetadata.adminFinance.title,
};

export default async function FinancePage() {
  const [sessionUser, initialCategories, txData] = await Promise.all([
    getServerSessionUser(),
    fetchFinanceCategoriesServer(),
    fetchFinanceTransactionsServer(),
  ]);

  return (
    <AdminFinanceClient
      sessionUser={sessionUser}
      initialCategories={initialCategories}
      initialTransactions={txData.transactions}
      initialMetrics={txData.metrics}
    />
  );
}
