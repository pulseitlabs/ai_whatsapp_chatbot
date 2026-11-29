import test from 'node:test';
import assert from 'node:assert/strict';
import { bootstrap, createApiClient } from './bootstrap-paperclip.mjs';

function mock(){
  const store=new Map(), calls=[]; let n=0;
  const apiCall=async(path,opts={})=>{
    calls.push({path,...opts});
    if(path==='/api/companies/c1') return {id:'c1',name:'Paperclip Firm'};
    if(path==='/api/companies/c1/agents'&&!opts.method) return [...store.values()];
    if(path==='/api/companies/c1/agents'&&opts.method==='POST'){
      const b=opts.body; assert.equal(b.budgetMonthlyCents,0); assert.ok(b.setupId);
      assert.equal(b.instructionsBundle.entryFile,'AGENTS.md');
      const a={id:'a'+(++n),name:b.name,role:b.role,title:b.title,reportsTo:b.reportsTo??null,budgetMonthlyCents:0,status:'paused'};
      store.set(a.name,a); return {agent:a};
    }
    if(path.startsWith('/api/agents/') && path.endsWith('/permissions') && opts.method==='PATCH'){
      const id=decodeURIComponent(path.split('/')[3]);
      const agent=[...store.values()].find(a=>a.id===id);
      assert.ok(agent,'permission target exists');
      agent.permissions={...opts.body};
      return {agent:{...agent,permissions:agent.permissions,access:{canAssignTasks:opts.body.canAssignTasks}}};
    }
    throw Error('Unexpected request '+path);
  };
  return {store,calls,apiCall};
}
test('creates and verifies eight central officers with zero budgets',async()=>{
  const m=mock(),r=await bootstrap({companyId:'c1',apiCall:m.apiCall});
  assert.equal(r.verified,8); assert.equal(m.store.size,8);
  assert.equal(m.store.get('CEO').reportsTo,null);
  for(const n of ['CMO','CTO','Vice-CEO','CRO','CMD','BSE','BEO']) assert.equal(m.store.get(n).reportsTo,m.store.get('CEO').id);
  assert.equal(m.calls.filter(c=>c.method==='POST').length,8);
  assert.equal(m.calls.filter(c=>c.method==='PATCH').length,8);
  assert.equal(m.store.get('CEO').permissions.canCreateAgents,true);
  for(const n of ['CMO','CTO','Vice-CEO','CRO','CMD','BSE','BEO']) assert.equal(m.store.get(n).permissions.canCreateAgents,false);
  for(const n of ['CEO','CMD','BSE','BEO']) assert.equal(m.store.get(n).permissions.canAssignTasks,true);
  for(const n of ['CMO','CTO','Vice-CEO','CRO']) assert.equal(m.store.get(n).permissions.canAssignTasks,false);
  for(const agent of m.store.values()) assert.equal(agent.permissions.canCreateSkills,false);
});
test('is idempotent',async()=>{
  const m=mock(); await bootstrap({companyId:'c1',apiCall:m.apiCall}); await bootstrap({companyId:'c1',apiCall:m.apiCall});
  assert.equal(m.calls.filter(c=>c.method==='POST').length,8);
  assert.equal(m.calls.filter(c=>c.method==='PATCH').length,16);
});
test('fails closed on an existing hierarchy mismatch',async()=>{
  const m=mock(); m.store.set('CEO',{id:'ceo',name:'CEO',role:'ceo',title:'Wrong',reportsTo:null,budgetMonthlyCents:0});
  await assert.rejects(()=>bootstrap({companyId:'c1',apiCall:m.apiCall}),/differs from the expected/);
  assert.equal(m.calls.filter(c=>c.method==='POST').length,0);
});
test('API client uses bearer auth and JSON',async()=>{
  let seen; const call=createApiClient({apiUrl:'https://pc.example',apiKey:'test-token',fetchImpl:async(url,options)=>{seen={url,options};return {ok:true,status:200,text:async()=>'{"ok":true}'};}});
  assert.deepEqual(await call('/api/x',{method:'POST',body:{budgetMonthlyCents:0}}),{ok:true});
  assert.equal(seen.options.headers.Authorization,'Bearer test-token'); assert.equal(seen.options.headers['Content-Type'],'application/json');
});
test('rejects insecure remote URLs and embedded credentials',()=>{
  assert.throws(()=>createApiClient({apiUrl:'http://remote.example',apiKey:'x'}),/HTTPS/);
  assert.throws(()=>createApiClient({apiUrl:'https://u:p@remote.example',apiKey:'x'}),/credentials/);
});
