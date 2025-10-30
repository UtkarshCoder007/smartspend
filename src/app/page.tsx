// app/page.tsx
import { Suspense } from 'react';
import Link from 'next/link';
import { getServerSession } from "next-auth/next";
import type { Session } from "next-auth"; // This import is correct
import { authOptions } from "@/lib/auth";
import { redirect } from 'next/navigation';

// Import your components
import PdfUploadForm from '@/components/PdfUploadForm';
import TransactionList from '@/components/TransactionList';
import CategoryPieChart from '@/components/CategoryPieChart';
import SignOutButton from '@/components/SignOutButton';

// --- IMPORT OUR NEW FUNCTION ---
import { getTransactionsForUser } from '@/lib/data'; // Adjust path if needed

// --- Define the Transaction type ---
interface Transaction {
  _id: string;
  amount: number;
  category: string;
  note?: string;
  paymentMethod: string;
  date?: string; 
  // Make sure this matches your Mongoose Schema
}

/**
 * Processes data for the chart.
 * (This function is the same as before)
 */
function processChartData(transactions: Transaction[] = []) {
  const categorySpends: { [key: string]: number } = {};
  let totalSpends = 0;
  const safeTransactions = Array.isArray(transactions) ? transactions : [];

  for (const tx of safeTransactions) {
    if (tx.amount > 0) { 
      totalSpends += tx.amount;
      categorySpends[tx.category] = (categorySpends[tx.category] || 0) + tx.amount;
    }
  }

  const chartData = Object.entries(categorySpends).map(([name, value]) => ({
    name,
    value,
  }));

  return { chartData, totalSpends, categorySpends };
}


/**
 * This is your new Dashboard Page!
 */
export default async function DashboardPage() {
  // We still get the session here for the welcome message
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  // --- THIS IS THE FIX ---
  // Call the new function directly. No 'fetch', no HTTP error.
  const { transactions, error } = await getTransactionsForUser(session);
  // -----------------------
  
  const { chartData, totalSpends, categorySpends } = processChartData(transactions);

  return (
    <main className="min-h-screen bg-gray-100 p-4 md:p-10">
      <div className="w-full max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="bg-white shadow-md rounded-2xl p-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">SmartSpend</h1>
            <p className="text-gray-600">
              Welcome back, {session.user?.name || session.user?.email}
            </p>
          </div>
          <SignOutButton /> 
        </div>

        {/* Stats & Add Button */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Stats */}
          <div className="bg-white shadow-md rounded-2xl p-6 md:col-span-1">
            <h2 className="text-sm font-medium text-gray-500">Total Spending</h2>
            <p className="text-3xl font-bold text-red-500">
              ₹{totalSpends.toFixed(2)}
            </p>
          </div>

          {/* Add Manual Transaction Button */}
          <div className="bg-white shadow-md rounded-2xl p-6 flex items-center justify-center md:col-span-1">
            <Link href="/addTransaction">
              <span className="bg-blue-600 text-white px-6 py-4 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg text-center">
                + Add Manually
              </span>
            </Link>
          </div>
          
          {/* --- ADD THE NEW COMPONENT HERE --- */}
          <div className="md:col-span-1">
            <PdfUploadForm />
          </div>

        </div>

        {/* Pie Chart */}
        <Suspense fallback={<p className="text-center">Loading chart...</p>}>
          <CategoryPieChart chartData={chartData} categorySpends={categorySpends} />
        </Suspense>

        {/* Transaction List */}
        <Suspense fallback={<p className="text-center">Loading transactions...</p>}>
          <TransactionList initialTransactions={transactions} fetchError={error} />
        </Suspense>

      </div>
    </main>
  );
}