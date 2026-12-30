// Pure stock reducer. Input must come from an authorized, offer-specific adapter.
// Unknown observations never change confirmed visibility. No network or database writes.
export function observeStock(previous, observation) {
 const p=previous||{status:'unknown',pending:null,count:0,lastAt:null};
 const o=observation||{};
 const at=Date.parse(o.at);
 if(!Number.isFinite(at)||(p.lastAt&&at<=Date.parse(p.lastAt))) return p;
 const next={...p,lastAt:new Date(at).toISOString()};
 const status=o.authorized===true&&['available','out_of_stock','removed'].includes(o.status)?o.status:'unknown';
 if(status==='unknown') return {...next,pending:null,count:0};
 if(status==='available') return {...next,status,pending:null,count:0};
 const count=p.pending===status?p.count+1:1;
 return {...next,status:count>=2?status:p.status,pending:status,count};
}
export function stockHidden(state){
 return ['out_of_stock','removed'].includes(state?.status);
}
