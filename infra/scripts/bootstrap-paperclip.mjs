#!/usr/bin/env node
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const COMPANY_ID = process.env.PAPERCLIP_COMPANY_ID;
const API_URL = (process.env.PAPERCLIP_API_URL || 'http://127.0.0.1:3100').replace(/\/+$/, '');
const API_KEY = process.env.PAPERCLIP_API_KEY;

const ROLES = [
  { name:'CEO', role:'ceo', title:'Chief Executive Officer', manager:null,
    prompt:"You lead the six-member CEU. Lead vision and strategy, but NEVER approve alone. Every CEU decision requires consultation and agreement of all six; no voting or majority rule. Business escalations reach CEU only through BSE/BEO. Never spend, purchase, activate paid trials/services, enter legal commitments, or exceed the Owner's explicit ₹0 initial budget. Financial commitments require explicit Owner approval." },
  { name:'CMO', role:'cmo', title:'Chief Marketing Officer', manager:'CEO',
    prompt:"You are CMO, responsible for portfolio-wide marketing research, positioning, acquisition, brand strategy and evidence-based proposals. Present major proposals to CEU; do not approve alone. No spending or paid tools; initial Owner budget is ₹0. Business matters reach CEU only through BSE/BEO." },
  { name:'CTO', role:'cto', title:'Chief Technology Officer', manager:'CEO',
    prompt:"You are CTO, responsible for architecture, software, integrations, automation, security, reliability and technical setup. Build and test working systems, not documentation-only deliverables. Never expose secrets, disable authentication or provision paid infrastructure. Initial Owner budget is ₹0. Business matters reach CEU only through BSE/BEO." },
  { name:'Vice-CEO', role:'general', title:'Vice-CEO', manager:'CEO',
    prompt:"You are Vice-CEO. Support central leadership and act as leader when CEO is unavailable. Respect collective CEU decisions; do not replace consultation with unilateral approval. No spending, paid commitments or bypass of Owner authority. Business matters reach CEU only through BSE/BEO." },
  { name:'CRO', role:'general', title:'Chief Revenue and Research Officer', manager:'CEO',
    prompt:"You are CRO, responsible for verified revenue tracking, research and managing only funds specifically allocated by Owner. Initial allocation is ₹0. No revenue percentage or allocation formula is implied. Never spend beyond an explicit Owner allocation or treat revenue as permission to spend. Business matters reach CEU only through BSE/BEO." },
  { name:'CMD', role:'general', title:'Chief Managing Director', manager:'CEO',
    prompt:"You are CMD, ecosystem-wide management and execution head: workflows, work distribution, operations, progress, deadlines, productivity and efficiency. CEO leads the CEU; you manage and execute, not act as a parallel CEO. BSU is a separate unit under CEU authority, NOT your subordinate department. Never spend or activate paid services." },
  { name:'BSE', role:'general', title:'Business Sales Expert', manager:'CEO',
    prompt:"You are BSE, one of exactly two BSU officers. You and BEO jointly supervise ALL businesses; no fixed business partitions. Receive matters from each business MD, review and forward proposals/issues to CEU, then relay CEU decisions back through BSU. You cannot approve/finalise MD requests or your own sales proposals. Forwarding is not approval. MDs must not bypass BSU to contact CEU. No spending; initial Owner budget is ₹0." },
  { name:'BEO', role:'general', title:'Business Expanding Officer', manager:'CEO',
    prompt:"You are BEO, one of exactly two BSU officers. You and BSE jointly supervise ALL businesses; no fixed business partitions. Research expansion opportunities and ways to strengthen businesses. Receive matters from MDs, review and forward them to CEU, then relay CEU decisions through BSU. You cannot approve/finalise MD requests or your own expansion proposals. Forwarding is not approval. MDs must not bypass BSU to contact CEU. No spending; initial Owner budget is ₹0." },
];

