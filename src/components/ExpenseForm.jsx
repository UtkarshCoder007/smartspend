"use client";
import { useState } from "react";
import { useRouter } from 'next/navigation';

export default function ExpenseForm({onAdd}){
    const [formData, setFormData] = useState({
        amount: "",
        category: "Food",
        note: "",
        paymentMethod: "UPI",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const router = useRouter();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,

        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");

        try{
            const res = await fetch("/api/transactions", {
                method: "POST",
                headers: {
                    "Content-Type" : "application/json"
                },
                body: JSON.stringify(formData),
            });
            const responseData = await res.json();
            
            if(!res.ok){
                console.error("API Error Response:", responseData);
                throw new Error(responseData.error || `HTTP ${res.status}: Failed to add Expense`);
            }

            const newTransaction = responseData;
            setSuccess("Expense added successfully.");
            setFormData({amount: "", category: "Food", note: "", paymentMethod: "UPI"});

            setTimeout(() => {
                router.push('/');

            }, 1000);


        }
        catch(err){
            setError(err.message || "Failed to add Expense.");
            console.error("ExpenseForm Error:", err);
        }
        finally{
            setLoading(false);
        }
    };
    return(
        <form onSubmit={handleSubmit} className="max-w-md mx-auto p-6 bg-white shadow-md rounded-2xl space-y-6 border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800 text-center mb-6">Add New Expense</h2>
            
            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Amount (₹)</label>
                <input 
                    type="number" 
                    name="amount" 
                    value={formData.amount} 
                    onChange={handleChange} 
                    required 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter amount"
                />
            </div>
            
            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Category</label>
                <select 
                    name="category" 
                    value={formData.category} 
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                    <option value="Food">Food</option>
                    <option value="Travel">Travel</option>
                    <option value="Bills">Bills</option>
                    <option value="Shopping"></option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Other">Other</option>
                </select>
            </div>
            
            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Payment Method</label>
                <select 
                    name="paymentMethod" 
                    value={formData.paymentMethod} 
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                    <option value="UPI">UPI</option>
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                    <option value="Other">Other</option>
                </select>
            </div>
            
            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Note</label>
                <input 
                    type="text" 
                    name="note" 
                    value={formData.note} 
                    onChange={handleChange} 
                    placeholder="e.g., Zomato Order" 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
            </div>

            {error && (
                <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                    {error}
                </div>
            )}
            {success && (
                <div className="p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg text-sm">
                    {success}
                </div>
            )}

            <button 
                type="submit" 
                disabled={loading}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
                    loading 
                        ? 'bg-gray-400 cursor-not-allowed text-gray-200' 
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
            >
                {loading ? "Adding..." : "Add Expense"}
            </button>
        </form>
    );
}
