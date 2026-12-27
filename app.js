const teams={RCB:['Royal Challengers Bengaluru','#ff4356'],MI:['Mumbai Indians','#32aeff'],GG:['Gujarat Giants','#ff913a'],UPW:['UP Warriorz','#bc77ff'],DC:['Delhi Capitals','#5980ff']}
const matches='RCB-MI GG-UPW DC-RCB UPW-MI GG-DC RCB-UPW GG-MI UPW-DC GG-RCB DC-MI UPW-GG MI-RCB DC-GG MI-UPW RCB-DC MI-GG UPW-RCB MI-DC RCB-GG DC-UPW Eliminator Final'.split(' ').map((pair,i)=>{
 let [a,b]=pair.split('-'),date=new Date(2027,0,i+14+(i>=11)+(i>=20)+(i>=21))
 return {a,b,date:date.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}),city:i<11?'Vadodara':'Mumbai',stadium:i<11?'BCA Stadium':'Wankhede Stadium',title:b?a+' vs '+b:a,full:b?teams[a][0]+' vs '+teams[b][0]:'Teams to be decided',link:events[i]||'https://thumpn.com/'}
})
let index=0,stage=0,side=0,seats=[],city='All venues'
const sides=['South','East','North','West']
function show(step=0,i=index){
 stage=step;index=i
 if(step<2)seats=[]
 let m=matches[i],info=m.date+' · 7:30 PM IST',location=m.stadium+', '+m.city
 let booking=events[i]?'<a target="_blank" rel="noopener" href="'+m.link+'">Tickets on thumpN ↗</a>':'<small>Match link pending</small><a href="https://thumpn.com/" target="_blank" rel="noopener">Check thumpN ↗</a>'
 document.body.className=step?'inside':''
 actions.innerHTML=step?'<button onclick="show(stage-1)">← Back</button>':'<button onclick="list.showModal()">All matches &nbsp; ☷</button>'
 hero.className=''
 if(!step){
 hero.innerHTML='<b>WPL 2027 &nbsp; / &nbsp; Match '+String(i+1).padStart(2,'0')+'</b><h1>'+m.title.replace(' vs ',' <em>vs</em> ')+'</h1><small>'+m.full+'</small><p>'+info+'<br>'+location+'</p><button class="cta" onclick="show(1)">Explore seats &nbsp; →</button>'+booking
 dock.innerHTML='<section><h2>Upcoming matches</h2><nav><select aria-label="Venue" onchange="city=this.value;show(0,matches.findIndex(x=>city===\'All venues\'||x.city===city))">'+['All venues','Vadodara','Mumbai'].map(x=>'<option '+(x===city?'selected':'')+'>'+x+'</option>').join('')+'</select><button aria-label="Previous" onclick="rail.scrollBy({left:-rail.clientWidth*.8,behavior:\'smooth\'})">‹</button><button aria-label="Next" onclick="rail.scrollBy({left:rail.clientWidth*.8,behavior:\'smooth\'})">›</button></nav></section><div id="rail"></div>'
 rail.innerHTML=matches.map((x,j)=>city!='All venues'&&x.city!=city?'':'<button class="card '+(i===j?'active':'')+'" onclick="show(0,'+j+')"><small>'+x.date+' &nbsp; · &nbsp; 7:30 PM IST</small><div class="pair">'+(x.b?[x.a,x.b].map(t=>'<span style="background:'+teams[t][1]+'"></span>'+t).join('<i>vs</i>'):x.a)+'</div><small>'+x.stadium+' · '+x.city+'</small></button>').join('')
 rail.scrollLeft=document.querySelector('.active').offsetLeft-rail.offsetLeft
 }else{
 hero.innerHTML=''
 let summary=sides[side]+' · '+seats.join(', ')
 if(step==1){
 dock.innerHTML='<b>'+m.title+' · 3D preview</b><h2>'+location+'</h2><p>Drag to rotate or pick a viewing direction.</p><nav>'+sides.map((x,k)=>'<button onclick="side='+k+';show(2)">'+x+'</button>').join('')+'</nav>'
 }
 if(step==2){
 hero.className='panel'
 hero.innerHTML='<b>'+sides[side]+' · Sample seats</b><div id="grid">'+Array.from({length:40},(_,k)=>'ABCDE'[Math.floor(k/8)]+(k%8+1)).map(s=>'<button aria-pressed="'+seats.includes(s)+'" class="'+(seats.includes(s)?'chosen':'')+'" onclick="toggleSeat(this.innerText)">'+s+'</button>').join('')+'</div>'
 dock.innerHTML='<h2>'+(seats.join(', ')||'Pick seats to preview')+'</h2><button class="cta" '+(!seats.length?'disabled':'')+' onclick="show(3)">View from seat →</button>'
 }
 if(step==3)dock.innerHTML='<b>Simulated view · '+sides[side]+'</b><h2>'+m.title+' · '+seats[0]+'</h2><button class="cta" onclick="show(4)">Review selection →</button>'
 if(step==4){
 hero.className='panel'
 hero.innerHTML='<b>WPL 2027 · Preview</b><h2>'+m.title+'</h2><p>'+location+'<br>'+info+'</p><b>Viewing preference</b><p>'+summary+'</p>'+booking
 dock.innerHTML='<p>Choose your actual seats again on thumpN. Preview selections cannot be transferred or reserved.</p>'
 }
 if(step<4)dock.innerHTML+='<small>Illustrative layout only. Check live sections, prices and availability on thumpN.</small>'
 }
 window.cameraMove?.(step,side,seats[0],i>=11)
}
function toggleSeat(s){seats=seats.includes(s)?seats.filter(x=>x!==s):[...seats,s];show(2)}
rows.innerHTML=matches.map((m,i)=>'<button class="row" onclick="city=\'All venues\';list.close();show(0,'+i+')">'+m.title+'<small>'+m.date+' · '+m.city+'</small></button>').join('')
show()
