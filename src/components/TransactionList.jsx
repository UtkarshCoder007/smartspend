"use client";
import { useEffect, useState } from "react";

export default function TransactionList({ initialTransactions, fetchError }) {
  const [transactions, setTransactions] = useState(initialTransactions || []);
  const [loading, setLoading] = useState(!initialTransactions);
  const [error, setError] = useState(fetchError || "");
  const [editingId, setEditingId] = useState(null);
  const [editCategory, setEditCategory] = useState("");

  const fetchTransactions = async () => {
    try {
      setError("");
      const res = await fetch("/api/transactions");
      const data = await res.json();

      if (res.ok && Array.isArray(data)) setTransactions(data);
      else {
        console.error("API Error:", data);
        setError(data.error || "Failed to fetch transactions");
        setTransactions([]);
      }
    } catch (err) {
      console.error("Error fetching transactions: ", err);
      setError("Network error. Please try again.");
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      setTransactions(transactions.filter((t) => t._id !== id));
    } catch (err) {
      console.error("Error deleting: ", err);
    }
  };

  const handleEditClick = (tx) => {
    setEditingId(tx._id);
    setEditCategory(tx.category);
  };

  const handleCategoryChange = (e) => {
    setEditCategory(e.target.value);
  };

  const handleSave = async (id) => {
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({category: editCategory }),
      });

      if (!res.ok) throw new Error("Failed to update");

      const updatedTx = await res.json();
      setTransactions(transactions.map((t) => (t._id === id ? updatedTx : t)));
      setEditingId(null);
    } catch (err) {
      console.error("Error updating transaction:", err);
    }
  };

  if (loading) return <p>Loading...</p>;

  const safeTransactions = Array.isArray(transactions) ? transactions : [];

  return (
    <div className="max-w-2xl mx-auto mt-8 bg-white shadow-md p-6 rounded-2xl">
      <h2 className="text-xl font-semibold mb-4">All Expenses</h2>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      {safeTransactions.length === 0 ? (
        <p className="text-gray-500">No transactions yet.</p>
      ) : (
        <ul className="space-y-3">
          {transactions.map((tx) => (
            <li key={tx._id} className="flex justify-between items-center border-b pb-2">
              
              {/* --- VIEW MODE --- */}
              <div className="flex-grow">
                <p className="font-medium">{tx.note || tx.category}</p>
                <p className="text-sm text-gray-500">
                  ₹{tx.amount} • {tx.paymentMethod}
                </p>
              </div>

              {/* --- EDITING LOGIC --- */}
              {editingId === tx._id ? (
                // --- 1. EDIT MODE ---
                <div className="flex gap-2 items-center">
                  <select
                    name="category"
                    value={editCategory}
                    onChange={handleCategoryChange}
                    className="border p-1 rounded w-36"
                  >
                    <option>Food</option>
                    <option>Travel</option>
                    <option>Bills</option>
                    <option>Entertainment</option>
                    <option>Other</option>
                  </select>
                  <button onClick={() => handleSave(tx._id)} className="text-green-600">Save</button>
                  <button onClick={() => setEditingId(null)} className="text-gray-500">Cancel</button>
                </div>
              ) : (
                // --- 2. VIEW MODE ---
                <div className="flex gap-3 items-center">
                  <span className="text-sm font-medium bg-gray-100 text-gray-700 px-2 py-1 rounded">
                    {tx.category}
                  </span>
                  <button onClick={() => handleEditClick(tx)} className="text-blue-500 hover:underline">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(tx._id)} className="text-red-500 hover:underline">
                    Delete
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
