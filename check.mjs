import {readFileSync,existsSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import vm from 'node:vm';
const read = file => readFileSync('site/'+file,'utf8');
const html = read('index.html');
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length,'duplicate id');
for(const [,link] of (html+read('style.css')+read('lunar.css')).matchAll(/(?:href="|src="|url\()([^")]+)/g)){
  if(link.startsWith('#'))assert(ids.includes(link.slice(1)),link);
  else if(!/^(https:|mailto:)/.test(link))assert(existsSync('site/'+link),link);
}
assert.equal(html.match(/<summary data-action=/g).length,6);
for(const [,src] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(src);
const js=read('app.js');
new vm.Script(js);
const plan=vm.runInNewContext(js.slice(js.indexOf('function plan('),js.indexOf('function attachPlanner('))+';plan');
const lengths=[];
for(let hour=0;hour<=12;hour++){
 const {cells,path,start,end,width}=plan(hour);
 lengths.push(path.length?path.length-1:null);
 if(!path.length)continue;
 assert.equal(path[0],start);
 assert.equal(path.at(-1),end);
 path.forEach((v,i)=>{
  assert.equal(cells[v],'free');
  if(!i)return;
  const u=path[i-1];
  assert.equal(Math.abs(v%width-u%width)+Math.abs(Math.floor(v/width)-Math.floor(u/width)),1);
 });
}
assert.deepEqual(lengths,[29,29,29,29,null,null,null,31,31,31,29,29,29]);
console.log('Passed local asset, anchor, syntax and route checks for 13 departure times.');
for(const file of ['lunar.js','demos.js','moon-worker.js'])new vm.Script(read(file));
assert(existsSync('site/assets/lunar-surface.jpg'));
const software=vm.runInNewContext(read('moon-worker.js')+'; software',{self:{}});
const w=128,h=64, input=new Uint8ClampedArray(w*h*4);
for(let i=0;i<w*h;i++)input.set([i%w+100,128,128,255],i*4);
const sphere=software(input,w,h);
const frame=(yaw,sun,tilt=0)=>sphere({yaw,sun,tilt,size:96}).slice();
const day=frame(0,0),west=frame(0,-1.4),east=frame(0,1.4);
assert.equal(day[3],0);
const px=x=>(48*96+x)*4;
assert(day[px(48)]>west[px(48)]);
assert(west[px(20)]>east[px(20)]);
assert(west[px(75)]<east[px(75)]);
assert.notDeepEqual(day,frame(1,0));
assert.deepEqual(day,frame(2*Math.PI,0));
assert.notDeepEqual(day,frame(0,0,1));
console.log('Passed lunar software projection, texture wrap and illumination tests.');
