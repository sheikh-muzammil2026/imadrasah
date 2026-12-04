import AdminFinanceClient from "@/components/dashboard/AdminFinanceClient";
import {
  fetchFinanceCategoriesServer,
  fetchFinanceTransactionsServer,
} from "@/lib/express-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "হিসাব ও অর্থ ব্যবস্থাপনা | কুরআন কানন",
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
