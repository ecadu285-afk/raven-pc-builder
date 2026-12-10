import {offerAgeDays} from './offer-policy.mjs';
/** Display registered positive prices as references, never as live quotes. Amazon requires authorized price data. */
// Reference threshold for internal freshness alerts; not a public display cutoff.
export const MAX_PUBLIC_PRICE_DAYS=14;
export function publicPriceState(offer,now=new Date()){
 const days=offerAgeDays(offer?.checkedAt,now);

 if(offer?.store==='amazon')return {show:false,days,label:'Consulte o preço diretamente na Amazon'};
 if(!Number.isFinite(days)||days<0||!Number.isFinite(offer?.price)||offer.price<=0)return {show:false,days,label:'Consulte o preço na loja'};
 return {show:true,days,label:'Preço registrado · confirme na loja'};
}
