// components/CategoryPieChart.jsx
"use client";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Define some colors for your categories
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#FF0000'];

export default function CategoryPieChart({ chartData, categorySpends }) {
  if (!chartData || chartData.length === 0) {
    return (
      <div className="bg-white shadow-md rounded-2xl p-6 text-center text-gray-500">
        <h2 className="text-xl font-semibold mb-4">Your Spending</h2>
        <p>No spending data to display yet. Add a transaction!</p>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-md rounded-2xl p-6">
      <h2 className="text-xl font-semibold mb-4">Your Spending by Category</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4" style={{ minHeight: '300px' }}>
        
        {/* --- 1. The Pie Chart --- */}
        <div className="w-full h-full">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
                // label={(entry) => entry.name} // Uncomment to show labels on chart
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `₹${value.toFixed(2)}`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* --- 2. The Category List (as requested) --- */}
        <div className="flex flex-col justify-center space-y-2">
          <h3 className="text-lg font-semibold border-b pb-2">Category Totals</h3>
          {Object.entries(categorySpends).map(([name, value], index) => (
            <div key={name} className="flex justify-between items-center">
              <span className="flex items-center">
                <span 
                  className="w-3 h-3 rounded-full mr-2" 
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                ></span>
                {name}
              </span>
              <span className="font-medium">₹{value.toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}