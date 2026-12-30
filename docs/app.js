

const $=id=>document.getElementById(id), A=Astronomy, D=Math.PI/180,H=3600000,land=geography.land
const showers=[
['象限仪座','Quadrantids','12-28','01-12','01-04T03:25','80+',41,230,49,'小行星 2003 EH1 的碎屑，峰值短暂，偶见明亮火流星。','Debris from asteroid 2003 EH1 produces a brief peak and occasional bright fireballs.'],
['宝瓶座 η','Eta Aquariids','04-19','05-28','05-06T09:00',50,66,338,-1,'哈雷彗星留下的高速流星，有时会拖出长长的余迹。','Fast meteors from Halley’s comet can leave long glowing trains.'],
['英仙座','Perseids','07-17','08-24','08-13T09:00','110+',59,48,58,'斯威夫特–塔特尔彗星的碎屑，常有明亮的流星。','Bright, fast meteors from comet Swift–Tuttle.'],
['狮子座','Leonids','11-06','11-30','11-18T06:00','15+',71,152,22,'坦普尔–塔特尔彗星带来的高速流星。','Very fast meteors from comet Tempel–Tuttle.'],
['双子座','Geminids','12-04','12-20','12-14T20:00',150,35,112,33,'来自小行星法厄同，速度较慢，亮流星较多。','Relatively slow, bright meteors from asteroid Phaethon.'],
['小熊座','Ursids','12-17','12-26','12-23T04:00',10,33,217,76,'塔特尔彗星的碎屑，辐射点靠近北天极。','Debris from comet Tuttle, with a radiant near the north celestial pole.']]
const icons={pin:'M20 10Q20 15 12 22Q4 15 4 10A8 8 0 1 1 20 10M15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0',date:'M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7',down:'M5 9L12 16L19 9',meteor:'M2 16L14 4M9 20L21 8M15 17L21 11M4 10L9 5M5 14L6 17L9 18L6 19L5 22L4 19L1 18L4 17Z',clock:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 6V12L16 14',speed:'M2 18A10 10 0 1 1 22 18ZM12 15L18 8',cloud:'M7 19a5 5 0 1 1 0-10a7 7 0 0 1 13 3a4 4 0 0 1-1 7Z',sky:'M12 1V7M12 17V23M1 12H7M17 12H23M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0',refresh:'M21 11A9 9 0 1 0 19 18M21 5V11H15',globe:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M2 12H22M12 2Q3 12 12 22Q21 12 12 2',wind:'M2 8H12a3 3 0 1 0-3-3M2 12H19a3 3 0 1 0-3-3M4 16H14a3 3 0 1 1-3 3'}
const icon=k=>`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const austin=['Austin, TX',30.2672,-97.7431,'America/Chicago']
let loc=austin,en=false,globe=true,s,peak,night,idx=11,rows=[],forecast,stamp,cache,loading=false,failed=false,request=0,version=0
const t=(cn,eng)=>en?eng:cn+' · '+eng, bi=(cn,eng)=>en?eng:cn+'<small>'+eng+'</small>',heading=(k,cn,eng)=>icon(k)+(en?eng:cn+'<small>'+eng+'</small>'),html=(k,v)=>$(k).innerHTML=v
const fmt=(ms,opts)=>new Intl.DateTimeFormat('en-GB',{timeZone:loc[3],...opts}).format(ms),clock=ms=>fmt(ms,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),iso=ms=>fmt(ms,{year:'numeric',month:'2-digit',day:'2-digit'}).split('/').reverse().join('-'),shift=(day,n)=>new Date(Date.parse(day)+86400000*n).toISOString().slice(0,10)
function evening(day){let base=Date.parse(day+'T18:00Z'),v=base;for(let i=0;i<3;i++)v+=base-Date.parse(iso(v)+'T'+clock(v)+'Z');return v}
function eventDate(sh,y){return Date.parse(y+'-'+sh[4]+'Z')}
function choose(i){s=showers[i];let y=+iso(Date.now()).slice(0,4);peak=eventDate(s,y);if(peak<Date.now()-86400000)peak=eventDate(s,y+1)
night=iso(peak-12*H);idx=11;render()}
function positions(){
 const obs=new A.Observer(loc[1],loc[2],0),base=evening(night)
 rows=Array.from({length:13},(_,i)=>{
 let ms=base+i*H,d=new Date(ms),r=A.Horizon(d,obs,s[7]/15,s[8]),body=b=>{let p=A.Equator(b,d,obs,true,true);return A.Horizon(d,obs,p.ra,p.dec).altitude}
 let f=forecast?.hourly,j=f?.time.indexOf(Math.round(ms/H)*3600),val=k=>j>=0?f[k]?.[j]:null
 return {ms,alt:r.altitude,az:r.azimuth,sun:body('Sun'),moon:body('Moon'),cloud:val('cloud_cover'),temp:val('temperature_2m'),rain:val('precipitation_probability'),humidity:val('relative_humidity_2m'),wind:val('wind_speed_10m'),layers:['low','mid','high'].map(k=>val('cloud_cover_'+k))}
 })
}
function moon(){
 let d=new Date(rows[6].ms),phase=A.MoonPhase(d),pct=Math.round(A.Illumination('Moon',d).phase_fraction*100),n=Math.round(phase/45)%8
 let cn=['新月','娥眉月','上弦月','盈凸月','满月','亏凸月','下弦月','残月'][n],eng=['New moon','Waxing crescent','First quarter','Waxing gibbous','Full moon','Waning gibbous','Last quarter','Waning crescent'][n]
 html('moon',`<canvas id="disc" width="200" height="200"></canvas>${en?eng:cn} <span class="moonpct">${pct}%</span>${en?'':'<small class="sub">'+eng+'</small>'}`)
 let ctx=$('disc').getContext('2d'),im=ctx.createImageData(200,200),rand=rng(234),a=phase*D
 for(let y=0;y<200;y++)for(let x=0;x<200;x++){
 let u=(x-99.5)/100,v=(y-99.5)/100,z=Math.sqrt(1-u*u-v*v);if(isNaN(z))continue
 let q=u*Math.sin(a)-z*Math.cos(a),m=Math.sin(u*8+Math.sin(v*10+u*6))+Math.sin(v*8-u*4)+Math.cos((u+v)*15+Math.sin(31*v+u*18))+rand()*.8
 let b=(q>0?132+119*Math.pow(q,.35):21+z*10)*(m>1.35?.73:1)*(.93+rand()*.13)
 im.data.set([b,b+3,b+(q>0?4:12),255],4*(y*200+x))}
 ctx.putImageData(im,0,0)
}
function render(){
 document.title=t('追星指南','Chasing Stars')
 document.documentElement.lang=en?'en':'zh-Hans';$('brand').hidden=en
 $('date').value=night;html('dateLabel',icon('date')+' &nbsp;'+night)
 html('place',icon('pin')+'<span></span>'+icon('down'));$('place').querySelector('span').textContent=loc[0]
 html('lang',icon('globe')+(en?'中 / EN':'English'))
 html('pick',showers.map((x,i)=>`<option value="${i}">${t(x[0],x[1])} · ${x[4].slice(0,5)}</option>`).join(''));$('pick').value=showers.indexOf(s)
 positions();moon()
 let md=iso(rows[6].ms).slice(5),active=s[2]>s[3]?md>=s[2]||md<=s[3]:md>=s[2]&&md<=s[3]
 html('intro',`<span class="dot" style="background:${active?'':'#a9b7ca'}"></span> ${active?t('活跃期','ACTIVE'):t('非活跃期','INACTIVE')} &nbsp; / &nbsp; ${s[2].replace('-','.')} — ${s[3].replace('-','.')}`);$('intro').className='pair tag'
 html('title','<h1>'+(en?s[1]:s[0]+'流星雨')+icon('down')+'</h1>'+(en?'':'<em>'+s[1]+'</em>'))
 html('desc','<p>'+bi(s[9],s[10])+'</p>')
 html('metrics',[['meteor','理想峰值','Peak ZHR',s[5],en?'/hr':'颗/时 · ZHR'],['clock','预计极大','Peak time',iso(peak).slice(5).replace('-','/'),clock(peak)],['speed','入射速度','Velocity',s[6],'km/s']].map(([k,c,e,v,u])=>`<div class="metric"><small>${icon(k)}${en?e:c+'<span>'+e+'</span>'}</small><strong>${v} <i>${u}</i></strong></div>`).join(''))
 html('weatherTitle',heading('cloud','逐时预报','Hourly forecast'));html('refresh',icon('refresh')+(loading?t('更新中','Loading'):t('刷新','Refresh')))
 html('skyTitle',heading('sky','辐射点','Radiant'));html('polar',t('星空','Sky'));html('earth',t('地球','Earth'))
 html('updated',stamp&&forecast?(cache?t('快照','Saved'):t('更新','Last update'))+' '+iso(stamp).slice(5)+' '+clock(stamp):'')
 html('legend',`<span style="color:#8fcaff">${t('云量','Clouds')} %</span><span style="color:#f6d69e">${t('辐射点高度','Altitude')} °</span>${s===showers[0]?'<span style="color:#cfacff">'+t('相对活动强度','Relative activity')+' %</span>':''}`)
 html('axis',[0,3,6,9,12].map(i=>'<span>'+clock(rows[i].ms)+'</span>').join(''))
 const observer=new A.Observer(loc[1],loc[2],0)
 const altAt=ms=>A.Horizon(new Date(ms),observer,s[7]/15,s[8]).altitude
 let crossings=[]
 for(let i=1;i<rows.length;i++){
 let lo=rows[i-1].ms,hi=rows[i].ms,up=rows[i-1].alt<0
 if(up===(rows[i].alt<0))continue
 for(let j=0;j<15;j++){let mid=(lo+hi)/2;if((altAt(mid)<0)===up)lo=mid;else hi=mid}
 let ms=Math.round(hi/60000)*60000
 crossings.push((up?t('约升起于','Rises near'):t('约落下于','Sets near'))+' '+iso(ms).slice(5)+' '+clock(ms))
 }
 let at=rows[0].ms+1.5*H,deg=Math.round(altAt(at))
 html('rise',(crossings.join(' · ')||(rows[0].alt>=0?t('整段时间在地平线上','Above horizon throughout'):t('整段时间在地平线下','Below horizon throughout')))+'<small>'+clock(at)+' · '+t('辐射点高度','Radiant altitude')+' '+deg+'° · '+(deg<0?t('地平线下','Below horizon'):t('地平线上','Above horizon'))+'</small>')
 let avail=rows.some(r=>r.cloud!=null)
 html('status',(loading?t('正在获取预报','Fetching forecast'):avail?(cache?t('离线快照','Saved forecast'):t('获取时间','Retrieved'))+' '+iso(stamp)+' '+clock(stamp):failed?t('连接失败，请重试','Connection failed. Retry'):t('暂无预报，临近日期再查','Outside forecast range'))+' · '+loc[3]+(cache&&failed?' · '+t('更新失败','Update failed'):''))
 let ok=rows.filter(r=>r.sun< -15&&r.alt>10&&r.cloud!=null&&r.cloud<40&&(r.rain??0)<35&&r.ms>Date.now()-H)
 const merit=r=>Math.sin(r.alt*D)*(1-r.cloud/100)*(s===showers[0]?Math.pow(.5,Math.abs(r.ms-peak)/(4.25*H)):1)
 let best=ok.sort((a,b)=>merit(b)-merit(a))[0]
 html('advice','<p style="color:var(--gold)">'+(!active?t('当晚不在活动期内','Outside the activity period'):best?t('建议观星时刻','Suggested viewing time')+' · '+iso(best.ms).slice(5)+' '+clock(best.ms):avail?t('暂无符合条件的时段','No clear viewing slot found'):'')+'</p>')
 let approx=new Date(peak).getUTCFullYear()!=2027
 html('guide',`<div><h2>${heading('meteor','观测提示','Field notes')}</h2><p>${bi('流星是碎屑冲入大气时的亮迹。ZHR 假设天空极暗、辐射点在头顶，实际通常少得多。','Meteors are flashes from incoming debris. ZHR assumes dark skies and a radiant overhead. Expect fewer in practice.')}</p><p>${bi('找开阔暗空，避开月亮，视线离辐射点约 45°。','Look across open, dark sky about 45° from the radiant and away from the Moon.')}</p><p id="look" class="time"></p></div><div><h2>${heading('clock','当地时间','Local time')}</h2><p>${iso(peak)} · ${clock(peak)} · ${loc[3]}</p><p>${approx?t('按 2027 年日期粗估','Approximate repeat of 2027 dates'):t('预计极大时辐射点高度','Radiant at predicted peak')+' '+Math.round(A.Horizon(new Date(peak),new A.Observer(loc[1],loc[2],0),s[7]/15,s[8]).altitude)+'°'}</p><p class="note">${bi('日期从当晚 18 时算起。筛选条件为太阳低于 −15°、辐射点高于 10°、云量低于 40%、降水概率低于 35%（如有）。象限仪座计入模拟峰值衰减，未计月光和光害。','Night starts at 18:00. Filter: Sun below −15°, radiant above 10°, clouds below 40%, rain chance below 35% when available. Includes modeled falloff only for the Quadrantids. Excludes moonlight and skyglow.')}</p></div>`)
 maps();update()
}

function rng(seed){return ()=>((seed=seed*16807%2147483647)/2147483647)}
function surface(id){
 const el=$(id),w=el.clientWidth,h=el.clientHeight,c=el.getContext('2d'),k=Math.min(3,devicePixelRatio)
 if(el.width!==Math.floor(w*k)||el.height!==Math.floor(h*k)){el.width=w*k;el.height=h*k}c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,w,h);c.font='12px Segoe UI, sans-serif';c.textAlign='center';c.textBaseline='middle'
 function line(points,color,width=1,dash=[]){c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.setLineDash(dash);c.strokeStyle=color;c.lineWidth=width;c.stroke();c.setLineDash([])}
 function dot(x,y,r,col,stroke=false){c.beginPath();c.arc(x,y,r,0,7);if(stroke){c.strokeStyle=col;c.lineWidth=1;c.stroke()}else{c.fillStyle=col;c.fill()}}
 function label(x,y,v,col='#adbed4'){c.fillStyle=col;c.fillText(v,x,y)}
 return {c,w,h,line,dot,label}
}
const gold='#f6d69e',blue='#8fcaff'
function chart(){
 let {c,w,h,line,dot,label}=surface('chart'),x=i=>20+(w-40)*i/12,y=v=>h-33-(h-55)*v/100
 for(let v of [0,25,50,75,100]){line([[20,y(v)],[w-20,y(v)]],'#ffffff22',1,[3,4]);label(10,y(v),v)}
 rows.forEach((r,i)=>{if(i%(w<480?3:2)==0)label(x(i),h-12,clock(r.ms),i==idx?gold:undefined)})
 let peakIndex=(peak-rows[0].ms)/H
 let inNight=peakIndex>=0&&peakIndex<=12
 let mark='#ffa990',peakText=t('极大','Peak')+' '+clock(peak)
 html('peakNote',inNight?'':t('极大在图外','Peak outside chart')+' · '+iso(peak)+' '+clock(peak))
 if(inNight){
 let px=x(peakIndex)
 line([[px,21],[px,y(0)]],mark,1.5,[5,4])
 dot(px,21,3,mark)
 label(Math.min(w-58,Math.max(58,px)),9,peakText,mark)
 }
 if(s===showers[0]){
 const activity=ms=>100*Math.pow(.5,Math.abs(ms-peak)/(4.25*H))
 let profile=Array.from({length:145},(_,i)=>[x(i/12),y(activity(rows[0].ms+i*H/12))])
 line(profile,'#cfacff',2.3)
 dot(x(idx),y(activity(rows[idx].ms)),4,'#cfacff')
 html('peakNote',$('peakNote').innerHTML+'<div style="color:#dbc1ff">'+clock(rows[idx].ms)+' · '+t('相对活动强度','Relative activity')+' '+Math.round(activity(rows[idx].ms))+'%</div><small>'+bi('按历史半高全宽约 8.5 小时模拟，峰值为 100%。不代表当地可见颗数。','Illustrative 8.5 h full width at half maximum. Peak = 100%, not local meteor counts.')+'</small>')
 }
 for(let [key,col] of [['cloud',blue],['alt',gold]]){
 let points=rows.flatMap((r,i)=>r[key]==null||r[key]<0?[]:[[x(i),y(Math.max(0,r[key]))]])
 if(!points.length)continue
 let grad=c.createLinearGradient(0,20,0,h-30);grad.addColorStop(0,col+'50');grad.addColorStop(1,col+'04')
 c.beginPath();c.moveTo(points[0][0],y(0));for(let p of points)c.lineTo(...p);c.lineTo(points.at(-1)[0],y(0));c.fillStyle=grad;c.fill()
 line(points,col,2);for(let p of points)dot(...p,2.5,col)
 }
 line([[x(idx),12],[x(idx),y(0)+4]],'#dbe9ff88',1,[4,4])
 for(let [v,col] of [[rows[idx].cloud,blue],[rows[idx].alt,gold]])if(v!=null&&v>=0){dot(x(idx),y(Math.max(0,v)),7,col+'44');dot(x(idx),y(Math.max(0,v)),4,col)}
}
let orbit=0,viewLat=30.2672,viewLon=-97.7431,drag=null,visible=false,elapsed=0,hold=0,last=0
let stopped=matchMedia('(prefers-reduced-motion: reduce)').matches
function preview(){
 const ms=rows[0].ms+orbit*H
 const pos=A.Horizon(new Date(ms),new A.Observer(loc[1],loc[2],0),s[7]/15,s[8])
 return {ms,alt:pos.altitude,az:pos.azimuth}
}
function sky(){
 let {c,w,h,line,dot,label}=surface('sky'),r=preview(),X=w/2,Y=h/2,R=Math.min(X-24,115),rand=rng(61)
 let glow=c.createRadialGradient(X,Y,10,X,Y,R+25);glow.addColorStop(0,'#162d4a');glow.addColorStop(.8,'#0a172c');glow.addColorStop(1,'#12274700');dot(X,Y,R+25,glow)
 for(let j=0;j<350;j++)dot(rand()*w,rand()*h,rand()**3*1.2+.15,'rgba(191,219,255,'+rand()*.8+')')
 if(!globe){
 let point=(az,alt)=>[X-R*(90-alt)/90*Math.sin(az*D),Y-R*(90-alt)/90*Math.cos(az*D)]
 for(let v of [0,30,60]){dot(X,Y,R*(90-v)/90,'#a7cbfc66',true);if(v)label(X+15,Y-R*(90-v)/90+9,v+'°')}
 for(let i=0;i<8;i++){line([[X,Y],point(i*45,0)],'#aacaff44',1,[3,4]);if(i%2==0)label(...point(i*45,-13),['N','E','S','W'][i/2])}
 let path=rows.filter(p=>p.alt>0).map(p=>point(p.az,p.alt));line(path,gold,1,[3,4])
 if(r.alt>=0){
 let [x,y]=point(r.az,r.alt)
 c.save();c.beginPath();c.arc(X,Y,R,0,7);c.clip()
 for(let i=0;i<19;i++){let a=rand()*6.28,l=rand()*96+12,p=v=>[x+Math.sin(a)*v,y+Math.cos(a)*v],duration=3600+rand()*3100,progress=(elapsed/duration+l/96)%1,head=8+progress*175,start=p(Math.max(4,head-16-rand()*42)),end=p(head),g=c.createLinearGradient(...start,...end);g.addColorStop(0,'#ffe9bc00');g.addColorStop(1,gold);c.globalAlpha=Math.sin(Math.PI*progress)**.7;line([start,end],g,1.25);c.globalAlpha=1}
 c.restore();c.shadowBlur=14;c.shadowColor=gold;dot(x,y,11,gold,true);dot(x,y,4,gold);c.shadowBlur=0
 }else label(X,Y+16,t('地平线下','Below horizon'),gold)
 }else{
 let lat=viewLat*D,lon=viewLon,project=(a,b)=>{let u=a*D,v=(b-lon)*D;return [X+R*Math.cos(u)*Math.sin(v),Y-R*(Math.sin(u)*Math.cos(lat)-Math.cos(u)*Math.sin(lat)*Math.cos(v)),Math.sin(lat)*Math.sin(u)+Math.cos(lat)*Math.cos(u)*Math.cos(v)]}
 const sea=c.createRadialGradient(X-40,Y-38,6,X,Y,R)
 sea.addColorStop(0,'#0e2134');sea.addColorStop(.8,'#030914');sea.addColorStop(1,'#10243a')
 dot(X,Y,R,sea);dot(X,Y,R,'#6594bb',true)
 function trace(arr,col){let seg=[];for(let [b,a] of arr){let [x,y,z]=project(a,b);if(z>=0)seg.push([x,y]);else if(seg.length){line(seg,col);seg=[]}}line(seg,col)}
 for(let poly of land)trace(poly[0],'#517b92')
 for(let i=-180;i<180;i+=30){trace(Array.from({length:181},(_,j)=>[i,j-90]),'#ffffff24');if(Math.abs(i)<90)trace(Array.from({length:361},(_,j)=>[j,i]),'#ffffff24')}
 for(let i=0;i<120;i++){
 const ut=rows[0].ms+i*.1*H
 const [px,py,pz]=project(s[8],s[7]-15*A.SiderealTime(new Date(ut)))
 if(pz>=0&&i%2===0)dot(px,py,1.2,'#f6d69ea8')
 }
 let [x,y,z]=project(s[8],s[7]-15*A.SiderealTime(new Date(r.ms)))
 if(z>=0)streaks(c,x,y,rand)
 let [ox,oy,oz]=project(loc[1],loc[2])
 line([[ox,oy],[x,y]],gold,1.5,z<0||oz<0?[3,4]:[])
 dot(ox,oy,5,blue,oz<0);label(Math.max(63,Math.min(w-63,ox)),oy+16,loc[0].slice(0,17),blue)
 dot(x,y,6,gold,z<0);label(Math.max(60,Math.min(w-60,x)),Math.max(12,y-15),t('天顶点','Subradiant'),gold)
 }
}
function update(){
 let r=rows[idx];orbit=idx;$('slider').value=idx
 let target=iso(r.ms)+' · '+clock(r.ms)+' · '+loc[3]
 $('windTime').textContent=t('请在地图上选择','On the map, choose')+' · '+target; drawRegion()
 let end=forecast?.hourly.time.at(-1)*1000
 html('limit',bi('面板逐时预报最长 16 天，越远越不确定。','Hourly forecasts cover up to 16 days. Longer-range estimates are less certain.')+(end?'<br>'+t('数据截至','Forecast through')+' '+iso(end)+' '+clock(end):'')+(r.cloud==null&&!loading?'<p class="time">'+t('所选时间暂无预报','No forecast for this hour')+'</p>':''))
 html('hour',clock(r.ms));$('polar').className=globe?'':'on';$('earth').className=globe?'on':''
 let dir=Math.round(r.az/45)%8
 let d=new Date(r.ms),o=new A.Observer(loc[1],loc[2],0),moonEq=A.Equator('Moon',d,o,true,true),ma=A.Horizon(d,o,moonEq.ra,moonEq.dec).azimuth
 let options=[(dir+7)%8,(dir+1)%8],look=options.sort((a,b)=>Math.cos((a*45-ma)*D)-Math.cos((b*45-ma)*D))[0]
 html('look',clock(r.ms)+' · '+(r.alt<0?t('辐射点还在地平线下','Radiant below the horizon'):bi('建议面向'+['北','东北','东','东南','南','西南','西','西北'][look]+'，抬头约 50°。','Face '+['north','northeast','east','southeast','south','southwest','west','northwest'][look]+', about 50° up.')))
 html('skyInfo',iso(r.ms).slice(5)+' '+clock(r.ms)+' · '+t(['北','东北','东','东南','南','西南','西','西北'][dir],['N','NE','E','SE','S','SW','W','NW'][dir])+' '+Math.round(r.az)+'° · '+t('高度','Alt')+' '+Math.round(r.alt)+'°')
 let value=(v,u)=>v==null?'—':Math.round(v)+u
 html('stats',[[t('云量','Clouds'),value(r.cloud,'%')],[t('气温','Temp'),value(r.temp,'°C')],[t('降水','Rain'),value(r.rain,'%')],[t('风速','Wind'),value(r.wind,' km/h')]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')+`<small class="full">${t('低 / 中 / 高云','Low / mid / high')}　${r.layers.map(x=>value(x,'%')).join(' / ')}　·　${t('湿度','Humidity')} ${value(r.humidity,'%')}　·　${t('月高','Moon')} ${value(r.moon,'°')}</small>`)
 chart();sky();skyControls();showRates()
}
function maps(){
 let [,a,b]=loc
 html('windTitle',heading('wind','云层地图','Cloud map'));$('windLink').href=`https://www.windy.com/-Clouds-clouds?clouds,${a},${b},8`
 html('windNote',bi('Windy 默认显示当前天气。请手动调整下方时间轴，可选日期以地图为准。','Match Windy’s independent timeline to the local time below. It opens at the current time and has its own forecast range.'))
 let url=`https://embed.windy.com/embed2.html?lat=${a}&lon=${b}&detailLat=${a}&detailLon=${b}&zoom=7&level=surface&overlay=clouds&product=ecmwf&menu=&message=&marker=&calendar=now&type=map&location=coordinates`
 if($('wind').src!=url)$('wind').src=url
 setupRegion()
 html('footer',t('数据来源','Sources')+'　'+[['Jenniskens · Quadrantids','https://www.cambridge.org/core/books/abs/meteor-showers-and-their-parent-comets/quadrantids/6D5929E833CF00201B92DD41D8815FEA'],['IMO 2027','https://www.imo.net/files/data/calendar/cal2027.pdf'],['AMS ↗','https://www.amsmeteors.org/calendar/'],['Open-Meteo','https://open-meteo.com/'],['GFS ensemble','https://open-meteo.com/en/docs/ensemble-api'],['Astronomy Engine','https://github.com/cosinekitty/astronomy'],['© OpenStreetMap · Photon','https://photon.komoot.io/'],['Natural Earth','https://www.naturalearthdata.com/']].map(([x,u])=>`<a target="_blank" href="${u}">${x}</a>`).join('')+'<br>'+t('星空和流星数量为示意，辐射点采用极大期坐标。','Illustrative stars and meteor counts. Radiant coordinates are for peak activity.'))
}


