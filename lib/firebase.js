import { initializeApp, getApps } from "@firebase/app";
import { getAuth } from "@firebase/auth";
export function authClient(){
 const apiKey=process.env.NEXT_PUBLIC_FIREBASE_API_KEY, authDomain=process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, projectId=process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
 return apiKey && authDomain && projectId ? getAuth(getApps()[0] || initializeApp({apiKey,authDomain,projectId})) : null;
}

