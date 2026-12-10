import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {auditOffer,offerAgeDays,OFFER_MAX_AGE_DAYS,trustedOfferUrl} from '../offer-policy.mjs';
import assert from 'node:assert/strict';

export function makeQueue(offers,now=new Date(),limit=20){
 const rows=offers.map((o,index)=>{
  const audit=auditOffer(o,now),age=offerAgeDays(o.checkedAt,now);
  const blocked=['hold','pending','rejected'].includes(o.reviewStatus);
  const validDate=Number.isFinite(age)&&age>=0;
  const issues=[...audit.errors];
  if(!validDate)issues.push('Data precisa de conferência');
  else if(age>14)issues.push('Preço sem conferência há mais de 14 dias');
  if(!o.imageUrl)issues.push('Sem imagem autorizada cadastrada');
  const daysLeft=validDate?OFFER_MAX_AGE_DAYS-age:null;
  const priority=blocked||!audit.displayable?0:!validDate?0:age>14?1:!o.imageUrl?2:3;
  return {index,partId:o.partId,store:o.store,category:o.category,title:o.title||o.modelName||o.partId,
   url:trustedOfferUrl(o.url,o.store),registeredPrice:o.price,checkedAt:o.checkedAt,age:validDate?age:null,
   daysLeft,reviewStatus:o.reviewStatus||'not-set',issues:[...new Set(issues)],priority};
 });
 const pending=rows.filter(r=>r.issues.length).sort((a,b)=>a.priority-b.priority||(b.age??Infinity)-(a.age??Infinity)||a.index-b.index);
 return {generatedAt:now.toISOString(),total:rows.length,needsAttention:pending.length,
   expiresIn7Days:rows.filter(r=>r.daysLeft!==null&&r.daysLeft<=7).length,
   missingImages:offers.filter(o=>!o.imageUrl).length,
   dailyLimit:limit,queue:pending.slice(0,limit),remaining:Math.max(0,pending.length-limit),
   notice:'Fila de revisão, sem consulta externa. Não altera ofertas, preços, datas ou status de aprovação.'};
}
if(process.argv.includes('--test')){
 const now=new Date('2026-12-09T12:00:00Z');
 const base={partId:'5500',store:'shopee',category:'cpu',title:'Ryzen 5 5500',url:'https://shopee.com.br/example',price:500,condition:'new',imageUrl:'https://example.com/img'};
 const rows=[{...base,checkedAt:'2026-12-08'},{...base,checkedAt:'2026-11-01'},{...base,checkedAt:'2026-11-20',reviewStatus:'hold'},{...base,checkedAt:'2026-12-08',imageUrl:null}];
 const r=makeQueue(rows,now,2);
 assert.equal(r.total,4);assert.equal(r.needsAttention,3);assert.equal(r.queue[0].reviewStatus,'hold');
 assert.equal(r.queue[1].daysLeft,7);assert.equal(r.remaining,1);assert.equal(r.missingImages,1);
 assert.equal(r.expiresIn7Days,1);assert.equal(rows[2].reviewStatus,'hold');
 console.log('PASS: fila diária de revisão (8 verificações)');
}else{
 const input=fileURLToPath(new URL('../offers.json',import.meta.url));
 const report=makeQueue(JSON.parse(readFileSync(input,'utf8')).offers);
 const output=process.argv[2]||'fila-revisao-raven.json';
 writeFileSync(output,JSON.stringify(report,null,2)+'\n');
 console.log('Raven: '+report.needsAttention+' registros para revisão; '+report.queue.length+' na fila diária; '+report.expiresIn7Days+' vencidos ou a até 7 dias do limite. Arquivo: '+output);
}