async function get(url){let response=await fetch(url,{signal:AbortSignal.timeout(12500)});if(!response.ok)throw Error();return response.json()}
async function refresh(){
 let id=++request;ensemble(id);loading=true;failed=false;render();if(isTexas()){loadClouds();extraClouds()}
 try{let data=await get(`https://api.open-meteo.com/v1/forecast?latitude=${loc[1]}&longitude=${loc[2]}&hourly=cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,temperature_2m,relative_humidity_2m,precipitation_probability,wind_speed_10m&forecast_days=16&timeformat=unixtime`)
 if(id!=request)return;forecast=data;stamp=Date.now();cache=false
 }catch{if(id!=request)return;failed=true;cache=!!forecast}
 loading=false;render()
}
function relocate(p){
 viewLat=p[1];viewLon=p[2];drag=null;orbit=0
 version++;$('modal').close();loc=p
 cache=false;forecast=null;stamp=0
 refresh()
}
$('place').onclick=()=>{
 html('where',t('观测地点','Location'));html('hint',bi('城市名或纬度, 经度','City name or latitude, longitude'))
 $('query').placeholder='Austin  /  30.267, -97.743';$('query').value='';html('results','');html('go',en?'Find':'搜索 / Find');$('modal').showModal()
}
$('closeBtn').onclick=()=>$('modal').close()
$('search').onsubmit=async e=>{
 e.preventDefault();let id=++version,q=$('query').value.trim(),parts=q.split(/[,，\s]+/),num=parts.map(Number)
 html('results',t('搜索中…','Searching…'))
 try{
 if(parts.length===2&&num.every(Number.isFinite)&&parts.every(Boolean)){
 let [a,b]=num;if(Math.abs(a)>90||Math.abs(b)>180){html('results',t('坐标越界','Invalid coordinates'));return}
 let zone=tzlookup(a,b),coords=a.toFixed(3)+', '+b.toFixed(3)
 relocate([coords,a,b,zone]);let current=version
 try{let p=(await get(`https://photon.komoot.io/reverse?lat=${a}&lon=${b}&lang=en`)).features[0].properties
 if(current===version){loc[0]=p.city||p.district||p.county||p.name||coords;render()}}catch{}
 return}
 let data=await get('https://geocoding-api.open-meteo.com/v1/search?count=7&language=en&name='+encodeURIComponent(q))
 if(id!=version)return
 html('results',data.results?.length?'':t('无匹配，请试试英文地名','No match. Try another spelling.'))
 for(let p of data.results||[]){let btn=document.createElement('button');btn.textContent=[p.name,p.admin1,p.country].filter(Boolean).join(', ');btn.onclick=()=>relocate([p.name+', '+p.country_code,p.latitude,p.longitude,p.timezone||tzlookup(p.latitude,p.longitude)]);$('results').append(btn)}
 }catch{if(id===version)html('results',t('搜索失败，可直接输入坐标','Search unavailable. Enter coordinates.'))}
}
$('date').onchange=e=>{if(e.target.value){night=e.target.value;render()}}
$('lang').onclick=()=>{en=!en;render()}
$('pick').onchange=e=>choose(+e.target.value)
$('slider').oninput=e=>{idx=Math.round(+e.target.value);update()}
$('chart').onpointerdown=e=>{idx=Math.max(0,Math.min(12,Math.round((e.offsetX-20)*12/($('chart').clientWidth-40))));update()}
$('polar').onclick=()=>{globe=false;hold=0;update()};$('earth').onclick=()=>{globe=true;hold=0;update()}
$('refresh').onclick=refresh;window.onresize=()=>{update();if(regionMap&&overview){regionMap.invalidateSize();resetRegion()}}
function skyControls(){
 const canvas=$('sky'),paused=performance.now()<hold
 canvas.classList.toggle('drag',globe)
 canvas.tabIndex=globe?0:-1
 canvas.setAttribute('aria-label',globe?t('方向键旋转地球','Rotate with arrow keys'):t('流星辐射点','Meteor radiant'))
 html('skyState',stopped?t('已暂停','Paused'):paused?t('闲置一分钟后继续','Resumes after 1 min idle'):t('整夜回放','Night replay'))
 $('skyAction').hidden=!globe
 html('skyAction',t('复位','Reset'))
 html('motion',stopped||paused?t('播放','Play'):t('暂停','Pause'))
 html('skyHelp',globe?bi('回放独立于选房时间，拖动时间轴可同步整点。蓝点是观测地，金点是此刻辐射点正好在头顶的地方。空心点位于地球背面。虚线随地球自转描出天顶点轨迹，划过的流星仅作示意。','Replay is independent. Scrub to sync hourly data. Blue marks your site. Gold marks where the radiant is overhead. Hollow points are on the far side. Dots trace Earth’s rotation. Meteor streaks are illustrative.'):bi('金圈标出流星来向。拖动时间轴查看它的升落，动画不代表实际流量。','The gold ring marks the apparent origin. Scrub time to see it rise or set. Animated streaks do not predict counts.'))
}
const canvas=$('sky')
function pauseBriefly(){hold=performance.now()+60000;skyControls()}
function rotate(lat,lon){viewLat=Math.min(90,Math.max(-90,lat));viewLon=(lon+540)%360-180;sky()}
canvas.onpointerdown=e=>{
 pauseBriefly()
 if(!globe)return
 canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,lat:viewLat,lon:viewLon}
}
canvas.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 rotate(drag.lat+(e.clientY-drag.y)*.55,drag.lon-(e.clientX-drag.x)*.55)
}
canvas.onlostpointercapture=()=>{drag=null;pauseBriefly()}
canvas.onkeydown=e=>{
 if(!globe||!e.key.startsWith('Arrow'))return;pauseBriefly()
 e.preventDefault();rotate(viewLat+({ArrowUp:8,ArrowDown:-8}[e.key]||0),viewLon+({ArrowRight:8,ArrowLeft:-8}[e.key]||0))
}
$('skyAction').onclick=()=>{
 orbit=idx;rotate(loc[1],loc[2]);pauseBriefly();update()
 }
