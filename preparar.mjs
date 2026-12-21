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
const instagram='https://www.instagram.com/dra.sabrinaalves_/';
const facebook='https://www.facebook.com/profile.php?id=61596233031671';
person.sameAs=[...new Set([instagram,facebook,...person.sameAs])];
person.alternateName='@dra.sabrinaalves_';
practice.sameAs=[instagram,facebook];
practice.areaServed={'@type':'Place',name:'Barra da Tijuca, Rio de Janeiro, RJ'};
page['@type']='ProfilePage';
const profiles=`<nav aria-label="Redes sociais da Dra. Sabrina Alves" style="display:flex;flex-wrap:wrap;justify-content:center;gap:4px 20px;margin:10px auto 0;font-size:15px;line-height:1.5">
<a style="color:inherit;padding:8px 0;text-underline-offset:4px" rel="me" href="${instagram}">Instagram · @dra.sabrinaalves_</a>
<a style="color:inherit;padding:8px 0;text-underline-offset:4px" rel="me" href="${facebook}">Facebook</a></nav>`;
html=html.replace('</footer>',profiles+'</footer>');
practice.geo={'@type':'GeoCoordinates',latitude:-23.0021337,longitude:-43.3957223};
practice.openingHoursSpecification=[['Monday Tuesday Wednesday Thursday Friday','18:00'],['Saturday','14:00']].map(([days,closes])=>({
  '@type':'OpeningHoursSpecification',dayOfWeek:days.split(' ').map(d=>'https://schema.org/'+d),opens:'09:00',closes
}));
delete practice.openingHours;
practice.employee={'@id':person['@id']};
page.description=html.match(/<meta name="description" content="([^"]+)"/)[1];
page.about={'@id':practice['@id']};
const services=[...html.split('class="videos"')[0].matchAll(/<summary>([^<]+)<\/summary>/g)].map(m=>m[1]);
assert.deepEqual(services,["Fios de PDO","PDRN","Bioremodelador","Tecnologias","Blefaroplastia"]);
const offeredServices=services.filter(name=>name!=='Blefaroplastia');
practice.hasOfferCatalog={'@type':'OfferCatalog',name:'Procedimentos de harmonização facial',itemListElement:offeredServices.map(name=>({'@type':'Offer',itemOffered:{'@type':'Service',name}}))};
html=html.replace(raw,JSON.stringify(schema,null,2));
assert.equal((html.match(/<h1[ >]/g)||[]).length,1);
assert.equal((html.match(/href="https:\/\/wa.me\/5521995703382\?/g)||[]).length,offeredServices.length+2);
assert.equal((html.match(/<video /g)||[]).length,5);
for(const item of schema['@graph']) assert(item.url===base && item['@id'].startsWith(base));
for(const ref of html.matchAll(/(?:href|src|poster|data-poster)="([^"]+)"/g)){
 const path=ref[1].split('?')[0];
 if(!/^(https:|tel:|#)/.test(path)) assert(existsSync('dist/'+path),path);
}
const guides=[
  ['fios-de-pdo','Fios de PDO','Que região do rosto você gostaria de avaliar?',
   'Se você quer conversar sobre o contorno do rosto, comece indicando a região que chama sua atenção. Na avaliação Full Face, a Dra. Sabrina considera essa área em conjunto com o restante da face.',
   'Contorno ou expressão?',
   'Uma forma de explicar sua expectativa é dizer quando percebe a diferença. É ao olhar de perfil, ao sorrir ou com o rosto em repouso? Conte também quais traços gostaria de preservar.',
   ['O que os fios poderiam mudar na região que indiquei?', 'Quais são os limites dos fios no meu caso e que outras opções existem?', 'Como seriam os cuidados e os retornos depois da aplicação?']],
  ['pdrn','PDRN','O que você percebe na sua pele?',
   'Textura, viço e aparência de linhas finas são maneiras diferentes de descrever a pele. Se você ouviu falar em PDRN, a consulta é uma oportunidade para entender se essa opção tem relação com a sua queixa.',
   'Como descrever as mudanças',
   'Pense em quando notou a mudança pela primeira vez e em quais áreas ela aparece. Vale trazer os nomes dos produtos que usa e contar como sua pele respondeu a cuidados anteriores.',
   ['Qual é o objetivo de considerar o PDRN no meu caso?', 'Qual produto seria usado e de que forma?','Como vamos avaliar a resposta da pele antes de decidir pela continuidade?']],
  ['bioremodelador','Bioremodelador','O que muda no planejamento quando a prioridade é a pele?',
   'Na consulta sobre o bioremodelador, a conversa começa pelo que você gostaria de perceber ao se olhar no espelho. É importante distinguir uma preocupação com a aparência da pele de um desejo de mudar o contorno facial.',
   'Defina suas prioridades',
   'Se a sua intenção é preservar o volume e a expressão do rosto, diga isso durante a avaliação. Caso já tenha feito algum procedimento, informe a região, a data e o produto utilizado, se souber.',
   ['Que características da minha pele influenciam a escolha?', 'Como essa proposta se compara às outras opções discutidas?', 'Qual seria o intervalo entre as avaliações e o custo total previsto?']],
  ['tecnologias','Tecnologias','Como comparar as opções de cuidado facial?',
   'O nome de um aparelho é apenas uma parte da decisão. Na avaliação, converse sobre a área que deseja cuidar e sobre como uma proposta com tecnologia se encaixaria na sua rotina.',
   'O que considerar além da sessão',
   'Uma viagem próxima, um evento ou a disponibilidade para retornos são informações úteis na consulta. Peça uma explicação sobre o equipamento proposto e o motivo da escolha antes de definir uma data.',
   ['Qual tecnologia está sendo considerada e para qual objetivo?', 'Quais cuidados devo prever e quanto tempo preciso reservar?', 'Como comparar o número de sessões, os custos e o acompanhamento de cada opção?']],
  ['blefaroplastia','Blefaroplastia','O que perguntar sobre a cirurgia das pálpebras?',
   'A blefaroplastia é uma cirurgia das pálpebras. A indicação e a realização precisam ser avaliadas por um profissional habilitado. Esta página é informativa e não oferece agendamento cirúrgico.',
   'Como organizar suas dúvidas',
   'Observe se a sua preocupação envolve as pálpebras superiores, inferiores ou ambas. Explique quando começou a notar a mudança e o que espera esclarecer na consulta com o profissional responsável.',
   ['Quem fará a avaliação e quem será responsável pela cirurgia?', 'Quais são os riscos, as alternativas e os limites do procedimento?', 'Onde serão feitos os retornos e como funciona o contato com a equipe durante a recuperação?']]
];
assert.deepEqual(guides.map(g=>g[1]),services);
const paths=[base];
for(const [slug,name,question,intro,subtitle,body,questions] of guides){
  const link=base+slug;
  const start=html.indexOf('<summary>'+name+'</summary>');
  const end=html.indexOf('</details>',start);
  assert(start>=0 && end>start);
  const booking=html.slice(start,end).match(/href="(https:\/\/wa\.me\/[^"]+)"/)?.[1];
  assert.equal(Boolean(booking),offeredServices.includes(name));
  html=html.slice(0,end)+' <a href="/'+slug+'">Dúvidas sobre '+name+' →</a>'+html.slice(end);
  paths.push(link);
  const title=name+(booking?' na Barra da Tijuca':' | Perguntas sobre a cirurgia')+' | Dra. Sabrina Alves';
  const desc=question+' '+(booking?'Veja o que conversar na avaliação de '+name+' com a Dra. Sabrina Alves na Barra da Tijuca, Rio de Janeiro.':'Guia informativo sobre a avaliação com um profissional habilitado.');
  const data={'@context':'https://schema.org','@type':'WebPage',name:title,url:link,inLanguage:'pt-BR',description:desc,isPartOf:{'@id':base+'#website'},breadcrumb:{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:person.name,item:base},{'@type':'ListItem',position:2,name,item:link}]}};
  const content=`<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}"><link rel="canonical" href="${link}">
<meta property="og:title" content="${title}"><meta property="og:url" content="${link}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${person.image}">
<link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/guia.css"><script defer src="/js/contato.js"></script>
<script type="application/ld+json">${JSON.stringify(data)}</script></head>
<body><header><a href="/#procedimentos">← Procedimentos</a><a href="/">Dra. Sabrina Alves</a></header>
<main><section><small>${booking?'Barra da Tijuca · Rio de Janeiro':'Guia informativo'}</small><h1>${name}</h1>
<h2>${question}</h2><p>${intro}</p><h2>${subtitle}</h2><p>${body}</p></section>
<aside><small>Para a consulta</small><h2>Perguntas para levar</h2><ol>${questions.map(q=>'<li>'+q+'</li>').join('')}</ol>
${booking?'<a class="cta" href="'+booking+'">Agendar avaliação pelo WhatsApp ↗</a><p>Av. das Américas, 8585<br>Barra da Tijuca · Rio de Janeiro</p>':'<a class="cta" href="/#procedimentos">Voltar aos procedimentos</a>'}</aside></main>
<footer style="display:block;text-align:center">Dra. Sabrina Alves · Cirurgiã-dentista · CRO-RJ 60923${profiles}</footer></body></html>`;
  writeFileSync('dist/'+slug+'.html',content);
}
copyFileSync('guia.css','dist/guia.css');
const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>\n';
writeFileSync('dist/index.html',html);
writeFileSync('dist/sitemap.xml',sitemap);
writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+base+'sitemap.xml\n');
console.log('Verificações concluídas para '+base);
