// 公園の中で 立ったまま 連続撮影して、「ぜんぶ 空いろの 1フレーム」が 出るか調べる（出口小屋と無関係の 基準）
const OUT=process.env.OUT||require('os').tmpdir();   // 画像の出力先（環境変数 OUT で変更）
const {chromium}=require('playwright'); const mode=process.argv[2]||'plain';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const p=await b.newPage({viewport:{width:480,height:270}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('http://localhost:'+(process.env.PORT||8098)+'/dream-frontier/index.html'); await p.waitForTimeout(2000);
await p.evaluate(()=>document.getElementById('startBtn').click()); await p.waitForTimeout(1200);
await p.evaluate(()=>{const t=document.getElementById('areTips'); if(t) t.remove();});
await p.evaluate(()=>{const g=window.__df.game; g.sv.entered=true; g.entry=null; g.setAuto(false); g.x=7.3; g.z=-71.3; g.yaw=1.571; g.pitch=-.03;});
await p.waitForTimeout(1500);
const lum=async()=>{ const buf=await p.screenshot({type:'jpeg',quality:60}); const r=await p.evaluate(async(b64)=>{const img=new Image(); img.src='data:image/jpeg;base64,'+b64; await img.decode(); const c=document.createElement('canvas'); c.width=48;c.height=27; const x=c.getContext('2d'); x.drawImage(img,0,0,48,27); const d=x.getImageData(0,0,48,27).data; let s=0,n=0; for(let i=0;i<d.length;i+=4){s+=d[i]*.3+d[i+1]*.59+d[i+2]*.11;n++;} return s/n;},buf.toString('base64')); return r; };
const out=[]; for(let i=0;i<60;i++){ out.push(+(await lum()).toFixed(0)); await p.waitForTimeout(120); }
console.log(mode, out.join(' '));
console.log('ERR',JSON.stringify(errs.slice(0,3))); await b.close();})();
