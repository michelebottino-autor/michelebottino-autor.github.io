#!/usr/bin/env node
'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
const targets=['adc/assets/elena-presenza.js','adc/elena/index.html','adc/assets/elena-dialogo.js'];
for(const file of targets){
 const s=fs.readFileSync(path.join(root,file),'utf8');
 const visible=[];
 for(const m of s.matchAll(/(?:textContent\s*=\s*(['"`])([\s\S]*?)\1|>([^<>]+)<)/g)){
   const value=m[2]||m[3]||'';
   if(/\bPaola\b/i.test(value))visible.push(value.slice(0,160));
 }
 assert.deepEqual(visible,[],file+' contiene testo pubblico Paola: '+visible.join('; '));
}
for(const target of [...targets,'adc/index.html','adc/monasteri/terre-e-acque/index.html']){
 const source=fs.readFileSync(path.join(root,target),'utf8');
 assert.doesNotMatch(source,/<audio\b|new Audio\s*\(|speechSynthesis|\.mp3\b/i,target+' contiene riproduzione vocale');
}
console.log('ELENA_IDENTITA_OK: identità pubblica e modalità testuale.');
