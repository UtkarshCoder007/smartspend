// src/lib/data.ts

// --- Import the Session type ---
import type { Session } from "next-auth"; 
import { connectDB } from "@/lib/mongodb";  
import Transaction from "@/model/Transaction"; 

/**
 * This function now accepts the user's session as an argument.
 */
export async function getTransactionsForUser(session: Session | null) { // <-- MODIFIED
  try {
    // const session = await getServerSession(authOptions); // <-- DELETE THIS LINE

    if (!session || !session.user?.email) {
      throw new Error("Unauthorized: No user session found.");
    }

    await connectDB();

    const transactions = await Transaction.find({
      userId: session.user.email
    }).sort({ createdAt: -1 });

    const plainTransactions = JSON.parse(JSON.stringify(transactions));

    return { transactions: plainTransactions, error: null };

  } catch (err: any) {
    console.error("Database error in getTransactionsForUser:", err);
    return { transactions: [], error: err.message || "Failed to fetch transactions." };
  }
}