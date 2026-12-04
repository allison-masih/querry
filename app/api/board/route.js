import { neon } from "@neondatabase/serverless";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { subjects } from "../../../lib/data";
export const dynamic="force-dynamic";
const keys=createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));
const respond=(body,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
async function identity(req) {
 const project=process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
 const token=req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
 if(!project || !token) return null;
 try {
  const {payload}=await jwtVerify(token,keys,{issuer:"https://securetoken.google.com/"+project,audience:project,algorithms:["RS256"]});
  return payload.sub && payload.firebase?.sign_in_provider==="google.com" ? payload : null;
 } catch {return null}
}
export async function GET(req){
 if(!process.env.DATABASE_URL) return respond({mode:"demo"});
 try{
 const user=await identity(req), sql=neon(process.env.DATABASE_URL);
 const rows=await sql`SELECT id,author,subject,title,body,resolved,replies, owner_uid = ${user?.sub || ""} AS mine FROM study_questions ORDER BY created_at DESC`;
 return respond({mode:"live",rows});
 }catch{return respond({error:"The study board could not load. Please retry."},503)}
}
export async function POST(req){
 const user=await identity(req);
 if(!user) return respond({error:"Please sign in with Google."},401);
 if(!process.env.DATABASE_URL) return respond({error:"Database setup is pending."},503);
 const data=await req.json().catch(()=>null);
 if(!data) return respond({error:"Invalid submission."},400);
 const sql=neon(process.env.DATABASE_URL), author=data.anonymous?"Anonymous":String(user.name||"Student");
 const valid=(s,max)=>typeof s==="string" && s.trim().length && s.length<=max;
 try{
 if(data.action==="ask" && subjects.includes(data.subject) && valid(data.title,120) && valid(data.body,500)){
 await sql`INSERT INTO study_questions(owner_uid,author,subject,title,body) VALUES(${user.sub},${author},${data.subject},${data.title.trim()},${data.body.trim()})`;
 }else if(data.action==="reply" && valid(data.body,300)){
 const rows=await sql`UPDATE study_questions SET replies=replies || ${JSON.stringify([{author,body:data.body.trim()}])}::jsonb WHERE id=${data.id} AND NOT resolved RETURNING id`;
 if(!rows.length)return respond({error:"This thread is closed or unavailable."},409);
 }else if(data.action==="resolve"){
 const rows=await sql`UPDATE study_questions SET resolved=true WHERE id=${data.id} AND owner_uid=${user.sub} RETURNING id`;
 if(!rows.length)return respond({error:"Only the question author can resolve it."},403);
 }else return respond({error:"Check the question or reply fields."},400);
 return respond({ok:true});
 }catch{return respond({error:"Could not save. Please retry."},503)}
}
