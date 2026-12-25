'use strict';
const select = selector => document.querySelector(selector);
const nav = select('#nav');
const toggle = select('#toggle');
document.documentElement.classList.add('js');
toggle.hidden = false;
function menu(open) {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.onclick = () => menu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) menu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
const sections = [...nav.querySelectorAll('a')].map(link => [link, select(link.hash)]);
function trackLocation() {
  const nearEnd = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 5;
  const current = nearEnd ? sections.at(-1) : sections.filter(([,section]) =>
    section.getBoundingClientRect().top <= Math.max(120,innerHeight*.32)).at(-1);
  for (const pair of sections) {
    if (pair === current) pair[0].setAttribute('aria-current','location');
    else pair[0].removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',trackLocation,{passive:true});
trackLocation();

const copy = select('#copy');
copy.hidden = false;
let resetCopy;
copy.onclick = async () => {
  const address = copy.previousElementSibling.textContent.trim();
  try {
    await navigator.clipboard.writeText(address);
    copy.textContent = 'Email copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(copy.previousElementSibling);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    copy.textContent = 'Email selected';
  }
  clearTimeout(resetCopy);
  resetCopy = setTimeout(() => {copy.textContent = 'Copy email'},2500);
};

// The native details elements keep all project content available without scripting.
const dialog = select('dialog');
if (dialog.showModal) {
  const content = select('#content');
  const openProject = article => {
    select('#projectName').textContent = article.querySelector('h3').textContent;
    const story = article.querySelector('.story').cloneNode(true);
    content.replaceChildren(story);
    dialog.showModal();
    dialog.scrollTop = 0;
    const template = story.querySelector('template');
    if (template) template.replaceWith(template.content.cloneNode(true));
    const demo = story.querySelector('.demo');
    if(demo) attachPlanner(demo);
    else if(typeof projectDemo === "function") projectDemo(article.id,story);
  };
  document.querySelectorAll('article summary').forEach(summary => {
    if(summary.dataset.action && (summary.closest('article').id==='lightpath'||typeof projectDemo==='function')){
      summary.textContent=summary.dataset.action;
    }
    const art = summary.closest('article').querySelector('.art');
    art.onclick = () => { summary.focus({ preventScroll: true }); summary.click(); };
    summary.setAttribute('aria-haspopup','dialog');
    summary.addEventListener('click',event => {
      event.preventDefault();
      openProject(summary.closest('article'));
    });
  });
  select('.feature').onclick = event => {
    event.preventDefault();
    openProject(select('#lightpath'));
  };
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX<bounds.left || event.clientX>bounds.right ||
        event.clientY<bounds.top || event.clientY>bounds.bottom) dialog.close();
  };
  dialog.onclose = () => content.replaceChildren();
}

// A small, independent static snapshot of the route problem. Four-way moves
// have equal cost, so breadth-first search finds a shortest unblocked path.
function plan(hour) {
  const width=28, height=12, start=width*7+2, end=width*3+25;
  const craters=[[6,3,2.1],[10,9,2],[14,5,2.6],[19,1,2.7],[21,9,2.8],[26,7,1.6]];
  const cells=Array.from({length:width*height},(_,i)=>{
    const x=i%width, y=Math.floor(i/width);
    if(craters.some(([a,b,r])=>Math.hypot(x-a,y-b)<r)) return 'crater';
    if(Math.abs(x-13-y*.4)<2.2 && Math.abs(y-(hour*1.55-3))<4.5) return 'shadow';
    return 'free';
  });
  const queue=[start], prev=new Map([[start,null]]);
  for(let j=0; j<queue.length && !prev.has(end); j++){
    const i=queue[j];
    for(const n of [i+1,i-width,i+width,i-1]){
      if(Math.abs(i%width-n%width)>1 || cells[n]!=='free' || prev.has(n)) continue;
      prev.set(n,i);
      queue.push(n);
    }
  }
  const path=[];
  if(prev.has(end)) for(let p=end; p!==null; p=prev.get(p)) path.unshift(p);
  return {cells,path,start,end,width};
}
function attachPlanner(demo) {
  const input=demo.querySelector('input');
  const svg=demo.querySelector('svg');
  const colors={free:'#343945',crater:'#14161b',shadow:'#49578a'};
  function render() {
    const hour=Number(input.value);
    const {cells,path,start,end,width}=plan(hour);
    const x=i=>i%width*20+10, y=i=>Math.floor(i/width)*20+10;
    const grid=cells.map((cell,i)=>'<rect x="'+(x(i)-9)+'" y="'+(y(i)-9)+'" width="18" height="18" rx="3" fill="'+colors[cell]+'"/>').join('');
    const points=path.map(i=>[x(i),y(i)].join(',')).join(' ');
    const pins=[start,end].map(i=>'<circle cx="'+x(i)+'" cy="'+y(i)+'" r="8" fill="white" stroke="#fa8540" stroke-width="4"/>').join('');
    svg.innerHTML=grid+'<polyline points="'+points+'" fill="none" stroke="#ff8147" stroke-width="5" stroke-linejoin="round"/>'+pins;
    demo.querySelector('output').textContent=String(hour).padStart(2,'0')+':00';
    demo.querySelector('#distance').textContent=path.length ? 'Shortest route · '+(path.length-1)+' steps' : 'No safe route at this time';
  }
  input.oninput=render;
  render();
}
