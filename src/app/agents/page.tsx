import Link from "next/link";
import {createClient} from "@/lib/supabase/server";

type Agent={
 id:string;
 brand_name:string;
 description:string|null;
 country_code:string;
 region:string|null;
 city:string|null;
 services:string[]|null;
 languages:string[]|null;
 logo_url:string|null;
};
type Badge={agent_id:string;trust_level:string;badge_status:string;valid_until:string|null};
export const dynamic="force-dynamic";

export default async function AgentsPage({searchParams}:{searchParams:Promise<{country?:string;city?:string;q?:string}>}){
 const params=await searchParams;
 let agents:Agent[]=[];
 let badges:Badge[]=[];
 let directoryUnavailable=false;
 const configured=Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

 if(configured){
  try{
   const supabase=await createClient();
   let query=supabase.from("public_agent_directory")
    .select("id,brand_name,description,country_code,region,city,services,languages,logo_url")
    .order("brand_name").limit(100);
   if(params.country)query=query.eq("country_code",params.country.trim().toUpperCase());
   if(params.city)query=query.ilike("city","%"+params.city.trim()+"%");
   if(params.q)query=query.ilike("brand_name","%"+params.q.trim()+"%");
   const {data,error}=await query;
   if(error){
    console.error("Public agent directory query failed:",error);
    directoryUnavailable=true;
   }else{
    agents=(data??[]) as Agent[];
    if(agents.length){
     const {data:trust,error:trustError}=await supabase.from("mfa_agent_trust_badges")
      .select("agent_id,trust_level,badge_status,valid_until")
      .in("agent_id",agents.map(a=>a.id));
     if(trustError){
      console.error("Public agent trust badge query failed:",trustError);
     }else{
      badges=(trust??[]) as Badge[];
     }
    }
   }
  }catch(error){
   console.error("Public agent directory could not be loaded:",error);
   directoryUnavailable=true;
  }
 }else{
  directoryUnavailable=true;
 }

 const badgeMap=new Map(badges.map(b=>[b.agent_id,b]));
 return <><section className="page-hero"><div className="container"><div className="section-kicker">GLOBAL AGENT NETWORK</div><h1>Find local support.<br/><em>Connect with an agent.</em></h1><p>Search approved independent agent profiles by country, city and business name. This directory shows public profile details only; it does not publish private contact information.</p></div></section>
 <section className="content-section"><div className="container">
  <form method="get" className="content-card" style={{marginBottom:24}}><div className="form-grid">
   <div className="field"><label htmlFor="q">Agent or business name</label><input id="q" name="q" defaultValue={params.q??""} placeholder="Search by name"/></div>
   <div className="field"><label htmlFor="country">Country code</label><input id="country" name="country" maxLength={2} defaultValue={params.country??""} placeholder="TZ"/></div>
   <div className="field"><label htmlFor="city">City</label><input id="city" name="city" defaultValue={params.city??""} placeholder="Tabora"/></div>
  </div><button className="button button-small" style={{marginTop:14}}>Search agents</button></form>
  {directoryUnavailable?<div className="empty-state"><div className="empty-state-mark">!</div><h2>Agent directory temporarily unavailable</h2><p>The public directory could not be loaded. Please try again later; no empty or incomplete result is being presented as a successful search.</p></div>
  :agents.length?<div className="pillar-grid">{agents.map(a=>{const b=badgeMap.get(a.id);const label=b?.badge_status==="active"&&(!b.valid_until||new Date(b.valid_until)>new Date())?b.trust_level:"verified_agent";return <article className="pillar-card" key={a.id}>
   <span className="badge-status">{label.replaceAll("_"," ").toUpperCase()}</span>
   {a.logo_url&&<img src={a.logo_url} alt={a.brand_name+" logo"} loading="lazy" referrerPolicy="no-referrer" style={{width:72,height:72,objectFit:"contain",borderRadius:12,marginTop:18}}/>}<h3 style={{marginTop:22}}>{a.brand_name}</h3><p>{[a.city,a.region,a.country_code].filter(Boolean).join(", ")}</p><p>{a.description}</p>
   <div className="form-note">{(a.services??[]).join(" · ")}</div>
   <div className="form-note">{(a.languages??[]).join(" · ")}</div>
  </article>})}</div>
  :<div className="empty-state"><div className="empty-state-mark">◎</div><h2>No matching public agents yet</h2><p>Approved agent listings will appear here. Try a different city or country, or apply to join the network.</p><Link className="button" href="/become-agent">Apply to become an agent <span>↗</span></Link></div>}
 </div></section></>;
}
