"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PdfUploadForm(){
    
    const [file, setFile] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");
    const router = useRouter();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if(e.target.files && e.target.files[0]){
            setFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if(!file){
            setError("Please select a pdf file to upload: ");
            return;
        }

        setIsLoading(true);
        setError("");
        setSuccess("Parsing PDF...");
        try{
            const formData = new FormData();
            formData.append("pdf-file", file);

            const res = await fetch("/api/parse-pdf", {
                method: "POST",
                body: formData,
            });

            if(!res.ok){
                const errorText = await res.text(); 
                console.error("PDF Parse Error HTML/Text:", errorText); 
                throw new Error(`Failed to parse PDF (Status: ${res.status}).`);
            }
            const data = await res.json();

            

            setSuccess("PDF parsed. Categorizing...");
            
            const categorizeRes = await fetch("/api/categorize-transactions", {
                method: "POST",
                headers: {
                    "Content-Type" : "application/json"
                },
                body: JSON.stringify({ text: data.text }),
            });

            const categorizeData = await categorizeRes.json();
            if(!categorizeRes.ok){
                throw new Error(categorizeData.error || "Failed to categorize.");
            }

            setSuccess(categorizeData.message || "Transactions Added");
            setFile(null);
            router.refresh();

        }
        catch(err: any){
            setError(err.message);
        }
        finally{
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-white shadow-md rounded-2xl p-6">
        <h2 className="text-xl font-semibold mb-4">Upload Bank Statement</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
                PDF Statement
            </label>
            <input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-lg file:border-0
                file:text-sm file:font-semibold
                file:bg-blue-50 file:text-blue-700
                hover:file:bg-blue-100"
            />
            </div>

            {error && (
            <p className="text-sm text-red-600">{error}</p>
            )}

            <button
            type="submit"
            disabled={isLoading || !file}
            className={`w-full py-3 px-4 rounded-lg font-medium text-white transition-colors
                ${isLoading || !file
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-green-600 hover:bg-green-700'
                }`}
            >
            {isLoading ? "Parsing..." : "Parse PDF"}
            </button>
        </form>
        </div>
    );
}