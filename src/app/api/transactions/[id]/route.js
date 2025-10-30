import { NextResponse} from "next/server";
import { connectDB } from "@/lib/mongodb";
import Transaction from "@/model/Transaction";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function DELETE(request, {params}){
    try{
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await connectDB();
        const {id} = await params;

        const deletedTransaction = await Transaction.findOneAndDelete({ 
            _id: id, 
            userId: session.user.email 
        });
        if(!deletedTransaction){
            return NextResponse.json({ error: "Transaction not found!"}, {status : 404});
        }
        return NextResponse.json({ message: "Transaction deleted successfully!"}, {status: 200});

    }
    catch(err){
        console.error("DELETE error: ", err);
        return NextResponse.json({error: "Failed to delete transaction."}, {status : 500});
    }
}

export async function PUT(request, { params}) {
    try{
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await connectDB();
        const {id} = await params;
        const body = await request.json();
        const updatedTransaction = await Transaction.findOneAndUpdate(
            { _id: id, userId: session.user.email }, 
            body, 
            {
                new: true,
                runValidators : true,
            }
        );
        if(!updatedTransaction){
            return NextResponse.json({error: "Transaction not found!"}, {status: 404});
        }
        return NextResponse.json(updatedTransaction, {status: 200});

    }
    catch(err){
        console.error("PUT error: ",err);
        return NextResponse.json({message: "Failed to update Transaction."}, {status: 500});
    }
}