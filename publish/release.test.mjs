import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { send,fields } from './release.mjs';

const markup=readFileSync(new URL('index.html',import.meta.url),'utf8');
const nodes=new Map();
function element(id){
 if(!nodes.has(id))nodes.set(id,{value:'',setCustomValidity(){},files:[],insertAdjacentHTML(){},removeAttribute(){},
 getContext:()=>({createLinearGradient:()=>({addColorStop(){}}),fillRect(){},fillText(){},save(){},restore(){},beginPath(){},rect(){},clip(){},drawImage(){}}),
 toDataURL:()=> 'data:image/jpeg;base64,AA=='});
 return nodes.get(id);
}
const ctx=vm.createContext({URL,document:{getElementById:element,querySelectorAll:()=>[]},Image:class {set src(val){this.width=this.height=900;this.onload()}}});
const run=code=>vm.runInContext(code,ctx);
run(markup.split('<script>')[1].split('</script>')[0]);
const e=run('bundle()');
test('範例與五平台文案',()=>{
 assert.equal(e.reviewed,false);
 assert.equal(e.chart[1][2],128);
 for(const p of ['facebook','instagram','youtube','tiktok','threads']){
   const data=fields(e,p,'test','true');
   assert.equal(data['platform[]'],p);
   assert.match(e.posts[p].caption,/100090796624852/);
   assert.ok(e.posts[p].caption.includes('utm_source='+p));
 }
 assert.equal(fields(e,'threads','test','true').threads_title,e.posts.threads.caption);
 assert.throws(()=>fields({...e,posts:{threads:{caption:e.posts.threads.caption+'A'.repeat(500)}}},'threads','test','true'),/500/);
 assert.equal(fields(e,'youtube','test','true').privacyStatus,'unlisted');
 assert.equal(fields(e,'facebook','test','true').facebook_page_id,'100090796624852');
 assert.equal(run("videoId('https://youtube.com/shorts/abc123_XYZ0?si=x')"),'abc123_XYZ0');
 assert.throws(()=>run("videoId('https://other.com/shorts/abc123_XYZ0')"));
 run('apply(fresh())');assert.equal(element('body').value,'');assert.throws(()=>run('bundle()'));
});
test('未核准、官網錯誤及重複送出都要中止，全程模擬',async()=>{
 const dir=mkdtempSync(path.join(tmpdir(),'hao-')),file=path.join(dir,'ready.mp4');
 writeFileSync(file,'abc');
 const opt={dir,profile:'demo',confirm:'demo',key:'mock',ai:'true'};
 let calls=0;
 const mock=async(url,options)=>{
  if(options.method==='POST'){calls++;assert.equal(options.body.get('platform[]'),'instagram');return Response.json({request_id:'qa'})}
  return new Response('100090796624852 /articles/'+e.slug+'/ youtube-nocookie.com/embed/abc123_XYZ0')
 };
 await assert.rejects(send(e,'instagram',file,opt,mock));
 const ready={...e,master:{name:'ready.mp4',size:3},reviewed:true,linksTested:true,youtube:'abc123_XYZ0'};
 await assert.rejects(send(ready,'youtube',file,opt,mock));
 await assert.rejects(send(ready,'instagram',file,opt,async()=>new Response('not ready')));
 assert.equal(calls,0);
 assert.equal(await send(ready,'instagram',file,opt,mock),'qa');
 await assert.rejects(send(ready,'instagram',file,opt,mock),{code:'EEXIST'});
 assert.equal(calls,1)
});