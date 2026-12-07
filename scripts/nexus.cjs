'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..');
const mode=process.argv[2]||'check';
if(!['check','preview','repair'].includes(mode))throw Error('Usage: node scripts/nexus.cjs [check|preview|repair]');
const exec=(file,args=[])=>{const r=cp.spawnSync(process.execPath,[file,...args],{cwd:root,encoding:'utf8',timeout:120000});if(r.error||r.status!==0)throw Error(file+': '+(r.error?.message||r.stderr||r.stdout));return r.stdout;};
const before=JSON.parse(exec('scripts/nexus-diagnose.cjs'));
const summary=r=>({works:JSON.parse(r.checks.editorialInventory.output).works.length,editions:JSON.parse(r.checks.editorialInventory.output).counts,sitemap:r.checks.seo.sitemap,feeds:r.checks.feeds,errors:r.errors,warnings:r.warnings,seoIssues:Object.fromEntries(['duplicateTitleGroups','duplicateDescriptionGroups','missingAlternates','nonreciprocal'].map(k=>[k,r.checks.seo[k].length]))});
const report={schema:1,mode,before:summary(before)};
if(mode!=='check'){const result=exec('scripts/nexus-repair.cjs',mode==='repair'?['--apply']:[]);report.repair=result;report.after=summary(JSON.parse(exec('scripts/nexus-diagnose.cjs')));}
console.log(JSON.stringify(report,null,2));