$('motion').onclick=()=>{stopped=!(stopped||hold>performance.now());hold=0;skyControls()
}
for(let id of ['chart','slider','mapSlider']){
 $(id).addEventListener('pointerdown',pauseBriefly)
 $(id).addEventListener('input',pauseBriefly)
}
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=performance.now()}).observe(canvas)
setInterval(()=>{
 let now=performance.now(),dt=now-last;last=now
 if(document.hidden||!visible||drag||stopped||now<hold)return
 if(hold){hold=0;skyControls()}
 const tick=Math.min(dt,100)
 elapsed+=tick
 orbit=(orbit+tick/4200)%12
 sky()
 const current=preview(),dir=Math.round(current.az/45)%8
 $('slider').value=orbit
 html('skyInfo',iso(current.ms).slice(5)+' '+clock(current.ms)+' · '+t(['北','东北','东','东南','南','西南','西','西北'][dir],['N','NE','E','SE','S','SW','W','NW'][dir])+' · '+t('高度','Alt')+' '+Math.round(current.alt)+'°')
},50)
const grid=atob(geography.grid),points=[[29.7,-99.6],[29.7,-99.05],[29.7,-98.5],[29.7,-97.94999999999999],[29.7,-97.39999999999999],[30.025,-99.6],[30.025,-99.05],[30.025,-98.5],[30.025,-97.94999999999999],[30.025,-97.39999999999999],[30.349999999999998,-99.6],[30.349999999999998,-99.05],[30.349999999999998,-98.5],[30.349999999999998,-97.94999999999999],[30.349999999999998,-97.39999999999999],[30.675,-99.6],[30.675,-99.05],[30.675,-98.5],[30.675,-97.94999999999999],[30.675,-97.39999999999999],[31,-99.6],[31,-99.05],[31,-98.5],[31,-97.94999999999999],[31,-97.39999999999999],[30.43,-98.97],[30.35,-98.53],[30.06,-98.55],[30.04,-98.25]]
const zones=[
 ['Fredericksburg','西北郊','NW',30.43,-98.97],
 ['Johnson City','西郊','West',30.35,-98.53],
 ['Blanco','西郊','West',30.06,-98.55],
 ['Wimberley','西北郊','NW',30.04,-98.25]]
