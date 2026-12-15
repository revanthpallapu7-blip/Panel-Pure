import { NextRequest, NextResponse } from "next/server";
import { isAuthorized } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

type SearchResult = { title?: string; url?: string; content?: string; raw_content?: string };
const solarTerms = ["rooftop solar","solar power plant","solar pv","solar panels","photovoltaic","kwp","kw rooftop","mw solar","solar installation","solar energy"];
const emailRx = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/ig;
const phoneRx = /(?:\+91[\s-]?)?(?:0)?[6-9]\d{9}\b/g;
type ProspectGroup = { company: string; category: string; address: string; phone: string; email: string; website: string; contact: string; snippets: string[]; sources: { title: string; url: string; snippet: string }[] };
function uniq(values: string[]) { return [...new Set(values.map(v=>v.trim()).filter(Boolean))]; }
function host(url: string) { try { return new URL(url).hostname.replace(/^www\./,""); } catch { return ""; } }
function companyFrom(title: string) { return title.split(/\s[|–—-]\s/)[0].replace(/\s+(official website|contact us|about us)$/i,"").trim(); }

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) return NextResponse.json({error:"Unauthorized"},{status:401});
  const key=process.env.TAVILY_API_KEY;
  if(!key) return NextResponse.json({error:"Web research is not connected. Add TAVILY_API_KEY to Vercel Environment Variables and redeploy."},{status:503});
  try {
    const body=await request.json();
    const area=String(body?.area||"Hyderabad").slice(0,100);
    const categories=(Array.isArray(body?.categories)?body.categories:[]).filter((x:string)=>["Factories","Warehouses","Petrol bunks","Commercial buildings","Hospitals","Hotels"].includes(x)).slice(0,6);
    if(!categories.length) return NextResponse.json({error:"Select at least one business category."},{status:400});
    const queries=categories.map((category:string)=>"("+category+") "+area+" (rooftop solar OR solar power OR solar panels OR solar plant OR kW OR MW) company contact phone email");
    const searchResults=await Promise.all(queries.map(async (query: string)=>{
      const response=await fetch("https://api.tavily.com/search",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({api_key:key,query,search_depth:"advanced",topic:"general",max_results:8,include_answer:false,include_raw_content:false}),cache:"no-store"});
      const json=await response.json();
      if(!response.ok) throw new Error(json?.detail||json?.message||"Web search provider error.");
      return (Array.isArray(json.results)?json.results:[]) as SearchResult[];
    }));
    const all=searchResults.flat();
    const grouped = new Map<string, ProspectGroup>();
    for(let index=0;index<all.length;index++){
      const item=all[index], url=String(item.url||""); if(!url.startsWith("http")) continue;
      const text=[item.title,item.content,item.raw_content].filter(Boolean).join("\n").slice(0,12000);
      const category=categories[Math.floor(index/8)]||"Commercial buildings";
      const title=String(item.title||"").trim();
      const company=companyFrom(title);
      if(!company||company.length<3) continue;
      const keyName=company.toLowerCase().replace(/[^a-z0-9]/g,"");
      const found: ProspectGroup = grouped.get(keyName) ?? { company, category, address: "", phone: "", email: "", website: "", contact: "", snippets: [], sources: [] };
      found.snippets.push(text);
      found.sources.push({title,url,snippet:String(item.content||"").slice(0,420)});
      const emails=uniq(text.match(emailRx)||[]);
      const phones=uniq(text.match(phoneRx)||[]);
      if(!found.email&&emails.length) found.email=emails[0];
      if(!found.phone&&phones.length) found.phone=phones[0];
      const addressMatch=text.match(/(?:address|location|situated at|located at)\s*[:\-]?\s*([^.\n]{10,150})/i);
      if(!found.address&&addressMatch) found.address=addressMatch[1].trim();
      const contactMatch=text.match(/(?:contact person|plant head|facility manager|maintenance manager|general manager|director|owner)\s*[:\-]?\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,3})/i);
      if(!found.contact&&contactMatch) found.contact=contactMatch[1];
      if(!found.website) found.website=url;
      grouped.set(keyName,found);
    }
    const prospects=[...grouped.values()].map(item=>{
      const evidenceText=item.snippets.join(" ").toLowerCase();
      const solarMatches=solarTerms.filter(term=>evidenceText.includes(term));
      const explicitCapacity=(evidenceText.match(/\b\d+(?:\.\d+)?\s*(?:kwp|kw|mw|mwp)\b/gi)||[]);
      const sources=item.sources.slice(0,5);
      const uniqueDomains=uniq(sources.map(s=>host(s.url)));
      const directEvidence=solarMatches.length>0;
      const capacity=uniq(explicitCapacity).slice(0,3);
      let confidence=25+(directEvidence?30:0)+(capacity.length?15:0)+(item.phone?10:0)+(item.email?10:0)+(uniqueDomains.length>=2?10:0);
      confidence=Math.min(95,confidence);
      const reasons=[directEvidence?"Solar-related wording found in public pages":"No direct solar wording found",capacity.length?"Public capacity reference: "+capacity.join(", "):"No system capacity verified",uniqueDomains.length+" distinct source domain(s)"];
      return {company:item.company,category:item.category,address:item.address,phone:item.phone,email:item.email,website:item.website,contact:item.contact,solarEvidence:directEvidence?"Public pages mention "+solarMatches.join(", ")+(capacity.length?"; capacity reference "+capacity.join(", "):""):"Category and location match; solar installation still needs confirmation",confidence,reasons,sources,duplicate:false,selected:false};
    }).sort((a,b)=>b.confidence-a.confidence).slice(0,60);
    return NextResponse.json({prospects,status:"Searched "+categories.length+" business categories and reviewed "+all.length+" public search results. "+prospects.length+" candidate businesses were extracted. Solar evidence is indicative and requires verification."});
  } catch(error) {
    return NextResponse.json({error:error instanceof Error?error.message:"Unable to complete prospect research."},{status:502});
  }
}
