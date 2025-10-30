import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth"; // Adjust path if needed
import { connectDB } from "@/lib/mongodb";  // Adjust path if needed
import Transaction from "@/model/Transaction"; // Adjust path if needed

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(request) {
  // Define variables in a scope the 'catch' block can't access
  // This prevents the exact error you're seeing.
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { text } = await request.json();
    if (!text) {
      return NextResponse.json({ error: "No text provided." }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
     You are an expert financial assistant. Analyze the following text extracted from a bank statement
      and return a valid JSON array of transaction objects.
      
      Rules:
      1. Extract all debit (expense) transactions. Ignore deposits or credits.
      2. Each object in the array must have these exact keys: "date", "description", "amount", "category", "paymentMethod".
      3. "date": Use YYYY-MM-DD format. If the year is missing, assume the current year (2025).
      4. "amount": Must be a positive number.
      5. "category": Assign a category from this list: [5. "category": Assign a category from this list: [
        'Food', 
        'Transport', 
        'Travel', 
        'Bills', 
        'Entertainment', 
        'Shopping', 
        'Health', 
        'Income', 
        'Other'.
      
      --- THIS IS THE FIX ---
      6. "paymentMethod": Assign a value from this *exact* list: ['UPI', 'Cash', 'Card', 'Other']. If the method is 'NetBanking' or something similar, you MUST categorize it as 'Other'.
      --- END OF FIX ---
      
      7. If you cannot find any valid transactions, return an empty array [].
      8. Your response must be *only* the JSON array, with no other text, comments, or markdown.

      Here is the text:
      ---
      ${text}
      ---
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    
    // 1. Clean the text
    let responseText = response.text();
    responseText = responseText.replace(/```json\n/g, "");
    responseText = responseText.replace(/```/g, ""); // Use /g for all
    responseText = responseText.trim();
    
    // 2. Parse the *cleaned* text
    let transactions = JSON.parse(responseText);

    // 3. Save to Database
    if (transactions.length > 0) {
      await connectDB();

      // 'transactionsWithUser' is defined safely *inside* this 'if' block
      const transactionsWithUser = transactions.map(tx => ({
        ...tx,
        userId: session.user.email,
        amount: parseFloat(tx.amount) || 0,
      }));

      await Transaction.insertMany(transactionsWithUser);

      return NextResponse.json({
        message: `Successfully added ${transactionsWithUser.length} transactions.`,
        data: transactionsWithUser,
      });
    }

    return NextResponse.json({ message: "No transactions found to add." });

  } catch (err) {
    // This 'catch' block is now clean.
    // It only references 'err', which is guaranteed to exist.
    console.error("Categorize API Error:", err.message); 
    
    return NextResponse.json(
      { error: "Failed to categorize transactions.", details: err.message },
      { status: 500 }
    );
  }
}