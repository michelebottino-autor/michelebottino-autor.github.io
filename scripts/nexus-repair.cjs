'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..'),base='https://michelebottino.it',apply=process.argv.includes('--apply');
const edits=new Map,originals=new Map;
const get=f=>edits.get(f)??fs.readFileSync(path.join(root,f),'utf8');
function set(f,s){const old=fs.readFileSync(path.join(root,f),'utf8');if(s!==old){originals.set(f,old);edits.set(f,s);}}
const attr=(t,k)=>t?.match(new RegExp('(?:^|\\s)'+k+'=["\\x27]([^"\\x27]*)["\\x27]','i'))?.[1]||null;
const tags=h=>[...h.matchAll(/<(?:meta|link)\b[^>]*>/gi)].map(x=>x[0]);
const file=u=>new URL(u).pathname.slice(1)+'index.html';
const audit=()=>{const r=cp.spawnSync(process.execPath,['scripts/nexus-diagnose.cjs'],{cwd:root,encoding:'utf8'});if(r.status!==0)throw Error('Blocking diagnostic: '+r.stderr);return JSON.parse(r.stdout);};
const before=audit();
for(const [f,label] of [['en/training/index.html','Writing and documentary courses'],['de/kurse/index.html','Schreib- und Dokumentarkurse'],['es/formacion/index.html','Cursos de escritura y documentacion']]){
 const h=get(f);set(f,h.replace('<title>Officina delle Storie | Michele Bottino</title>','<title>Officina delle Storie - '+label+' | Michele Bottino</title>'));
}
const pairs=[['corso/','corso/en/'],['adc/verifica-riproduzioni-184-334/','en/studies/image-provenance-184-334/']];
for(const [it,en] of pairs){for(const [p,l] of [[it,'it'],[en,'en']]){const f=p+'index.html';let h=get(f);for(const [target,lang] of [[it,'it'],[en,'en']]){const u=base+'/'+target;if(!tags(h).some(t=>attr(t,'rel')==='alternate'&&attr(t,'hreflang')===lang&&attr(t,'href')===u)){if(tags(h).some(t=>attr(t,'hreflang')===lang))throw Error('Conflicting hreflang '+f);h=h.replace(/<\/head>/i,'<link rel="alternate" hreflang="'+lang+'" href="'+u+'">\n</head>');}}set(f,h);}}
const prefixes={it:'La storia dei fatti: ',en:'The story of what happened: ',de:'Die Geschichte der Ereignisse: ',es:'El relato de los hechos: '};
for(const group of before.checks.seo.duplicateDescriptionGroups){if(group.length!==2)continue;const story=group.find(u=>u.endsWith('/narrazione/'));if(!story||!group.includes(story.replace(/narrazione\/$/,'')))continue;const f=file(story),h=get(f),lang=new URL(story).pathname.split('/')[1];const prefix=prefixes[lang]||prefixes.it;const tag=tags(h).find(t=>attr(t,'name')==='description'),desc=attr(tag,'content');if(!desc)throw Error('Missing description '+f);set(f,h.replace(tag,tag.replace(/(\bcontent\s*=\s*["'])/i,'$1'+prefix)));}
let sitemap=get('sitemap.xml');
for(const a of before.checks.seo.missingAlternates){if(!/^https:\/\/michelebottino\.it\/(en|de|es)\/archivio-vivo\/(laboratorio-storico\/)?$/.test(a.url))continue;const h=get(file(a.url)),t=tags(h);if(t.filter(x=>attr(x,'rel')==='canonical').length!==1||!t.some(x=>attr(x,'rel')==='canonical'&&attr(x,'href')===a.url)||t.some(x=>['robots','googlebot'].includes(attr(x,'name'))&&/noindex/i.test(attr(x,'content')||''))||!t.some(x=>attr(x,'hreflang')==='it'&&attr(x,'href')===a.source)||!new RegExp('<html\\b[^>]*lang=["\\x27]'+a.lang+'(?:["\\x27]|-)','i').test(h))throw Error('Unverified alternate '+a.url);if(!sitemap.includes('<loc>'+a.url+'</loc>'))sitemap=sitemap.replace('</urlset>','  <url><loc>'+a.url+'</loc></url>\n</urlset>');}
set('sitemap.xml',sitemap);
console.log(JSON.stringify({mode:apply?'apply':'preview',files:[...edits.keys()]},null,2));
if(apply){try{for(const [f,s] of edits)fs.writeFileSync(path.join(root,f),s);const after=audit();for(const k of ['duplicateTitleGroups','duplicateDescriptionGroups','missingAlternates','nonreciprocal'])if(after.checks.seo[k].length>before.checks.seo[k].length)throw Error('Regression '+k);console.log(JSON.stringify({seo:after.checks.seo,errors:after.errors},null,2));}catch(e){for(const [f,s] of originals)fs.writeFileSync(path.join(root,f),s);throw e;}}