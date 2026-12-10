import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {publicPriceState} from '../price-visibility.mjs';
import {publicOffers} from '../offer-policy.mjs';
const now=new Date('2026-11-19T18:00:00Z'),o={store:'shopee',price:450,checkedAt:'2026-11-11'};
assert.equal(publicPriceState(o,now).show,true);
assert.equal(publicPriceState({...o,checkedAt:'2026-11-05'},now).show,true);
// Older registered prices remain visible as references; the publication policy is separate.
assert.equal(publicPriceState({...o,checkedAt:'2026-11-04'},now).show,true);
assert.match(publicPriceState({...o,checkedAt:'2026-11-04'},now).label,/Preço registrado/);
assert.equal(publicPriceState({...o,store:'mercadolivre',checkedAt:'2026-11-04'},now).show,true);
assert.equal(publicPriceState({...o,checkedAt:'2026-02-30'},now).show,false);
const offer={...o,partId:'test',title:'SSD 500 GB',category:'ssd',url:'https://shopee.com.br/example',condition:'new'};
assert.equal(publicOffers([{...offer,checkedAt:'2026-10-04'}],now).length,0);
assert.equal(publicOffers([{...offer,reviewStatus:'hold'}],now).length,0);
assert.equal(publicPriceState({...o,checkedAt:'2026-11-20'},now).show,false);
assert.equal(publicPriceState({...o,store:'amazon'},now).show,false);
assert.equal(publicPriceState({...o,price:0},now).show,false);
const read=x=>readFileSync(new URL('../'+x,import.meta.url),'utf8');
for(const f of ['inicio.html','produtos.html','comparar-ofertas.html']){assert.match(read(f),/raven92-more/);assert.match(read(f),/como-funciona.html/);}
assert.match(read('afiliados.html'),/Programa de Associados da Amazon/);
assert.match(read('afiliados.html'),/TerabyteShop/);
assert.match(read('categorias.html'),/Departamentos e categorias/);

const style=read('raven92.css');
assert.ok(style.includes('.market-header .market-nav-strip nav.shell{\n    overflow:visible!important;'),'Dropdown não pode ser recortado no desktop');
assert.ok(style.includes('.market-header .market-nav-strip nav.raven90-mobile-open{\n    overflow-x:hidden;'),'Menu móvel mantém submenu no fluxo');
console.log('PASS: Raven 9.2, incluindo dropdown Explorar');
