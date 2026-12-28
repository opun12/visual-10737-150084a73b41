// Node.js 18+, no third-party dependencies. Run from this extracted folder.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const code=read('index.html').split('<script>')[1].split('</script>')[0];
const el={};
function get(id){return el[id]??={value:id==='s'?'4':'',setAttribute(k,v){this[k]=v}}}
vm.runInNewContext(code,{document:{getElementById:get}},{timeout:2000});
let checks=0;
function verify(prices,rates){
 for(let i=0;i<6;i++){
  el.s.value=String(i+1);el.s.oninput();
  assert.equal(el.result.textContent,'价格 '+prices[i]+' · 环比 '+rates[i]);
  checks++;
 }
}
async function load(data){await el.file.onchange({target:{files:[{size:99,text:async()=>JSON.stringify(data)}]}})}
(async()=>{
 const data=JSON.parse(read('input.json'));
 assert.deepEqual(data,[40,44,48,24,27,30]);
 await load(data);
 assert.match(el.msg.textContent,/已导入/);
 el.b0.onclick();verify(data,['无上期','10.00%','9.09%','-50.00%','12.50%','11.11%']);
 el.b1.onclick();verify([20,22,24,24,27,30],['无上期','10.00%','9.09%','0.00%','12.50%','11.11%']);
 await load([60,70,80,40,44,50]);
 verify([30,35,40,40,44,50],['无上期','16.67%','14.29%','0.00%','10.00%','13.64%']);
 await load([1,2]);assert.match(el.msg.textContent,/导入失败/);
 el.s.oninput();assert.equal(el.result.textContent,'价格 50 · 环比 13.64%');
 console.log('PASS',checks,'price/rate pairs plus rejected input');
})().catch(e=>{console.error(e);process.exitCode=1});
