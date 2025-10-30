import {NextResponse} from "next/server";
import {connectDB} from "@/lib/mongodb";
import Transaction from "../../../model/Transaction";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function GET(){
        try{
            const session = await getServerSession(authOptions);
            if (!session) {
                return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
            }

            await connectDB();
            const transactions = await Transaction.find({ userId: session.user.email }).sort({ createdAt: -1});
            return NextResponse.json(transactions);

        }
        catch(error){
            console.error("GET error: ",error);
            return NextResponse.json({error: "Failed to fetch transactions"}, {status: 500});
        }
    }

export async function POST(request) {
        try{
            console.log("POST /api/transactions - Starting");
            
            const session = await getServerSession(authOptions);
            console.log("Session:", session ? "Found" : "Not found");
            
            if (!session) {
                console.log("No session found, returning 401");
                return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
            }

            console.log("Connecting to database...");
            await connectDB();
            
            const data = await request.json();
            console.log("Request data:", data);
            
            const transaction = new Transaction({
                ...data,
                userId: session.user.email
            });
            
            console.log("Saving transaction...");
            await transaction.save();
            console.log("Transaction saved successfully");
            
            return NextResponse.json(transaction, {status : 201});

        }
        catch(error){
            console.error("POST error details:", error);
            return NextResponse.json({ 
                error: "Failed to add transaction",
                details: error.message 
            }, {status : 500});
        }
    }