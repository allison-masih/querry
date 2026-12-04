"use client";
import Link from "next/link";
import {useState} from "react";
import {GoogleAuthProvider,signInWithPopup} from "@firebase/auth";
import {ArrowLeft} from "lucide-react";
import {authClient} from "../../lib/firebase";
export default function Login(){
 const [error,setError]=useState(""),[busy,setBusy]=useState(false);
 async function login(){setBusy(true);setError("");try{
 const auth=authClient();if(!auth)throw Error("Firebase setup is pending.");
 await signInWithPopup(auth,new GoogleAuthProvider());location.assign("/");
 }catch(e){const messages={"auth/unauthorized-domain":"This domain needs to be added in Firebase Authentication settings.","auth/operation-not-allowed":"Enable Google in Firebase Authentication → Sign-in method.","auth/popup-blocked":"Allow pop-ups for this site and try again.","auth/popup-closed-by-user":"Sign-in was cancelled. You can try again."};setError(messages[e.code]||e.message)}finally{setBusy(false)}}
 return <main className="login"><Link href="/" className="backlink"><ArrowLeft size={16}/> Study board</Link><section className="panel"><div className="logo">q<span>3</span></div><div className="course">QUESTION THREE</div><h1>Welcome <em>back.</em></h1><p>Sign in to ask a doubt or help a classmate work through theirs.</p><button className="primary" onClick={login} disabled={busy}>{busy?"Opening Google…":"Continue with Google"}</button>{error&&<p role="alert">{error}</p>}</section></main>
}

