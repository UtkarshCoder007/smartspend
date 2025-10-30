import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";


const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

if (!googleClientId) {
  throw new Error("Missing GOOGLE_CLIENT_ID environment variable");
}

if (!googleClientSecret) {
  throw new Error("Missing GOOGLE_CLIENT_SECRET environment variable");
}


export const authOptions = {
    providers: [
        GoogleProvider({
            // Use the new, validated variables
            clientId: googleClientId,
            clientSecret: googleClientSecret,
        }),
    ],
    pages: {
        signIn: "/login",
    },
    session: {
        strategy: "jwt" as const,
    },
    secret: process.env.NEXTAUTH_SECRET,
};