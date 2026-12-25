'use strict';
(() => {
  const $=q=>document.querySelector(q);
  const scene=$('.scene'),canvas=$('#globe'),surface=$('#lunar'),tools=$('.lunar-tools');
  const modal=$('#observatory'),mount=$('.lab-mount'),pins=$('#pins');
  const coords=$('.coords'),range=$('#sun'),beacon=$('.beacon');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const d=Math.PI/180;
  const sites=[
    [11,'Sea of Tranquility',.67416,23.47314],
    [12,'Ocean of Storms',-3.0128,-23.4219],
    [15,'Hadley–Apennine',26.13239,3.6333],
    [17,'Taurus–Littrow',20.191,30.772]
  ];
  const initial={yaw:-9,tilt:-13,sun:-85};
  let pose={...initial},gpu=false,playing=!motion.matches,visible=true;
  let engine,ctx,ready=false,busy=false,dirty=true,first=true,request=0;
  let start=0,previous=0,lastDraw=0,orbit=Math.acos(-242/372),drag=null,flight=null;
  let chosen=-1,homeView;
  const buttons=[],markers=[];
  const wrap=a=>((a+180)%360+360)%360-180;
  const clamp=v=>Math.min(89,Math.max(-89,v));
  const coord=(lat,lon)=>Math.abs(lat).toFixed(2)+'°'+(lat<0?'S':'N')+'  '+Math.abs(lon).toFixed(2)+'°'+(lon<0?'W':'E');
  function wake(){
    dirty=true;
    if(!request && ready && !document.hidden && (modal.open||visible))request=requestAnimationFrame(tick);
  }
  function tick(time){
    request=0;
    if(!ready || document.hidden || !(modal.open||visible))return;
    const dt=Math.min(55,time-(previous||time));
    previous=time;
    if(flight){
      const t=Math.min(1,(time-start)/640),f=t*t*(3-2*t);
      pose.yaw=wrap(flight.yaw+f*flight.delta);
      pose.tilt=flight.tilt+f*(sites[chosen][2]-flight.tilt);
      if(t>=1)flight=null;
      dirty=true;
    }else if(playing){
      pose.yaw=wrap(pose.yaw+dt*.0013);
      if(!modal.open){
        orbit-=dt*.00025;
        const x=372*Math.cos(orbit),y=103*Math.sin(orbit);
        beacon.setAttribute('transform','translate('+(x+242)+' '+(y-78.2)+')');
        beacon.style.opacity=y<0 && x*x+y*y<267*267 ? 0 : 1;
      }
      dirty=true;
    }
    const interval=gpu?25:(flight||drag?32:50);
    if(dirty&&!busy&&time-lastDraw>=interval){
      const max=gpu?1120:(drag||flight?340:playing?560:720);
      const size=Math.min(max,Math.max(200,Math.round(canvas.clientWidth*Math.max(1.18,Math.min(devicePixelRatio,2)))));
      if(canvas.clientWidth>0){
        busy=true; dirty=false;lastDraw=time;
        engine.postMessage({yaw:pose.yaw*d,tilt:pose.tilt*d,sun:pose.sun*d,size});
      }
    }
    if((playing||flight||dirty)&&!request)request=requestAnimationFrame(tick);
  }
  function pointMarkers(){
    const lat=pose.tilt*d;
    coords.textContent=coord(pose.tilt,pose.yaw);
    sites.forEach(([,name,b,l],i)=>{
      const phi=b*d,u=(l-pose.yaw)*d;
      const x=Math.cos(phi)*Math.sin(u),z=Math.cos(phi)*Math.cos(u);
      const y=Math.cos(lat)*Math.sin(phi)-Math.sin(lat)*z;
      const depth=Math.sin(lat)*Math.sin(phi)+Math.cos(lat)*z;
      markers[i].hidden=depth<.08;
      markers[i].style.left=50*(1+x)+'%';
      markers[i].style.top=50*(1-y)+'%';
    });
  }
  function rotate(on){
    playing=on;
    if(on){flight=null;selectSite(-1)}
    document.querySelectorAll('.spin').forEach(btn=>{
      btn.title=on?'Pause rotation':'Play rotation';
      btn.setAttribute('aria-label',btn.title);
      btn.querySelector('path').setAttribute('d',on?'M9 6v12M15 6v12':'M7 4.8 18 12 7 19.2Z');
    });
    wake();
  }
  function selectSite(i){
    flight=null;chosen=i;
    buttons.forEach((button,n)=>{
      button.setAttribute('aria-pressed',n===i);
      markers[n].setAttribute('aria-pressed',n===i);
    });
    $('.site-position').textContent=i<0?'Choose a mission to reveal its coordinates.':sites[i][1]+' · '+coord(sites[i][2],sites[i][3]);
    if(i<0)return;
    rotate(false);
    if(motion.matches){
      pose.yaw=sites[i][3]; pose.tilt=sites[i][2];
    }else{
      flight={...pose,delta:wrap(sites[i][3]-pose.yaw)};
      start=performance.now();
    }
    wake();
  }
  function sun(angle){
    pose.sun=angle;
    range.value=angle;
    $('#angle').textContent=(angle>0?'+':'')+angle+'°';
    wake();
  }
  function reset(){
    pose={...initial};selectSite(-1);rotate(false);sun(initial.sun);
  }
  function openLab(){
    if(!ready||modal.open)return;
    homeView={pose:{...pose},playing};
    rotate(false);
    mount.append(surface);
    modal.showModal();modal.scrollTop=0;
    pins.hidden=false;
    sun(-48);
    selectSite(0);
    pointMarkers();
    wake();
  }
  function returnGlobe(){
    scene.insertBefore(surface,tools);
    pins.hidden=true;
    selectSite(-1);
    pose=homeView.pose;
    rotate(homeView.playing&&!motion.matches);
    wake();
  }
  function fallback(){
    ready=false;
    if(engine)engine.terminate();
    if(modal.open)modal.close();
    canvas.hidden=true;tools.hidden=true;
    scene.classList.remove('live');
    cancelAnimationFrame(request);
  }
  function readyControls(){
    sites.forEach(([n,name],i)=>{
      const button=document.createElement('button'), pin=document.createElement('button');
      button.textContent='Apollo '+n;
      pin.title=button.textContent+' · '+name;
      pin.setAttribute('aria-label',pin.title);
      pin.tabIndex=-1;
      pin.onclick=button.onclick=()=>selectSite(i);
      buttons.push(button);markers.push(pin);
      $('#missions').append(button);pins.append(pin);
    });
    document.querySelectorAll('.spin').forEach(b=>b.onclick=()=>rotate(!playing));
    $('.enlarge').onclick=openLab;
    $('#resetMoon').onclick=reset;
    range.oninput=()=>sun(+range.value);
    modal.querySelector('.dialog-bar button').onclick=()=>modal.close();
    modal.addEventListener('close',returnGlobe);
    modal.onclick=e=>{
      const b=modal.getBoundingClientRect();
      if(e.target===modal&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))modal.close();
    };
    $('#planRoute').onclick=()=>{
      modal.close();
      $('.feature').focus({preventScroll:true});
      $('.feature').click();
    };
    canvas.onpointerdown=e=>{
      if(e.button!==0||drag)return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,...pose};
      canvas.setPointerCapture(e.pointerId);flight=null;rotate(false);
    };
    canvas.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      const scale=130/canvas.clientWidth;
      pose.yaw=wrap(drag.yaw-(e.clientX-drag.x)*scale);
      pose.tilt=clamp(drag.tilt+(e.clientY-drag.y)*scale);
      wake();
    };
    canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{
      if(e.pointerId===drag?.id){drag=null;wake()}
    };
    canvas.onkeydown=e=>{
      if(e.key===' '){e.preventDefault();rotate(!playing);return}
      if(e.key==='Home'){e.preventDefault();reset();return}
      if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;
      e.preventDefault();flight=null;rotate(false);
      const step=e.shiftKey?25:6;
      pose.yaw=wrap(pose.yaw+step*((e.key==='ArrowRight')-(e.key==='ArrowLeft')));
      pose.tilt=clamp(pose.tilt+step*((e.key==='ArrowUp')-(e.key==='ArrowDown')));
      wake();
    };
    motion.addEventListener?.('change',()=>{flight=null;rotate(!motion.matches)});
    document.addEventListener('visibilitychange',wake);
    window.addEventListener('resize',wake);
    if('IntersectionObserver' in window){
      new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;wake()}).observe(scene);
    }
    rotate(playing);
  }
  async function init(){
    if(!window.Worker||!window.OffscreenCanvas||!window.createImageBitmap||!modal.showModal)return;
    if(navigator.connection?.saveData)return;
    ctx=canvas.getContext('2d',{alpha:true});
    if(!ctx)return;
    const data=await fetch('assets/lunar-surface.jpg');
    if(!data.ok)return;
    const texture=await createImageBitmap(await data.blob(),{colorSpaceConversion:'none'});
    engine=new Worker('moon-worker.js');
    engine.onerror=fallback;
    engine.onmessage=({data})=>{
      if(data.failed){fallback();return}
      gpu=data.gpu;
      if(data.ready){
        canvas.hidden=false;ready=true;readyControls();wake();return;
      }
      busy=false;
      const size=data.size||data.bitmap.width;
      if(canvas.width!==size)canvas.width=canvas.height=size;
      if(data.bitmap){
        ctx.clearRect(0,0,size,size);
        ctx.drawImage(data.bitmap,0,0);
        data.bitmap.close();
      }else ctx.putImageData(new ImageData(data.buf,size,size),0,0);
      if(first||scene.dataset.renderer!==(gpu?'webgl2':'cpu'))scene.dataset.renderer=gpu?'webgl2':'cpu';
      if(first){first=false;scene.classList.add('live');tools.hidden=false}
      if(modal.open)pointMarkers();
      if(dirty)wake();
    };
    engine.postMessage({texture},[texture]);
  }
  init().catch(fallback);
})();