let regionData=Array.from({length:29},()=>({hourly:{time:[]}})),regionStamp=0,regionSaved=true,regionPending=false,regionMap,lightLayer,cloudLayer,markers,siteMark,siteKey='',lastRange
const isTexas=()=>loc[1]>29&&loc[1]<32&&loc[2]>-100.5&&loc[2]<-97
const getZone=(a,b)=>grid.charCodeAt(Math.floor((32-a)*120)*420+Math.floor((b+100.5)*120))
const level=v=>v===0?'0':Math.ceil(v/2)+(v%2?'a':'b')
function plotLayer(bounds,w,h,pixel){
 const c=document.createElement('canvas');c.width=w;c.height=h
 let ctx=c.getContext('2d'),img=ctx.createImageData(w,h)
 const [[south,west],[north,east]]=bounds,merc=a=>Math.asinh(Math.tan(a*D))
 for(let y=0;y<h;y++){
 const a=Math.atan(Math.sinh(merc(north)+(merc(south)-merc(north))*(y+.5)/h))/D
 for(let x=0;x<w;x++)img.data.set(pixel(a,west+(east-west)*(x+.5)/w,x,y),4*(y*w+x))
 }
 ctx.putImageData(img,0,0);return c.toDataURL()
}
let overview=true
function resetRegion(){
 overview=true
 if(!regionMap)return
 regionMap.fitBounds([[29.90,-99.13],[30.62,-97.64]],{padding:[18,22],animate:false})
}
function setupRegion(){
 $('rental').hidden=!isTexas()
 if(!isTexas())return
 html('regionTitle',heading('pin','住哪儿看星星','Where to stay'));homeLabels()
 html('fit',t('全览','Overview'))
 html('lightLabel',t('光污染','Skyglow'));html('cloudLabel',t('云量','Clouds'));html('zoneLabel',t('租房区域','Rental areas'))
 html('regionAxis',$('axis').innerHTML)
 html('sources','<a target="_blank" href="https://djlorenz.github.io/astronomy/lp/">David Lorenz · 2025 ↗</a><a target="_blank" href="https://djlorenz.github.io/astronomy/lp/colors.html">'+t('亮度分区','Zone key')+' ↗</a><a href="https://www.reddit.com/r/Austin/comments/1mcvf9c/" target="_blank">r/Austin ↗</a><a href="https://www.reddit.com/r/Austin/comments/1pdu1hb/" target="_blank">Hill Country ↗</a><a href="https://darksky.org/places/city-of-blanco-texas-dark-sky-community/" target="_blank">DarkSky ↗</a>')
 const swatches=['13243c','17376c','21467b','284f9e','3371dc','199971','32c985','c1b442','ffcf57','f39044','ff733d','ff4e52','ec7798','f7b9d6','ffdef2']
 html('key','<div class="scale"><div class="row"><span>'+t('暗','Darker')+'</span><span>'+t('天顶光污染分区','Skyglow zone')+'</span><span>'+t('亮','Brighter')+'</span></div><div class="ramp">'+swatches.map((c,i)=>'<span style="--swatch:#'+c+'">'+level(i)+'</span>').join('')+'</div></div><span><em></em> '+t('云越多，斜纹越明显','Stronger hatching = more cloud')+'</span><span style="color:#ffdf9f">'+t('金框为优先比较区','Gold = first to compare')+'</span>')
 if(!regionMap){
 regionMap=L.map('regionMap',{zoomSnap:.25,scrollWheelZoom:false,minZoom:6,maxZoom:17,attributionControl:true})
 initBase()
 const palette=swatches.map(c=>[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)))
 let bounds=[[29,-100.5],[32,-97]]
 lightLayer=L.imageOverlay(plotLayer(bounds,420,360,(a,b)=>[...palette[getZone(a,b)],155]),bounds,{zIndex:1})
 markers=L.layerGroup().addTo(regionMap)
 regionMap.on('dragstart',()=>overview=false)
 regionMap.on('click',e=>{
 const {lat,lng}=e.latlng,z=getZone(lat,lng)
 if(lat<29||lat>=32||lng< -100.5||lng>=-97)return
 let div=document.createElement('div'),btn=document.createElement('button')
 div.style.color='#152336';div.textContent=lat.toFixed(4)+', '+lng.toFixed(4)+' · '+t('亮度分区','Zone')+' '+level(z)
 btn.textContent=t('查看此地预报','Forecast here');btn.style.color='#17569e';btn.onclick=()=>{regionMap.closePopup();relocate([lat.toFixed(3)+', '+lng.toFixed(3),lat,lng,austin[3]])}
 div.append(btn);L.popup().setLatLng(e.latlng).setContent(div).openOn(regionMap)
 })
 $('fit').onclick=resetRegion
 for(let id of ['lights','clouds','areas'])$(id).onchange=drawRegion
 $('mapSlider').oninput=e=>{idx=+e.target.value;update()}
 resetRegion()
 }
 regionMap.invalidateSize()
 let key=loc.slice(1,3).join()
 if(key!==siteKey){
 siteKey=key;siteMark?.remove()
 siteMark=L.circleMarker(loc.slice(1,3),{radius:6,weight:2,color:'#fff',fillColor:'#49aaff',fillOpacity:1}).addTo(regionMap)
 if(!openedHomes){openedHomes=true;resetRegion()}else if(!regionMap.getBounds().contains(loc.slice(1,3)))regionMap.panTo(loc.slice(1,3))
 }
 siteMark.unbindTooltip().bindTooltip(document.createTextNode(loc[0]),{permanent:!homes.some(h=>h.a===loc[1]&&h.b===loc[2])&&!zones.some(z=>Math.abs(z[3]-loc[1])<.06&&Math.abs(z[4]-loc[2])<.1),direction:'top',offset:[0,-7]})
}
async function loadClouds(){
 if(regionPending||(!regionSaved&&Date.now()-regionStamp<300000))return
 regionPending=true
 try{
 let data=await get('https://api.open-meteo.com/v1/forecast?latitude='+points.map(p=>p[0].toFixed(5)).join(',')+'&longitude='+points.map(p=>p[1].toFixed(5)).join(',')+'&hourly='+keys.join(',')+'&forecast_days=16&timeformat=unixtime')
 if(data.length===29&&data.every(v=>v.hourly?.cloud_cover_high)){regionData=data;regionStamp=Date.now();regionSaved=false}
 }catch{regionSaved=true}
 regionPending=false;drawRegion()
}
function drawRegion(){
 if(!regionMap||!isTexas())return
 const r=rows[idx],ms=r.ms
 $('mapSlider').value=idx
 const j=regionData[0].hourly.time.indexOf(Math.round(ms/H)*3600)
 const cover=regionData.slice(0,29).map(v=>v.hourly[$('stratum').value]?.[j]??null)
 const valid=cover.every(v=>v!==null)
 const list=zones.map(([name,cn,eng,a,b],i)=>{
 let zone=getZone(a,b),cloud=regionData[25+i].hourly.cloud_cover?.[j]??null,cost=zone*6+cloud
 return {name,cn,eng,a,b,zone,cloud,cost,i}
 }).sort((a,b)=>valid?a.cost-b.cost:a.zone-b.zone)
 const best=valid?list.find(v=>v.cloud<60):null
 html('regionalTime','<span>'+iso(ms)+'　'+clock(ms)+' · '+t('得州中部','Central TX')+'</span><small>'+(valid?(r.sun>=-15?t('天色偏亮','Bright sky'):r.alt<=0?t('辐射点未升起','Radiant below horizon'):best?t('优先比较','Compare first')+' · '+best.name:t('云量偏高','Cloudy')):t('该时段暂无云量预报','No cloud forecast for this hour'))+'</small>')
 if($('lights').checked)lightLayer.addTo(regionMap);else lightLayer.remove()
 if(cloudLayer)cloudLayer.remove()
 if($('clouds').checked&&valid){
 const bounds=[[29.7,-99.6],[31,-97.4]]
 const url=plotLayer(bounds,400,270,(a,b,x,y)=>{
 const u=(b+99.6)/.55,v=(a-29.7)/.325,ix=Math.floor(u),iy=Math.floor(v),k=iy*5+ix,dx=u-ix,dy=v-iy
 let c=((1-dx)*cover[k]+dx*cover[k+1])*(1-dy)+((1-dx)*cover[k+5]+dx*cover[k+6])*dy
 return [213,235,255,Math.round(c*((x+y)%7<2?2.45:1.24))]
 })
 cloudLayer=L.imageOverlay(url,bounds,{zIndex:2}).addTo(regionMap)
 }
 markers.clearLayers()
 html('regionList','<small>'+t('按暗度与总云量比较','Darkness & total cloud')+'</small>')
 for(const area of list){
 let {a,b,name,cn,eng,zone,cloud}=area,hot=area===best,cl=cloud==null?'—':cloud+'%',color=hot?'#ffdc93':'#c6f4ff'
 let select=()=>{overview=false;regionMap.closePopup();relocate([name+' · '+eng,a,b,austin[3]]);regionMap.flyTo([a,b],10,{duration:.6})}
 if($('areas').checked){
 let outline=L.polygon([[a-.064,b-.10],[a+.059,b-.112],[a+.082,b+.045],[a+.026,b+.108],[a-.067,b+.072]],{color,bubblingMouseEvents:false,fillOpacity:hot?.25:.14,weight:hot?2.5:1.5,dashArray:hot?null:'6 3'}).addTo(markers)
 outline.on('click',e=>{L.DomEvent.stopPropagation(e.originalEvent);select()})
 let simple=regionMap.getZoom()<8.6
 L.circleMarker([a,b],{radius:4,color,bubblingMouseEvents:false,fillOpacity:1}).bindTooltip((simple?String(area.i+1):name)+' · '+(cover[25+area.i]??'—')+(valid?'%':''),{permanent:true,direction:area.i===3?'bottom':'top',offset:[0,area.i===3?4:-4],className:hot?'hot':''}).addTo(markers).on('click',select)
 }
 const button=document.createElement('button')
 button.className=hot?'fav':''
 button.innerHTML='<b>'+(area.i+1)+'　'+name+' · '+(en?eng:cn)+'</b><small>'+t('云量','Clouds')+' '+cl+'　·　'+t('亮度区','Zone')+' '+level(zone)+'</small>'
 button.onclick=select;$('regionList').append(button)
 }
 $('regionList').insertAdjacentHTML('beforeend','<small>'+t('点击区域查看预报','Select an area for its forecast')+'</small><button id="backAustin">'+t('回到奥斯汀','Back to Austin')+' ↗</button>')
 $('backAustin').onclick=()=>{relocate(austin);resetRegion()}
 drawHomes();html('regionNote',(!regionStamp?t('尚未获取区域预报','Regional forecast pending'):(regionSaved?t('云量快照','Cloud snapshot'):t('云量更新','Cloud update'))+' '+iso(regionStamp)+' '+clock(regionStamp))+' · Open-Meteo<br>'+bi('斜纹由 25 个点插值，限北纬 29.7–31°、西经 99.6–97.4°。图上百分数随云层切换，排名始终按总云量。亮度区来自 2025 年天顶人造光模型，数字越小越暗，同级 a 比 b 暗。','Hatching interpolates 25 points in 29.7–31° N, 99.6–97.4° W. Map labels follow the layer. Ranking uses total cover. Lower 2025 modeled skyglow zones are darker, with a darker than b.')+bi('选区仅供搜房。云量达 60% 不标金框。排序时每升一档亮度按多 6 个百分点云量计，未计车程和房源条件。订前确认能关院灯、树木少、视野开阔。','Areas are approximate. No gold highlight at ≥60% cloud. Ranking trades one brightness step for six cloud percentage points, excluding travel and property conditions. Ask about outdoor lights and tree cover.'))
}


