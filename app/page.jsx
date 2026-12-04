"use client";
import {useCallback,useEffect,useState} from "react";
import Link from "next/link";
import {onAuthStateChanged,signOut} from "@firebase/auth";
import {motion,useReducedMotion} from "framer-motion";
import {ArrowUpRight,ArrowLeft,BookOpen,Layers3,Database,Cpu,Plus,MessageCircle,Search,Check,LogIn,Pencil} from "lucide-react";
import {authClient} from "../lib/firebase";
import {sample,subjects} from "../lib/data";
const icons=[Layers3,Database,Cpu,BookOpen],short=["Algorithms","Databases","Operating systems","Other coursework"];
const storageKey="question-three-demo-v1";
export function Brand(){return <Link className="brand" href="/"><span className="logo">q<span>3</span></span>Question Three</Link>}
export default function Board(){
 const [rows,setRows]=useState([]),[mode,setMode]=useState("loading"),[user,setUser]=useState(null),[view,setView]=useState("board"),[filter,setFilter]=useState("All doubts"),[query,setQuery]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const reduce=useReducedMotion();
 const load=useCallback(async(account)=>{
 const token=await account?.getIdToken();
 const res=await fetch("/api/board",{headers:token?{Authorization:"Bearer "+token}:{}});
 const data=await res.json();if(!res.ok)throw Error(data.error);
 if(data.mode==="demo"){const saved=localStorage.getItem(storageKey);setRows(saved?JSON.parse(saved):sample)}else setRows(data.rows);
 setMode(data.mode);
 },[]);
 useEffect(()=>{let active=true;const refresh=async(account)=>{if(!active)return;setUser(account);try{await load(account)}catch(e){setError(e.message)}};const auth=authClient();const stop=auth?onAuthStateChanged(auth,refresh):null;if(!auth)refresh(null);return ()=>{active=false;stop?.()}},[load]);
 const selected=rows.find(r=>r.id===view);
 const go=(v)=>{setView(v);setError("");window.scrollTo({top:0,behavior:"instant"})};
 async function save(data){
 if(busy)return;setBusy(true);setError("");
 try{
 if(mode==="demo"){
 const author=data.anonymous?"Anonymous":"Demo student";
 let next=rows;
 if(data.action==="ask")next=[{...data,id:crypto.randomUUID(),author,mine:true,resolved:false,replies:[]},...rows];
 else next=rows.map(r=>r.id!==data.id?r:data.action==="resolve"?{...r,resolved:true}:{...r,replies:[...r.replies,{author,body:data.body} ]});
 localStorage.setItem(storageKey,JSON.stringify(next));setRows(next);
 }else{
 const token=await user?.getIdToken();if(!token)throw Error("Sign in to contribute.");
 const res=await fetch("/api/board",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify(data)});
 if(!res.ok)throw Error((await res.json()).error);await load(user);
 }
 if(data.action==="ask"){setFilter("All doubts");setQuery("");go("board")}return true;
 }catch(e){setError(e.message);return false}finally{setBusy(false)}
 }
 const write=mode==="demo"||user;
 const ask=()=>{if(!write){location.href="/login";return}go("ask")};
 const visible=rows.filter(r=>(filter==="All doubts" || (filter==="Resolved"?r.resolved:!r.resolved)) && (r.title+" "+r.subject+" "+r.body).toLowerCase().includes(query.toLowerCase()));
 return <><header><div className="nav"><Brand/>{user?<button className="sign" onClick={()=>signOut(authClient())}>Sign out</button>:<Link className="sign" href="/login"><LogIn size={16}/> Sign in</Link>}</div></header><main>
 {error&&<div role="alert" className="notice">{error} <button onClick={()=>location.reload()}>Reload board</button></div>}
 {view==="board"?<>
 <section className="hero"><div><div className="course"><span/> P23 / PEER LEARNING</div><h1>Stuck at<br/><em>Question Three?</em></h1><p>Share the step that tripped you up.<br/>Work through it with a fellow student.</p><button disabled={mode==="loading"} className="primary" onClick={ask}><Plus size={17}/> Ask a doubt</button></div>
 <div className="art" aria-hidden="true"><div className="sheet back"></div><div className="sheet front"><span className="tape"/><small>STUDY NOTES &nbsp; / &nbsp; 03</small><strong>Merge sort</strong><div className="nodes"><b>8</b><b>3</b><b>5</b><b>1</b></div><div className="fork">↙　　 ↘</div><div className="nodes"><b>3</b><b>8</b><i/><b>1</b><b>5</b></div><div className="scribble">split, then merge.</div></div><span className="artmark">✳</span></div></section>
 <div className="boardhead"><div><div className="course">DISCUSSIONS</div><h2>Study board<span>.</span></h2></div><label className="search"><Search size={17}/><input aria-label="Search doubts" placeholder="Search doubts" value={query} onChange={e=>setQuery(e.target.value)}/></label></div>
 <nav className="filters" aria-label="Filter doubts">{["All doubts","Open","Resolved"].map(f=><button aria-pressed={filter===f} key={f} onClick={()=>setFilter(f)}>{f}</button>)}</nav>
 <div className="cards">{visible.map((r,i)=>{const idx=subjects.indexOf(r.subject),Icon=icons[idx]||BookOpen;return <motion.button initial={reduce?false:{opacity:0,y:7}} animate={{opacity:1,y:0}} transition={{delay:Math.min(i,4)*.04}} key={r.id} className="card" onClick={()=>go(r.id)}><div className="top"><span className={"icon tone"+idx}><Icon size={21}/></span><span className="subject">{short[idx]}</span><ArrowUpRight className="arrow" size={17}/></div><h3>{r.title}</h3><div className="meta"><span className={r.resolved?"resolved":"open"}>{r.resolved?"✓ Resolved":"● Open"}</span><span><MessageCircle size={14}/> {r.replies.length} {r.replies.length===1?"reply":"replies"}</span></div></motion.button>})}</div>
 {!visible.length&&<p className="notice">{mode==="loading"?"Loading study board…":query||filter!=="All doubts"?"No matching doubts. Try another search or filter.":"The board is ready for its first doubt."}</p>}
 </>:<section className="panel"><button className="backlink" onClick={()=>go("board")}><ArrowLeft size={16}/> Study board</button>{view==="ask"?<><h2>Ask a doubt</h2><form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);save({action:"ask",subject:f.get("subject"),title:f.get("title").trim(),body:f.get("body").trim(),anonymous:f.has("anonymous")})}}>
 <label>Subject<select name="subject">{subjects.map(s=><option key={s}>{s}</option>)}</select></label><label>Your question<input required pattern=".*\S.*" name="title" maxLength={120} placeholder="What are you trying to understand?"/></label><label>Where did you get stuck?<textarea required name="body" maxLength={500} onChange={e=>e.target.setCustomValidity(e.target.value.trim()?"":"Describe the step you tried.")} placeholder="Share the step you tried and what is still unclear."/></label><label className="check"><input type="checkbox" name="anonymous" defaultChecked/> Post anonymously</label><button className="primary" disabled={busy}><Pencil size={16}/> Post doubt</button></form></>:selected&&<><div className="course">{selected.subject}</div><h2>{selected.title}</h2><p className="meta">{selected.author} · {selected.resolved?"Resolved":"Open"}</p><p className="copy">{selected.body}</p><h3>Peer replies</h3>{selected.replies.length?selected.replies.map((r,i)=><div className="reply" key={i}><strong>{r.author}</strong><p>{r.body}</p></div>):<p>Be the first to explain this step.</p>}{!selected.resolved&&(write?<form onSubmit={async e=>{e.preventDefault();const form=e.currentTarget;const body=new FormData(form).get("body").trim();if(body&&await save({action:"reply",id:selected.id,body,anonymous:true}))form.reset()}}><label>Reply or ask a follow-up<textarea name="body" required maxLength={300}/></label><button className="primary" disabled={busy}>Reply anonymously</button></form>:<Link href="/login">Sign in to reply</Link>)}{selected.mine&&!selected.resolved&&<button className="sign resolve" disabled={busy} onClick={()=>save({action:"resolve",id:selected.id})}><Check size={16}/> Mark as resolved</button>}</>}</section>}
 <footer><span>Question Three · INT335</span><span>{mode==="demo"?"Demo board · Saved on this device":mode==="live"?"Peer study board":""}</span></footer></main></>
}

