import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const networks=['youtube','facebook','instagram','tiktok','threads'];
const api='https://api.upload-post.com/api/';
export function fields(e,p,user,ai) {
  assert(networks.includes(p));
  const caption=e.posts[p]?.caption;
  assert(caption,'請使用新版發文台重新匯出五平台文案');
  if(p==='threads')assert([...caption].length<=500,'Threads 文案請縮短至 500 字');
  assert(caption.includes('utm_source='+p+'&')&&caption.includes('100090796624852')&&caption.includes('/articles/'+e.slug+'/'),'導流欄位不完整');
  const common={user,'platform[]':p,title:e.title,async_upload:'true',external_id:e.slug+'-'+p};
  const custom={
    youtube:{youtube_title:e.title,youtube_description:caption,privacyStatus:'unlisted',embeddable:'true',containsSyntheticMedia:ai},
    facebook:{facebook_page_id:'100090796624852',facebook_title:e.title,facebook_description:caption,facebook_media_type:'REELS',facebook_is_ai_generated:ai},
    instagram:{instagram_description:caption,media_type:'REELS',thumb_offset:'100',is_ai_generated:ai},
    threads:{threads_title:caption},
    tiktok:{tiktok_title:caption,privacy_level:'PUBLIC_TO_EVERYONE',cover_timestamp:'100',is_aigc:ai,disable_inbox_fallback:'true'}
  };
  return {...common,...custom[p]};
}
function inspect(file) {
 const info=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',path.resolve(file)],{encoding:'utf8'}));
 const v=info.streams.find(s=>s.codec_type==='video');
 assert(v?.width===1080&&v.height===1920&&info.streams.some(s=>s.codec_type==='audio'),'需要直式 1080×1920、有音軌的影片');
 assert(Number(info.format.duration)>=3&&Number(info.format.duration)<=90,'這套五平台流程採用 3–90 秒成片');
 return info.format.duration;
}
function compose(input,front,end,out) {
 assert(!fs.existsSync(out),'輸出檔已存在');
 assert(!/review/i.test(path.basename(input)),'請先輸出正式版');
 const len=Number(inspect(input));
 assert(len+2.4<=90,'片頭與片尾共 2.4 秒，合成後須在 90 秒以內');
 const vid='scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,format=yuv420p,setpts=PTS-STARTPTS';
 const filter='[0:v]'+vid+'[a];[1:v]'+vid+'[b];[2:v]'+vid+'[c];[a][b][c]concat=n=3:v=1:a=0[v];[1:a]aresample=48000,asetpts=PTS-STARTPTS,adelay=400:all=1,apad[audio]';
 const args=['-hide_banner','-loglevel','error','-n','-loop','1','-framerate','30','-t','0.4','-i',path.resolve(front),'-i',path.resolve(input),'-loop','1','-framerate','30','-t','2','-i',path.resolve(end),'-filter_complex',filter,'-map','[v]','-map','[audio]','-shortest','-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',path.resolve(out)];
 const r=spawnSync('ffmpeg',args,{stdio:'inherit'});assert(r.status===0,'FFmpeg 合成失敗');console.log(out,inspect(out),'s');
}
export async function send(e,p,file,opts,request=fetch){
 assert(e.reviewed===true&&e.master?.size===fs.statSync(file).size&&e.master.name===path.basename(file),'成片與審閱紀錄不符');
 assert(!/review/i.test(e.master.name)&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.slug));
 assert(!e.posts[p]?.url,'已有上架紀錄，請勿重複送出');
 assert(opts.key&&opts.profile&&opts.confirm===opts.profile&&['true','false'].includes(opts.ai),'請核對帳號、金鑰和 AI 標示');
 const data=fields(e,p,opts.profile,opts.ai);
 const headers={Authorization:'Apikey '+opts.key};
 if(p==='youtube'){
  assert(!e.youtube&&e.title.length<=100,'已有 YouTube 影片或標題過長');
 }else{
  assert(e.linksTested===true&&/^[\w-]{11}$/.test(e.youtube||''),'請先上架官網與測試連結');
  for(const route of ['/articles/'+e.slug+'/','/videos/']){
    const page=await request('https://drhaohao.com'+route,{redirect:'error',signal:AbortSignal.timeout(15000)});
    const html=await page.text();
    assert(page.ok&&html.includes('100090796624852')&&html.includes(route==='/videos/'?'/articles/'+e.slug+'/':'youtube-nocookie.com/embed/'+e.youtube),'官網尚未顯示本集或粉專連結');
  }
 }
 const lock=path.join(opts.dir,e.slug+'-'+p+'.json');
 fs.mkdirSync(opts.dir,{recursive:true,mode:0o700});
 const id=randomUUID(),form=new FormData();
 for(const [k,v] of Object.entries(data))form.append(k,v);
 form.append('request_id',id);
 form.append('video',await fs.openAsBlob(file,{type:'video/mp4'}),path.basename(file));
 fs.writeFileSync(lock,JSON.stringify({id,platform:p,profile:opts.profile,state:'pending'}),{flag:'wx',mode:0o600});
 const r=await request(api+'upload',{method:'POST',headers,body:form,redirect:'error',signal:AbortSignal.timeout(360000)});
 const result=await r.json();
 const accepted=r.ok&&result.success!==false&&!!result.request_id;
 fs.writeFileSync(lock,JSON.stringify({id:result.request_id||id,platform:p,profile:opts.profile,state:accepted?'submitted':'check',status:r.status}));
 assert(accepted,'請查後台確認狀態，切勿直接重送');
 return result.request_id;
}
async function main([cmd,...args]){
 if(cmd==='compose')return compose(...args);
 const [json,file,p,confirm,ai]=args;
 const key=process.env.UPLOAD_POST_API_KEY,profile=process.env.UPLOAD_POST_PROFILE;
 if(cmd==='status'){
  assert(key&&json);const r=await fetch(api+'uploadposts/status?request_id='+encodeURIComponent(json),{headers:{Authorization:'Apikey '+key},redirect:'error'});assert(r.ok);return console.log(await r.json());
 }
 assert(cmd==='plan'||cmd==='send','請選 plan、compose、send 或 status');
 const e=JSON.parse(fs.readFileSync(json,'utf8'));
 if(cmd==='plan')return console.log(networks.map(n=>fields(e,n,profile||'未連結','待確認')));
 assert(networks.includes(p));inspect(file);
 const dir=fileURLToPath(new URL('../.media-receipts/',import.meta.url));
 console.log('已提交，請再查完成狀態',await send(e,p,file,{profile,key,confirm,ai,dir}));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main(process.argv.slice(2)).catch(err=>{console.error(err.message);process.exitCode=1});