const stock=window.localHomes || []
const keyHomes=location.hostname.endsWith('github.io')?'chasing-stars.homes.v1':'chase.houses.v1',keys=['cloud_cover','cloud_cover_low','cloud_cover_mid','cloud_cover_high']
let homes=stock.slice(),openedHomes=false,pins,sat,streets,townLayer,editId,houseWeather=new Map(),extraId=0
try{const saved=JSON.parse(localStorage.getItem(keyHomes));if(Array.isArray(saved))homes=saved.filter(h=>/^\d{4,22}$/.test(h.id))}catch{}
const hasPoint=h=>Number.isFinite(h.a)&&Number.isFinite(h.b),inGrid=h=>hasPoint(h)&&h.a>29&&h.a<32&&h.b>-100.5&&h.b<-97

const letter=i=>i<26?String.fromCharCode(65+i):String(i+1)
let guests=8
for(const h of homes){const preset=stock.find(x=>x.id===h.id);if(preset&&!h.quotedFor)h.quotedFor=preset.quotedFor}
const listing=h=>'https://www.airbnb.com/rooms/'+h.id+'?adults='+guests+'&check_in='+night+'&check_out='+shift(night,1)
$('party').onchange=e=>{guests=Number(e.target.value);homeLabels();drawHomes()}
function saveHomes(){try{localStorage.setItem(keyHomes,JSON.stringify(homes))}catch{$('homeMessage').textContent=t('浏览器禁止保存，请下载数据','Storage blocked. Export your data.')}}
function cloudRead(h){
 let f=houseWeather.get(h.a+','+h.b)
 let j=f?.time.indexOf(Math.round(rows[idx].ms/H)*3600)
 return keys.map(key=>j>=0?f[key]?.[j]??null:null)
}
async function extraClouds(){
 const targets=homes.filter(h=>hasPoint(h)),id=++extraId
 for(let i=0;i<targets.length;i+=20){
 let batch=targets.slice(i,i+20)
 try{
 let data=await get('https://api.open-meteo.com/v1/forecast?latitude='+batch.map(h=>h.a).join(',')+'&longitude='+batch.map(h=>h.b).join(',')+'&hourly='+keys.join(',')+'&forecast_days=16&timeformat=unixtime')
 if(id!==extraId)return
 if(!Array.isArray(data))data=[data]
 data.forEach((v,k)=>houseWeather.set(batch[k].a+','+batch[k].b,v.hourly))
 drawHomes()
 }catch{}
 }
}
function homeLabels(){
 html('homeTitle',heading('pin','房源对比','Airbnb comparison'))
 html('homeFit',t('查看房源','Fit homes'));html('download',t('下载数据','Export JSON'))
 html('roads',t('本地地图','Offline'));html('photo',t('卫星实景','Aerial'))
 let old=$('stratum').value
 html('stratum',keys.map((key,i)=>'<option value="'+key+'">'+t(['总云量','低云','中云','高云'][i],['Total cloud','Low','Mid','High'][i])+'</option>').join(''))
 $('stratum').value=old||keys[0]
 html('addBtn',t('添加','Add'))
 html('partyLabel',t('成人','Adults'))
 html('homeNote',night+' → '+shift(night,1)+' · '+guests+' '+t('位成人','adults')+'<br>'+bi('报价不会自动刷新。更换日期和人数后，请到 Airbnb 核价。概略位置不可用于导航。','Prices do not refresh automatically. Verify your dates and party size on Airbnb. Locations are approximate.')+bi('房源只保存在此浏览器。在线版添加链接后请手填房型、价格和坐标。','Listings stay in this browser. On the public site, enter property details, price and coordinates manually.'))
}
function fitHomes(){
 overview=false
 let pts=homes.filter(hasPoint).map(h=>[h.a,h.b])
 if(pts.length)regionMap.fitBounds(pts,{maxZoom:13,padding:[50,50],animate:false})
 else resetRegion()
}
function focusHome(h){
 overview=false
 if(!hasPoint(h)){editHome(h);return}
 regionMap.setView([h.a,h.b],$('photo').classList.contains('on')?15:12,{animate:false})
 $('regionMap').scrollIntoView({block:'center'})
}
function initBase(){
 regionMap.attributionControl.setPrefix('Leaflet')
 regionMap.attributionControl.addAttribution('US Census TIGER 2025 · D. Lorenz 2025')
 streets=L.polyline(geography.roads,{renderer:L.canvas(),color:'#d3e0ed',opacity:.48,weight:1.1,interactive:false}).addTo(regionMap)
 townLayer=L.layerGroup().addTo(regionMap)
 pins=L.layerGroup().addTo(regionMap)
 function towns(){
 townLayer.clearLayers()
 const towns=[['Austin',30.267,-97.743],['Blanco',30.098,-98.422],['Johnson City',30.276,-98.411],['Dripping Springs',30.19,-98.086],['Fredericksburg',30.275,-98.87],['Wimberley',29.997,-98.098],['Marble Falls',30.58,-98.27],['Llano',30.75,-98.67],['San Marcos',29.88,-97.94],['Georgetown',30.63,-97.68],['Burnet',30.76,-98.23],['Boerne',29.795,-98.73],['Lago Vista',30.46,-97.99],['Lakeway',30.36,-97.98],['Bee Cave',30.31,-97.95],['Spicewood',30.48,-98.16],['Cedar Park',30.51,-97.82],['Round Rock',30.51,-97.68],['Buda',30.08,-97.84],['Kyle',29.99,-97.88]]
 towns.forEach(([name,a,b],i)=>{if(i>11&&regionMap.getZoom()<10)return
 L.marker([a,b],{icon:L.divIcon({className:'placeName',html:name,iconAnchor:[name.length*3,0]}),interactive:false,keyboard:false,zIndexOffset:-1000}).addTo(townLayer)})
 }
 towns();regionMap.on('zoomend',towns)
 sat=L.tileLayer('https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}',{attribution:'USGS The National Map · NAIP',maxNativeZoom:16,maxZoom:17})
 sat.on('tileerror',()=>{if(regionMap.hasLayer(sat))$('netMsg').textContent=t('部分影像加载失败，仍可用本地地图','Some imagery unavailable. Local map remains available.')})
 function base(photo){
 $('netMsg').textContent=photo?t('USGS 航拍影像，非实时。可关闭光污染和云量查看地面。','USGS aerial imagery, not live. Hide skyglow and clouds for detail.'):''
 $('photo').classList.toggle('on',photo);$('roads').classList.toggle('on',!photo)
 if(photo)sat.addTo(regionMap);else sat.remove()
 lightLayer?.setOpacity(photo?.3:1)
 }
 $('photo').onclick=()=>base(true);$('roads').onclick=()=>base(false);base(false)
 $('stratum').onchange=drawRegion
 $('homeFit').onclick=fitHomes
}
function drawHomes(){
 if(!pins)return
 pins.clearLayers();html('cards',homes.length?'':'<p class="note">'+t('粘贴链接开始比较','Paste a link to start comparing')+'</p>')
 const pct=x=>x==null?'—':x+'%'
 for(const [i,h] of homes.entries()){
 const tag=letter(i),cloud=cloudRead(h),zone=inGrid(h)?level(getZone(h.a,h.b)):'—'
 if(hasPoint(h)){
 let pin=L.marker([h.a,h.b],{title:h.name,icon:L.divIcon({html:'<span>'+tag+'</span>',className:'homePin',iconSize:[28,28],iconAnchor:[14,14]}),zIndexOffset:900}).addTo(pins)
 let tip=document.createElement('span');tip.textContent=h.name+' · '+pct(cloud[keys.indexOf($('stratum').value)])
 pin.bindTooltip(tip,{direction:'top',offset:[0,-14]}).on('click',()=>$('stay'+i).scrollIntoView({block:'center'}))
 }
 let card=document.createElement('div');card.className='house';card.id='stay'+i
 card.innerHTML=`<h3><a target="_blank" rel="noreferrer"><strong>${tag}</strong><span></span> ↗</a></h3><div class="row"><b class="price">${h.price!=null&&(!h.quotedFor||h.quotedFor===night+"/"+guests)?'$'+Number(h.price):'—'}</b><small>${h.price!=null&&(!h.quotedFor||h.quotedFor===night+"/"+guests)?'$'+(h.price/guests).toFixed(2)+' '+t('每人','each'):t('待填价格','Add price')}</small></div>
 <div class="facts">${['rooms','beds','baths'].map((k,j)=>'<div><b>'+(h[k]==null?'—':Number(h[k]))+'</b><small>'+t(['卧室','床','浴室'][j],['Rooms','Beds','Baths'][j])+'</small></div>').join('')}</div>
 <div class="row"><span>${t('光污染区','Zone')} ${zone}</span><span class="time">${clock(rows[idx].ms)} · ${pct(cloud[0])}</span></div>
 <small>${t('低 / 中 / 高云','Low / mid / high')}　${cloud.slice(1).map(pct).join(' / ')}</small>
 <small>${hasPoint(h)?'≈ '+h.a.toFixed(4)+', '+h.b.toFixed(4):t('请补充坐标','Add coordinates')}</small>
 <div class="row actions"><button>${t('定位','Map')}</button><button>${t('编辑','Edit')}</button><button>${t('移除','Remove')}</button></div>`
 card.querySelector('a').href=listing(h);card.querySelector('a span').textContent=h.name
 let [focus,edit,remove]=card.querySelectorAll('button')
 focus.onclick=()=>focusHome(h);edit.onclick=()=>editHome(h)
 remove.onclick=()=>{homes=homes.filter(v=>v.id!==h.id);saveHomes();drawHomes()
 $('homeMessage').textContent=t('房源已移除','Listing removed')
 let undo=document.createElement('button');undo.textContent=t('撤销','Undo');undo.onclick=()=>{if(!homes.some(v=>v.id===h.id))homes.splice(i,0,h);saveHomes();drawHomes();html('homeMessage','')};$('homeMessage').append(undo)}
 $('cards').append(card)
 }
}
function editHome(h){
 editId=h.id;html('fields','');html('editTitle',t('编辑房源','Edit listing'));html('saveHouse',t('保存','Save'))
 const fields={name:t('名称','Name'),price:t('一晚总价','Total USD'),rooms:t('卧室','Bedrooms'),beds:t('床','Beds'),baths:t('浴室','Baths'),a:t('纬度','Latitude'),b:t('经度','Longitude')}
 for(let [key,title] of Object.entries(fields)){
 let label=document.createElement('label'),input=document.createElement('input');label.textContent=title
 input.name=key;input.value=key==='price'&&h.quotedFor&&h.quotedFor!==night+'/'+guests?'':h[key]??'';input.type=key==='name'?'text':'number';input.required=key==='name'
 if(key!=='name'){let max=key==='a'?90:key==='b'?180:1e6;input.min=max===1e6?0:-max;input.max=max;input.step=['beds','rooms'].includes(key)?1:'any'}
 label.append(input);$('fields').append(label)
 }
 $('houseDialog').showModal()
}
$('dismiss').onclick=()=>$('houseDialog').close()
$('houseEdit').onsubmit=e=>{
 e.preventDefault();let h=homes.find(h=>h.id===editId)
 for(let [k,v] of new FormData(e.target))h[k]=k==='name'?v:v===''?null:Number(v)
 h.quotedFor=night+'/'+guests; $('houseDialog').close();saveHomes();drawHomes();extraClouds();fitHomes()
}
$('addHome').onsubmit=async e=>{
 e.preventDefault()
 let url=new URL($('listingUrl').value.trim()),id=url.pathname.match(/^\/rooms\/(\d{4,22})(?:\/|$)/)?.[1]
 if(!id||!/(^|\.)airbnb\.(com|cn|co\.uk|ca|com\.au|de|fr|mx|es|it|jp|co\.jp)$/.test(url.hostname)){ $('homeMessage').textContent=t('请粘贴完整 Airbnb /rooms/ 链接','Use a full Airbnb /rooms/ URL');return}
 let found=homes.find(v=>v.id===id)
 if(found){$('homeMessage').textContent=t('已在列表中','Already added');focusHome(found);return}
 $('addBtn').disabled=true;$('homeMessage').textContent=t('正在读取公开信息','Reading public details')
 let data=stock.find(h=>h.id===id)
 if(!data&&location.port==='8766'&&['127.0.0.1','localhost'].includes(location.hostname)){
 try{let res=await fetch('/listing/'+id,{headers:{'X-Listing':'1'},signal:AbortSignal.timeout(14000)})
 let v=await res.json();if(v.id===id&&hasPoint(v))data=v}catch{}
 }
 const h=data?{...data}:{id,name:'Airbnb '+id}
 homes.push(h);$('listingUrl').value='';$('addBtn').disabled=false
 $('homeMessage').textContent=data?t('已添加，请核对价格','Added. Verify price.'):t('链接已存，请补充房型和坐标','Link saved. Add details and coordinates.')
 saveHomes();drawHomes();fitHomes();extraClouds();if(!data)editHome(h)
}
$('download').onclick=()=>{
 const info={night,selectedUTC:new Date(rows[idx].ms).toISOString(),regionRetrievedUTC:regionStamp?new Date(regionStamp).toISOString():null,points,regionalForecast:regionData.slice(0,29),stay:{checkIn:night,checkOut:shift(night,1),guests},homes:homes.map(h=>({...h,link:listing(h),zone:inGrid(h)?level(getZone(h.a,h.b)):null,cloudPercent:Object.fromEntries(keys.map((k,i)=>[k,cloudRead(h)[i]])),forecast:houseWeather.get(h.a+','+h.b)})),sources:['Open-Meteo','David Lorenz 2025','Airbnb']}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(info)],{type:'application/json'}));a.download='chasing-stars-'+night+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}