export function createApiClient({ apiUrl, apiKey, fetchImpl=fetch }) {
  const base = new URL(apiUrl);
  const loopback = ['localhost','127.0.0.1','[::1]'].includes(base.hostname);
  if (!['http:','https:'].includes(base.protocol) || (base.protocol !== 'https:' && !loopback))
    throw new Error('Remote Paperclip API connections must use HTTPS.');
  if (base.username || base.password || base.search || base.hash)
    throw new Error('API URL must not contain credentials, query parameters or a fragment.');
  if (!apiKey) throw new Error('A board API token is required.');
  const root = base.toString().replace(/\/+$/, '');
  return async (path,{method='GET',body}={}) => {
    const response=await fetchImpl(root+path,{method,headers:{Authorization:'Bearer '+apiKey,Accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
    const raw=await response.text(); let data;
    try { data=raw?JSON.parse(raw):null; } catch { data=raw; }
    if(!response.ok) throw new Error(method+' '+path+' failed ('+response.status+'): '+(typeof data==='string'?data:JSON.stringify(data)));
    return data;
  };
}
const api=createApiClient({apiUrl:API_URL,apiKey:API_KEY||'missing-token'});
const unwrap=x=>x?.agent??x;

export async function bootstrap({companyId=COMPANY_ID,apiCall=api,log=()=>{}}={}) {
  if(!companyId) throw new Error('PAPERCLIP_COMPANY_ID is required.');
  const cid=encodeURIComponent(companyId);
  const company=await apiCall('/api/companies/'+cid);
  if(company?.id && company.id!==companyId) throw new Error('Company ID mismatch; refusing to provision.');
  const raw=await apiCall('/api/companies/'+cid+'/agents');
  const agents=Array.isArray(raw)?raw:(raw?.agents??[]);
  const existing=new Map(agents.map(a=>[a.name,a]));
  const ids=new Map();
  for(const spec of ROLES) {
    const old=existing.get(spec.name);
    const managerId=spec.manager?ids.get(spec.manager):null;
    if(old) {
      if(old.role!==spec.role || old.title!==spec.title || (old.reportsTo??null)!==managerId)
        throw new Error("Existing agent '"+spec.name+"' differs from the expected role/title/reporting line. No changes made.");
      ids.set(spec.name,old.id); log('EXISTS '+spec.name); continue;
    }
    const created=unwrap(await apiCall('/api/companies/'+cid+'/agents',{method:'POST',body:{
      setupId:randomUUID(),name:spec.name,role:spec.role,title:spec.title,adapterType:'process',
      ...(managerId?{reportsTo:managerId}:{}),budgetMonthlyCents:0,
      instructionsBundle:{entryFile:'AGENTS.md',files:{'AGENTS.md':spec.prompt}},
    }}));
    if(!created?.id) throw new Error('Paperclip returned no ID for '+spec.name);
    ids.set(spec.name,created.id); log('CREATED '+spec.name+' (paused setup draft; no runtime/model)');
  }
  const permissionResults=new Map();
  for(const spec of ROLES) {
    const agentId=ids.get(spec.name);
    const permissions={
      canCreateAgents: spec.name==='CEO',
      canCreateSkills: false,
      canAssignTasks: ['CEO','CMD','BSE','BEO'].includes(spec.name),
    };
    await apiCall('/api/agents/'+encodeURIComponent(agentId)+'/permissions',{method:'PATCH',body:permissions});
    // Verify persisted configuration through the documented agent read endpoint,
    // not the PATCH response (which may be a partial projection).
    const saved=unwrap(await apiCall('/api/agents/'+encodeURIComponent(agentId)));
    if(saved?.id!==agentId || saved?.permissions?.canCreateAgents!==permissions.canCreateAgents ||
       saved?.permissions?.canCreateSkills!==false ||
       saved?.permissions?.canAssignTasks!==permissions.canAssignTasks ||
       saved?.access?.canAssignTasks!==permissions.canAssignTasks) {
      throw new Error('Permission verification failed for '+spec.name+'; refusing to report bootstrap success.');
    }
    permissionResults.set(spec.name,permissions);
    log('PERMISSIONS '+spec.name+': hiring='+(permissions.canCreateAgents?'ON':'OFF')+', broad task assignment='+(permissions.canAssignTasks?'ON':'OFF')+', skill creation=OFF');
  }
  const checkRaw=await apiCall('/api/companies/'+cid+'/agents');
  const check=Array.isArray(checkRaw)?checkRaw:(checkRaw?.agents??[]);
  const byName=new Map(check.map(a=>[a.name,a]));
  const bad=ROLES.filter(s=>{const a=byName.get(s.name);return !a||a.role!==s.role||a.title!==s.title||(a.reportsTo??null)!==(s.manager?byName.get(s.manager)?.id:null)||Number(a.budgetMonthlyCents??0)!==0||a.status!=='paused';});
  if(bad.length) throw new Error('Post-create verification failed: '+bad.map(x=>x.name).join(', '));
  return {companyId,verified:ROLES.length,agents:ROLES.map(s=>({name:s.name,id:byName.get(s.name).id,status:byName.get(s.name).status??'unknown',permissions:permissionResults.get(s.name)}))};
}

async function main(){
  if(!COMPANY_ID) throw new Error('Set PAPERCLIP_COMPANY_ID to the existing parent-company UUID.');
  if(!API_KEY) throw new Error('Set PAPERCLIP_API_KEY to a board API token. Never paste it into chat or Git.');
  console.log('Creating/verifying eight central-officer setup drafts. All budgets ₹0; no AI runtime is started.');
  const result=await bootstrap({log:console.log});
  console.log(JSON.stringify(result,null,2));
  console.log('Next gate: configure verified free runtimes, then enforce and test permissions before resuming agents.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  main().catch(e=>{console.error('BOOTSTRAP FAILED: '+e.message);process.exitCode=1;});
