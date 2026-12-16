import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
import {mkdirSync,copyFileSync} from 'node:fs';
import {dirname} from 'node:path';
const assets=[
  "bio.css",
  "consulta.css",
  "desktop.css",
  "favicon.svg",
  "fonts/gilda-display-latin-400-normal.woff2",
  "fonts/hanken-grotesk-latin-400-normal.woff2",
  "fonts/hanken-grotesk-latin-600-normal.woff2",
  "img/camel-1000.webp",
  "img/camel-600.webp",
  "img/close-1000.webp",
  "img/close-1500.webp",
  "img/close-600.webp",
  "index.html",
  "js/bio.js",
  "js/contato.js",
  "js/player.js",
  "robots.txt",
  "sitemap.xml",
  "vid/ator.mp4",
  "vid/ator.webp",
  "vid/consultorio.mp4",
  "vid/consultorio.webp",
  "vid/detalhe.mp4",
  "vid/detalhe.webp",
  "vid/olheiras.mp4",
  "vid/olheiras.webp",
  "vid/recado.mp4",
  "vid/recado.webp"
];
for(const file of assets){
  mkdirSync(dirname('dist/'+file),{recursive:true});
  copyFileSync(file,'dist/'+file);
}
const read=p=>readFileSync(p,'utf8');
const origin=JSON.parse(read('dominio.json')).origem.replace(/\/$/,'');
const url=new URL(origin);
assert(url.protocol==='https:' && url.origin===origin && url.hostname.includes('.') && !url.port,'Informe uma origem HTTPS sem caminho');
const base=origin+'/';
let html=read('dist/index.html');
const old=html.match(/<link rel="canonical" href="([^"]+)"/)[1];
assert(old.endsWith('/') && old.startsWith('https://'));
html=html.replaceAll(old,base);
const raw=html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
const schema=JSON.parse(raw);
const byType=t=>schema['@graph'].find(x=>x['@type']===t);
const practice=byType('Dentist');
const person=byType('Person');
const page=byType('WebPage');
practice.geo={'@type':'GeoCoordinates',latitude:-23.0021337,longitude:-43.3957223};
practice.openingHoursSpecification=[['Monday Tuesday Wednesday Thursday Friday','18:00'],['Saturday','14:00']].map(([days,closes])=>({
  '@type':'OpeningHoursSpecification',dayOfWeek:days.split(' ').map(d=>'https://schema.org/'+d),opens:'09:00',closes
}));
delete practice.openingHours;
practice.employee={'@id':person['@id']};
page.description=html.match(/<meta name="description" content="([^"]+)"/)[1];
page.about={'@id':practice['@id']};
const services=[...html.split('class="videos"')[0].matchAll(/<summary>([^<]+)<\/summary>/g)].map(m=>m[1]);
assert.deepEqual(services,["Preenchimento com ácido hialurônico","Toxina botulínica","Bioestimuladores de colágeno","Rinomodelação","Fios de PDO","PDRN","Bioremodelador","Tecnologias"]);
practice.hasOfferCatalog={'@type':'OfferCatalog',name:'Procedimentos de harmonização facial',itemListElement:services.map(name=>({'@type':'Offer',itemOffered:{'@type':'Service',name}}))};
html=html.replace(raw,JSON.stringify(schema,null,2));
assert.equal((html.match(/<h1[ >]/g)||[]).length,1);
assert.equal((html.match(/href="https:\/\/wa.me\/5521995703382\?/g)||[]).length,services.length+2);
assert.equal((html.match(/<video /g)||[]).length,5);
for(const item of schema['@graph']) assert(item.url===base && item['@id'].startsWith(base));
for(const ref of html.matchAll(/(?:href|src|poster|data-poster)="([^"]+)"/g)){
 const path=ref[1].split('?')[0];
 if(!/^(https:|tel:|#)/.test(path)) assert(existsSync('dist/'+path),path);
}
const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+base+'</loc></url></urlset>\n';
writeFileSync('dist/index.html',html);
writeFileSync('dist/sitemap.xml',sitemap);
writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+base+'sitemap.xml\n');
console.log('Verificações concluídas para '+base);
