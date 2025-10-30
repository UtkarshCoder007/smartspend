"use client";

import {signIn, useSession} from "next-auth/react";
import {useRouter} from "next/navigation";
import {useEffect} from "react";

export default function LoginPage(){
    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (status === "loading") return; // Still loading
        if (session) {
            router.push("/"); // Redirect to home if already logged in
        }
    }, [session, status, router]);

    if (status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    if (session) {
        return null; // Will redirect to home
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="bg-white p-10 rounded-2xl shadow-lg text-center max-w-md w-full mx-4">
                <h1 className="text-2xl font-bold mb-6 text-gray-800">Login to SmartSpend</h1>
                <p className="text-gray-600 mb-6">Sign in to track and manage your expenses</p>
                <button
                    onClick={() => signIn("google", { callbackUrl: "/" })}
                    className="bg-red-500 text-white px-6 py-3 rounded-xl hover:bg-red-600 transition-colors w-full font-medium"
                >
                    Sign in with Google
                </button>
                <p className="text-sm text-gray-500 mt-4">
                    Secure authentication powered by Google
                </p>
            </div>
        </div>
    );
}