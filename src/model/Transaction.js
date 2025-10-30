import mongoose from "mongoose";

const TransactionSchema = new mongoose.Schema(
    {
        amount : {
            type : Number,
            required : true,
        },
        category : {
            type : String,
            required : true,
            enum: [
                    'Food', 
                    'Transport', 
                    'Travel',    
                    'Bills', 
                    'Entertainment', 
                    'Shopping',  
                    'Health',    
                    'Income',    
                    'Other'
                ],
        },
        note : {
            type : String,
            trim : true,
        },
        date : {
            type : Date,
            default : Date.now,
        },
        paymentMethod : {
            type : String,
            enum : ["Cash", "UPI", "Card", "NetBanking", "Other"],
            default : "UPI",
        },
        userId : {
            type : String,
            required : true,
        },
    },
    {
        timestamps : true
    }
);

const Transaction = mongoose.models.Transaction || mongoose.model("Transaction", TransactionSchema);

export default Transaction;