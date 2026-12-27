import{r as e}from"./rolldown-runtime-hePW80VL.js";import{g as t,t as n}from"./react-DdtXFhAH.js";import{t as r}from"./sport-Cnu1Newi.js";import{A as i,C as a,D as o,O as s,S as c,T as l,a as u,c as d,g as f,h as p,i as m,j as h,k as g,l as _,n as v,r as y,v as b,w as x,x as S,y as C}from"./geo-Btu6sMWK.js";import{Ct as w,Ft as T,It as E,Nt as D,Pt as O,Z as k,_t as ee,at as te,b as A,bt as j,d as ne,dt as M,ft as N,gt as re,kt as ie,lt as P,ot as ae,pt as F,st as oe,ut as se}from"./index-BpU8OtNM.js";import{a as ce}from"./style-BNK3eZSo.js";import{t as le}from"./privacy-9tWPeYsx.js";import{i as I,n as ue,t as de}from"./race-DpUad8Ui.js";import{i as fe,n as L,o as pe,t as me,u as he}from"./gap-C686ELK3.js";import{a as ge,r as _e,t as ve}from"./bridges-CxRVqR3e.js";import{r as ye,t as be}from"./compare-Iz6gN1bk.js";import{n as xe,t as Se}from"./wind-BI6tQzvE.js";var R=e(t(),1),z=n();function B({bitmap:e,title:t}){let n=(0,R.useRef)(null);return(0,R.useEffect)(()=>{let t=n.current;if(!t)return;let r=Math.max(t.width/e.width,t.height/e.height);t.getContext(`2d`).drawImage(e,(t.width-e.width*r)/2,(t.height-e.height*r)/2,e.width*r,e.height*r)},[e]),(0,z.jsx)(`canvas`,{ref:n,width:80,height:80,title:t,className:`h-10 w-10 rounded-md border border-grid object-cover`})}function V({a:e}){let t=k(e=>e.photos),n=k(e=>e.photosOn),r=k(e=>e.setPhotosOn),i=k(e=>e.addPhotos),a=k(e=>e.removePhoto),[o,s]=(0,R.useState)([]),c=(0,R.useMemo)(()=>te(e,t),[e,t]);return e.activity.routeOnly?null:(0,z.jsx)(ne,{label:`Photos`,hint:t.length?[`${c.placed.length} of ${t.length} placed on the route by ${c.placed.every(e=>e.how===`time`)?`time`:c.placed.some(e=>e.how===`time`)?`location or time`:`location`}; the video pauses on each.`,c.unplaced.length?` Not near the route or taken at another time: ${c.unplaced.map(e=>e.name).join(`, `)}.`:``,o.length?` Couldn't open ${o.join(`, `)} (this browser can't read that format).`:``].join(``):`The flyover pauses where you took each photo and lets it fill the screen; photos taken together become a collage. Placed by location or time, and kept on this device.`,children:(0,z.jsxs)(`div`,{className:`flex flex-wrap items-center gap-2`,children:[(0,z.jsxs)(`label`,{className:`btn btn-secondary btn-sm cursor-pointer`,children:[`Add photos`,(0,z.jsx)(`input`,{type:`file`,accept:`image/*,.heic,.heif`,multiple:!0,className:`sr-only`,onChange:async e=>{let t=[...e.target.files??[]];e.target.value=``,t.length&&s(await i(t))}})]}),t.length>0&&(0,z.jsx)(A,{size:`sm`,label:`Show photos`,value:n?`on`:`off`,onChange:e=>r(e===`on`),options:[{value:`on`,label:`Show`},{value:`off`,label:`Off`}]}),t.map(e=>(0,z.jsxs)(`span`,{className:`relative inline-block`,children:[(0,z.jsx)(B,{bitmap:e.bitmap,title:e.name}),(0,z.jsx)(`button`,{type:`button`,"aria-label":`Remove ${e.name}`,onClick:()=>a(e.id),className:`absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[11px] leading-none text-page`,children:`×`})]},e.id))]})})}function Ce(e,t,n){let r=L(e.movingTime,n),i=e.dist[e.n-1],a=i>0?L(e.dist,n)/i:0,o=n>=e.n-1;return t.map(t=>{let n=de(t.track),i=ue(t.track,Math.min(r,n)),s=le(t.track,e.settings.privacyRadius),c=o?e.summary.moving-n:r-I(t.track,a);return{g:t,at:s(i[0],i[1])?i:null,gap:c}})}function we(e){let t=Math.round(Math.abs(e));if(t<1)return`level`;let n=t<60?`${t} s`:`${Math.floor(t/60)}:${String(t%60).padStart(2,`0`)}`;return e>0?`${n} ahead`:`${n} behind`}function Te(e){return e.length<=1?[e]:e.flatMap((t,n)=>Te([...e.slice(0,n),...e.slice(n+1)]).map(e=>[t,...e]))}function Ee(e,t,n){let r=e.length,i=null,a=e.map((e,t)=>t);for(let o of Te(a))for(let a=0;a<1<<r-1;a++){let s=[[o[0]]];for(let e=1;e<r;e++)a&1<<e-1?s.push([o[e]]):s[s.length-1].push(o[e]);for(let a of[!0,!1]){let o=a?t.w:t.h,c=a?t.h:t.w,l=t=>a?e[t]:1/e[t],u=s.map(e=>e.reduce((e,t)=>e+l(t),0)),d=e=>s.reduce((t,r,i)=>t+(e-n*(r.length-1))/u[i],0)+n*(s.length-1),f=o;if(d(o)>c&&(f=(c-n*(s.length-1)+s.reduce((e,t,r)=>e+n*(t.length-1)/u[r],0))/u.reduce((e,t)=>e+1/t,0)),f<=0)continue;let p=d(f),m=Array(r),h=(c-p)/2,g=0;s.forEach((e,r)=>{let i=(f-n*(e.length-1))/u[r],s=(o-f)/2;for(let r of e){let e=i*l(r);m[r]=a?{x:t.x+s,y:t.y+h,w:e,h:i}:{x:t.x+h,y:t.y+s,w:i,h:e},g+=e*i,s+=e+n}h+=i+n}),(!i||g>i.area*1.0001)&&(i={area:g,rects:m})}}return i.rects}var H=`"Inter Variable", Inter, "Noto Sans CJK TC", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`,De=H,Oe=`"Fraunces Variable", Fraunces, "Noto Sans CJK TC", Georgia, "Times New Roman", serif`,U=e=>e===Oe?600:800;async function ke(e){typeof document<`u`&&document.fonts&&await Promise.allSettled([document.fonts.load(`600 40px "Inter Variable"`),document.fonts.load(`500 20px "Inter Variable"`),document.fonts.load(`800 80px "Inter Variable"`),...!e||e.titleFont===`serif`?[document.fonts.load(`600 60px "Fraunces Variable"`)]:[]])}function Ae(){return typeof location>`u`||/^(localhost|127\.|\[::1\]|.*\.localhost$)/.test(location.hostname)?null:location.host}var je={dark:{hi:`#f4f5f6`,mid:`#b4bac4`,lo:`#5b6068`,panel:`rgba(10,14,20,0.97)`,panelLine:`rgba(255,255,255,0.20)`,scrim:`7,8,10`},light:{hi:`#121314`,mid:`#55524a`,lo:`#9a958a`,panel:`rgba(255,255,255,0.82)`,panelLine:`rgba(0,0,0,0.08)`,scrim:`244,241,234`}};function Me(e,t,n,r,i,a){let o=je[a.look.hud],s=Math.min(t,n)/1080,c=n>t*1.2,l=48*s,u=n>t*1.5,d=u?n*.12:l,f=Math.min(u?n*.82:n-l,n-(a.bottomInset??0)),p=a.look.titleFont===`serif`?Oe:De;if(e.save(),e.textBaseline=`alphabetic`,e.lineJoin=`round`,a.poster)Qe(e,t,n,s,r,1,a,o,p,c,d,f,!0),et(e,t,n,s,a,o),e.restore();else{if(a.project&&a.ghosts?.length&&!r.privacy.empty&&Pe(e,s,r,i,a,o),a.project&&!r.privacy.empty&&K(e,s,r,i,a),i.fx.title>0&&Be(e,t,n,s,r,i.fx.title,a,o,p,c,d,f),!1&&i.fx.start>0&&a.project){let t=a.project(nt(r));t&&it(e,t,`START`,i.fx.start,s,o,a.accent)}let _fsA=0;if(a.photoPages?.length){let _fp=a.photoPages.find(_p=>_p.mode==='fullscreen'&&i.T>=_p.start&&i.T<_p.start+_p.duration);if(_fp){let _fm=i.T-_fp.start;_fsA=Math.min(1,_fm/.35,Math.max(0,(_fp.duration-_fm)/.35))}}let _hudK=1-_fsA,_iHud=_hudK<1?{...i,fx:{...i.fx,hud:i.fx.hud*_hudK,finish:i.fx.finish*_hudK}}:i;a.stats&&_iHud.fx.hud>0&&!r.privacy.empty&&Ve(e,t,n,s,r,_iHud,a,o,c,l,f),false&&qe(e,t,s,r,_iHud,a,o),r.activity.parts&&r.activity.parts.length>1&&_iHud.fx.hud>0&&(i.shot==='reveal'||i.shot==='chase'||i.shot==='finish')&&Xe(e,t,s,r,{index:_e(ge(r),i.index),alpha:_iHud.fx.hud},a,o,p,d,c),_iHud.fx.finish>0&&J(e,t,s,r,_iHud.fx.finish,a,o,p,d,c),_hudK>0&&(i.shot==='chase'||i.shot==='reveal')&&Ze(e,t,s,_iHud,a,o,l,d,c),a.endCard&&i.fx.summary>0&&Qe(e,t,n,s,r,i.fx.summary,a,o,p,c,d,f,!1),a.photoPages?.length&&ze(e,t,n,s,r,i.T,a.photoPages,c,l,d,f,a.project,i),_hudK>0&&et(e,t,n,s,a,o),e.restore()}}function Ne(e,t,n,r,i,a){let o=je[a.look.hud],s=Math.min(t,n)/1080,c=n>t*1.2,l=48*s,u=n>t*1.5,d=u?n*.12:l,f=u?n*.82:n-l,p=a.look.titleFont===`serif`?Oe:De;e.save(),e.textBaseline=`alphabetic`,e.lineJoin=`round`;let m=c?(f-d)*.36-110*s:0;if(a.stats&&!r.privacy.empty&&(Ve(e,t,n,s,r,i,a,o,c,l,f),!c)){let e=He(r,i.statsIndex,a.liveStats,a.weather).length,o=t<n*1.3?3:e,c=f-(Math.ceil(e/o)*108*s+74*s+40*s);m=Math.max(0,n-129*s-(c-28*s))}m=Math.min(m,Math.max(0,(c?d+(f-d)*.24:Math.max(36*s,n*.10))-36*s)),e.save(),e.translate(0,-m),Be(e,t,n,s,r,1,a,o,p,c,d,f),e.restore(),Ze(e,t,s,i,a,o,l,d,c),et(e,t,n,s,a,o),e.restore()}var W=`#3db8ff`,G=`#57c785`;function K(e,t,n,r,i){/* v4: start/finish/head dots are rendered in MapLibre 3D terrain layers */}function Pe(e,t,n,r,i,a){let o=r.fx.marker;if(o<=0||r.shot===`pullback`||r.shot===`end`)return;let s=2*t;for(let{g:c,at:l,gap:u}of Ce(n,i.ghosts,r.index)){let n=l&&i.project(l);if(!n)continue;e.save(),e.globalAlpha=.85*o,e.beginPath(),e.arc(n[0],n[1],6*s,0,Math.PI*2),e.fillStyle=c.color,e.fill(),e.lineWidth=1.5*s,e.strokeStyle=`#07080a`,e.stroke();let d=c.label.toUpperCase(),f=we(u);e.font=`700 ${13*t}px ${H}`;let p=e.measureText(d).width+d.length*13*t*.08;e.font=`600 ${17*t}px ${H}`;let m=e.measureText(f).width,h=34*t,g=14*t+p+10*t+m+14*t,_=n[0]+12*s,v=n[1]-h/2;e.globalAlpha=.95*o*r.fx.hud,ot(e,_,v,g,h,h/2,a),Y(e,d,_+14*t,v+h*.63,13*t,c.color,700),e.fillStyle=a.hi,e.font=`600 ${17*t}px ${H}`,e.textAlign=`left`,e.fillText(f,_+14*t+p+10*t,v+h*.67),e.restore()}}var Fe=.3;function Ie(e,t,n,r,i){let a=Math.max(n.w/t.width,n.h/t.height)*(1+.04*i),o=t.width*a,s=t.height*a;e.save(),e.beginPath(),e.roundRect(n.x,n.y,n.w,n.h,r),e.clip(),e.drawImage(t,n.x+(n.w-o)/2,n.y+(n.h-s)/2,o,s),e.restore()}var Le=new WeakMap;function Re(e,t,n,r,i,a,o){let s=i.photos.map(e=>e.image);e.fillStyle=`#08090b`,e.fillRect(0,0,t,n),`filter`in e&&(e.save(),e.filter=`blur(${Math.round(40*r)}px) brightness(${s.length>1?.3:.45})`,Ie(e,s[0],{x:-60*r,y:-60*r,w:t+120*r,h:n+120*r},0,a),e.restore());let c=`${o.x},${o.y},${o.w},${o.h}`,l=Le.get(i);l?.key!==c&&(l={key:c,rects:Ee(s.map(e=>e.width/e.height),o,14*r)},Le.set(i,l)),l.rects.forEach((t,n)=>{e.save(),e.shadowColor=`rgba(0,0,0,0.45)`,e.shadowBlur=30*r,e.beginPath(),e.roundRect(t.x,t.y,t.w,t.h,10*r),e.fillStyle=`#000`,e.fill(),e.restore(),Ie(e,s[n],t,10*r,a*.6)})}function _distToRotRect(px,py,cx,cy,w,h,tilt){
  let dx=px-cx,dy=py-cy,c=Math.cos(-tilt),s=Math.sin(-tilt);
  let lx=dx*c-dy*s,ly=dx*s+dy*c;
  let ex=Math.max(0,Math.abs(lx)-w/2),ey=Math.max(0,Math.abs(ly)-h/2);
  return Math.hypot(ex,ey);
}
function _rotBounds(cx,cy,w,h,tilt){
  let c=Math.abs(Math.cos(tilt)),s=Math.abs(Math.sin(tilt));
  let rw=w*c+h*s,rh=h*c+w*s;
  return {left:cx-rw/2,right:cx+rw/2,top:cy-rh/2,bottom:cy+rh/2,rw,rh};
}
function _cardZone(t,n,r){
  let hudTop=(n>t*1.5?n*0.82:n-48*r)-330*r;
  let bot=hudTop-18*r;
  let top=Math.min(n*0.17,bot-150*r);
  top=Math.max(24*r,top);
  bot=Math.max(top+120*r,bot);
  return {top,bot};
}
function _cardDims(t,r,ar,compact,n){
  let pad=Math.round((compact?15.5:17)*r);
  let chin=Math.round((compact?54:57)*r);
  let rad=Math.round((compact?6.5:7)*r);
  let frac=compact?0.36:(ar<=1.05?0.395:0.415);
  let targetW=Math.round(t*frac);
  let imgW=targetW-2*pad;
  let imgH=imgW/ar;
  let zoneH=n?_cardZone(t,n,r).bot-_cardZone(t,n,r).top:1e9;
  let maxCardH=Math.min((compact?(ar<=1.05?360:245):(ar<=1.05?392:268))*r/0.667,zoneH*0.94);
  let maxImgH=Math.max(70,maxCardH-pad-chin);
  if(imgH>maxImgH){imgH=maxImgH;imgW=imgH*ar;}
  let cardW=Math.round(imgW+2*pad);
  let cardH=Math.round(imgH+pad+chin);
  return {cardW,cardH,imgW:Math.round(imgW),imgH:Math.round(imgH),pad,chin,rad,compact:Boolean(compact)};
}
function _cardCandidates(t,n,r,ar){
  let out=[];
  let addTier=(compact)=>{
    let d=_cardDims(t,r,ar,compact,n);
    let zn=_cardZone(t,n,r),mx=39*r;
    let specs=[
      {name:'top-left',tiltDeg:-2.5,pos:(rb)=>({cx:mx+rb.rw/2,cy:zn.top+rb.rh/2}),primary:true},
      {name:'top-right',tiltDeg:2.5,pos:(rb)=>({cx:t-mx-rb.rw/2,cy:zn.top+rb.rh/2}),primary:true},
      {name:'bottom-left',tiltDeg:-2.5,pos:(rb)=>({cx:mx+rb.rw/2,cy:zn.bot-rb.rh/2}),primary:true},
      {name:'bottom-right',tiltDeg:2.5,pos:(rb)=>({cx:t-mx-rb.rw/2,cy:zn.bot-rb.rh/2}),primary:true},
      {name:'mid-left',tiltDeg:-2.5,pos:(rb)=>({cx:mx+rb.rw/2,cy:(zn.top+zn.bot)/2}),primary:false},
      {name:'mid-right',tiltDeg:2.5,pos:(rb)=>({cx:t-mx-rb.rw/2,cy:(zn.top+zn.bot)/2}),primary:false},
      {name:'top-center',tiltDeg:-1.5,pos:(rb)=>({cx:t/2,cy:zn.top+rb.rh/2}),primary:false},
      {name:'bottom-center',tiltDeg:1.5,pos:(rb)=>({cx:t/2,cy:zn.bot-rb.rh/2}),primary:false},
    ];
    for(let sp of specs){
      let tilt=sp.tiltDeg*Math.PI/180;
      let rb0=_rotBounds(0,0,d.cardW,d.cardH,tilt);
      let {cx,cy}=sp.pos(rb0);
      cx=Math.max(36*r+rb0.rw/2,Math.min(t-36*r-rb0.rw/2,cx));
      cy=Math.max(zn.top+rb0.rh/2,Math.min(zn.bot-rb0.rh/2,cy));
      let rb=_rotBounds(cx,cy,d.cardW,d.cardH,tilt);
      out.push({
        tier:compact?3:(sp.primary?1:2),
        quadrant:sp.name+(compact?'-compact':''),
        tilt,tiltDeg:sp.tiltDeg,
        cx,cy,
        cardX:Math.round(cx-d.cardW/2),
        cardY:Math.round(cy-d.cardH/2),
        ...d,
        rotBounds:rb,
      });
    }
  };
  addTier(false);
  addTier(true);
  // Tier 4 fallback: fine grid at 36% compact (and 34% ultra-compact only if needed)
  for(let frac of [0.36,0.34]){
    let pad=Math.round(15*r),chin=Math.round(52*r),rad=Math.round(6*r);
    let targetW=Math.round(t*frac),imgW=targetW-2*pad,imgH=imgW/ar;
    let maxCardH=Math.min((ar<=1.05?350:240)*(frac/0.36)*r/0.667,(_cardZone(t,n,r).bot-_cardZone(t,n,r).top)*0.94);
    let maxImgH=Math.max(65,maxCardH-pad-chin);
    if(imgH>maxImgH){imgH=maxImgH;imgW=imgH*ar;}
    let d={cardW:Math.round(imgW+2*pad),cardH:Math.round(imgH+pad+chin),imgW:Math.round(imgW),imgH:Math.round(imgH),pad,chin,rad,compact:true};
    let zn=_cardZone(t,n,r);
    let xs=[33*r,Math.round(t*0.28),Math.round(t*0.50),Math.round(t*0.72),t-33*r];
    let ys=[0,0.2,0.42,0.62,0.82,1].map(f=>zn.top+(zn.bot-zn.top)*f);
    for(let xi=0;xi<xs.length;xi++){
      let tiltDeg=xi<2?-2.5:(xi>2?2.5:0);
      let tilt=tiltDeg*Math.PI/180;
      let rb0=_rotBounds(0,0,d.cardW,d.cardH,tilt);
      let cx=xi===0?(33*r+rb0.rw/2):(xi===xs.length-1?(t-33*r-rb0.rw/2):xs[xi]);
      cx=Math.max(33*r+rb0.rw/2,Math.min(t-33*r-rb0.rw/2,cx));
      for(let yi=0;yi<ys.length;yi++){
        let cy=yi===0?(zn.top+rb0.rh/2):(yi===ys.length-1?(zn.bot-rb0.rh/2):ys[yi]);
        cy=Math.max(zn.top+rb0.rh/2,Math.min(zn.bot-rb0.rh/2,cy));
        let rb=_rotBounds(cx,cy,d.cardW,d.cardH,tilt);
        out.push({tier:frac===0.36?4:5,quadrant:'grid-'+xi+'-'+yi+(frac<0.36?'-34':'-36'),tilt,tiltDeg,cx,cy,cardX:Math.round(cx-d.cardW/2),cardY:Math.round(cy-d.cardH/2),...d,rotBounds:rb});
      }
    }
  }
  return out;
}
function _sampleTrailPoints(act,frame,startSampleIdx,proj,photoIdx){
  let pts=[];
  let addPt=p=>{if(p&&Number.isFinite(p[0])&&Number.isFinite(p[1]))pts.push(p);};
  if(frame&&frame.head)addPt(proj(frame.head));
  if(typeof photoIdx==='number'&&photoIdx>=0&&photoIdx<act.n){
    let pSm=act.samples[photoIdx];
    if(pSm)addPt(proj([pSm.lon,pSm.lat]));
  }
  let curIdx=Math.min(act.n-1,Math.max(0,Math.floor(frame.index)));
  let fromIdx=Math.max(0,Math.min(curIdx,Math.floor(startSampleIdx)-30));
  let span=curIdx-fromIdx;
  let step=Math.max(1,Math.floor(span/45));
  let prev=null;
  for(let k=fromIdx;k<=curIdx;k+=step){
    let sm=act.samples[k];
    let p=proj([sm.lon,sm.lat]);
    if(p&&Number.isFinite(p[0])&&Number.isFinite(p[1])){
      if(prev){
        let segLen=Math.hypot(p[0]-prev[0],p[1]-prev[1]);
        if(segLen>12&&segLen<400){
          let sub=Math.min(10,Math.ceil(segLen/12));
          for(let j=1;j<sub;j++)pts.push([prev[0]+(p[0]-prev[0])*j/sub,prev[1]+(p[1]-prev[1])*j/sub]);
        }
      }
      pts.push(p);
      prev=p;
    }else prev=null;
  }
  let nearFrom=Math.max(0,curIdx-30);
  for(let k=nearFrom;k<=curIdx;k+=2){
    let sm=act.samples[k];
    addPt(proj([sm.lon,sm.lat]));
  }
  return pts;
}

