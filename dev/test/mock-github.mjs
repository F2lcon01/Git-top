/* GitHub وهمي لاختبار الجمع: 3000 مشروع. MODE: ok أو limit=N (تاريخ النجوم يقف بعد N) أو partial (بحث ناقص). */
const DAY=864e5; const real=setTimeout; globalThis.setTimeout=(f,ms,...a)=>real(f,Math.min(ms/2000,5),...a);
if(process.env.TNOW){const off=Date.parse(process.env.TNOW)-Date.now(),dn=Date.now.bind(Date);Date.now=()=>dn()+off;}
const T0=Date.parse('2026-12-27T00:20:00Z');
let seed=7;const rnd=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff;
const TP=['security','mcp','llm','cli','react','android','windows','docker','game','esp32','awesome'];
const U=[];for(let i=1;i<=3000;i++){const young=i<=900;const age=young?rnd()*29:31+rnd()*900;const s=young?120+Math.floor(rnd()*2000):1600+Math.floor(rnd()*30000);
 U.push({id:i,node_id:'N'+i,full_name:`o${i%1500}/repo${i}`,name:'repo'+i,owner:{login:'o'+i%1500},description:'A tool number',topics:[TP[i%11]],language:'Rust',stargazers_count:s,forks_count:Math.round(s*.1),created_at:new Date(T0-age*DAY).toISOString(),pushed_at:new Date(T0-DAY).toISOString(),fork:false,archived:false,rate:young?s/Math.max(age,1):5+rnd()*150});}
let hist=0;const M=process.env.MODE||'ok',lim=/limit=(\d+)/.exec(M)?.[1];
const J=(o,s=200,h={})=>new Response(JSON.stringify(o),{status:s,headers:h});
globalThis.fetch=async(url,opt={})=>{const u=new URL(url);
 if(u.pathname==='/search/repositories'){const q=u.searchParams.get('q'),pg=+u.searchParams.get('page');let L=U;
  const c=/created:(\S+)/.exec(q)?.[1];const d=r=>r.created_at.slice(0,10);
  if(c){if(c.startsWith('>='))L=L.filter(r=>d(r)>=c.slice(2));else if(c.startsWith('<'))L=L.filter(r=>d(r)<c.slice(1));else if(c.includes('..')){const[a,b]=c.split('..');L=L.filter(r=>d(r)>=a&&d(r)<=b)}else L=L.filter(r=>d(r)===c)}
  const s=/stars:(\S+)/.exec(q)[1];if(s.startsWith('>='))L=L.filter(r=>r.stargazers_count>=+s.slice(2));else{const[a,b]=s.split('..').map(Number);L=L.filter(r=>r.stargazers_count>=a&&r.stargazers_count<=b)}
  const t=/topic:(\S+)/.exec(q)?.[1];if(t)L=L.filter(r=>r.topics.includes(t));
  let inc=false;if(M.includes('partial')&&/pushed:/.test(q)){L=L.filter((_,i)=>i%10<3);inc=true}
  return J({total_count:L.length,incomplete_results:inc,items:[...L].sort((a,b)=>b.stargazers_count-a.stargazers_count).slice((pg-1)*100,pg*100)});}
 if(u.pathname==='/graphql'){const {query,variables}=JSON.parse(opt.body);return J({data:{nodes:variables.i.map(n=>{const r=U[+n.slice(1)-1];if(!query.includes('nameWithOwner'))return{databaseId:r.id,stargazerCount:r.stargazers_count};
   return{databaseId:r.id,nameWithOwner:r.full_name,description:r.description,stargazerCount:r.stargazers_count,forkCount:r.forks_count,isArchived:false,isFork:false,createdAt:r.created_at,pushedAt:r.pushed_at,primaryLanguage:{name:'Rust'},licenseInfo:{spdxId:'MIT'},repositoryTopics:{nodes:r.topics.map(t=>({topic:{name:t}}))},issues:{totalCount:9},pullRequests:{totalCount:1},latestRelease:null,owner:{login:r.owner.login,createdAt:'2020-01-01T00:00:00Z'}}})}});}
 const m=/repo(\d+)\/stargazers\/history/.exec(u.pathname);if(m){hist++;if(lim&&hist>+lim)return J({message:'rate'},403,{'x-ratelimit-remaining':'0','x-ratelimit-reset':String(Math.floor(Date.now()/1000)+2400)});
  const r=U[+m[1]-1],today=Math.floor(Date.now()/DAY),sun=today-((today+4)%7),born=Math.floor(Date.parse(r.created_at)/DAY),W=[];for(let w=0;w<12;w++){const s=sun-7*w;W.push({week:s*86400,total:0,days:Array.from({length:7},(_,i)=>s+i>today||s+i<born?0:Math.round(r.rate))})}return J(W);}
 throw new Error('unmocked '+url)};
