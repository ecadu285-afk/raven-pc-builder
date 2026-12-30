import assert from 'node:assert/strict';
import { observeStock, stockHidden } from './stock-monitor.mjs';
const obs=(n,status,authorized=true)=>({at:new Date(Date.UTC(2026,11,30,0,n)).toISOString(),status,authorized});
const available=observeStock(null,obs(1,'available'));
const pending=observeStock(available,obs(2,'out_of_stock'));
const hidden=observeStock(pending,obs(3,'out_of_stock'));
const cases=[
 ['first confirmation preserves offer',()=>assert.equal(stockHidden(pending),false)],
 ['second confirmation hides offer',()=>assert.equal(stockHidden(hidden),true)],
 ['unknown preserves hidden state',()=>assert.equal(stockHidden(observeStock(hidden,obs(4,'unknown'))),true)],
 ['unauthorized cannot hide',()=>assert.equal(stockHidden(observeStock(pending,obs(3,'out_of_stock',false))),false)],
 ['restock reactivates',()=>assert.equal(stockHidden(observeStock(hidden,obs(4,'available'))),false)],
 ['stale observation ignored',()=>assert.equal(observeStock(hidden,obs(2,'available')),hidden)],
 ['unknown interrupts confirmation',()=>assert.equal(stockHidden(observeStock(observeStock(pending,obs(3,'unknown')),obs(4,'out_of_stock'))),false)],
 ['removed requires matching confirmation',()=>assert.equal(stockHidden(observeStock(pending,obs(3,'removed'))),false)],
 ['other offer unaffected',()=>assert.equal(stockHidden(available),false)],
 ['invalid date ignored',()=>assert.equal(observeStock(hidden,{at:'invalid',status:'available',authorized:true}),hidden)]
];
for(const [name,run] of cases){run();console.log('PASS '+name);}