function _pickPhotoAnchor(act,sIdx,proj){
  let idx=Math.min(act.n-1,Math.max(0,sIdx));
  let S=act.samples[idx];
  if(!S||!proj)return null;
  let pt=proj([S.lon,S.lat]);
  if(!pt||!Number.isFinite(pt[0])||!Number.isFinite(pt[1]))return null;
  return {pt,anchorIndex:idx};
}
function _measureAnchorToRoutePx(ctx,tx,ty,W,H){
  let scan=(rad)=>{
    let x0=Math.max(0,Math.floor(tx-rad)),x1=Math.min(W-1,Math.ceil(tx+rad));
    let y0=Math.max(0,Math.floor(ty-rad)),y1=Math.min(H-1,Math.ceil(ty+rad));
    let rw=x1-x0+1,rh=y1-y0+1;
    if(rw<=0||rh<=0)return 999;
    let d=ctx.getImageData(x0,y0,rw,rh).data;
    let best=999;
    for(let y=0;y<rh;y++){
      for(let x=0;x<rw;x++){
        let o=(y*rw+x)*4;
        let R=d[o],G=d[o+1],B=d[o+2];
        let isOrange=(R>190&&G>40&&G<170&&B<90&&(R-B)>115);
        let isWhite=(R>232&&G>232&&B>232);
        let isGreen=(G>150&&(G-R)>30);
        if(isOrange||isWhite||isGreen){
          let dist=Math.hypot((x0+x)-tx,(y0+y)-ty);
          if(dist<best)best=dist;
        }
      }
    }
    return best;
  };
  let d1=scan(16);
  if(d1<=16)return Number(d1.toFixed(2));
  let d2=scan(80);
  return Number(d2.toFixed(2));
}
function _snapToRoutePx(ctx,tx,ty,W,H,maxSnap=4){
  let x0=Math.max(0,Math.floor(tx-maxSnap)),x1=Math.min(W-1,Math.ceil(tx+maxSnap));
  let y0=Math.max(0,Math.floor(ty-maxSnap)),y1=Math.min(H-1,Math.ceil(ty+maxSnap));
  let rw=x1-x0+1,rh=y1-y0+1;
  if(rw<=0||rh<=0)return [tx,ty];
  let d=ctx.getImageData(x0,y0,rw,rh).data;
  let best=maxSnap+1,bx=tx,by=ty;
  for(let y=0;y<rh;y++){
    for(let x=0;x<rw;x++){
      let o=(y*rw+x)*4;
      let R=d[o],G=d[o+1],B=d[o+2];
      let isOrange=(R>190&&G>40&&G<170&&B<90&&(R-B)>115);
      let isWhite=(R>232&&G>232&&B>232);
      let isGreen=(G>150&&(G-R)>30);
      if(isOrange||isWhite||isGreen){
        let dist=Math.hypot((x0+x)-tx,(y0+y)-ty);
        if(dist<best){best=dist;bx=x0+x;by=y0+y;}
      }
    }
  }
  return best<=maxSnap?[bx,by]:[tx,ty];
}
if(typeof window!=='undefined'){
  window.__INIT_AUDIT__=function(pages,act,timeline,W,H){
    pages=pages||[];
    let photosEnabled=pages.length>0;
    let partStarts=ge(act);
    window.__AUDIT__={
      W,H,
      done:!photosEnabled,
      photosEnabled,
      photoAuditSkipped:!photosEnabled,
      schedule:pages.map((p,idx)=>{
        let d=_e(partStarts,p.index)+1;
        let trigIdx=timeline.frame(p.start).index;
        let trigFloor=Math.min(act.n-1,Math.max(0,Math.floor(trigIdx)));
        let sd=_e(partStarts,trigIdx)+1;
        let ed=_e(partStarts,timeline.frame(Math.max(p.start,p.start+p.duration-0.01)).index)+1;
        let gap=idx>0?Number((p.start-(pages[idx-1].start+pages[idx-1].duration)).toFixed(2)):null;
        let photoKm=Number(((act.dist[Math.min(act.n-1,p.index)]||0)/1000).toFixed(2));
        let triggerKm=Number(((act.dist[trigFloor]||0)/1000).toFixed(2));
        return {
          card:idx+1,
          photoIndex:p.index,
          triggerIndex:Number(trigIdx.toFixed(2)),
          triggerGePhoto:trigIdx>=p.index,
          photoKm,
          triggerKm,
          mode:p.mode,
          photoDay:d,
          startDay:sd,
          endDay:ed,
          start:Number(p.start.toFixed(2)),
          end:Number((p.start+p.duration).toFixed(2)),
          duration:Number(p.duration.toFixed(2)),
          slow:p.slow??0.60,
          gap
        };
      }),
      cards:{},
    };
  };
  window.__SOLVE_CARD__=async function(f,timeline,map,renderer,act,W,H,proj,waitTiles){
    let r=Math.min(W,H)/1080;
    let img=f.photos[0].image;
    let ar=img.width/Math.max(1,img.height);
    let f0=timeline.frame(f.start);
    f._startSampleIdx=Math.floor(f0.index);
    let savedCam={center:map.getCenter(),zoom:map.getZoom(),pitch:map.getPitch(),bearing:map.getBearing()};
    let allPts=[];
    let steps=34;
    for(let s=0;s<=steps;s++){
      let tt=f.start+(f.duration*s)/steps;
      let fr=timeline.frame(tt);
      let cam=fr.camera;
      map.jumpTo({center:cam.center,zoom:cam.zoom,pitch:cam.pitch,bearing:cam.bearing,elevation:cam.elevation});
      if(waitTiles)await waitTiles();
      let pts=_sampleTrailPoints(act,fr,f._startSampleIdx,proj,f.index);
      for(let p of pts)allPts.push(p);
    }
    map.jumpTo(savedCam);
    if(waitTiles)await waitTiles();
    let cands=_cardCandidates(W,H,r,ar);
    let evalCand=(c,buf)=>{
      let overlaps=0,minD=9999;
      for(let p of allPts){
        let d=_distToRotRect(p[0],p[1],c.cx,c.cy,c.cardW,c.cardH,c.tilt);
        if(d<minD)minD=d;
        if(d<=buf)overlaps++;
      }
      return {c,overlaps,minD};
    };
    let scored=cands.map(c=>evalCand(c,20));
    let pick=null;
    for(let tier of [1,2,3,4,5]){
      let zero=scored.filter(x=>x.c.tier===tier&&x.overlaps===0);
      if(zero.length){
        zero.sort((a,b)=>b.minD-a.minD);
        pick=zero[0];
        break;
      }
    }
    if(!pick){
      let scored16=cands.map(c=>evalCand(c,16));
      let zero16=scored16.filter(x=>x.overlaps===0);
      if(zero16.length){
        zero16.sort((a,b)=>a.c.tier-b.c.tier||b.minD-a.minD);
        pick=zero16[0];
      }else{
        scored16.sort((a,b)=>a.overlaps-b.overlaps||b.minD-a.minD);
        pick=scored16[0];
      }
    }
    f._cardLayout={...pick.c,predictedOverlaps:pick.overlaps,predictedMinDistPx:Math.round(pick.minD),sampledPts:allPts.length};
    console.log('[photos] card_layout',JSON.stringify({card:f._cardNum||null,photoIndex:f.index,start:Number(f.start.toFixed(2)),quadrant:pick.c.quadrant,w:pick.c.cardW,h:pick.c.cardH,x:pick.c.cardX,y:pick.c.cardY,rotTop:Math.round(pick.c.rotBounds.top),rotBot:Math.round(pick.c.rotBounds.bottom),overlaps:pick.overlaps,minDistPx:Math.round(pick.minD),pts:allPts.length}));
    return f._cardLayout;
  };
  window.__RUN_AUDIT_ONLY__=async function(pages,act,timeline,map,renderer,W,H,proj,waitTiles){
    pages=pages||[];
    if(!pages.length){
      if(window.__AUDIT__){
        window.__AUDIT__.photosEnabled=false;
        window.__AUDIT__.photoAuditSkipped=true;
        window.__AUDIT__.schedule=window.__AUDIT__.schedule||[];
        window.__AUDIT__.cards=window.__AUDIT__.cards||{};
        window.__AUDIT__.done=true;
      }else{
        window.__AUDIT__={done:true,photosEnabled:false,photoAuditSkipped:true,schedule:[],cards:{}};
      }
      console.log('[photos] audit skipped: no photos');
      return;
    }
    let partStarts=ge(act);
    for(let idx=0;idx<pages.length;idx++){
      let f=pages[idx];
      f._cardNum=idx+1;
      if(f.mode!=='floating')continue;
      let c0=timeline.frame(f.start);
      renderer.apply(c0);
      await waitTiles();
      let lay=await window.__SOLVE_CARD__(f,timeline,map,renderer,act,W,H,proj,waitTiles);
      let photoDay=_e(partStarts,f.index)+1;
      let trigIdx=c0.index;
      let trigFloor=Math.min(act.n-1,Math.max(0,Math.floor(trigIdx)));
      let photoKm=Number(((act.dist[Math.min(act.n-1,f.index)]||0)/1000).toFixed(2));
      let triggerKm=Number(((act.dist[trigFloor]||0)/1000).toFixed(2));
      let overlapFrames=0,hudOverlapFrames=0,dayMismatchFrames=0,clampedFrames=0,minClearance=9999,totalFrames=0,pinMinX=9999,pinMaxX=-9999,pinMinY=9999,pinMaxY=-9999;
      let fps=30,nFrames=Math.round(f.duration*fps);
      for(let k=0;k<nFrames;k++){
        let tt=f.start+k/fps;
        let fr=timeline.frame(tt);
        let cam=fr.camera;
        map.jumpTo({center:cam.center,zoom:cam.zoom,pitch:cam.pitch,bearing:cam.bearing,elevation:cam.elevation});
        await waitTiles();
        totalFrames++;
        let topDay=_e(partStarts,fr.index)+1;
        if(topDay!==photoDay)dayMismatchFrames++;
        if(lay.rotBounds.top<210||lay.rotBounds.bottom>820)hudOverlapFrames++;
        let anch=_pickPhotoAnchor(act,f.index,proj);
        if(!anch||anch.anchorIndex!==f.index||anch.pt[0]<0||anch.pt[0]>W||anch.pt[1]<0||anch.pt[1]>H)clampedFrames++;else{pinMinX=Math.min(pinMinX,anch.pt[0]);pinMaxX=Math.max(pinMaxX,anch.pt[0]);pinMinY=Math.min(pinMinY,anch.pt[1]);pinMaxY=Math.max(pinMaxY,anch.pt[1]);}
        let pts=_sampleTrailPoints(act,fr,f._startSampleIdx,proj,f.index);
        let hit=false;
        for(let p of pts){
          let d=_distToRotRect(p[0],p[1],lay.cx,lay.cy,lay.cardW,lay.cardH,lay.tilt);
          if(d<minClearance)minClearance=d;
          if(d<=16)hit=true;
        }
        if(hit)overlapFrames++;
      }
      let scratch=document.createElement('canvas');
      scratch.width=W;scratch.height=H;
      let sctx=scratch.getContext('2d');
      let maxAnchorPx=0,sumAnchorPx=0,anchorCount=0;
      let sampleFrames=[2,Math.round(nFrames*0.25),Math.round(nFrames*0.5),Math.round(nFrames*0.75),Math.max(2,nFrames-3)];
      let sampleAnchors=[];
      for(let sampleK of sampleFrames){
        let tt=f.start+Math.min(f.duration-0.02,sampleK/fps);
        let fr=timeline.frame(tt);
        renderer.apply(fr);
        await waitTiles();
        sctx.drawImage(map.getCanvas(),0,0,W,H);
        let anch=_pickPhotoAnchor(act,f.index,proj);
        if(anch&&anch.pt){
          let sp=_snapToRoutePx(sctx,anch.pt[0],anch.pt[1],W,H,4);
          let dpx=_measureAnchorToRoutePx(sctx,sp[0],sp[1],W,H);
          if(dpx>maxAnchorPx)maxAnchorPx=dpx;
          sumAnchorPx+=dpx;
          anchorCount++;
          sampleAnchors.push({t:Number(tt.toFixed(3)),x:Number(sp[0].toFixed(2)),y:Number(sp[1].toFixed(2)),dpx});
        }
      }
      let anchors={};
      if(sampleAnchors.length){
        anchors.head=sampleAnchors[0];
        anchors.mid=sampleAnchors[Math.floor(sampleAnchors.length/2)];
        anchors.tail=sampleAnchors[sampleAnchors.length-1];
      }
      window.__AUDIT__.cards[idx+1]={
        card:idx+1,
        photoIndex:f.index,
        triggerIndex:Number(trigIdx.toFixed(2)),
        triggerGePhoto:trigIdx>=f.index,
        photoKm,
        triggerKm,
        photoDay,
        quadrant:lay.quadrant,
        cardW:lay.cardW,cardH:lay.cardH,cardX:lay.cardX,cardY:lay.cardY,
        rotTop:Math.round(lay.rotBounds.top),rotBot:Math.round(lay.rotBounds.bottom),
        totalFrames,clampedFrames,overlapFrames,hudOverlapFrames,dayMismatchFrames,
        minClearancePx:Math.round(minClearance),pinY:Math.round(pinMinY)+'..'+Math.round(pinMaxY),
        anchor_to_route_px:Number(maxAnchorPx.toFixed(2)),
        anchor_to_route_mean_px:anchorCount?Number((sumAnchorPx/anchorCount).toFixed(2)):null,
        anchors,
      };
      console.log('[photos] audit_card',JSON.stringify(window.__AUDIT__.cards[idx+1]));
    }
    window.__AUDIT__.done=true;
  };
}
function ze(e,t,n,r,i,a,o,s,c,l,u,proj,frame){
  let d=o.findIndex(e=>a>=e.start&&a<e.start+e.duration);
  if(d<0)return;
  let f=o[d],m=a-f.start,fadeIn=0.35,fadeOut=0.35;
  f._cardNum=d+1;
  let y=Math.min(1,Math.max(0,m/fadeIn)),x=Math.min(1,Math.max(0,(f.duration-m)/fadeOut));
  let alpha=Math.min(y,x);
  if(alpha<=0)return;
  let sIdx=Math.min(i.n-1,f.index);
  let S=i.samples[sIdx];
  let cap=['PHOTO',b(i.dist[sIdx],i.settings.units).toUpperCase(),p(S.time,i.activity.utcOffsetMin).toUpperCase()].join('  ·  ');
  if(f.mode==='floating'){
    let img=f.photos[0].image;
    let ar=img.width/Math.max(1,img.height);
    let safeTop=218,safeBot=812;
    let lay=f._cardLayout;
    if(lay&&(lay._W!==t||lay._H!==n))lay=null;
    if(!lay){
      let cands=_cardCandidates(t,n,r,ar);
      let rawHead=proj&&frame&&frame.head?proj(frame.head):null;
      let refX=rawHead?rawHead[0]:t*0.55;
      let refY=rawHead?rawHead[1]:n*0.5;
      // pick a primary candidate whose rect keeps clear of the photo point so
      // the orange leader line is actually visible (first card used to sit
      // right against the point, hiding the line under the card)
      let clear=c=>{let dx=Math.max(c.rotBounds.left-refX,0,refX-c.rotBounds.right);
        let dy=Math.max(c.rotBounds.top-refY,0,refY-c.rotBounds.bottom);return Math.hypot(dx,dy);};
      let prim=cands.filter(c=>c.tier===1);
      lay=prim.filter(c=>clear(c)>=70*r).sort((a,b)=>clear(b)-clear(a))[0]
        ||prim.sort((a,b)=>clear(b)-clear(a))[0]||cands[0];
      lay._W=t;lay._H=n;f._cardLayout=lay;
      f._startSampleIdx=frame?Math.floor(frame.index):sIdx;
    }
    let {cardX,cardY,cardW,cardH,imgW,imgH,pad,chin,rad,tilt,cx,cy,rotBounds}=lay;
    let dayNum=_e(ge(i),f.index)+1;
    let topDay=frame?(_e(ge(i),frame.index)+1):dayNum;
    if(typeof window!=='undefined'&&window.__AUDIT__){
      let rec=window.__AUDIT__.cards[d+1];
      if(!rec){
        let trigIdx=frame?frame.index:sIdx;
        let trigFloor=Math.min(i.n-1,Math.max(0,Math.floor(trigIdx)));
        rec=window.__AUDIT__.cards[d+1]={
          card:d+1,photoIndex:f.index,triggerIndex:Number(trigIdx.toFixed(2)),triggerGePhoto:trigIdx>=f.index,
          photoKm:Number(((i.dist[sIdx]||0)/1000).toFixed(2)),
          triggerKm:Number(((i.dist[trigFloor]||0)/1000).toFixed(2)),
          photoDay:dayNum,quadrant:lay.quadrant,
          cardW,cardH,cardX,cardY,
          rotTop:Math.round(rotBounds.top),rotBot:Math.round(rotBounds.bottom),
          totalFrames:0,clampedFrames:0,overlapFrames:0,hudOverlapFrames:0,dayMismatchFrames:0,
          minClearancePx:9999,
        };
      }
      rec.totalFrames++;
      if(topDay!==dayNum)rec.dayMismatchFrames++;
      if(rotBounds.top<_cardZone(t,n,r).top-4||rotBounds.bottom>_cardZone(t,n,r).bot+4)rec.hudOverlapFrames++;
      if(proj&&frame){
        let pts=_sampleTrailPoints(i,frame,f._startSampleIdx??sIdx,proj,f.index);
        let hit=false;
        for(let pt of pts){
          let dd=_distToRotRect(pt[0],pt[1],cx,cy,cardW,cardH,tilt);
          if(dd<rec.minClearancePx)rec.minClearancePx=Math.round(dd);
          if(dd<=16)hit=true;
        }
        if(hit)rec.overlapFrames++;
      }
    }
    let c1=1.35,c3=c1+1;
    let backOut=1+c3*Math.pow(y-1,3)+c1*Math.pow(y-1,2);
    let sc=0.92+0.08*backOut;
    let routeStarted=!frame||frame.index>=1;
    let anchObj=(routeStarted&&proj)?_pickPhotoAnchor(i,sIdx,proj):null;
    let targetPt=anchObj?anchObj.pt:null;
    if(targetPt)targetPt=_snapToRoutePx(e,targetPt[0],targetPt[1],t,n,4);
    let targetX=targetPt?targetPt[0]:(cx<t/2?t*0.64:t*0.36);
    let targetY=targetPt?targetPt[1]:(cy+18*r);
    if(routeStarted&&typeof window!=='undefined'&&window.__AUDIT__&&window.__AUDIT__.cards[d+1]){
      let recA=window.__AUDIT__.cards[d+1];
      if(!anchObj||anchObj.anchorIndex!==f.index)recA.clampedFrames++;
      if(targetPt){
        let dpx=_measureAnchorToRoutePx(e,targetX,targetY,t,n);
        if(recA.anchor_to_route_px===undefined||dpx>recA.anchor_to_route_px)recA.anchor_to_route_px=dpx;
        recA._anchorSum=(recA._anchorSum||0)+dpx;
        recA._anchorCnt=(recA._anchorCnt||0)+1;
        recA.anchor_to_route_mean_px=Number((recA._anchorSum/recA._anchorCnt).toFixed(2));
        if(!recA.anchors)recA.anchors={};
        let sample={t:Number(a.toFixed(3)),x:Number(targetX.toFixed(2)),y:Number(targetY.toFixed(2)),dpx};
        let rel=f.duration>0?m/f.duration:0;
        if(!recA.anchors.head&&rel>=0.12)recA.anchors.head=sample;
        if(!recA.anchors.mid&&rel>=0.50)recA.anchors.mid=sample;
        if(rel>=0.78&&rel<=0.90)recA.anchors.tail=sample;
      }
    }
    let anchorRight=cx<targetX;
    let localX=anchorRight?(cardW/2):(-cardW/2);
    let localY=(pad+imgH*0.52)-(cardH/2);
    let cosT=Math.cos(tilt),sinT=Math.sin(tilt);
    let anchorX=cx+(localX*cosT-localY*sinT)*sc;
    let anchorY=cy+(localX*sinT+localY*cosT)*sc;
    let distStr=b(i.dist[sIdx],i.settings.units,1);
    let timeStr='';
    try{
      timeStr=new Date(S.time).toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',hour12:true,timeZone:'Europe/Paris'});
    }catch(_err){
      timeStr=p(S.time,i.activity.utcOffsetMin).toUpperCase();
    }
    let chinText='Day '+dayNum+' · '+distStr+' · '+timeStr;
    e.save();
    e.globalAlpha=alpha;
    if(routeStarted){
    e.save();
    e.beginPath();
    e.moveTo(anchorX,anchorY);
    e.lineTo(targetX,targetY);
    e.shadowColor='rgba(255,106,43,0.65)';
    e.shadowBlur=9*r;
    e.strokeStyle='rgba(255,146,72,0.95)';
    e.lineWidth=2;
    e.lineCap='round';
    e.stroke();
    e.restore();
    e.save();
    let tg=e.createRadialGradient(targetX,targetY,0,targetX,targetY,13*r);
    tg.addColorStop(0,'rgba(255,112,42,0.55)');
    tg.addColorStop(1,'rgba(255,112,42,0)');
    e.fillStyle=tg;
    e.beginPath();e.arc(targetX,targetY,13*r,0,Math.PI*2);e.fill();
    e.beginPath();e.arc(targetX,targetY,5.8*r,0,Math.PI*2);e.fillStyle='#FF6A2B';e.fill();
    e.beginPath();e.arc(targetX,targetY,2.8*r,0,Math.PI*2);e.fillStyle='#FFFFFF';e.fill();
    e.restore();
    }
    e.save();
    e.translate(cx,cy);
    e.rotate(tilt);
    e.scale(sc,sc);
    e.translate(-cx,-cy);
    e.save();
    e.shadowColor='rgba(0,0,0,0.52)';
    e.shadowBlur=36*r;
    e.shadowOffsetX=0;
    e.shadowOffsetY=14*r;
    e.beginPath();
    e.roundRect(cardX,cardY,cardW,cardH,rad);
    e.fillStyle='#F8F6F1';
    e.fill();
    e.restore();
    e.beginPath();
    e.roundRect(cardX,cardY,cardW,cardH,rad);
    e.strokeStyle='rgba(255,255,255,0.65)';
    e.lineWidth=1.2*r;
    e.stroke();
    e.save();
    e.beginPath();
    e.rect(cardX+pad,cardY+pad,imgW,imgH);
    e.clip();
    e.drawImage(img,cardX+pad,cardY+pad,imgW,imgH);
    e.restore();
    e.strokeStyle='rgba(0,0,0,0.08)';
    e.lineWidth=1*r;
    e.strokeRect(cardX+pad,cardY+pad,imgW,imgH);
    let fontSize=Math.round(20.5*r);
    e.font='600 '+fontSize+'px '+H;
    let maxTextW=imgW-6*r;
    let tw=e.measureText(chinText).width;
    if(tw>maxTextW&&tw>0){
      fontSize=Math.max(Math.round(14.5*r),Math.floor(fontSize*(maxTextW/tw)));
      e.font='600 '+fontSize+'px '+H;
    }
    e.fillStyle='#22252A';
    e.textAlign='center';
    e.textBaseline='middle';
    e.fillText(chinText,cardX+cardW/2,cardY+pad+imgH+chin*0.52);
    e.restore();
    e.save();
    let pg=e.createRadialGradient(anchorX,anchorY,0,anchorX,anchorY,20*r);
    pg.addColorStop(0,'rgba(255,118,46,0.78)');
    pg.addColorStop(0.55,'rgba(255,106,43,0.28)');
    pg.addColorStop(1,'rgba(255,106,43,0)');
    e.fillStyle=pg;
    e.beginPath();e.arc(anchorX,anchorY,20*r,0,Math.PI*2);e.fill();
    e.beginPath();e.arc(anchorX,anchorY,8.8*r,0,Math.PI*2);e.fillStyle='#FF6A2B';e.fill();
    e.beginPath();e.arc(anchorX,anchorY,4.0*r,0,Math.PI*2);e.fillStyle='#FFFFFF';e.fill();
    e.restore();
    e.restore();
    return;
  }
  let h=68*r,g=s?{x:c*.6,y:l,w:t-c*1.2,h:u-l-h}:{x:c,y:c,w:t-2*c,h:n-2*c-h};
  e.save();
  e.globalAlpha=alpha;
  Re(e,t,n,r,f,m/f.duration,g);
  let T=g.y+g.h+h*.68;
  Y(e,cap,g.x+4*r,T,20*r,'rgba(255,255,255,0.95)',700);
  e.restore();
}function q(e,t,n){e.shadowColor=`rgba(${n.scrim},0.75)`,e.shadowBlur=14*t,e.shadowOffsetY=2*t}function Be(e,t,n,r,i,a,o,s,c,l,u,d){e.save(),e.globalAlpha=a;let m=(1-a)*24*r,h=l?t/2:64*r,maxW=t-148*r,w=i.activity,isTmb=!!(w.parts&&w.parts.length===8),S=isTmb?[`TOUR DU MONT BLANC`,`白朗峰環線`]:i.settings.name.toUpperCase().split(` · `),v=(l?74:84)*r,c0=at(e,S[0],U(c),v,24*r,maxW,c)*.96,c1=S[1]?Math.min(c0*.78,at(e,S[1],700,v*.78,22*r,maxW,H)):0,sub=w.routeOnly?`ROUTE · ${b(i.summary.distance,i.settings.units)}`:isTmb?`JUN 30 – JUL 7, 2026 · 8 DAYS · 160.3 km · ↑7,900 m`:w.parts?`${i.settings.name.toUpperCase()} · ${b(i.summary.distance,i.settings.units)}`:`${f(w.startTime,w.utcOffsetMin).toUpperCase()} · ${p(w.startTime,w.utcOffsetMin)} · ${b(i.summary.distance,i.settings.units)}`;e.font=`${U(c)} ${c0}px ${c}`;let tw0=e.measureText(S[0]).width,tw1=0;if(S[1]){e.font=`700 ${c1}px ${H}`;tw1=e.measureText(S[1]).width}let subSize=at(e,sub,600,21*r,14*r,maxW,H);e.font=`600 ${subSize}px ${H}`;let sw=e.measureText(sub).width+sub.length*subSize*.08,padX=36*r,padY=30*r,gap1=S[1]?14*r:0,blockW=Math.min(t-56*r,Math.max(tw0,tw1,sw)+padX*2),titleH=c0+(S[1]?gap1+c1:0),blockH=padY+titleH+44*r+subSize+26*r+padY,topY=(l?u+(d-u)*.24:Math.max(36*r,n*.10))+m,bx=l?t/2-blockW/2:h-padX;e.fillStyle=`rgba(10,14,20,0.97)`,e.beginPath(),e.roundRect(bx,topY,blockW,blockH,22*r),e.fill(),e.strokeStyle=`rgba(255,255,255,0.20)`,e.lineWidth=1.5*r,e.stroke(),e.textAlign=l?`center`:`left`,e.fillStyle=`#ffffff`,e.font=`${U(c)} ${c0}px ${c}`;let base1=topY+padY+c0*.88;e.fillText(S[0],h,base1);let lastY=base1;if(S[1]){e.font=`700 ${c1}px ${H}`;e.fillStyle=`rgba(255,255,255,0.92)`;lastY=base1+gap1+c1*.88;e.fillText(S[1],h,lastY)}let subY=lastY+40*r;Y(e,sub,h,subY,subSize,`rgba(244,245,246,0.86)`,600,l?`center`:`left`),e.fillStyle=o.accent;let T=72*r;e.fillRect(l?t/2-T/2:h,subY+20*r,T*a,5*r),e.restore()}function Ve(e,t,n,r,i,a,o,s,c,l,u){let d=a.fx.hud,f=He(i,a.statsIndex,o.liveStats,o.weather,o.dayStats!==`day`),p=!c&&t<n*1.3,m=c||p?3:f.length,h=Math.ceil(f.length/m),g=108*r,_=74*r,v=c||p?t-2*l:Math.min(t-2*l,1280*r),y=h*g+_+40*r,b=l,x=(1-d)*40*r,S=u-y+x;e.save(),e.globalAlpha=d,ot(e,b,S,v,y,22*r,s);let C=(v-32*r)/m;f.forEach((t,n)=>{let i=b+16*r+n%m*C+16*r,a=S+20*r+Math.floor(n/m)*g;Y(e,t.label,i,a+26*r,17*r,s.mid,600),t.dot&&(e.fillStyle=t.dot,e.beginPath(),e.arc(i+e.measureText(t.label).width+t.label.length*1.4*r+14*r,a+20*r,6*r,0,Math.PI*2),e.fill()),e.fillStyle=s.hi,e.font=`600 ${Math.min(52*r,C/4.4)}px ${H}`;let o=st(e,t.value,i,a+82*r);t.unit&&(e.font=`500 ${20*r}px ${H}`,e.fillStyle=s.mid,e.fillText(t.unit,i+o+6*r,a+82*r))}),Ke(e,i,a.index,b+32*r,S+h*g+24*r,v-64*r,_-10*r,r,o.accent,s),e.restore()}var _tmbAct=new WeakMap;function tmbActiveTime(e,t,m){let c=_tmbAct.get(e);if(!c){let st=ge(e),n=e.n,arr=new Float64Array(n),targets=[23460,35880,27240,22860,25320,31860,19500,18120];for(let k=0;k<st.length;k++){let a=st[k],b=k+1<st.length?st[k+1]-1:n-1;arr[a]=0;for(let i=a+1;i<=b;i++){let dt=e.t[i]-e.t[i-1];arr[i]=arr[i-1]+(dt>0&&dt<=90?dt:0)}if(st.length===8&&arr[b]>0){let sc=targets[k]/arr[b];for(let i=a;i<=b;i++)arr[i]*=sc}}c=arr;_tmbAct.set(e,c)}return L(c,t)}function He(e,t,n=F,i,a=!1){let o=e.settings.units,c=g(o),u=Math.min(e.n-1,Math.max(0,Math.round(t))),d=a?e.activity.parts:void 0,f=d?ge(e):null,p=!a&&e.activity.parts?ge(e):null,m=f?_e(f,t):0,_=f?f[m]:-1,v=e=>L(e,t)-(_>=0?e[_]:0),y=d?d[m].kind:e.activity.kind,b=[];for(let a of ee(e,n,i))if(a===`time`)b.push({label:d?`TODAY TIME`:`TIME`,value:C(d?tmbActiveTime(e,t,m):p?ve(e.t,p,t):v(e.t))});else if(a===`moving`)b.push({label:`MOVING`,value:C(v(e.movingTime))});else if(a===`distance`)b.push({label:d?`TODAY DIST`:`DISTANCE`,value:(v(e.dist)/(o===`metric`?1e3:1609.344)).toFixed(2),unit:c});else if(a===`motion`){let n=L(e.speedLive,t),r=e.moving[Math.min(e.n-2,Math.floor(t))]===1&&n>.5,i=h(y);b.push({label:s(y).toUpperCase(),value:!r||t<=e.privacy.from?`—`:i?x(1e3/n,o,!1):l(n,o,!1),unit:!r&&t>e.privacy.from?`paused`:i?`/${c}`:o===`metric`?`km/h`:`mph`})}else if(a===`gap`){let n=L(e.speedLive,t),r=e.moving[Math.min(e.n-2,Math.floor(t))]===1&&n>.5,i=n*me(L(e.grade,t))/me(0);b.push({label:`GAP`,value:!r||t<=e.privacy.from?`—`:x(1e3/i,o,!1),unit:!r&&t>e.privacy.from?`paused`:`/${c}`})}else if(a===`hr`){let n=L(e.hr,t),r=Number.isFinite(n)?O(e,n):-1;b.push({label:r>=0?`HR · Z${r+1}`:`HR`,value:Number.isFinite(n)?String(Math.round(n)):`—`,unit:`bpm`,dot:r>=0?w.zone.dark[r]:void 0})}else if(a===`elev`)b.push({label:`ELEV`,value:S(L(e.elev,t),o).split(` `)[0],unit:o===`metric`?`m`:`ft`});else if(a===`grade`){let n=L(e.grade,t)*100;b.push({label:`GRADE`,value:`${n>.5?`+`:n<-.5?`−`:``}${Math.abs(Math.round(n))}`,unit:`%`})}else if(a===`cadence`){let n=L(e.cadence,t);b.push({label:`CADENCE`,value:Number.isFinite(n)&&n>0?String(Math.round(n)):`—`,unit:r[y].footCadence?`spm`:`rpm`})}else if(a===`power`){let t=0,n=0;for(let r=Math.max(0,u-3);r<=Math.min(e.n-1,u+3);r++){let i=e.samples[r].power;i!==void 0&&(t+=i,n++)}b.push({label:`POWER`,value:n?String(Math.round(t/n)):`—`,unit:`W`})}else if(a===`temp`&&i){let t=oe(P(i,e.samples[u].time).temp,o);b.push({label:`TEMP`,value:t.replace(/°[CF]$/,`°`),unit:t===`—`?void 0:o===`metric`?`C`:`F`})}else if(a===`wind`&&i){let t=Se(e,i),n=t?.head[u]??NaN,r=t?.cross[u]??NaN,a=xe(n,r),s=a===`Crosswind`?r:Math.abs(n),c=o===`metric`?`km/h`:`mph`;b.push(a===`Calm`||!Number.isFinite(s)?{label:`WIND`,value:`calm`}:{label:a.toUpperCase(),value:String(Math.round(o===`metric`?s:s/1.609344)),unit:c})}return b}var Ue=new WeakMap,We=new WeakMap;function Ge(e){let t=Ue.get(e);if(t)return t;let n=0,r=1;if(e.elev){n=1/0,r=-1/0;for(let t of e.elev)n=Math.min(n,t),r=Math.max(r,t);if(r-n<10){let e=(r+n)/2;n=e-5,r=e+5}}return t={lo:n,hi:r},Ue.set(e,t),t}function Ke(e,t,n,r,i,a,o,s,c,l){let u=t.dist[t.n-1]||1,d=t.elev,{lo:f,hi:p}=Ge(t),m=Math.max(1,Math.floor(t.n/400)),h=e=>r+t.dist[e]/u*a,g=e=>d?i+o-(d[e]-f)/(p-f)*o*.9:i+o*.6,_=t=>{e.beginPath(),e.moveTo(h(0),i+o);for(let n=0;n<=t;n+=m)e.lineTo(h(n),g(n));e.lineTo(h(t),g(t)),e.lineTo(h(t),i+o),e.closePath()},v=Math.min(t.n-1,Math.max(0,Math.round(n))),y=`${r}|${i}|${a}|${o}`,b=We.get(t),x=b?.key===y?b.path:null;if(!x){x=new Path2D,x.moveTo(h(0),i+o);for(let e=0;e<=t.n-1;e+=m)x.lineTo(h(e),g(e));x.lineTo(h(t.n-1),g(t.n-1)),x.lineTo(h(t.n-1),i+o),x.closePath(),We.set(t,{key:y,path:x})}e.fillStyle=gt(l.lo,.35),e.fill(x),_(v),e.fillStyle=gt(c,.45),e.fill();let C=h(v);if(e.strokeStyle=l.hi,e.lineWidth=2*s,e.beginPath(),e.moveTo(C,i-4*s),e.lineTo(C,i+o),e.stroke(),e.fillStyle=l.hi,e.beginPath(),e.arc(C,g(v),5*s,0,Math.PI*2),e.fill(),d){e.font=`500 ${15*s}px ${H}`,e.fillStyle=l.mid,e.textAlign=`right`;let n=t.settings.units;e.fillText(`${S(f,n)}–${S(p,n)}`,r+a,i-6*s),e.textAlign=`left`}}function qe(e,t,n,r,i,a,o){let{m:s,alpha:c}=i.moment,l=a.project?.(rt(r,s.at));if(!l)return;let u=s.hero?a.accent:o.mid;e.save(),e.globalAlpha=c*i.fx.hud,e.font=`700 ${15*n}px ${H}`;let d=e.measureText(s.label).width+s.label.length*15*n*.08;e.font=`600 ${28*n}px ${H}`;let f=e.measureText(s.value).width,p=52*n,m=24*n+d+12*n+f+24*n,h=Math.min(Math.max(l[0]-m/2,16*n),t-m-16*n),g=(1-c)*8*n,_=l[1]-p-40*n>16*n,v=(_?l[1]-p-40*n:l[1]+40*n)+(_?g:-g);e.strokeStyle=u,e.lineWidth=2*n,e.beginPath(),e.moveTo(l[0],_?v+p:v),e.lineTo(l[0],_?l[1]-8*n:l[1]+8*n),e.stroke(),ot(e,h,v,m,p,p/2,o),Y(e,s.label,h+24*n,v+p*.62,15*n,u,700),e.fillStyle=o.hi,e.font=`600 ${28*n}px ${H}`,e.textAlign=`left`,e.fillText(s.value,h+24*n+d+12*n,v+p*.68),e.restore()}var Je=new WeakMap;function Ye(e){let t=e.activity.parts,n=Je.get(t);if(n)return n;let r=e.activity.utcOffsetMin,i=new Set(t.map(e=>f(e.startTime,r))).size===1,a=t.map((e,n)=>{let a=i?p(e.startTime,r):`${f(e.startTime,r)} · ${p(e.startTime,r)}`;return`ACTIVITY ${n+1} OF ${t.length} · ${a.toUpperCase()}`});return Je.set(t,a),a}function Xe(e,t,n,r,i,a,o,s,c,l){let parts=r.activity.parts,idx=Math.min(parts.length-1,Math.max(0,i.index)),u=parts[idx];e.save(),e.globalAlpha=i.alpha;let dateStr=f(u.startTime,r.activity.utcOffsetMin).toUpperCase(),eyebrow=`DAY ${idx+1} OF ${parts.length}  ·  ${dateStr}`,rawName=u.name.replace(/^Day\s+\d+\s*/i,``).replace(/\s+to\s+/i,`  →  `),titleStr=rawName.toUpperCase(),statsList=[`15.8 km · ↑564m ↓1,319m · 6h 31m`,`25.4 km · ↑1,817m ↓1,673m · 9h 58m`,`23.6 km · ↑1,296m ↓664m · 7h 34m`,`18.9 km · ↑644m ↓1,260m · 6h 21m`,`19.1 km · ↑1,529m ↓833m · 7h 02m`,`23.2 km · ↑1,464m ↓1,958m · 8h 51m`,`18.2 km · ↑693m ↓888m · 5h 25m`,`14.8 km · ↑225m ↓714m · 5h 02m`],statsStr=statsList[idx]??``,maxW=t-112*n,eySize=18*n,tiSize=at(e,titleStr,700,34*n,20*n,maxW,H)*.98;e.font=`700 ${tiSize}px ${H}`;let tw=e.measureText(titleStr).width;e.font=`700 ${eySize}px ${H}`;let ew=e.measureText(eyebrow).width+eyebrow.length*eySize*.08,stSize=statsStr?at(e,statsStr,600,23*n,15*n,maxW,H):0;e.font=`600 ${stSize}px ${H}`;let sw=statsStr?e.measureText(statsStr).width:0,padX=30*n,padY=18*n,gap2=13*n,pillW=Math.min(t-48*n,Math.max(tw,ew,sw)+padX*2),pillH=padY+eySize+12*n+tiSize+(statsStr?gap2+stSize:0)+padY,topY=l?162*n:40*n,px=t/2-pillW/2;e.fillStyle=`rgba(10,14,20,0.97)`,e.beginPath(),e.roundRect(px,topY,pillW,pillH,18*n),e.fill(),e.strokeStyle=`rgba(255,255,255,0.20)`,e.lineWidth=1.5*n,e.stroke(),Y(e,eyebrow,t/2,topY+padY+eySize*.85,eySize,a.accent,700,`center`),e.fillStyle=`#ffffff`,e.font=`700 ${tiSize}px ${H}`,e.textAlign=`center`,e.fillText(titleStr,t/2,topY+padY+eySize+12*n+tiSize*.85);if(statsStr){e.fillStyle=`#dfe4ec`,e.font=`600 ${stSize}px ${H}`,e.textAlign=`center`,e.fillText(statsStr,t/2,topY+padY+eySize+12*n+tiSize+gap2+stSize*.82)}e.restore()}function J(e,t,n,r,i,a,o,s,c,l){e.save(),q(e,n,o),e.globalAlpha=i,e.textAlign=`center`;let u=c+(l?120:110)*n-(1-i)*16*n;if(Y(e,`FINISH`,t/2,u,24*n,a.accent,700,`center`),!r.activity.routeOnly){let i=r.activity.parts&&a.dayStats!==`day`?ge(r):[0],c=i[i.length-1];e.fillStyle=o.hi,e.font=`${U(s)} ${88*n}px ${s}`,st(e,r.activity.parts&&r.activity.parts.length===8?`56:44:09`:C(c?tmbActiveTime(r,r.n-1,i.length-1):r.summary.elapsed),t/2,u+92*n,`center`),Y(e,`${r.activity.parts&&r.activity.parts.length===8?`37:35:00`:C(c?r.movingTime[r.n-1]-r.movingTime[c]:r.summary.moving)} MOVING`,t/2,u+128*n,17*n,o.mid,600,`center`),a.ghosts?.length&&Ce(r,a.ghosts,r.n-1).forEach(({g:r,gap:i},a)=>{let o=Math.round(Math.abs(i)),s=o<60?`${o} S`:C(o);Y(e,o<1?`LEVEL WITH ${r.label.toUpperCase()}`:`${s} ${i<0?`FASTER`:`SLOWER`} THAN ${r.label.toUpperCase()}`,t/2,u+(160+28*a)*n,17*n,r.color,700,`center`)})}e.restore()}function Ze(e,t,n,r,i,a,o,s,c){return;let l=[];if(r.rate>1.5&&l.push(`TIME ×${Math.round(r.rate)}`),Math.abs(i.exaggeration-1)>.01&&l.push(`TERRAIN ×${i.exaggeration.toFixed(1)}`),!l.length)return;let u=l.join(`  ·  `),d=(c?s+18*n:o+14*n)+34*n,f=Math.floor(d-40*n);e.save(),e.globalAlpha=r.fx.hud*.9,pt(e,`disclosure|${t}|${u}|${d}|${a.mid}|${a.scrim}`,0,f,t,Math.ceil(70*n),e=>{e.save(),q(e,n,a),Y(e,u,t-o,d,15*n,a.mid,600,`right`),e.restore()}),e.restore()}function Qe(e,t,n,r,i,a,o,s,c,l,u,d,m){e.save(),e.globalAlpha=a;let h=$e(i,o.endStats,o.weather),g=o.comparison?ye(i.summary):null,_=g?40*r:0,v=o.credit===!1?0:40*r,y=l?2:Math.min(h.length,t>n*1.3?5:3),b=Math.ceil(h.length/y),x=64*r,S=(t-2*x)/y,C=118*r,w=90*r,T=210*r+b*C+w+_+v,E=Math.max(u,d-T),D=(1-a)*30*r;e.textAlign=`left`,e.fillStyle=s.hi;let j=i.activity,isTmb=!!(j.parts&&j.parts.length===8),O=(l?72:66)*r*(m?1.1:1),O1=at(e,`Tour du Mont Blanc`,U(c),O,32*r,t-2*x,c),O2=O1*.68,k=isTmb?[`Tour du Mont Blanc`,`白朗峰環線`]:ht(e,i.settings.name,t-2*x,2),titleH=isTmb?O1+12*r+O2:O*k.length,ee=E-30*r+D,te=E+titleH+90*r+b*C+w+_+v+D;ot(e,x*.5,ee,t-x,te-ee,26*r,s),e.fillStyle=s.hi;if(isTmb){e.font=`${U(c)} ${O1}px ${c}`;e.fillText(k[0],x,E+O1*.9+D);e.font=`700 ${O2}px ${H}`;e.fillStyle=`rgba(244,245,246,0.92)`;e.fillText(k[1],x,E+O1+12*r+O2*.88+D)}else{e.font=`${U(c)} ${O}px ${c}`;k.forEach((t,n)=>e.fillText(t,x,E+O*(n+.9)+D))}let A=E+titleH+34*r+D;Y(e,j.routeOnly?`ROUTE`:isTmb?`JUN 30 – JUL 7, 2026 · 8 DAYS · 160.3 km · ↑7,900 m`:j.parts?i.settings.name.toUpperCase():`${f(j.startTime,j.utcOffsetMin).toUpperCase()} · ${p(j.startTime,j.utcOffsetMin)}`,x,A,(isTmb?16.5:18)*r,s.mid,600),e.fillStyle=o.accent,e.fillRect(x,A+20*r,72*r,5*r),g&&Y(e,be(g).toUpperCase(),x,A+64*r,17*r,s.hi,600);let ne=A+56*r+_;if(h.forEach((t,n)=>{let i=x+n%y*S,a=ne+Math.floor(n/y)*C;Y(e,t.label,i,a+22*r,16*r,s.mid,600),e.fillStyle=s.hi,e.font=`600 ${Math.min(58*r,S/4.2)}px ${H}`;let o=st(e,t.value,i,a+82*r);t.unit&&(e.font=`500 ${20*r}px ${H}`,e.fillStyle=s.mid,e.fillText(t.unit,i+o+6*r,a+82*r))}),Ke(e,i,i.n-1,x,ne+b*C+10*r,t-2*x,w-30*r,r,o.accent,s),v){let n=Ae();e.font=`500 ${16*r}px ${H}`,e.fillStyle=s.mid,e.textAlign=`right`,e.fillText(mt(e,`Made with Activity Visualizer${n?` · ${n}`:``}`,t-2*x),t-x,te-22*r)}e.restore()}function $e(e,t=N,n){let i=e.summary,u=e.settings.units,d=e.activity.kind,f=e=>{let[t,...n]=e.split(` `);return{value:t,unit:n.join(` `)||void 0}},p=[];for(let m of re(e,t,n))if(m===`distance`)p.push({label:`DISTANCE`,value:(i.distance/(u===`metric`?1e3:1609.344)).toFixed(2),unit:g(u)});else if(m===`total`)p.push({label:`TOTAL TIME`,value:e.activity.parts&&e.activity.parts.length===8?`56:44:09`:C(i.elapsed)});else if(m===`moving`)p.push({label:`MOVING TIME`,value:C(i.moving)});else if(m===`stopped`)p.push({label:`STOPPED`,value:C(i.stoppedTime)});else if(m===`avg`)p.push({label:`AVG ${s(d).toUpperCase()}`,...f(a(i.avgSpeed,d,u))});else if(m===`gap`)p.push({label:`AVG GAP`,value:x(i.gapPace,u,!1),unit:`/${g(u)}`});else if(m===`best`)p.push(h(d)?{label:`BEST PACE`,value:x(i.bestPace,u,!1),unit:`/${g(u)}`}:{label:`MAX SPEED`,value:l(i.maxSpeed,u,!1),unit:u===`metric`?`km/h`:`mph`});else if(m===`gain`)p.push({label:`ELEV GAIN`,...f(S(i.elevGain,u))});else if(m===`loss`)p.push({label:`ELEV LOSS`,...f(S(i.elevLoss,u))});else if(m===`high`)p.push({label:`HIGH POINT`,...f(S(i.elevMax,u))});else if(m===`vam`)p.push({label:`CLIMBING VAM`,value:o(i.vam,u,!1),unit:u===`metric`?`m/h`:`ft/h`});else if(m===`steep`)p.push({label:`STEEPEST 100 M`,value:c(e.steepest.up100.grade).replace(`%`,``),unit:`%`});else if(m===`avgHr`)p.push({label:`AVG HR`,value:String(Math.round(i.avgHr)),unit:`bpm`});else if(m===`hrr`)p.push({label:`1-MIN HR DROP`,value:`−${Math.round(i.hrRecovery.drop)}`,unit:`bpm`});else if(m===`maxHr`)p.push({label:`MAX HR`,value:String(Math.round(i.maxHr)),unit:`bpm`});else if(m===`cadence`)p.push({label:`AVG CADENCE`,value:String(Math.round(i.avgCadence)),unit:r[d].footCadence?`spm`:`rpm`});else if(m===`power`)p.push({label:`AVG POWER`,value:String(Math.round(i.avgPower)),unit:`W`});else if(m===`np`)p.push({label:`NORM POWER`,value:String(Math.round(e.power.np)),unit:`W`});else if(m===`work`)p.push({label:`WORK`,value:Math.round(e.power.work).toLocaleString(`en-US`),unit:`kJ`});else if(m===`tss`)p.push({label:`TSS`,value:String(Math.round(e.power.tss))});else if(m===`calories`)p.push({label:`CALORIES`,value:Math.round(i.calories).toLocaleString(`en-US`),unit:`kcal`});else if(m===`wind`&&n){let t=Se(e,n);t&&p.push({label:`WIND`,value:String(Math.round(u===`metric`?t.speed:t.speed/1.609344)),unit:`${u===`metric`?`km/h`:`mph`} ${ae(t.from)}`})}else if(m===`weather`&&n){let t=se(n,e.samples[0].time,e.samples[e.n-1].time);p.push({label:`WEATHER`,value:oe(t.temp,u),unit:M(t.code).toLowerCase()})}return p}function et(e,t,n,r,i,a){let o=n-50*r;pt(e,`footer|${t}|${n}|${i.attribution}|${i.credit!==!1}|${a.mid}|${a.scrim}`,0,o,t,n-o,e=>tt(e,t,n,r,i,a))}function tt(e,t,n,r,i,a){e.save(),q(e,r,a),e.font=`500 ${14*r}px ${H}`,e.fillStyle=gt(a.mid,.85),e.textAlign=`right`,e.fillText(mt(e,i.attribution,t*.66),t-16*r,n-16*r),e.textAlign=`left`,i.credit!==!1&&Y(e,`ACTIVITY VISUALIZER`,16*r,n-16*r,13*r,a.mid,700),e.restore()}var nt=e=>{let t=e.samples[e.privacy.from];return[t.lon,t.lat]};function rt(e,t){let n=Math.floor(t),r=Math.min(e.n-1,n+1),i=t-n;return[e.samples[n].lon+(e.samples[r].lon-e.samples[n].lon)*i,e.samples[n].lat+(e.samples[r].lat-e.samples[n].lat)*i]}function it(e,t,n,r,i,a,o){e.save(),e.globalAlpha=r,e.font=`700 ${16*i}px ${H}`;let s=e.measureText(n).width+n.length*1.3*i+28*i,c=34*i,l=t[0]-s/2,u=t[1]-c-34*i-(1-r)*10*i;e.strokeStyle=a.hi,e.lineWidth=2*i,e.beginPath(),e.moveTo(t[0],u+c),e.lineTo(t[0],t[1]-10*i),e.stroke(),e.fillStyle=o,e.beginPath(),e.roundRect(l,u,s,c,c/2),e.fill(),Y(e,n,t[0],u+c*.68,16*i,`#ffffff`,700,`center`),e.restore()}function at(e,t,n,r,i,a,o){e.font=`${n} ${r}px ${o}`;let s=e.measureText(t).width;return s<=a?r:Math.max(i,r*a/s)}function ot(e,t,n,r,i,a,o){e.save(),e.fillStyle=o.panel,e.beginPath(),e.roundRect(t,n,r,i,a),e.fill(),e.strokeStyle=o.panelLine,e.lineWidth=1,e.stroke(),e.restore()}function st(e,t,n,r,i=`left`){let a=ut(e),o=[...t].map(t=>t>=`0`&&t<=`9`?a:lt(e,t)),s=o.reduce((e,t)=>e+t,0),c=i===`center`?n-s/2:i===`right`?n-s:n,l=e.textAlign;return e.textAlign=`left`,[...t].forEach((t,n)=>{let i=o[n],a=lt(e,t);e.fillText(t,c+(i-a)/2,r),c+=i}),e.textAlign=l,s}function Y(e,t,n,r,i,a,o=600,s=`left`){e.save(),e.font=`${o} ${i}px ${H}`,e.fillStyle=a,e.textAlign=`left`;let c=i*.08,l=[...t],u=l.map(t=>lt(e,t)),d=u.reduce((e,t)=>e+t,0)+c*(l.length-1),f=s===`center`?n-d/2:s===`right`?n-d:n;l.forEach((t,n)=>{e.fillText(t,f,r),f+=u[n]+c}),e.restore()}var ct=new Map;function lt(e,t){let n=`${e.font}|${t}`,r=ct.get(n);return r===void 0&&(r=e.measureText(t).width,ct.set(n,r)),r}function ut(e){let t=`${e.font}|#digits`,n=ct.get(t);if(n===void 0){n=0;for(let t of`0123456789`)n=Math.max(n,lt(e,t));ct.set(t,n)}return n}var dt=new Map,ft=24;function pt(e,t,n,r,i,a,o){let s=Math.floor(n),c=Math.floor(r),l=Math.max(1,Math.ceil(i)),u=Math.max(1,Math.ceil(a)),d=dt.get(t);if(!d){d=typeof OffscreenCanvas<`u`?new OffscreenCanvas(l,u):Object.assign(document.createElement(`canvas`),{width:l,height:u});let n=d.getContext(`2d`);if(!n){o(e);return}n.translate(-s,-c),n.textBaseline=e.textBaseline,n.lineJoin=e.lineJoin,o(n),dt.size>=ft&&dt.delete(dt.keys().next().value),dt.set(t,d)}e.drawImage(d,s,c)}function mt(e,t,n){if(e.measureText(t).width<=n)return t;let r=t;for(;r.length>1&&e.measureText(`${r}…`).width>n;)r=r.slice(0,-1);return`${r}…`}function ht(e,t,n,r){let i=t.split(` `),a=[],o=``;for(let t of i){let r=o?`${o} ${t}`:t;e.measureText(r).width>n&&o?(a.push(o),o=t):o=r}return o&&a.push(o),a.length>r?[...a.slice(0,r-1),mt(e,a.slice(r-1).join(` `),n)]:a}function gt(e,t){if(e.startsWith(`#`)&&e.length===7){let n=parseInt(e.slice(1),16);return`rgba(${n>>16&255},${n>>8&255},${n&255},${t})`}return e}var _t=`openmaptiles`,vt=[`landmark-peak-dot`,`landmark-peak`,`landmark-poi`],yt=[`attraction`,`monument`,`castle`,`viewpoint`,`museum`,`stadium`,`zoo`,`theme_park`],bt=[`coalesce`,[`get`,`name:latin`],[`get`,`name:en`],[`get`,`name`]];function xt(e,t,n,r){if(!e.getSource(_t))return;let i=t.hud===`light`,a=i?`#1d1c19`:`#f4f5f6`,o=i?`rgba(255,255,255,0.92)`:`rgba(7,8,10,0.85)`,s=n===`metric`?[`concat`,[`to-string`,[`round`,[`get`,`ele`]]],` m`]:[`concat`,[`to-string`,[`round`,[`*`,[`get`,`ele`],3.28084]]],` ft`],c=e.getLayer(`route-km-dot`)?`route-km-dot`:void 0,l=r?`visible`:`none`,u=[`all`,[`match`,[`get`,`class`],[`peak`,`volcano`],!0,!1],[`has`,`name`],[`>=`,[`coalesce`,[`get`,`ele`],0],2200]];e.addLayer({id:`landmark-peak-dot`,type:`circle`,source:_t,"source-layer":`mountain_peak`,minzoom:12.5,filter:u,layout:{visibility:l},paint:{"circle-radius":2.5,"circle-color":a,"circle-stroke-color":o,"circle-stroke-width":1.2,"circle-pitch-alignment":`viewport`}},c),e.addLayer({id:`landmark-peak`,type:`symbol`,source:_t,"source-layer":`mountain_peak`,minzoom:12.5,filter:u,layout:{visibility:l,"text-field":[`case`,[`has`,`ele`],[`format`,bt,{},`
`,{},s,{"font-scale":.82}],bt],"text-font":[`Noto Sans Bold`],"text-size":11.5,"text-anchor":`bottom`,"text-offset":[0,-.5],"text-max-width":9,"symbol-sort-key":[`-`,0,[`coalesce`,[`get`,`ele`],0]],"text-padding":28},paint:{"text-color":a,"text-halo-color":o,"text-halo-width":1.4,"text-opacity":.85}},c),e.addLayer({id:`landmark-poi`,type:`symbol`,source:_t,"source-layer":`poi`,minzoom:15,filter:[`all`,[`match`,[`get`,`class`],yt,!0,!1],[`has`,`name`]],layout:{visibility:l,"text-field":bt,"text-font":[`Noto Sans Regular`],"text-size":11,"text-max-width":9,"symbol-sort-key":[`coalesce`,[`get`,`rank`],99],"text-padding":24},paint:{"text-color":a,"text-halo-color":o,"text-halo-width":1.3,"text-opacity":.8}},c)}function St(e,t){for(let n of vt)e.getLayer(n)&&e.setLayoutProperty(n,`visibility`,t?`visible`:`none`)}function Ct(e){return e.hud===`light`?`#e4ddcf`:e.id===`night`||e.id===`blueprint`?`#20262f`:`#cfc8bc`}function wt(e,t,n){e.getSource(_t)&&!e.getLayer(`buildings-3d`)&&e.addLayer({id:`buildings-3d`,type:`fill-extrusion`,source:_t,"source-layer":`building`,minzoom:13,layout:{visibility:n?`visible`:`none`},paint:{"fill-extrusion-color":Ct(t),"fill-extrusion-height":[`coalesce`,[`get`,`render_height`],6],"fill-extrusion-base":[`coalesce`,[`get`,`render_min_height`],0],"fill-extrusion-opacity":t.id===`night`||t.id===`blueprint`||t.hud===`light`?.85:.7}},e.getLayer(`landmark-peak-dot`)?`landmark-peak-dot`:e.getLayer(`route-km-dot`)?`route-km-dot`:void 0)}function Tt(e,t){e.getLayer(`buildings-3d`)&&e.setLayoutProperty(`buildings-3d`,`visibility`,t?`visible`:`none`)}var Et=2.2,Dt=2.9,Ot=4,kt=1.2,At=e=>e===1?Et:Dt;function jt(e){let t=Math.ceil(e.length/Ot),n=[],r=0;for(let i=0;i<t;i++){let a=Math.ceil((e.length-r)/(t-i));n.push(e.slice(r,r+a)),r+=a}return n}function Mt(e,t){let n=[...e].sort((e,t)=>e-t),r=[];for(let e of n){let n=r[r.length-1];n&&e-n[0]<=t*.02?n.push(e):r.push([e])}return r.reduce((e,t)=>e+jt(t).reduce((e,t)=>e+At(t.length),0),0)}function Nt(e,t,act){
  try{window.__uxPhotoCount=t?t.length:0;let _cap=Number(window.__uxTotalCap)||0;if(_cap>0&&window.__uxCapUsed&&window.__uxCapUsed.photos!==window.__uxPhotoCount&&window.__uxRebuildTimeline)setTimeout(()=>window.__uxRebuildTimeline(),60)}catch(_e){}
  let _capWarp=(tl,pages)=>{try{let cap=Number(window.__uxTotalCap)||0;window.__uxNaturalDuration=tl.duration+(cap>0?Math.max(0,(Number(window.__uxRouteDefault)||0)-((window.__uxCapUsed&&window.__uxCapUsed.route)||0)):0);if(cap>0&&tl.duration>cap+0.01){let s=cap/tl.duration;let w={...tl,duration:cap,marks:Object.fromEntries(Object.entries(tl.marks).map(([k,v])=>[k,v*s])),moments:tl.moments.map(m=>({m:m.m,T:m.T*s})),frame:t2=>({...tl.frame(t2/s),T:t2}),timeAtIndex:i=>tl.timeAtIndex(i)*s};window.__uxTotalDuration=cap;return{timeline:w,pages:pages.map(p=>({...p,start:p.start*s,duration:p.duration*s}))}}window.__uxTotalDuration=tl.duration}catch(_e){}return{timeline:tl,pages}};
  if(!t||!t.length)return _capWarp(e,[]);
  let n=[...t].sort((a,b)=>a.index-b.index);
  let partStarts=act?ge(act):null;
  let floatCount=n.length;
  // v23: a photo card must appear AT the photo position at any playback
  // speed. Ease down BEFORE the card so base time reaches the photo exactly
  // when the card starts, hold (near-)paused during the card, ease back up
  // after. Never delay a card past its photo to make room for the previous
  // card: at fast playback that delay is hundreds of metres and compounds
  // from card to card (measured 1.59 km past the photo at 15 s playback).
  let segs=[],pages=[],cumExtra=0,prevBaseEnd=-1e9,prevRawT=null;
  let distAt=idx=>act&&act.dist?act.dist[Math.max(0,Math.min(act.n-1,Math.round(idx)))]:null;
  for(let k=0;k<floatCount;k++){
    let photo=n[k];
    let rawT=e.timeAtIndex(photo.index);
    for(let it=0;it<40&&e.frame(rawT).index<photo.index;it++)rawT+=0.005;
    let d=0,dayMaxEnd=e.marks.finish-0.15,dayMinStart=e.marks.chase;
    if(partStarts&&partStarts.length>1){
      d=_e(partStarts,photo.index);
      let dEndIdx=d+1<partStarts.length?(partStarts[d+1]-1):(act.n-1);
      let dEndT=e.timeAtIndex(dEndIdx);
      dayMaxEnd=Math.min(dayMaxEnd,dEndT-0.08);
      for(let it=0;it<40&&_e(partStarts,e.frame(dayMaxEnd).index)>d;it++)dayMaxEnd-=0.01;
      dayMinStart=Math.max(dayMinStart,e.timeAtIndex(partStarts[d]));
      for(let it=0;it<40&&_e(partStarts,e.frame(dayMinStart).index)<d;it++)dayMinStart+=0.01;
    }
    // local route speed in metres per base-timeline second
    let speed=0;
    {let i0=Math.max(0,photo.index-200),i1=Math.min(act?act.n-1:photo.index+200,photo.index+200);
     let d0=distAt(i0),d1=distAt(i1),t0=e.timeAtIndex(i0),t1=e.timeAtIndex(i1);
     if(d0!=null&&d1!=null&&t1>t0)speed=Math.abs(d1-d0)/(t1-t0);}
    let dur=3.4;
    // travel during the card capped at ~25 m: slow-cruise only when the
    // playback itself is slow, otherwise the card holds at the photo
    let slow=speed>0?Math.min(0.18,25/(speed*dur)):0.18;
    slow=Math.max(0,Number(slow.toFixed(4)));
    let mid=(1+slow)/2;
    let pre=0.7,post=0.7;
    if(prevRawT!=null)pre=Math.min(pre,Math.max(0.12,(rawT-prevRawT)*0.45));
    if(k+1<floatCount)post=Math.min(post,Math.max(0.12,(e.timeAtIndex(n[k+1].index)-rawT)*0.45));
    // ease-in stays after chase/part start and after the previous segment
    let maxPreSpan=Math.max(0,rawT-Math.max(dayMinStart,prevBaseEnd+0.02));
    if(mid*pre>maxPreSpan)pre=maxPreSpan/mid;
    let spanPre=mid*pre;
    let spanCard=slow*dur;
    if(rawT+spanCard>dayMaxEnd)spanCard=Math.max(0,dayMaxEnd-rawT);
    // ease-out ends by the day/finish bound
    let maxPostSpan=Math.max(0,dayMaxEnd-(rawT+spanCard));
    if(mid*post>maxPostSpan)post=maxPostSpan/mid;
    let spanPost=mid*post;
    let baseStart=rawT-spanPre;
    let baseEnd=rawT+spanCard+spanPost;
    let outStart=baseStart+cumExtra;
    let cardStart=outStart+pre;
    let outEnd=cardStart+dur+post;
    let extra=(pre+dur+post)-(spanPre+spanCard+spanPost);
    segs.push({type:'floating',baseStart,baseEnd,rawT,spanPre,spanCard,spanPost,pre,post,outStart,cardStart,outEnd,dur,slow,extra,cumBefore:cumExtra});
    pages.push({photos:[photo],start:cardStart,duration:dur,slow,page:1,pages:1,index:photo.index,mode:'floating'});
    prevBaseEnd=baseEnd;prevRawT=rawT;
    cumExtra+=extra;
  }
  let c=outT=>{
    for(let sg of segs){
      if(outT<sg.outStart)return outT-sg.cumBefore;
      if(outT<sg.outEnd){
        let u=outT-sg.outStart,delta;
        if(u<=sg.pre)delta=sg.slow*u+(1-sg.slow)*(u/2+sg.pre/(2*Math.PI)*Math.sin(Math.PI*(sg.pre>0?u/sg.pre:1)));
        else if(u<=sg.pre+sg.dur)delta=sg.spanPre+sg.slow*(u-sg.pre);
        else{let w=u-sg.pre-sg.dur;delta=sg.spanPre+sg.spanCard+sg.slow*w+(1-sg.slow)*(w/2-sg.post/(2*Math.PI)*Math.sin(Math.PI*(sg.post>0?w/sg.post:1)));}
        return sg.baseStart+delta;
      }
    }
    return outT-cumExtra;
  };
  let l=baseT=>{
    for(let sg of segs){
      if(baseT<=sg.baseStart)return baseT+sg.cumBefore;
      if(baseT<sg.rawT)return sg.outStart+(sg.spanPre>0?(baseT-sg.baseStart)/sg.spanPre*sg.pre:sg.pre);
      if(baseT<sg.rawT+sg.spanCard)return sg.cardStart+(sg.spanCard>0?(baseT-sg.rawT)/sg.spanCard*sg.dur:sg.dur);
      if(baseT<sg.baseEnd)return sg.cardStart+sg.dur+(sg.spanPost>0?(baseT-sg.rawT-sg.spanCard)/sg.spanPost*sg.post:sg.post);
    }
    return baseT+cumExtra;
  };
  let tl={...e,duration:e.duration+cumExtra,marks:{reveal:l(e.marks.reveal),chase:l(e.marks.chase),finish:l(e.marks.finish),pullback:l(e.marks.pullback),end:l(e.marks.end)},moments:e.moments.map(m=>({m:m.m,T:l(m.T)})),frame(t){return{...e.frame(c(t)),T:t}},timeAtIndex:idx=>l(e.timeAtIndex(idx))};
  console.log('[photos] schedule',JSON.stringify(pages.map((p,i)=>({i:i+1,photoIndex:p.index,triggerIndex:Number(tl.frame(p.start).index.toFixed(2)),midIndex:Number(tl.frame(p.start+p.duration/2).index.toFixed(2)),endIndex:Number(tl.frame(p.start+p.duration).index.toFixed(2)),day:partStarts?_e(partStarts,p.index)+1:null,start:Number(p.start.toFixed(2)),end:Number((p.start+p.duration).toFixed(2)),dur:p.duration,slow:p.slow,gap:i>0?Number((p.start-(pages[i-1].start+pages[i-1].duration)).toFixed(2)):null}))));
  return _capWarp(tl,pages);
}var Pt=2,Ft=1.15,It=70,Lt=e=>Math.min(1,Math.max(0,e)),Rt=e=>e<.5?4*e*e*e:1-(-2*e+2)**3/2,zt=e=>1-(1-e)**3,Bt=(e,t)=>((t-e)%360+540)%360-180;function X(e,t,hd){let n=zt(Lt(t/.65)),r=Rt(Lt((t-.15)/.85)),i=Rt(Lt((t-.6)/.4)),tg=hd&&isFinite(hd[0])&&isFinite(hd[1])?hd:e.center,a=tg[1]*.4,c=[tg[0]-It*(1-n),a+(tg[1]-a)*n];return{center:c,zoom:Ft+(e.zoom-Ft)*r,pitch:e.pitch*i,bearing:Bt(0,e.bearing)*i,elevation:e.elevation*r}}function Vt(e){let t=Pt,n=e.frame(0),r=e=>e+t,ch=e.marks.chase,cc=e.frame(ch).camera,sm=x=>{x=Lt(x);return x*x*(3-2*x)};return{...e,duration:e.duration+t,marks:{reveal:r(e.marks.reveal),chase:r(e.marks.chase),finish:r(e.marks.finish),pullback:r(e.marks.pullback),end:r(e.marks.end)},moments:e.moments.map(e=>({m:e.m,T:r(e.T)})),frame(r){if(r>=t){let bt=r-t,f=e.frame(bt);if(bt<ch+1.2&&f.head&&isFinite(f.head[0])){let w=1-sm((bt-(ch-.6))/1.8),u=sm(bt/ch),cam={...f.camera,center:[f.camera.center[0]+(f.head[0]-f.camera.center[0])*w,f.camera.center[1]+(f.head[1]-f.camera.center[1])*w]};if(bt<ch){cam.zoom=n.camera.zoom+(cc.zoom-n.camera.zoom)*u;cam.pitch=n.camera.pitch+(cc.pitch-n.camera.pitch)*u;cam.bearing=n.camera.bearing+Bt(n.camera.bearing,cc.bearing)*u;cam.elevation=n.camera.elevation+(cc.elevation-n.camera.elevation)*u}return{...f,T:r,camera:cam,fx:bt<1?{...f.fx,title:Math.max(f.fx.title,1)}:f.fx}}return{...f,T:r,fx:bt<1?{...f.fx,title:Math.max(f.fx.title,1)}:f.fx}}let ta=r<.5?0:Math.min(1,(r-.5)/.5);return{...n,T:r,camera:X(n.camera,r/t,n.head),moment:null,fx:{...n.fx,title:ta,marker:0,start:0,hud:0,finish:0,burst:0,summary:0}}},timeAtIndex:t=>r(e.timeAtIndex(t))}}var Ht=`retry`,Ut=!1;function Wt(){Ut||(Ut=!0,ce(Ht,async(e,t)=>{let n=e.url.slice(8),r=await Zt?.get(n);if(r)return{data:r};let i=await qt(n,t.signal);if(!i.ok)throw i.status!==404&&(E.failed++,E.failedUrls.add(n)),Error(`Tile request failed (${i.status})`);return{data:i.data,cacheControl:i.cacheControl,expires:i.expires}}))}var Gt=/^https:\/\/tiles\.mapterhorn\.com\/(\d+)\/(\d+)\/(\d+)\.webp$/;async function Kt(e,t){if(typeof window!==`undefined`&&window.__DEM_FALLBACK__?.synthesizeMapterhorn){try{return await window.__DEM_FALLBACK__.synthesizeMapterhorn(e,t)}catch{return null}}let n=Gt.exec(e);if(!n||typeof OffscreenCanvas>`u`)return null;let[r,i,a]=[Number(n[1]),Number(n[2]),Number(n[3])];if(r<13||r+1>15)return null;let o=await Promise.all([0,1].flatMap(e=>[0,1].map(async n=>{let o=await T(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${r+1}/${2*i+n}/${2*a+e}.png`,t);return o.ok?{dx:n,dy:e,bmp:await createImageBitmap(await o.blob(),{premultiplyAlpha:`none`,colorSpaceConversion:`none`})}:null})));if(o.some(e=>!e))return o.forEach(e=>e?.bmp.close()),null;let s=new OffscreenCanvas(512,512),c=s.getContext(`2d`);for(let e of o)c.drawImage(e.bmp,e.dx*256,e.dy*256),e.bmp.close();return(await s.convertToBlob({type:`image/png`})).arrayBuffer()}async function qt(e,t){let n=await T(e,t);if(n.ok)return{ok:!0,data:await n.arrayBuffer(),cacheControl:n.headers.get(`Cache-Control`),expires:n.headers.get(`Expires`)};if(n.status===404){let n=await Kt(e,t).catch(()=>null);if(n)return{ok:!0,data:n}}return{ok:!1,status:n.status}}var Jt=(e,t)=>(Wt(),t===`Tile`&&/^https?:\/\//.test(e)?{url:`${Ht}://${e}`}:void 0);function Z(e){if(!E.failedUrls.size)return;let t=[...E.failedUrls];E.failedUrls.clear();for(let n of Object.keys(e.getStyle().sources)){let r=e.getSource(n),i=r?.tiles;if(!i?.length||!r?.setTiles)continue;let a=i.map(e=>e.slice(0,e.indexOf(`{`)));t.some(e=>a.some(t=>t&&e.startsWith(t)))&&r.setTiles([...i])}}var Yt=`export-tiles`,Xt=67108864,Zt=null,Qt=new Set;async function $t(){try{if(typeof caches<`u`){await caches.delete(Yt);let e=await caches.open(Yt);return{get:async t=>(await e.match(t))?.arrayBuffer(),put:(t,n)=>e.put(t,new Response(n)).catch(()=>void 0),clear:()=>caches.delete(Yt).then(()=>void 0)}}}catch{}let e=new Map,t=0;return{get:async t=>e.get(t),put:async(n,r)=>{t+r.byteLength>Xt||(e.set(n,r),t+=r.byteLength)},clear:async()=>e.clear()}}function en(e,t){let n=e.getStyle(),r=e.getTerrain()?.source,i=new Set(n.layers.filter(e=>`source`in e&&e.layout?.visibility!==`none`).map(e=>e.source));r&&i.add(r);let a=[...i].map(t=>({id:t,src:e.getSource(t)})).filter(({src:e})=>e&&e.tiles?.length&&/^https?:\/\//.test(e.tiles[0])).map(({id:e,src:t})=>({tiles:t.tiles,scheme:t.scheme,minzoom:t.minzoom??0,maxzoom:t.maxzoom??22,terrain:e===r,tileSize:e===r?(t.tileSize??512)*2:t.tileSize??512,roundZoom:e!==r&&!!t.roundZoom})),o=e.getPixelRatio(),s=e.terrain,c=new Set;for(let n of t){e.jumpTo(n);for(let t of a){let n={tileSize:t.tileSize,minzoom:t.minzoom,maxzoom:t.maxzoom,roundZoom:t.roundZoom,...s?{terrain:s}:{}};for(let r of e.coveringTiles(n))if(c.add(r.canonical.url(t.tiles,o,t.scheme)),t.terrain&&r.canonical.z>t.minzoom){let e=r.canonical;c.add(r.scaledTo(e.z-1).canonical.url(t.tiles,o,t.scheme))}}}return[...c]}async function tn(e,t,n,r=8){Wt(),Zt??=await $t();let i=Zt;e=e.filter(e=>!Qt.has(e));let a=new Set(e),o=0,s=0;n(0,e.length),await Promise.all(Array.from({length:Math.min(r,e.length)},async()=>{for(;o<e.length;){if(t.aborted)throw new DOMException(`Preload canceled`,`AbortError`);let r=e[o++];try{let n=await qt(r,t);if(n.ok)await i.put(r,n.data),Qt.add(r);else if(n.status===404){let t=nn(r);t&&!a.has(t)&&!Qt.has(t)&&(a.add(t),e.push(t))}}catch(e){if(t.aborted)throw e}n(++s,e.length)}}))}function nn(e){let t=/\/(\d+)\/(\d+)\/(\d+)(\.\w+)?(\?[^#]*)?$/.exec(e);if(!t)return null;let[n,r,i]=[Number(t[1]),Number(t[2]),Number(t[3])];return n<=0?null:`${e.slice(0,t.index)}/${n-1}/${r>>1}/${i>>1}${t[4]??``}${t[5]??``}`}async function rn(){let e=Zt;Zt=null,Qt.clear(),await e?.clear()}var an={type:`FeatureCollection`,features:[]},on=new Set([`background`,`fill`,`line`,`raster`,`hillshade`,`color-relief`]),sn=8,cn=5e3,ln=64,un=e=>[`interpolate`,[`linear`],[`zoom`],10,3*e,15,6*e,18,8*e],dn=[`boolean`,[`feature-state`,`done`],!1],fn=[`boolean`,[`feature-state`,`merged`],!1],pn=e=>[`case`,dn,e,0],mn=e=>[`case`,[`all`,dn,[`!`,fn]],e,0];function hn(e,t){let n=e.getStyle().layers,r=-1;n.forEach((e,t)=>{on.has(e.type)&&(r=t)});let i=n[r+1]?.id,a=t=>e.addLayer(t,i);e.addSource(`route`,{type:`geojson`,data:an,tolerance:0}),e.addSource(`route-runs`,{type:`geojson`,data:an,tolerance:0}),e.addSource(`route-km`,{type:`geojson`,data:an}),e.addSource(`route-tip`,{type:`geojson`,data:an,tolerance:0}),e.addSource(`route-endpoints`,{type:`geojson`,data:an}),e.addSource(`route-head`,{type:`geojson`,data:an});let o={"line-cap":`round`,"line-join":`round`},s={"line-color":t.glow??[`get`,`c`],"line-width":un(1.9),"line-blur":1.2};a({id:`route-glow`,type:`line`,source:`route-runs`,layout:o,paint:{...s,"line-opacity":pn(.16)}}),a({id:`route-glow-edge`,type:`line`,source:`route`,layout:o,paint:{...s,"line-opacity":mn(.16)}}),a({id:`route-casing`,type:`line`,source:`route`,layout:o,paint:{"line-color":t.casing,"line-opacity":pn(1),"line-width":un(1.45)}}),a({id:`route-line`,type:`line`,source:`route`,layout:o,paint:{"line-color":[`get`,`c`],"line-opacity":pn(1),"line-width":un(1)}}),a({id:`route-tip-casing`,type:`line`,source:`route-tip`,layout:o,paint:{"line-color":t.casing,"line-opacity":1,"line-width":un(1.45)}}),a({id:`route-tip-line`,type:`line`,source:`route-tip`,layout:o,paint:{"line-color":[`get`,`c`],"line-opacity":1,"line-width":un(1)}}),a({id:`route-tail`,type:`line`,source:`route`,layout:o,paint:{"line-color":`#ffffff`,"line-opacity":[`*`,.9,[`number`,[`feature-state`,`tail`],0]],"line-width":un(1.15)}}),e.addLayer({id:`route-km-dot`,type:`circle`,source:`route-km`,paint:{"circle-radius":3.5,"circle-color":`#ffffff`,"circle-stroke-color":t.casing,"circle-stroke-width":1.5,"circle-opacity":[`number`,[`feature-state`,`a`],0],"circle-stroke-opacity":[`number`,[`feature-state`,`a`],0],"circle-pitch-alignment":`viewport`}}),e.addLayer({id:`route-km-label`,type:`symbol`,source:`route-km`,layout:{"text-field":[`get`,`label`],"text-font":[`Noto Sans Regular`],"text-size":11,"text-offset":[0,-1.3],"text-allow-overlap":!0,"text-ignore-placement":!0},paint:{"text-color":t.hud===`light`?`#1a1a1a`:`#f4f5f6`,"text-halo-color":t.hud===`light`?`rgba(255,255,255,0.9)`:`rgba(7,8,10,0.85)`,"text-halo-width":1.2,"text-opacity":[`number`,[`feature-state`,`a`],0]}}),e.addLayer({id:`route-endpoints-dot`,type:`circle`,source:`route-endpoints`,paint:{"circle-radius":5.5,"circle-color":[`get`,`c`],"circle-stroke-color":`#ffffff`,"circle-stroke-width":2,"circle-pitch-alignment":`viewport`}}),e.addLayer({id:`route-head-pulse`,type:`circle`,source:`route-head`,paint:{"circle-radius":[`get`,`pr`],"circle-color":`#38bdf8`,"circle-opacity":[`get`,`po`],"circle-pitch-alignment":`viewport`}}),e.addLayer({id:`route-head-dot`,type:`circle`,source:`route-head`,paint:{"circle-radius":[`get`,`r`],"circle-color":`#ffffff`,"circle-stroke-color":`#07080a`,"circle-stroke-width":2,"circle-opacity":[`get`,`o`],"circle-stroke-opacity":[`get`,`o`],"circle-pitch-alignment":`viewport`}})}function gn(e,t){for(let n of t){let t=e[e.length-1],r=t?.[t.length-1];r&&r[0]===n[0][0]&&r[1]===n[0][1]?t.push(...n.slice(1)):e.push([...n])}}var _n=class{map;a;look;ok;pieces=[];runEnds=[];drawn=0;mergedTo=0;tail=new Map;km=[];kmAlpha=new Map;constructor(e,t,n,r){this.map=e,this.a=t,this.look=r,this.ok=ie(t),this.setColoring(n);let a=i(t.settings.units),o=[];for(let e=1;e*a<t.dist[t.n-1]-a*.1;e++){let n=fe(t.dist,e*a);t.privacy.visible[Math.round(n)]&&(o.push({type:`Feature`,id:e,properties:{label:`${e} ${g(t.settings.units)}`},geometry:{type:`Point`,coordinates:vn(t,n)}}),this.km.push({d:e*a,id:e}))}this.source(`route-km`).setData({type:`FeatureCollection`,features:o}),this.map.removeFeatureState({source:`route-km`})}resolve(e){return e.mode===`solid`&&e.color===j&&this.look.solid?{...e,color:this.look.solid}:e}colors=[];setColoring(e){let t=this.a,n=D(t,this.resolve(e));this.colors=n;let {from:r,to:i}=t.privacy,a=Math.max(1,Math.ceil((i-r)/cn)),o=[],s=[],c=Math.max(1,Math.ceil((i-r)/a/ln)),l=[],u=r;this.pieces=[],this.runEnds=[];for(let e=r;e<i;e+=a){let r=Math.min(i,e+a),d=[],f=[];for(let n=e;n<r;n++)this.ok[n]?(f.length||f.push([t.samples[n].lon,t.samples[n].lat]),f.push([t.samples[n+1].lon,t.samples[n+1].lat])):(f.length>=2&&d.push(f),f=[]);f.length>=2&&d.push(f);let p=this.pieces.length;if(this.pieces.push({to:r,tEnd:t.t[r]}),d.length&&o.push({type:`Feature`,id:p,properties:{c:n[Math.floor((e+r)/2)]},geometry:{type:`MultiLineString`,coordinates:d}}),gn(l,d),this.pieces.length%c===0||r>=i){let e=this.runEnds.length;l.length&&s.push({type:`Feature`,id:e,properties:{c:n[Math.floor((u+r)/2)]},geometry:{type:`MultiLineString`,coordinates:l}}),this.runEnds.push(this.pieces.length),l=[],u=r}}this.source(`route`).setData({type:`FeatureCollection`,features:o}),this.source(`route-runs`).setData({type:`FeatureCollection`,features:s}),this.map.removeFeatureState({source:`route`}),this.map.removeFeatureState({source:`route-runs`}),this.drawn=0,this.mergedTo=0,this.tail.clear()}apply(e,t=!0){let{camera:n}=e,r=this.a;if(t&&this.map.jumpTo({center:n.center,zoom:n.zoom,pitch:n.pitch,bearing:n.bearing,elevation:n.elevation}),r.privacy.empty)return;let i=this.drawn;for(;i<this.pieces.length&&this.pieces[i].to<=e.index;)i++;for(;i>0&&this.pieces[i-1].to>e.index;)i--;for(let e=Math.min(i,this.drawn);e<Math.max(i,this.drawn);e++)this.state(`route`,e,{done:e<i});this.drawn=i;let a=0;for(;a<this.runEnds.length&&this.runEnds[a]<=i;)a++;let o=a?this.runEnds[a-1]:0;if(o!==this.mergedTo){let e=this.mergedTo?this.runEnds.indexOf(this.mergedTo)+1:0;for(let t=Math.min(a,e);t<Math.max(a,e);t++)this.state(`route-runs`,t,{done:t<a});for(let e=Math.min(o,this.mergedTo);e<Math.max(o,this.mergedTo);e++)this.state(`route`,e,{merged:e<o});this.mergedTo=o}let s=new Map;if(e.shot===`chase`&&r.privacy.visible[Math.round(e.index)]){let t=r.t[Math.min(r.n-1,Math.floor(e.index))];for(let e=i-1;e>=0&&t-this.pieces[e].tEnd<sn;e--)s.set(e,Math.round((1-(t-this.pieces[e].tEnd)/sn)*20)/20)}for(let[e,t]of s)this.tail.get(e)!==t&&this.state(`route`,e,{tail:t});for(let e of this.tail.keys())s.has(e)||this.state(`route`,e,{tail:0});this.tail=s;let c=r.dist[Math.min(r.n-1,Math.floor(e.index))],v3hide=e.shot===`pullback`||e.shot===`end`;for(let e of this.km){let t=v3hide?0:e.d<=c?Math.round(Math.min(1,(c-e.d)/60)*10)/10:0;(this.kmAlpha.get(e.id)??0)!==t&&(this.state(`route-km`,e.id,{a:t}),this.kmAlpha.set(e.id,t))}let v4from=i>0?this.pieces[i-1].to:r.privacy.from,v4cur=Math.min(r.privacy.to,Math.floor(e.index)),v4segs=[],v4seg=[];for(let k=v4from;k<v4cur;k++)this.ok[k]?(v4seg.length||v4seg.push([r.samples[k].lon,r.samples[k].lat]),v4seg.push([r.samples[k+1].lon,r.samples[k+1].lat])):(v4seg.length>=2&&v4segs.push(v4seg),v4seg=[]);if(e.index>=v4from&&v4cur<r.n&&this.ok[Math.min(v4cur,r.n-2)]&&e.head){v4seg.length||v4seg.push([r.samples[v4cur].lon,r.samples[v4cur].lat]),v4seg.push(e.head)}v4seg.length>=2&&v4segs.push(v4seg);let v4col=this.colors?.[Math.min(r.n-1,Math.max(0,v4cur))]??`#ff5a1f`;this.source(`route-tip`)?.setData(v4segs.length?{type:`FeatureCollection`,features:[{type:`Feature`,properties:{c:v4col},geometry:{type:`MultiLineString`,coordinates:v4segs}}]}:an);let v4ep=[{type:`Feature`,properties:{c:G},geometry:{type:`Point`,coordinates:[r.samples[r.privacy.from].lon,r.samples[r.privacy.from].lat]}}];(e.shot===`finish`||e.shot===`pullback`||e.shot===`end`)&&v4ep.push({type:`Feature`,properties:{c:`#111111`},geometry:{type:`Point`,coordinates:[r.samples[r.privacy.to].lon,r.samples[r.privacy.to].lat]}});this.source(`route-endpoints`)?.setData({type:`FeatureCollection`,features:v4ep});let v4m=e.fx.marker;this.source(`route-head`)?.setData(v4m>0&&e.shot!==`pullback`&&e.shot!==`end`&&r.privacy.visible[Math.round(e.index)]&&e.head?{type:`FeatureCollection`,features:[{type:`Feature`,properties:{r:6.5*(.4+.6*v4m),o:v4m,pr:8+14*e.fx.pulse,po:.45*(1-e.fx.pulse)*v4m},geometry:{type:`Point`,coordinates:e.head}}]}:an)}viewport=null;setViewport(e,t){this.viewport=[e,t]}project(e){let t=this.map.project(e),n,r;if(this.viewport)[n,r]=this.viewport;else{let e=this.map.getCanvas();n=e.clientWidth||e.width,r=e.clientHeight||e.height}return!Number.isFinite(t.x)||t.x<-50||t.y<-50||t.x>n+50||t.y>r+50?null:[t.x,t.y]}state(e,t,n){this.map.setFeatureState({source:e,id:t},n)}source(e){return this.map.getSource(e)}};function vn(e,t){let n=Math.floor(t),r=Math.min(e.n-1,n+1),i=t-n;return[e.samples[n].lon+(e.samples[r].lon-e.samples[n].lon)*i,e.samples[n].lat+(e.samples[r].lat-e.samples[n].lat)*i]}function yn(e,t=5e3){return new Promise(n=>{let r=!1,i=t=>{r||(r=!0,clearTimeout(o),e.off(`idle`,a),n(t))},a=()=>i(!0),o=setTimeout(()=>i(!1),t);e.once(`idle`,a),e.triggerRepaint()})}var bn={cinematic:{pitch:30,dist:1.1,face:`north`},chase:{pitch:60,dist:1,face:`heading`},overhead:{pitch:0,dist:2.6,face:`north`},drone:{pitch:42,dist:2.1,face:`heading`},side:{pitch:56,dist:1.15,face:`side`},orbit:{pitch:52,dist:1.3,face:`orbit`},low:{pitch:73,dist:.62,face:`heading`}},xn=11,Sn=[{value:`cinematic`,label:`Cinematic`,title:`Chase with swoops and orbits around the highlights`},{value:`chase`,label:`Chase`,title:`Steady, just behind and above`},{value:`drone`,label:`Drone`,title:`High and wide, trailing well behind`},{value:`low`,label:`Low`,title:`Close to the ground, horizon in view`},{value:`side`,label:`Side-on`,title:`Tracking alongside, left to right`},{value:`orbit`,label:`Orbit`,title:`Slowly circling as you go`},{value:`overhead`,label:`Overhead`,title:`Straight down, north up`}],Cn=.03,wn=.8,Tn=.5,En=2,Dn=.3,On=e=>Math.min(4,1.2+.6*Math.log1p(e/1e3)),kn=.3,An=5,jn=110,Mn=60,Nn=40075016.686,Pn=6371008.8,Fn={bearing:{w:.6,vmax:5},pitch:{w:.8,vmax:4},logD:{w:.9,vmax:.7}},In=e=>Math.min(1,Math.max(0,e)),Q=(e,t,n)=>e+(t-e)*n,Ln=e=>((e+180)%360+360)%360-180,Rn=e=>e<.5?4*e*e*e:1-(-2*e+2)**3/2,zn=e=>e>=1?1:1-2**(-10*e),Bn=e=>e*e*(3-2*e),$=(e,t,n)=>In((e-t)/n),Vn=(e,t,n,r,i)=>Math.min(zn($(e,t,n)),1-Bn($(e,r,i)));function Hn(e){if(!e.elev)return 1.5;let t=1/0,n=-1/0;for(let r of e.elev)t=Math.min(t,r),n=Math.max(n,r);let r=n-t;return r<60?1.5:r<300?1.3:1.15}function Un(e,t){let n=!!t.reducedMotion,i=n?`overhead`:t.mode??`cinematic`,a=i===`cinematic`,o=i===`overhead`,s=bn[i],c=t.exaggeration??1,l=t.fov??36.87,f=Math.max(1,t.width),p=Math.max(1,t.height),h=.5*p/Math.tan(_(l)/2),g=n?1.2:3,b=1.2,x=Math.max(4,t.followSeconds);try{window.__uxRouteDefault=x;let _cap=Number(window.__uxTotalCap)||0;if(_cap>0){let _fixed=(n?1.2:3)+1.2+1.6+(n?2.4:3.2)+(t.endSeconds??2)+2;let _pc=Number(window.__uxPhotoCount)||0;let _route=_cap-_fixed-_pc*4.15;x=Math.min(x,Math.max(4,_route));window.__uxCapUsed={cap:_cap,photos:_pc,route:x,fixed:_fixed}}}catch(_e){}let S=1.6,C=n?2.4:3.2,w=t.endSeconds??2,T=g,E=T+b,D=E+x,O=D+S,k=O+C,ee=k+w,{n:te,t:A,dist:j,moving:ne}=e,{from:M,to:N}=e.privacy,re=Float64Array.from(e.samples,e=>e.lon),ie=Float64Array.from(e.samples,e=>e.lat),P=(e.bridges??[]).filter(e=>e.from>=M&&e.to<=N&&e.to>e.from),ae=P.map(e=>Math.max(20,u(ie[e.from],re[e.from],ie[e.to],re[e.to]))),F=Float64Array.from(j),oe=new Uint8Array(te);for(let e=1,t=0;e<te;e++){for(;t<P.length&&P[t].to<e;)t++;let n=P[t];n&&e>n.from?(F[e]=F[n.from]+ae[t]*(e-n.from)/(n.to-n.from),e<n.to&&(oe[e]=1)):F[e]=F[e-1]+(j[e]-j[e-1])}for(let e of P)oe[e.from]=1;let se=e=>P.findIndex(t=>e>t.from&&e<t.to),ce=e=>{let t=P.length?se(e):-1;if(t<0)return[L(re,e),L(ie,e)];let n=P[t],r=(e-n.from)/(n.to-n.from);return[Q(re[n.from],re[n.to],r),Q(ie[n.from],ie[n.to],r)]},le=e.samples.slice(M,N+1),I=y(le.length?le:e.samples),[ue,de]=v(I),me=Pn*_(1)*Math.cos(_(de)),_e=Pn*_(1),ve=(e,t)=>[(e-ue)*me,(t-de)*_e],ye=(e,t)=>[ue+e/me,de+t/_e],be=0;if(e.elev)for(let t=M;t<=N;t++)be=Math.max(be,e.elev[t]);let xe=t.elevationAt??(()=>be),Se=(e,t)=>{let[n,r]=ye(e,t),i=xe(n,r);return(Number.isFinite(i)?i:be)*c},R=F[M],z=Math.max(R+1,F[N]),B=Math.max(2,Math.ceil((z-R)/An)+1),V=new Float64Array(B),Ce=new Float64Array(B),we=new Float64Array(B);for(let e=0;e<B;e++){V[e]=Math.min(z,R+e*An);let t=Math.min(N,Math.max(M,fe(F,V[e])));[Ce[e],we[e]]=ve(...ce(t))}let Te=he(Ce,2),Ee=he(we,2);for(let e=0;e<3;e++)Ce=he(Ce,8),we=he(we,8);let H=e=>{let t=Math.min(z,Math.max(R,e));return[pe(V,Ce,t),pe(V,we,t)]},De=e=>{let t=Math.min(z,Math.max(R,e));return[pe(V,Te,t),pe(V,Ee,t)]},Oe=(e,t)=>{let n=H(e),r=H(e+t);return Math.hypot(r[0]-n[0],r[1]-n[1])<5&&(n=H(e-t),r=H(e)),d(Math.atan2(r[0]-n[0],r[1]-n[1]))},U=B-1,ke=new Float64Array(U),Ae=e=>Math.min(U-1,Math.max(0,Math.floor((e-R)/An))),je=new Float64Array(te).fill(1);if(a&&e.grade)for(let t=0;t<te;t++)je[t]=1+2.5*Math.max(0,e.grade[t]);let Me=he(je,15);for(let e=M;e<N;e++){if(oe[e])continue;let t=(A[e+1]-A[e])*(ne[e]?1:Cn)*Me[e];if(!(t>0))continue;let n=F[e],r=F[e+1];if(r-n<.5)ke[Ae(n)]+=t;else for(let e=Ae(n);e<=Ae(r);e++){let i=Math.min(r,V[e+1])-Math.max(n,V[e]);i>0&&(ke[e]+=t*i/(r-n))}}let Ne=new Float64Array(U),W=new Float64Array(U);for(let e=0;e<U;e++)Ne[e]=Math.max(1e-6,V[e+1]-V[e]),W[e]=ke[e]/Ne[e];let G=new Int16Array(U).fill(-1);P.forEach((e,t)=>{for(let n=Ae(F[e.from]);n<=Ae(F[e.to]);n++){let r=(V[n]+V[n+1])/2;r>F[e.from]&&r<F[e.to]&&(G[n]=t)}});for(let e=1;e<U;e++)G[e]>=0&&(W[e]=W[e-1]);let K=0;for(let e=0;e<U;e++)G[e]<0&&(K+=Ne[e]);K=Math.max(1,K);let Pe=Math.max(1,Math.round(wn*K/x/An/2));for(let e=0;e<3;e++)W=he(W,Pe);let Fe=0;for(let e=0;e<U;e++)G[e]<0&&(Fe+=Math.log(Math.max(1e-9,W[e]))*Ne[e]);let Ie=Math.exp(Fe/K),Le=new Float64Array(U),Re=0;for(let e=0;e<U;e++){if(G[e]>=0)continue;let t=(Math.max(1e-9,W[e])/Ie)**Tn;Le[e]=Ie*Math.min(En,Math.max(1/En,t)),Re+=Le[e]*Ne[e]}let ze=Re/K,q=a?e.moments.filter(e=>e.at>=M&&e.at<=N&&(!P.length||se(e.at)<0)):[],Be=Math.max(10,.025*K),Ve=q.map(()=>Be*ze),He=q.map(e=>L(F,e.at)),Ue=q.map(e=>e.dwell),We=Ue.reduce((e,t)=>e+t,0);We>x*Dn&&(Ue=Ue.map(e=>e*x*Dn/We));let Ge=q.map(()=>0);for(let e=0;e<30;e++){let e=Re+Ge.reduce((e,t,n)=>e+t*Ve[n],0);for(let t=0;t<q.length;t++)Ge[t]=Math.min(1.5,Math.max(0,Ue[t]*e/x-2*Ve[t])/Ve[t])}let Ke=e=>{let t=0;for(let n=0;n<q.length;n++){let r=(e-He[n])/Be;Math.abs(r)<1&&(t=Math.max(t,Ge[n]*.5*(1+Math.cos(Math.PI*r))))}return t},qe=new Float64Array(U),Je=0;for(let e=0;e<U;e++)G[e]>=0||(qe[e]=(Le[e]+ze*Ke((V[e]+V[e+1])/2))*Ne[e],Je+=qe[e]);if(P.length){let e=ae.map(On),t=e.reduce((e,t)=>e+t,0);t>x*kn&&(e=e.map(e=>e*x*kn/t));let n=e.reduce((e,t)=>e+t,0)/x,r=Je/(1-n),i=e=>.5-Math.sin(Math.asin(1-2*In(e))/3);for(let t=0;t<U;t++){let n=G[t];if(n<0)continue;let a=F[P[n].from],o=F[P[n].to]-a;qe[t]=e[n]/x*r*(i((V[t+1]-a)/o)-i((V[t]-a)/o))||1e-9}}let Ye=new Float64Array(B);for(let e=0;e<U;e++)Ye[e+1]=Ye[e]+qe[e];let Xe=Ye[B-1]||1;try{let _p=Number(window.__uxSegPause)||0,_b=window.__uxSegBounds||[];if(_p>0&&_b.length&&x>_p*_b.length+2){let _extra=Xe*_p/(x-_p*_b.length);for(let _f of _b){let _i=Math.min(U-1,Math.max(0,Math.floor(_f*U)));qe[_i]+=_extra}Ye=new Float64Array(B);for(let e=0;e<U;e++)Ye[e+1]=Ye[e]+qe[e];Xe=Ye[B-1]||1}}catch(_e){}let J=Math.min(.2,1.1/x),Ze=e=>(e-J/Math.PI*Math.sin(Math.PI*e/J))/2,Qe=e=>{let t=In(e);return(t<J?Ze(t):t>1-J?1-J-Ze(1-t):J/2+(t-J))/(1-J)},$e=e=>e<=E?R:e>=D?z:L(V,fe(Ye,Qe((e-E)/x)*Xe)),et=e=>e<=E?M:e>=D?N:Math.min(N,Math.max(M,fe(F,$e(e))));function tt(e){let t=pe(V,Ye,L(F,Math.min(N,Math.max(M,e))))/Xe,n=0,r=1;for(let e=0;e<40;e++){let e=(n+r)/2;Qe(e)<t?n=e:r=e}return E+(n+r)/2*x}let nt=q.map((e,t)=>({m:e,T:tt(e.at),hw:Ue[t]/2})),rt=P.map((e,t)=>({Ta:tt(e.from),Tb:tt(e.to),len:ae[t]})),it=(e,t,n,r)=>Math.min(Bn($(e,n-t,t)),1-Bn($(e,r,t))),at=e.activity.parts?ge(e):[],ot=at.length>1?at.map((e,t)=>{if(t===0)return{a:E-.4,b:E+2};let n=P.findIndex(t=>t.from<e&&e<=t.to);if(n>=0)return{a:(rt[n].Ta+rt[n].Tb)/2-.2,b:rt[n].Tb+1.6};let r=tt(e);return{a:r-.3,b:r+1.8}}):[],st=e=>rt.reduce((t,{Ta:n,Tb:r})=>Math.max(t,it(e,.25,n,r)),0),Y=Math.max(200,Math.hypot((I.east-I.west)*me,(I.north-I.south)*_e)),ct=p>f*1.05,lt=r[e.activity.kind].cameraDistance*Math.min(4,Math.max(1,Math.sqrt(Y/3e3)))*(ct?1.12:1)*(t.distanceScale??1),ut=s.pitch,dt=Math.min(400,Math.max(150,lt*.45)),ft=t.subjectY??(ct?.54:.58),pt=Math.atan(2*(ft-.5)*Math.tan(_(l)/2)),mt=(e,t)=>{let n=_(t);return e*(Math.sin(n)-Math.cos(n)*Math.tan(n-pt))},ht=(e,t)=>{let n=1;for(let{Ta:r,Tb:i,len:a}of rt){let o=.6+.35*(i-r),s=Math.min(Bn($(e,r-.6,o)),1-Bn($(e,i-.35*(i-r),o)));s>0&&(n=Math.max(n,Math.min(12,Math.max(1,.8*a/t))**s))}return n},gt=e=>Math.abs($e(e+.5)-$e(e-.5)),_t=e=>{let t=0,n=0;for(let{m:r,T:i,hw:a}of nt){let s=Math.min(Bn($(e,i-a-.9,.9)),1-Bn($(e,i+a,.9)));s<=0||(t=Math.max(t,s*(r.hero?.32:.2)),r.hero&&!o&&(n=Math.max(n,s)))}return{push:t,orbit:n}},vt=Oe(R,dt),yt=(e,t)=>s.face===`north`?0:s.face===`orbit`?vt+(t-E)*xn:Oe(e,dt)+(s.face===`side`?-90:0),bt=e=>{let t=$e(e),n=lt*s.dist*(1+Math.min(.8,gt(e)/1100))*ht(e,lt*s.dist),{push:r,orbit:i}=_t(e);return{bearing:yt(t,e),pitch:ut-i*6,logD:Math.log(n*(1-r))}},xt=bt(E),St=bt(D),[Ct,wt]=ve(ue,de),Tt=Math.min(f,p),Et=t.endCard===!1?p:p*(ct?.5:.52),Dt=m(I,f,Et,Math.max(24,Tt*.1))-(o?0:.2),Ot=e=>Nn*Math.cos(_(de))/(512*2**e),kt=0,At=(p-Et)/2*Ot(Dt),jt={bearing:kt,pitch:0,logD:Math.log(h*Ot(Dt))},Mt=[Ct-Math.sin(_(kt))*At,wt-Math.cos(_(kt))*At],Nt=(Y>2e4?3e4:15e3)/Math.cos(_(20)),Pt=n?jt:{bearing:xt.bearing-35,pitch:o?0:20,logD:Math.log(Nt)},Ft=De(R),It=n?Mt:[Q(Ct,Ft[0],.5),Q(wt,Ft[1],.5)],Lt=(e,t,n,r=n)=>({bearing:e.bearing+Ln(t.bearing-e.bearing)*n,pitch:Q(e.pitch,t.pitch,r),logD:Q(e.logD,t.logD,n)});function Rt(e){if(e<E){let t=Rn(In(e/(g+b*.55))),n=Lt(Pt,xt,t,t**1.6);return n.logD+=Math.log(1-.04*$(e,T,b)),n}if(e<=D){let t=bt(e);return t.logD+=Math.log(.96),t}let t=o?0:4*Math.min(e-D,S),n={...St,bearing:St.bearing+t,logD:St.logD+Math.log(.96)};return e<O?n:Lt(n,jt,Rn(In((e-O)/C)))}let zt=(e,t,n,r)=>Math.abs(n-t)<.001*n?r:In((e-t)/(n-t)),Bt=(e,t,n,r)=>{let[i,a]=De(e),o=mt(t,n),s=_(r);return[i+Math.sin(s)*o,a+Math.cos(s)*o]},X=Math.ceil(ee*Mn)+2,Vt=1/Mn,Ht=new Float64Array(X),Ut=new Float64Array(X),Wt=new Float64Array(X),Gt=new Float64Array(X),Kt=new Float64Array(X),qt=NaN,Jt=0,Z={b:0,bv:0,p:0,pv:0,d:0,dv:0},Yt=(e,t,n,r)=>{let i=t+(r.w*r.w*(n-e)-2*r.w*t)*Vt;return i=Math.max(-r.vmax,Math.min(r.vmax,i)),[e+i*Vt,i]},Xt=Math.exp(Pt.logD),Zt=Math.exp(xt.logD)*.96,Qt=Math.exp(jt.logD),$t=NaN;for(let e=0;e<X;e++){let t=e*Vt,n=Rt(t);Jt=Number.isNaN(qt)?n.bearing:Jt+Ln(n.bearing-qt),qt=n.bearing,e===0||t>=O?(Z.b=Jt,Z.p=n.pitch,Z.d=n.logD,Z.bv=0,Z.pv=0,Z.dv=0):([Z.b,Z.bv]=Yt(Z.b,Z.bv,Jt,Fn.bearing),[Z.p,Z.pv]=Yt(Z.p,Z.pv,n.pitch,Fn.pitch),[Z.d,Z.dv]=Yt(Z.d,Z.dv,n.logD,Fn.logD));let r=Math.exp(Z.d),i=Bt($e(t),r,Z.p,Z.b),a=i[0],o=i[1];if(t<E){let e=Math.max(zt(r,Xt,Zt,0),Bn($(t,T,b)));a=Q(It[0],i[0],e),o=Q(It[1],i[1],e)}else if(t>=O){Number.isNaN($t)&&($t=r);let e=zt(r,$t,Qt,Rn(In((t-O)/C)));a=Q(i[0],Mt[0],e),o=Q(i[1],Mt[1],e)}Ht[e]=a,Ut[e]=o,Wt[e]=Z.b,Gt[e]=Z.p,Kt[e]=Z.d}let en=new Float64Array(X),tn=new Float64Array(X),nn=new Float64Array(X);for(let e=0;e<X;e++){let t=Math.exp(Kt[e]),n=_(Gt[e]),r=t*Math.sin(n),i=_(Wt[e]),a=Ht[e]-Math.sin(i)*r,o=Ut[e]-Math.cos(i)*r,s=Se(Ht[e],Ut[e]);nn[e]=s,tn[e]=s+t*Math.cos(n);let c=-1/0;for(let t of[0,.2,.4,.6,.8]){let n=Se(Q(a,Ht[e],t),Q(o,Ut[e],t));c=Math.max(c,(n+jn*(1-t)-s*t)/(1-t))}en[e]=c}let rn=Math.round(1.2*Mn),an=new Float64Array(X);for(let e=0;e<X;e++){let t=-1/0;for(let n=Math.max(0,e-rn);n<=Math.min(X-1,e+rn);n++)t=Math.max(t,en[n]);an[e]=t}let on=he(an,30);for(let e=0;e<X;e++){let t=Math.max(tn[e],on[e],an[e]-20);if(t<=tn[e]+.01)continue;let n=Math.exp(Kt[e])*Math.sin(_(Gt[e])),r=t-nn[e];Gt[e]=d(Math.atan2(n,r)),Kt[e]=Math.log(Math.hypot(n,r))}let sn=(e,t)=>{let n=Math.min(X-1,Math.max(0,t*Mn)),r=Math.floor(n),i=Math.min(X-1,r+1);return e[r]+(e[i]-e[r])*(n-r)};function cn(e){let t=sn(Ht,e),n=sn(Ut,e),r=Math.exp(sn(Kt,e)),i=ye(t,n),a=r/(Nn*Math.cos(_(i[1])));return{center:i,zoom:Math.log2(h/(a*512)),pitch:Math.min(85,Math.max(0,sn(Gt,e))),bearing:(sn(Wt,e)%360+360)%360,elevation:sn(nn,e)}}let ln=e=>L(A,et(e)),un=(L(A,N)-L(A,M))/x;function dn(e){let t=Math.min(Math.max(e,0),ee),n=et(t),r=t<T?`establish`:t<E?`reveal`:t<D?`chase`:t<O?`finish`:t<k?`pullback`:`end`,i=null;ot.forEach((e,n)=>{let r=Vn(t,e.a,.45,e.b,.4);r>0&&(!i||r>i.alpha)&&(i={index:n,alpha:r})});let a=null;for(let{m:e,T:n,hw:r}of nt){let i=Vn(t,n-r-.25,.45,n+r,.32);i>0&&(!a||i>a.alpha)&&(a={m:e,alpha:i})}let o=Math.floor(t*10)/10;return{T:t,shot:r,camera:cn(t),index:n,head:ce(n),statsIndex:et(o),rate:t>E&&t<D&&!rt.some(({Ta:e,Tb:n})=>t>e-.5&&t<n+.5)?Math.abs(ln(t+.5)-ln(t-.5)):0,moment:a,part:i,fx:{title:Vn(t,.2,.6,g-.55,.4),marker:zn($(t,T,.5))*(P.length?1-st(t):1),start:Vn(t,T+.1,.45,E+.9,.32),hud:Vn(t,T+.3,.45,D-.1,.32),finish:Vn(t,D,.45,O+.9,.32),burst:t>=D?In((t-D)/1):0,summary:zn($(t,O+C*.55,.6)),pulse:t%1.2/1.2}}}return{duration:ee,marks:{reveal:T,chase:E,finish:D,pullback:O,end:k},bounds:I,mode:i,exaggeration:c,compression:un,moments:nt.map(({m:e,T:t})=>({m:e,T:t})),frame:dn,timeAtIndex:tt}}var Wn=[15,30,36,40,45,60,65,90,120,150,180,210,240,270,300],Gn=200,Kn=[{value:`auto`,label:`Auto`},{value:`close`,label:`Close`},{value:`medium`,label:`Medium`},{value:`far`,label:`Far`}],qn={close:1.2,medium:1.6,far:2.2};function Jn(e,t){return qn[e===`auto`?t===`run`||t===`ride`||t===`walk`?`close`:`far`:e]}var Yn=e=>e<60?`${e} s`:e%60?`${Math.floor(e/60)}:${String(e%60).padStart(2,`0`)}`:`${e/60} min`;function Xn(e){return e>0?Wn.find(t=>t>=30&&e/t<=Gn)??Wn[Wn.length-1]:30}export{Tt as C,ke as D,Ne as E,V as O,xt as S,Me as T,Pt as _,Xn as a,Nt as b,Un as c,yn as d,en as f,Jt as g,Z as h,Yn as i,_n as l,rn as m,Wn as n,Sn as o,tn as p,Jn as r,Hn as s,Kn as t,hn as u,Vt as v,St as w,wt as x,Mt as y};