let members=null
async function ensemble(id){
 members=null
 try{
 const data=await get('https://ensemble-api.open-meteo.com/v1/ensemble?latitude='+loc[1]+'&longitude='+loc[2]+'&hourly=cloud_cover&models=gfs_seamless&forecast_days=16&timeformat=unixtime')
 if(id!==request)return
 members=data.hourly
 }catch{if(id!==request)return}
 showRates()
}
// Poisson count mixture over equally weighted GFS cloud scenarios.
function estimate(r){
 if(r.alt<=0)return {lo:0,hi:0,below:true}
 if(r.sun>-15)return null
 const j=members?.time.indexOf(Math.round(r.ms/H)*3600)
 const cloud=j>=0?Object.keys(members).filter(k=>k.startsWith('cloud_cover')).map(k=>members[k][j]).filter(Number.isFinite):[]
 if(!cloud.length&&r.cloud!=null)cloud.push(r.cloud)
 if(!cloud.length)return null
 const nominal=80*2**(-Math.abs(r.ms-peak)/(4.25*H))
 const scale=nominal*Math.sin(r.alt*D)*2.1**(Number($('lm').value)-6.5)
 const means=cloud.map(c=>scale*(1-c/100))
 let mass=means.map(m=>Math.exp(-m)),cdf=0,lo=null
 for(let k=0;k<250;k++){
  cdf+=mass.reduce((a,b)=>a+b,0)/means.length
  if(lo===null&&cdf>=.1)lo=k
  if(cdf>=.9)return {lo,hi:k,n:means.length}
  mass=mass.map((v,i)=>v*means[i]/(k+1))
 }
}
function showRates(){
 const active=s===showers[0]&&Math.abs(rows[6].ms-peak)<48*H
 $('rates').hidden=!active
 if(!active)return
 const values=rows.map(estimate),v=values[idx],n=Math.max(0,...values.map(q=>q?.n||0))
 const range=q=>q?q.lo===q.hi?String(q.lo):q.lo+'–'+q.hi:'—'
 html('rateLabel',t('本地可见估算','Local estimate'))
 html('rateValue',clock(rows[idx].ms)+'　'+range(v)+' '+t('颗/时','per hour'))
 html('lmTitle',t('肉眼极限星等','Limiting magnitude'))
 html('buckets',values.map((q,i)=>'<button class="'+(i===idx?'sel':'')+'" data-at="'+i+'"><small>'+clock(rows[i].ms)+'</small><b>'+range(q)+'</b></button>').join(''))
 html('rateInfo',(n>1?'GFS × '+n:n===1?t('单一云量预报','Single forecast'):t('缺少云量预报','No cloud forecast'))+' · P10–P90 · '+t('模型说明','Method'))
 html('rateDesc',bi('仅估象限仪座。以峰值 ZHR 80 乘相对强度，再按辐射点高度、可见天空比例及极限星等折算。用各云量情景的泊松分布混合估算一小时颗数。0 表示模型接近零，— 表示天亮或缺数据。','Quadrantids only. Peak ZHR 80 × relative activity, adjusted for altitude, clear fraction and limiting magnitude. A Poisson mixture across cloud scenarios gives modeled hourly counts. Zero means near zero. Dashes indicate twilight or missing data.')+bi('假设该时刻条件维持一小时。4 等代表较亮环境，6.5 等代表很暗的天空。请按当地月光和灯光调节。未涵盖峰值误差和遮挡，不保证实际落在此范围。','Assumes steady conditions for an hour. Choose 4 for bright skies or 6.5 for very dark skies. Adjust for moonlight and local lights. Peak uncertainty and obstacles are excluded.'))
}
$('lm').onchange=showRates
$('buckets').onclick=e=>{let b=e.target.closest('button');if(b){idx=Number(b.dataset.at);pauseBriefly();update()}}
function streaks(c,x,y,rand){
 c.save()
 c.beginPath();c.arc(x,y,112,0,Math.PI*2);c.clip()
 let g=c.createRadialGradient(x,y,1,x,y,43)
 g.addColorStop(0,'#ffd28a61');g.addColorStop(1,'#f7c28000')
 c.fillStyle=g;c.fillRect(x-45,y-45,90,90)
 for(let i=0;i<17;i++){
  const angle=rand()*Math.PI*2,period=1800+rand()*3000
  const u=(elapsed/period+rand())%1,head=10+u*(54+rand()*68),tail=Math.max(8,head-14-rand()*24)
  const dx=Math.cos(angle),dy=Math.sin(angle)
  let gx=x+dx*head,gy=y+dy*head,tx=x+dx*tail,ty=y+dy*tail
  let gradient=c.createLinearGradient(tx,ty,gx,gy)
  gradient.addColorStop(0,'#ffca7300');gradient.addColorStop(1,'#ffefcd')
  c.globalAlpha=Math.sin(Math.PI*u)**2
  c.strokeStyle=gradient;c.lineWidth=1.25;c.beginPath();c.moveTo(tx,ty);c.lineTo(gx,gy);c.stroke()
  c.fillStyle='#fff8e3';c.beginPath();c.arc(gx,gy,1,0,7);c.fill()
 }
 c.restore()
}


let next=showers.findIndex(x=>eventDate(x,new Date().getFullYear())>=Date.now()-86400000)
choose(Math.max(0,next));relocate(austin)
setInterval(()=>{if(!document.hidden)refresh()},1800000)
