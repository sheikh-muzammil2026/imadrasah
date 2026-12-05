import AdminFinanceClient from "@/components/dashboard/AdminFinanceClient";
import { siteConfig } from "@/config/siteConfig";
import {
  fetchFinanceCategoriesServer,
  fetchFinanceTransactionsServer,
} from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: siteConfig.pageMetadata.adminFinance.title,
};

export default async function FinancePage() {
  const [initialCategories, txData] = await Promise.all([
    fetchFinanceCategoriesServer(),
    fetchFinanceTransactionsServer(),
  ]);

  return (
    <AdminFinanceClient
      initialCategories={initialCategories}
      initialTransactions={txData.transactions}
      initialMetrics={txData.metrics}
    />
  );
}
