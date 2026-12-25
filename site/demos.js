'use strict';
// All examples are browser-local illustrations. No external services or hardware.
function projectDemo(id,story){
  const host=document.createElement('section');
  host.className='demo experiment '+id;
  const $=q=>host.querySelector(q);
  const choices=(items,action)=>{
    const group=$('.choices');
    const options=items.map((text,i)=>{
      const btn=document.createElement('button');
      btn.textContent=text;
      btn.onclick=()=>{
        options.forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
        action(i);
      };
      group.append(btn);
      return btn;
    });
    options[0].click();
  };
  const plot=(title,body,desc)=>{
    host.innerHTML='<h4>'+title+'</h4>'+body+'<div class="result" role="status"></div><small>'+desc+'</small>';
  };
  const graph=(label,h=156)=>'<svg class="plot" role="img" aria-label="'+label+'" viewBox="0 0 460 '+h+'"></svg>';
  const slider=(name,key,min,max,value)=>'<label for="'+key+'">'+name+' <output for="'+key+'">'+value+'</output></label><input type="range" id="'+key+'" min="'+min+'" max="'+max+'" value="'+value+'">';
  const result=s=>$('.result').textContent=s;
  const pi=Math.PI;
  if(id==='airavat'){
    plot('Simulate incident scoring',graph('Signal paths feeding the risk score',134)+
      slider('Anomaly score','riskA',0,100,65)+slider('Phishing probability','riskB',0,100,88)+slider('IP risk','riskC',0,100,50),
      'Sample inputs. The risk engine weights these signals at 50%, 30% and 20%. No action is executed.');
    function update(){
      const ratings=[...host.querySelectorAll('input')].map(el=>{
        el.previousElementSibling.querySelector('output').textContent=el.value;
        return Number(el.value);
      });
      const total=(5*ratings[0]+3*ratings[1]+2*ratings[2])/10;
      const color=total>75?'#ff7d5f':total>55?'#ffc87b':'#6bdec3';
      const action=total>85?'Isolate device':total>75?'Lock account':total>60?'Generate alert':'Monitor';
      $('.plot').innerHTML=ratings.map((v,i)=>{
        const y=22+i*45;
        return '<text x="8" y="'+(y+5)+'" fill="#ccc" font-size="15">'+['Anomaly','Phishing','IP risk'][i]+'</text><circle cx="105" cy="'+y+'" r="6" fill="'+color+'"/><path d="M119 '+y+'C213 '+y+' 240 67 305 67" stroke="'+color+'" stroke-width="'+(1+v/25)+'" fill="none" class="flow"/>';
      }).join('')+'<circle cx="367" cy="67" r="56" stroke="#343440" fill="none" stroke-width="6"/><circle cx="367" cy="67" r="56" stroke="'+color+'" fill="none" stroke-width="6" transform="rotate(-90 367 67)" pathLength="100" stroke-dasharray="'+total+' 100"/><text x="367" y="76" text-anchor="middle" font-size="28" fill="'+color+'">'+total.toFixed(1)+'</text>';
      result('Simulated response · '+action);
    }
    host.oninput=update;update();
  }else if(id==='pulmowarn'){
    plot('Compare sample spectra',graph('Example frequency distribution from 50 to 1,000 Hz',170)+'<div class="choices"></div>',
      'Synthetic examples for the web lab. An actual match also needs eight seconds above the noise floor. No microphone or patient data is used.');
    choices(['Baseline','Low frequency','Speech'],i=>{
      const bins=Array.from({length:39},(_,n)=>{
        const f=50+n*25;
        return .035+.05*Math.cos(n*1.7)**2+[.28,.95,.25][i]*Math.exp(-(((f-197)/68)**2))+
          [.52,.16,.85][i]*Math.exp(-(((f-515)/115)**2))+.15*Math.exp(-(((f-766)/100)**2));
      });
      const ratio=100*bins.slice(2,11).reduce((a,b)=>a+b,0)/bins.reduce((a,b)=>a+b,0);
      $('.plot').innerHTML='<rect x="27" y="0" width="103" height="143" rx="6" fill="#62e1d115"/>'+bins.map((v,n)=>
        '<rect x="'+(7+11.5*n)+'" width="7" rx="2" y="'+(140-130*v)+'" height="'+(130*v)+'" fill="'+(n>=2&&n<=10?'#60e4c9':'#576f82')+'"/>').join('')+
        '<g fill="#cfd5df" font-size="14"><text x="27" y="164">100–300 Hz</text><text x="452" y="164" text-anchor="end">1,000 Hz</text></g>';
      result(ratio.toFixed(1)+'% in the target band · '+(ratio>=35?'Above':'Below')+' the 35% threshold');
    });
  }else if(id==='zerowaste'){
    plot('What’s missing for dinner?','<p>Choose the ingredients already in your kitchen.</p><div class="choices pantry"></div><pre></pre>',
      'Local simulation of the shopping_gap tool. The test linked below exercises the real server.');
    const items=['chicken','spinach','garlic','cream'],have=new Set(items.slice(0,2));
    function update(){
      const missing=items.filter(x=>!have.has(x));
      $('pre').textContent='shopping_gap()\n'+JSON.stringify({have:[...have],missing},null,0).replace(',"missing"',',\n "missing"');
      result(missing.length?'Buy '+missing.join(' and ').replace(/ and /g,(a,n,s)=>s.indexOf(' and ',n+1)===-1?a:', ')+'.':'You have all four ingredients.');
    }
    for(const item of items){
      const b=document.createElement('button');
      b.textContent=item;
      b.setAttribute('aria-pressed',have.has(item));
      b.onclick=()=>{
        if(have.has(item))have.delete(item);else have.add(item);
        b.setAttribute('aria-pressed',have.has(item));update();
      };
      $('.pantry').append(b);
    }
    update();
  }else if(id==='notenetra'){
    plot('Explore the cash ledger','<div class="bench"><div class="board"><b>ESP32</b><div class="pins-row"></div><div class="pins-row right"></div><i></i></div><div class="reader out">OUT</div><div class="reader in">IN</div></div><div class="choices"></div>',
     'Illustrative board layout. The two color sensors share a controller and use separate I²C buses.');
    choices(['Controller','Cash in','Cash out'],i=>{
      $('.bench').dataset.part=i;
      result(['The ESP32 identifies the note value from a color reading and syncs the transaction to Firebase.','The credit sensor reads incoming notes using pins 21 and 23.','The debit sensor uses pins 13 and 14. The ledger checks the balance before a debit.'][i]);
    });
  }else if(id==='sais'){
    plot('Follow a vessel',graph('Simulated vessel positions on a maritime display',232)+'<div class="choices"></div>'+slider('Elapsed minutes','minutes',0,20,5),
      'Fictional vessels and positions. The simulation uses no live radio data.');
    let chosen=0;
    const vessels=[[-57,-22,3,-1],[75,42,-2,-3],[-18,72,1.3,-1.5]];
    function update(){
      const t=+$('#minutes').value;
      $('output').textContent=t;
      $('.plot').innerHTML=[30,60,90].map(r=>'<circle cx="230" cy="116" r="'+r+'" stroke="#355469" fill="none"/>').join('')+
        '<path d="M125 116H335M230 18V215" stroke="#355469"/><text x="230" y="13" text-anchor="middle" fill="#b8d4e5" font-size="14">N</text>'+
        vessels.map(([x,y,a,b],i)=>{
          const px=230+x+a*t,py=116+y+b*t,color=chosen===i?'#ff8647':'#7edbd6';
          return '<path stroke="'+color+'" stroke-dasharray="3 3" d="M'+(230+x)+' '+(116+y)+'L'+px+' '+py+'"/><path transform="translate('+px+' '+py+') rotate('+(Math.atan2(b,a)*180/pi+90)+')" fill="'+color+'" d="M0 -9L6 6L0 4L-6 6Z"/><text x="'+(px+12)+'" y="'+(py+5)+'" fill="'+color+'" font-size="14">'+String.fromCharCode(65+i)+'</text>';
        }).join('');
      const [, ,a,b]=vessels[chosen];
      result('Vessel '+String.fromCharCode(65+chosen)+' · Course '+Math.round((Math.atan2(b,a)*180/pi+450)%360)+'° · '+t+' min');
    }
    choices(['Vessel A','Vessel B','Vessel C'],i=>{chosen=i;update()});
    $('#minutes').oninput=update;
  }else return;
  story.querySelector('p').after(host);
}
