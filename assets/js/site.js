(function(){
var root=document.documentElement;
var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var staticPage=document.body.getAttribute('data-page')||'';
var pageRoot=document.body.getAttribute('data-root')||'';
var projectDataNode=document.getElementById('project-data');
var projectData=projectDataNode?JSON.parse(projectDataNode.textContent||'{}'):{};
var sirajData=projectData.siraj||(staticPage==='siraj-01'?projectData:{});
var teknoData=projectData.tekno||(staticPage==='kawn'?projectData:{});
var cspassData=projectData.cspass||(staticPage==='cs-pass'?projectData:{});
var solverData=projectData.solver||(staticPage==='solver'?projectData:{});
var SIRAJ_IMG=sirajData.images||{},SIRAJ_FIGS=sirajData.figures||{},SIRAJ_MESH=sirajData.mesh||[];
var TEKNO_IMG=teknoData.images||{},TEKNO_FIGS=teknoData.figures||{};
var CSPASS_IMG=cspassData.images||{},CSPASS_FIGS=cspassData.figures||{};
var SOLVER_PES=solverData.pes||[],SOLVER_XS=solverData.xs||[],SOLVER_SCHEMES=solverData.schemes||[],SOLVER_DATA=solverData.data||{};
var raf=window.requestAnimationFrame||function(cb){return setTimeout(cb,16)};

function mediaUrl(url){
 var value=typeof url==='string'?url.trim():'';
 if(!value||/^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(value))return value;
 return pageRoot+value;
}

root.classList.add('has-js');

/* certification data used only for the detail modal */
var SW=function(i){return 'https://cv.virtualtester.com/qr/?b=SLDWRKS&i='+i};
var CS=function(i){return 'https://certificates.cs50.io/'+i};
var MW=function(i){return 'https://matlabacademy.mathworks.com/progress/share/certificate.html?id='+i};
var SWI="SOLIDWORKS (Dassault Systèmes)";
function sw(k,n,i,d){return{k:k,n:n,s:SWI,i:i,img:"",url:SW(i),d:d}}
var C=[
 sw("cswa","SOLIDWORKS Design Associate (CSWA)","C-MNX3VED5YG","Associate-level certification in SOLIDWORKS part and assembly modelling."),
 sw("cswp","SOLIDWORKS Design Professional (CSWP)","C-CS36VXKY58","Professional-level certification in SOLIDWORKS design."),
 sw("drawing","SOLIDWORKS Drawing Tools Professional","C-AM7H5LEX26","Professional-level certification in SOLIDWORKS drawing tools."),
 sw("weld","SOLIDWORKS Weldments Professional","C-RYWXL4BTC2","Professional-level certification in SOLIDWORKS weldments."),
 sw("sheet","SOLIDWORKS Sheet Metal Professional","C-H9SW67BJGE","Professional-level certification in SOLIDWORKS sheet metal design."),
 sw("surf","SOLIDWORKS Surfacing Professional","C-8LCGV6NPTJ","Professional-level certification in SOLIDWORKS surfacing."),
 sw("addm","SOLIDWORKS Additive Manufacturing Associate","C-Z3TPVYFQ8N","Associate-level certification in SOLIDWORKS additive manufacturing."),
 sw("simas","SOLIDWORKS Simulation Associate","C-WV7HEQ29F6","Associate-level certification in SOLIDWORKS Simulation."),
 sw("simpro","SOLIDWORKS Simulation Professional","C-YNXJGQVUM5","Professional-level certification in SOLIDWORKS Simulation."),
 sw("flow","SOLIDWORKS Flow Simulation Professional","C-RANQ3HMS2K","Professional-level certification in SOLIDWORKS Flow Simulation."),
 {k:"cs50x",n:"CS50x",s:"CS50 (Harvard University)",i:"e6ff41f5-3f15-433e-97dc-11fdc5ba7320",img:"",url:CS("e6ff41f5-3f15-433e-97dc-11fdc5ba7320"),d:"Harvard’s introduction to computer science and programming."},
 {k:"cs50p",n:"CS50P",s:"CS50 (Harvard University)",i:"09d96f07-b0a7-4d36-9142-c347c98be440",img:"",url:CS("09d96f07-b0a7-4d36-9142-c347c98be440"),d:"CS50’s introduction to programming with Python."},
 {k:"fem",n:"FEM – Linear, Nonlinear Analysis & Post-Processing",s:"Coursera Project Certificate",i:"11E8OE0HYIWL",img:"",url:"https://coursera.org/verify/11E8OE0HYIWL",d:"Coursera Project Certificate covering linear and nonlinear finite element analysis and post-processing."},
 {k:"matlab",n:"MATLAB Onramp",s:"MathWorks",i:"71c15432-e468-4a82-9dbc-8728f3a660c7",img:"",url:MW("71c15432-e468-4a82-9dbc-8728f3a660c7"),d:"MathWorks introductory course covering MATLAB fundamentals."},
 {k:"simulink",n:"Simulink Onramp",s:"MathWorks",i:"2477f4e8-eca2-4dd1-bd99-926168dbbed9",img:"",url:MW("2477f4e8-eca2-4dd1-bd99-926168dbbed9"),d:"MathWorks introductory course covering Simulink fundamentals."}
];
var IMG={cswa:"assets/images/media-004.webp",cswp:"assets/images/media-005.webp",drawing:"assets/images/media-006.webp",weld:"assets/images/media-007.webp",sheet:"assets/images/media-008.webp",surf:"assets/images/media-009.webp",addm:"assets/images/media-010.webp",simas:"assets/images/media-011.webp",simpro:"assets/images/media-012.webp",flow:"assets/images/media-013.webp",cs50x:"assets/images/media-014.webp",cs50p:"assets/images/media-015.webp",fem:"assets/images/media-016.webp",matlab:"assets/images/media-017.webp",simulink:"assets/images/media-018.webp"};
C.forEach(function(c){c.img=IMG[c.k]||""});

/* 1D CFD solver interactive plots */
function exactPhi(x,pe){var peL=7*pe;return 100*(1-Math.exp(peL*(x-1)))/(1-Math.exp(-peL))}
function fmtTick(v){var s=Math.abs(v)>=1000?Math.abs(v).toLocaleString('en-US'):String(Math.abs(v));return v<0?'\u2212'+s:s}
function plotCfg(k,pe,lg){
 if(k==='cds'&&pe===4)return{min:0,max:200,t:[0,50,100,150,200]};
 if(k==='cds'&&pe===10)return{min:-200,max:500,t:lg?[-200,-100,0,100,200,300,400,500]:[-200,0,200,400]};
 if(k==='cds'&&pe===25)return{min:-750,max:1000,t:lg?[-750,-500,-250,0,250,500,750,1000]:[-500,0,500,1000]};
 if(k==='cds'&&pe===50)return{min:-1500,max:2000,t:lg?[-1500,-1000,-500,0,500,1000,1500,2000]:[-1000,0,1000,2000]};
 if(k==='quick'&&pe>=4)return{min:0,max:120,t:[0,20,40,60,80,100,120]};
 return{min:0,max:100,t:[0,20,40,60,80,100]};
}
function plotLegend(hasOF){
 var h='<div class="sc-leg" aria-label="Plot legend">';
 h+='<span class="sc-leg-it"><svg width="26" height="12" viewBox="0 0 26 12" aria-hidden="true"><line x1="1" y1="6" x2="25" y2="6" stroke="#302015" stroke-width="2"/></svg>Exact</span>';
 h+='<span class="sc-leg-it"><svg width="26" height="12" viewBox="0 0 26 12" aria-hidden="true"><line x1="1" y1="6" x2="25" y2="6" stroke="#986B3D" stroke-width="1.8"/><circle cx="13" cy="6" r="3.4" fill="#986B3D" stroke="#EDE3D2" stroke-width="1"/></svg>VBA Solver</span>';
 if(hasOF)h+='<span class="sc-leg-it"><svg width="26" height="12" viewBox="0 0 26 12" aria-hidden="true"><line x1="1" y1="6" x2="25" y2="6" stroke="#302015" stroke-width="1.5" stroke-dasharray="4 2.5"/><rect x="9.2" y="2.2" width="7.6" height="7.6" rx="0.6" fill="none" stroke="#302015" stroke-width="1.35"/></svg>OpenFOAM</span>';
 return h+'</div>';
}
function renderPlotSvg(k,pi,lg){
 var d=SOLVER_DATA[k],pe=SOLVER_PES[pi],cfg=plotCfg(k,pe,lg);
 var mob=lg&&innerWidth<=600;
 var W=lg?(mob?480:820):330,H=lg?(mob?300:356):222;
 var ml=lg?(mob?64:78):(k==='cds'&&pe>=25?58:54),mr=lg?(mob?16:22):14,mt=lg?16:14,mb=lg?(mob?46:48):36;
 var pw=W-ml-mr,ph=H-mt-mb,ff='Source Serif 4,Georgia,Times New Roman,serif';
 function sx(x){return ml+x*pw}
 function sy(y){return mt+ph*(cfg.max-y)/(cfg.max-cfg.min)}
 function f(n){return n.toFixed(2)}
 var out=['<svg viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg" style="background:transparent" role="img" aria-label="'+k.toUpperCase()+' profile at Pe = '+pe+' showing transported scalar Phi versus spatial coordinate x">'];
 var xt=[0,0.2,0.4,0.6,0.8,1],i,x,y,tfs=lg?(mob?12:12.5):10,afs=lg?(mob?13.5:14.5):11.5;
 for(i=0;i<xt.length;i++){
  x=sx(xt[i]);
  if(i>0&&i<xt.length-1)out.push('<line x1="'+f(x)+'" y1="'+mt+'" x2="'+f(x)+'" y2="'+(mt+ph)+'" stroke="rgba(48,32,21,0.11)" stroke-width="'+(lg?1:0.75)+'"/>');
  out.push('<line x1="'+f(x)+'" y1="'+(mt+ph)+'" x2="'+f(x)+'" y2="'+(mt+ph+(lg?5:3.5))+'" stroke="rgba(48,32,21,0.52)" stroke-width="'+(lg?1.1:0.85)+'"/>');
  out.push('<text x="'+f(x)+'" y="'+(mt+ph+(lg?19:14.5))+'" text-anchor="middle" fill="rgba(48,32,21,0.8)" font-family="'+ff+'" font-size="'+tfs+'">'+xt[i]+'</text>');
 }
 for(i=0;i<cfg.t.length;i++){
  var tv=cfg.t[i];y=sy(tv);
  var isZ=cfg.min<0&&tv===0;
  if(tv!==cfg.min&&tv!==cfg.max)out.push('<line x1="'+ml+'" y1="'+f(y)+'" x2="'+(ml+pw)+'" y2="'+f(y)+'" stroke="'+(isZ?'rgba(48,32,21,0.28)':'rgba(48,32,21,0.11)')+'" stroke-width="'+(isZ?(lg?1.2:0.9):(lg?1:0.75))+'"/>');
  out.push('<line x1="'+(ml-(lg?5:3.5))+'" y1="'+f(y)+'" x2="'+ml+'" y2="'+f(y)+'" stroke="rgba(48,32,21,0.52)" stroke-width="'+(lg?1.1:0.85)+'"/>');
  out.push('<text x="'+(ml-(lg?8.5:6.5))+'" y="'+f(y+(lg?4.2:3.4))+'" text-anchor="end" fill="rgba(48,32,21,0.8)" font-family="'+ff+'" font-size="'+tfs+'">'+fmtTick(tv)+'</text>');
 }
 out.push('<rect x="'+ml+'" y="'+mt+'" width="'+pw+'" height="'+ph+'" fill="none" stroke="rgba(48,32,21,0.18)" stroke-width="'+(lg?1:0.75)+'"/>');
 out.push('<polyline points="'+ml+','+mt+' '+ml+','+(mt+ph)+' '+(ml+pw)+','+(mt+ph)+'" fill="none" stroke="rgba(48,32,21,0.58)" stroke-width="'+(lg?1.25:1)+'"/>');
 out.push('<text x="'+f(ml+pw/2)+'" y="'+(H-(lg?7:4))+'" text-anchor="middle" fill="#302015" font-family="'+ff+'" font-size="'+afs+'">'+(lg?'Spatial coordinate, <tspan font-style="italic">x</tspan>':'<tspan font-style="italic">x</tspan>')+'</text>');
 if(lg){
  var yx=mob?16:20;
  out.push('<text x="'+yx+'" y="'+f(mt+ph/2)+'" text-anchor="middle" fill="#302015" font-family="'+ff+'" font-size="'+afs+'" transform="rotate(-90 '+yx+' '+f(mt+ph/2)+')">Transported scalar, &#934;</text>');
 }else{
  out.push('<text x="11" y="'+f(mt+ph/2+4)+'" text-anchor="middle" fill="#302015" font-family="'+ff+'" font-size="'+afs+'">&#934;</text>');
 }
 var exPts=[];
 for(i=0;i<=50;i++){x=0.85*i/50;exPts.push(f(sx(x))+','+f(sy(exactPhi(x,pe))))}
 for(i=1;i<=40;i++){x=0.85+0.12*i/40;exPts.push(f(sx(x))+','+f(sy(exactPhi(x,pe))))}
 for(i=1;i<=40;i++){x=0.97+0.03*i/40;exPts.push(f(sx(x))+','+f(sy(exactPhi(x,pe))))}
 out.push('<polyline points="'+exPts.join(' ')+'" fill="none" stroke="#302015" stroke-width="'+(lg?2.2:1.6)+'" stroke-linejoin="round"/>');
 var vba=[100].concat(d.vba[pi],[0]),vPts=[];
 for(i=0;i<9;i++)vPts.push(f(sx(SOLVER_XS[i]))+','+f(sy(vba[i])));
 out.push('<polyline points="'+vPts.join(' ')+'" fill="none" stroke="#986B3D" stroke-width="'+(lg?1.95:1.4)+'"/>');
 var ofArr=d.of?[100].concat(d.of[pi],[0]):null;
 if(ofArr){
  var oPts=[];for(i=0;i<9;i++)oPts.push(f(sx(SOLVER_XS[i]))+','+f(sy(ofArr[i])));
  out.push('<polyline points="'+oPts.join(' ')+'" fill="none" stroke="#302015" stroke-width="'+(lg?1.75:1.25)+'" stroke-dasharray="'+(lg?'6 4':'4.5 3')+'"/>');
 }
 var r=lg?4.3:2.9,sw=lg?1.1:0.75;
 for(i=0;i<9;i++){
  var cx=sx(SOLVER_XS[i]),cy=sy(vba[i]);
  var tip=lg?'<title>'+(i===0?'West boundary (x = 0)':i===8?'East boundary (x = 1)':'Cell '+i+' (x = '+SOLVER_XS[i].toFixed(3)+')')+': VBA \u03A6 = '+vba[i].toFixed(4)+'</title>':'';
  out.push('<circle cx="'+f(cx)+'" cy="'+f(cy)+'" r="'+r+'" fill="#986B3D" stroke="#EDE3D2" stroke-width="'+sw+'">'+tip+'</circle>');
 }
 if(ofArr){
  var sq=lg?10.4:7.2,hs=sq/2,osw=lg?1.55:1.15;
  for(i=0;i<9;i++){
   var ox=sx(SOLVER_XS[i]),oy=sy(ofArr[i]);
   var otip=lg?'<title>'+(i===0?'West boundary (x = 0)':i===8?'East boundary (x = 1)':'Cell '+i+' (x = '+SOLVER_XS[i].toFixed(3)+')')+': OpenFOAM \u03A6 = '+ofArr[i].toFixed(4)+'</title>':'';
   out.push('<rect x="'+f(ox-hs)+'" y="'+f(oy-hs)+'" width="'+sq+'" height="'+sq+'" rx="0.6" fill="none" stroke="#302015" stroke-width="'+osw+'">'+otip+'</rect>');
  }
 }
 out.push('</svg>');
 return out.join('');
}
var EXP_ICO='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M7.5 1.5h3v3M4.5 10.5h-3v-3M10.5 1.5L6.8 5.2M1.5 10.5l3.7-3.7"/></svg>';
function solverPlateHtml(sc){
 var subLet='abcdef',cards=SOLVER_PES.map(function(pe,pi){
  var lbl='('+subLet.charAt(pi)+') <var>Pe</var> = '+pe;
  return '<div class="sc-plot"><button type="button" class="sc-plot-hit" data-sk="'+sc.k+'" data-pi="'+pi+'" aria-label="View figure: '+sc.title+', Pe = '+pe+'">'+renderPlotSvg(sc.k,pi,false)+'</button><div class="sc-pfoot"><span class="sc-plab">'+lbl+'</span><button type="button" class="sc-zoom" data-sk="'+sc.k+'" data-pi="'+pi+'" aria-label="View figure: '+sc.title+', Pe = '+pe+'">View figure'+EXP_ICO+'</button></div></div>';
 }).join('');
 return '<section class="sc-plate" data-plate="'+sc.k+'"><div class="sc-ph"><h3>'+sc.title+'<span class="sfig">'+sc.fig+'</span></h3><span class="sc-badge">'+sc.badge+'</span></div><p class="sc-pnote">'+sc.note+'</p><div class="sc-grid">'+cards+'</div></section>';
}
function fmtInt(v){return String(v).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
function renderSirajMeshSvg(lg){
 var mob=lg&&innerWidth<560;
 var W=lg?(mob?620:820):760,H=lg?(mob?360:400):346;
 var ml=lg?(mob?58:70):64,mr=lg?32:28,mt=lg?26:22,mb=lg?54:50;
 var pw=W-ml-mr,ph=H-mt-mb;
 var logMin=5,logMax=7.72,yMin=0,yMax=9;
 var sx=function(n){return ml+((Math.log(n)/Math.LN10-logMin)/(logMax-logMin))*pw};
 var sy=function(y){return mt+((yMax-y)/(yMax-yMin))*ph};
 var f=function(v){return v.toFixed(1)},ff='Source Serif 4,Georgia,Times New Roman,serif';
 var tfs=lg?(mob?12.5:13.5):12.5,afs=lg?(mob?13.5:14.5):13.5,lfs=lg?(mob?11.5:12.5):11.5;
 var out=['<svg viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Supersonic CFD mesh-convergence study plotting drag coefficient CD against number of elements on a logarithmic scale across eight meshes M1 to M8, highlighting selected mesh M6 at 14.8 million elements and CD 0.9884">'];
 [0,2,4,6,8].forEach(function(v){
  var py=sy(v);
  if(v>0)out.push('<line x1="'+ml+'" y1="'+f(py)+'" x2="'+(ml+pw)+'" y2="'+f(py)+'" stroke="rgba(48,32,21,0.09)" stroke-width="0.9"/>');
  out.push('<line x1="'+(ml-5)+'" y1="'+f(py)+'" x2="'+ml+'" y2="'+f(py)+'" stroke="rgba(48,32,21,0.55)" stroke-width="1"/>');
  out.push('<text x="'+(ml-9)+'" y="'+f(py+4)+'" text-anchor="end" fill="rgba(48,32,21,0.78)" font-family="'+ff+'" font-size="'+tfs+'">'+v+'</text>');
 });
 var y6=sy(0.9884);
 out.push('<line x1="'+ml+'" y1="'+f(y6)+'" x2="'+(ml+pw)+'" y2="'+f(y6)+'" stroke="rgba(152,107,61,0.34)" stroke-width="1" stroke-dasharray="4 4"/>');
 [5,6,7].forEach(function(dec){
  var px=sx(Math.pow(10,dec));
  out.push('<line x1="'+f(px)+'" y1="'+(mt+ph)+'" x2="'+f(px)+'" y2="'+(mt+ph+6)+'" stroke="rgba(48,32,21,0.6)" stroke-width="1.1"/>');
  out.push('<text x="'+f(px)+'" y="'+(mt+ph+22)+'" text-anchor="middle" fill="rgba(48,32,21,0.82)" font-family="'+ff+'" font-size="'+tfs+'">10<tspan dy="-4.5" font-size="'+(tfs-2.5)+'">'+dec+'</tspan></text>');
  [2,3,4,5,6,7,8,9].forEach(function(m){
   var val=m*Math.pow(10,dec);
   if(Math.log(val)/Math.LN10<=logMax){
    var mx=sx(val);
    out.push('<line x1="'+f(mx)+'" y1="'+(mt+ph)+'" x2="'+f(mx)+'" y2="'+(mt+ph+3.5)+'" stroke="rgba(48,32,21,0.32)" stroke-width="0.85"/>');
   }
  });
 });
 out.push('<rect x="'+ml+'" y="'+mt+'" width="'+pw+'" height="'+ph+'" fill="none" stroke="rgba(48,32,21,0.18)" stroke-width="1"/>');
 out.push('<polyline points="'+ml+','+mt+' '+ml+','+(mt+ph)+' '+(ml+pw)+','+(mt+ph)+'" fill="none" stroke="rgba(48,32,21,0.62)" stroke-width="1.25"/>');
 out.push('<text x="'+f(ml+pw/2)+'" y="'+(H-8)+'" text-anchor="middle" fill="#302015" font-family="'+ff+'" font-size="'+afs+'">Number of elements (log scale)</text>');
 out.push('<text x="19" y="'+f(mt+ph/2)+'" text-anchor="middle" fill="#302015" font-family="'+ff+'" font-size="'+afs+'" transform="rotate(-90 19 '+f(mt+ph/2)+')">Drag coefficient, <tspan font-style="italic">C</tspan><tspan dy="3.5" font-size="'+(afs-3)+'">D</tspan></text>');
 var pts=SIRAJ_MESH.map(function(d){return f(sx(d.n))+','+f(sy(d.cd))}).join(' ');
 out.push('<polyline points="'+pts+'" fill="none" stroke="#302015" stroke-width="'+(lg?2.1:1.85)+'" stroke-linejoin="round"/>');
 var offs={M1:[12,4,'start'],M2:[11,-5,'start'],M3:[10,-8,'start'],M4:[8,-10,'start'],M5:[0,-12,'middle'],M6:[0,-16,'middle'],M7:[0,20,'middle'],M8:[0,-12,'middle']};
 SIRAJ_MESH.forEach(function(d){
  var cx=sx(d.n),cy=sy(d.cd),o=offs[d.m];
  var tip='<title>'+d.m+': '+fmtInt(d.n)+' elements, CD = '+d.cd.toFixed(4)+(d.sel?' (Selected mesh)':'')+'</title>';
  if(d.sel){
   out.push('<circle cx="'+f(cx)+'" cy="'+f(cy)+'" r="'+(lg?10.5:9.5)+'" fill="rgba(152,107,61,0.16)" stroke="#986B3D" stroke-width="1.2"/>');
   out.push('<circle cx="'+f(cx)+'" cy="'+f(cy)+'" r="'+(lg?5.2:4.7)+'" fill="#986B3D" stroke="#F5EFE4" stroke-width="1.6">'+tip+'</circle>');
   var bw=206,bh=46,boxX=Math.min(Math.max(ml+12,cx-bw/2),ml+pw-bw-12),by=mt+(lg?56:48);
   out.push('<line x1="'+f(cx)+'" y1="'+f(cy-11)+'" x2="'+f(cx)+'" y2="'+f(by+bh-16)+'" stroke="#986B3D" stroke-width="1.1" stroke-dasharray="3 3"/>');
   out.push('<rect x="'+f(boxX)+'" y="'+f(by-16)+'" width="'+bw+'" height="'+bh+'" rx="4" fill="#F5EFE4" stroke="rgba(152,107,61,0.52)" stroke-width="1.1"/>');
   out.push('<text x="'+f(boxX+bw/2)+'" y="'+f(by+3)+'" text-anchor="middle" fill="#7F572F" font-family="'+ff+'" font-weight="700" font-size="'+(lfs+0.5)+'">Selected Mesh M6</text>');
   out.push('<text x="'+f(boxX+bw/2)+'" y="'+f(by+21)+'" text-anchor="middle" fill="#302015" font-family="'+ff+'" font-size="'+lfs+'">14.81M elements &#183; <tspan font-style="italic">C</tspan><tspan dy="2.5" font-size="'+(lfs-2.5)+'">D</tspan><tspan dy="-2.5"> = 0.9884</tspan></text>');
  }else{
   out.push('<circle cx="'+f(cx)+'" cy="'+f(cy)+'" r="'+(lg?4.2:3.8)+'" fill="#F5EFE4" stroke="#302015" stroke-width="1.65">'+tip+'</circle>');
   out.push('<text x="'+f(cx+o[0])+'" y="'+f(cy+o[1])+'" text-anchor="'+o[2]+'" fill="rgba(48,32,21,0.82)" font-family="'+ff+'" font-weight="600" font-size="'+lfs+'">'+d.m+'</text>');
  }
 });
 out.push('</svg>');
 return out.join('');
}

/* image slot feedback */
function imgOk(img){var s=img&&img.closest('.slot');if(!s)return;if(img.naturalWidth>0){img.classList.add('ok');s.classList.add('has-img')}else imgFail(img)}
function imgFail(img){var s=img&&img.closest('.slot');if(s)s.classList.remove('has-img');if(img&&img.parentNode)img.parentNode.removeChild(img)}
function initSlots(el){
 (el||document).querySelectorAll('.slot img').forEach(function(img){
  var src=(img.getAttribute('src')||'').trim();
  if(!src){imgFail(img);return}
  if(img.naturalWidth>0)imgOk(img);
  else if(img.complete&&img.getAttribute('loading')!=='lazy')imgFail(img);
 });
}
document.addEventListener('load',function(e){if(e.target&&e.target.tagName==='IMG'&&e.target.closest('.slot'))imgOk(e.target)},true);
document.addEventListener('error',function(e){if(e.target&&e.target.tagName==='IMG'&&e.target.closest('.slot'))imgFail(e.target)},true);
initSlots(document);

/* static subpage interactivity (no page building) */
var view=document.getElementById('view'),home=document.getElementById('top');
function initSolverView(){
 var val=document.getElementById('scVal');if(!val)return;
 var plates=document.getElementById('scPlates'),legWrap=document.getElementById('scLegWrap');
 val.querySelectorAll('[data-sf]').forEach(function(b){b.onclick=function(){
  val.querySelectorAll('[data-sf]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
  var sc=SOLVER_SCHEMES.filter(function(x){return x.k===b.dataset.sf})[0];
  if(!sc)return;
  plates.innerHTML=solverPlateHtml(sc);
  legWrap.innerHTML=plotLegend(sc.val);
 }});
 plates.addEventListener('click',function(e){
  var t=e.target.closest('[data-sk][data-pi]');
  if(t)openChartModal(t.dataset.sk,+t.dataset.pi);
 });
}
if(staticPage&&view){
 initSlots(view);
 if(staticPage==='solver')initSolverView();
 view.addEventListener('click',function(e){
  var lb=e.target.closest('[data-lb]');
  if(lb){openImgModal(lb.dataset.lb,lb.dataset.lbg);return}
  if(e.target.closest('[data-mesh-modal]'))openSirajMeshModal();
 });
 if(staticPage==='archive')view.querySelectorAll('.flt button').forEach(function(b){
  b.onclick=function(){
   view.querySelectorAll('.flt button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
   var f=b.dataset.f;
   view.querySelectorAll('.pc').forEach(function(w){w.hidden=f!=='-1'&&w.dataset.g.split(',').indexOf(f)<0});
  };
 });
}

/* navigation */
var navEl=document.querySelector('nav'),mb=document.getElementById('mb'),mn=document.getElementById('menu');
var links=[].slice.call(document.querySelectorAll('#menu a'));
function closeNav(){if(mn.classList.contains('open')){mn.classList.remove('open');mb.setAttribute('aria-expanded','false')}}
mb.onclick=function(){var o=mn.classList.toggle('open');mb.setAttribute('aria-expanded',o)};
mn.addEventListener('click',function(e){if(e.target.tagName==='A')closeNav()});
document.addEventListener('click',function(e){if(mn.classList.contains('open')&&!navEl.contains(e.target))closeNav()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&mn.classList.contains('open')){closeNav();mb.focus()}});
addEventListener('resize',function(){if(innerWidth>640)closeNav()});

/* certifications marquee animation + card drag-to-scrub (markup is static HTML) */
var mt=document.getElementById('mt'),mq=document.getElementById('mq'),lastW=0,mqReps=0;
function syncMarquee(){
 var vw=innerWidth;lastW=vw;
 var realCards=[].slice.call(mt.children).filter(function(el){return el.getAttribute('aria-hidden')!=='true'});
 var baseCount=realCards.length;
 if(!baseCount)return;
 if(still){mq.classList.add('static');mt.style.animation='none';return}
 mq.classList.remove('static');
 var gap=parseFloat(getComputedStyle(mt).columnGap||getComputedStyle(mt).gap)||22;
 var setW=0;
 for(var i=0;i<baseCount;i++)setW+=realCards[i].getBoundingClientRect().width;
 setW+=gap*baseCount;
 var reps=Math.min(6,Math.max(1,Math.ceil(vw/Math.max(120,setW))));
 var targetCount=reps*2*baseCount;
 if(mt.children.length!==targetCount){
  var seed=[].slice.call(mt.children,0,baseCount);
  while(mt.children.length>baseCount)mt.removeChild(mt.lastElementChild);
  var frag=document.createDocumentFragment();
  for(var r=1;r<reps*2;r++){
   for(var j=0;j<seed.length;j++){
    var clone=seed[j].cloneNode(true);
    clone.setAttribute('aria-hidden','true');
    clone.querySelectorAll('a,button').forEach(function(el){el.setAttribute('tabindex','-1')});
    frag.appendChild(clone);
   }
  }
  mt.appendChild(frag);initSlots(mt);
 }
 var half=setW*reps;
 if(reps!==mqReps||!mt.style.getPropertyValue('--sh')){
  mqReps=reps;
  mt.style.setProperty('--sh',(-half)+'px');
  mt.style.animation='';
  mt.style.animationDuration=(half/38)+'s';
 }
}
if(!staticPage&&mt&&mq){
 syncMarquee();
 var rb;addEventListener('resize',function(){clearTimeout(rb);rb=setTimeout(function(){if(Math.abs(innerWidth-lastW)>150)syncMarquee()},250)});
 var mqDrag=false,mqMoved=false,mqStartX=0,mqStartOffset=0,mqHalf=0,mqDragOff=0,mqSupClick=false;
 function mqCurrentX(){
  var tr=getComputedStyle(mt).transform;
  if(!tr||tr==='none')return 0;
  var m=tr.match(/matrix(?:3d)?\(([^)]+)\)/);
  if(!m)return 0;
  var p=m[1].split(',');
  return p.length>=13?parseFloat(p[12])||0:parseFloat(p[4])||0;
 }
 function mqWrap(x,h){
  if(!h||h<=0)return x;
  while(x>0)x-=h;
  while(x<=-h)x+=h;
  return x;
 }
 mq.addEventListener('pointerdown',function(e){
  if(still||e.button!==0||!e.target.closest||!e.target.closest('.cc'))return;
  mqHalf=Math.abs(parseFloat(mt.style.getPropertyValue('--sh'))||0);
  if(!mqHalf)return;
  mqDrag=true;mqMoved=false;mqSupClick=false;mqStartX=e.clientX;
  mqStartOffset=mqCurrentX();mqDragOff=mqStartOffset;
  mq.classList.add('is-dragging');
  mt.style.animation='none';
  mt.style.transform='translateX('+mqStartOffset+'px)';
 });
 addEventListener('pointermove',function(e){
  if(!mqDrag)return;
  var dx=e.clientX-mqStartX;
  if(Math.abs(dx)>5)mqMoved=true;
  if(!mqMoved)return;
  mqDragOff=mqWrap(mqStartOffset+dx,mqHalf);
  mt.style.transform='translateX('+mqDragOff+'px)';
 },{passive:true});
 function mqEndDrag(){
  if(!mqDrag)return;
  mqDrag=false;
  mq.classList.remove('is-dragging');
  if(mqMoved){mqSupClick=true;setTimeout(function(){mqSupClick=false},80)}
  var dur=mqHalf/38,frac=mqHalf?(-mqDragOff/mqHalf):0;
  if(frac<0||frac>=1)frac=0;
  mt.style.transform='';
  mt.style.animation='none';
  void mt.offsetWidth;
  mt.style.animation='mq '+dur+'s linear infinite';
  mt.style.animationDelay=(-frac*dur)+'s';
 }
 addEventListener('pointerup',mqEndDrag);
 addEventListener('pointercancel',mqEndDrag);
 mq.addEventListener('click',function(e){if(mqSupClick){e.preventDefault();e.stopPropagation()}},true);
}

/* modals (certificates, figures, CFD charts, mesh study) */
var cm=document.getElementById('cm'),cmi=document.getElementById('cmi'),cmx=document.getElementById('cmx'),lastF=null,lbImg=null,closingFromPop=false;
function pushModalHistory(){if(!history.state||!history.state.cmOpen)history.pushState({cmOpen:true},'',location.href)}
function showModal(){cm.showModal()}
function closeModal(){if(cm.open)cm.close()}
function openC(i){
 var c=C[i];if(!c)return;
 lastF=document.activeElement;cm.style.width='';cm.classList.remove('figm','sr-lb');
 cmx.setAttribute('aria-label','Close certificate details');
 var imgHtml=c.img?'<img src="'+mediaUrl(c.img)+'" alt="Certificate: '+c.n+'" loading="lazy" decoding="async">':'';
 cmi.innerHTML='<div class="cm-media"><div class="slot">'+imgHtml+'</div></div><div class="cm-info"><h2 id="cmt">'+c.n+'</h2><dl class="cm-meta"><div class="cm-row"><dt>Issuer</dt><dd>'+c.s+'</dd></div><div class="cm-row"><dt>Certificate ID</dt><dd class="cm-id">'+c.i+'</dd></div><div class="cm-row"><dt>About</dt><dd>'+c.d+'</dd></div></dl><div class="cm-act"><a class="btn pri" href="'+c.url+'" target="_blank" rel="noopener noreferrer">Verify certificate &#8599;<span class="sr"> (opens in a new tab)</span></a></div></div>';
 initSlots(cmi);document.body.style.overflow='hidden';cm.scrollTop=0;cmi.scrollTop=0;
 if(!cm.open){pushModalHistory();showModal()}
}
function fitLightbox(){
 if(!cm.open||!cm.classList.contains('sr-lb')||!lbImg||!lbImg.naturalWidth)return;
 var vw=innerWidth,vh=innerHeight,pad=vw<=640?52:76;
 var maxCardW=Math.min(1120,vw-28),maxImgW=Math.max(220,maxCardW-pad);
 var maxImgH=Math.min(640,Math.max(220,Math.round(vh*0.66)));
 var ar=lbImg.naturalWidth/lbImg.naturalHeight;
 var targetImgW=Math.min(maxImgW,Math.round(maxImgH*ar));
 var cardW=vw<=640?maxCardW:Math.min(maxCardW,Math.max(Math.min(maxCardW,640),targetImgW+pad));
 cm.style.width=cardW+'px';
 lbImg.style.width=Math.min(targetImgW,cardW-pad)+'px';
 lbImg.style.height='auto';
}
function openImgModal(key,group){
 var f=group==='cspass'?CSPASS_FIGS[key]:(group==='tekno'?TEKNO_FIGS[key]:SIRAJ_FIGS[key]);
 var src=group==='cspass'?CSPASS_IMG[key]:(group==='tekno'?TEKNO_IMG[key]:SIRAJ_IMG[key]);
 if(!f||!src)return;
 lastF=document.activeElement;cm.style.width='';cm.classList.add('figm','sr-lb');
 cmx.setAttribute('aria-label','Close figure');document.body.style.overflow='hidden';
 cmi.textContent='';
 var head=document.createElement('div');head.className='figm-head';
 var hwrap=document.createElement('div');
 var kick=document.createElement('span');kick.className='sr-lb-kicker';
 kick.textContent='Figure '+f.n+' \u00b7 '+(group==='cspass'?'CS:Pass':(group==='tekno'?'TEKNOFEST 2026':'SIRAJ-01'));
 var h2=document.createElement('h2');h2.id='cmt';h2.textContent=f.t;
 hwrap.appendChild(kick);hwrap.appendChild(h2);head.appendChild(hwrap);
 var stage=document.createElement('div');stage.className='sr-lb-stage';
 var img=document.createElement('img');img.className='sr-lb-img';img.decoding='sync';img.alt='Enlarged visual for '+f.t;img.src=mediaUrl(src);
 lbImg=img;stage.appendChild(img);
 var cap=document.createElement('div');cap.className='sr-lb-note';cap.innerHTML=f.modalCap||('<p>'+(f.cap||'')+'</p>');
 cap.querySelectorAll('img').forEach(function(image){image.src=mediaUrl(image.getAttribute('src')||'')});
 cmi.appendChild(head);cmi.appendChild(stage);cmi.appendChild(cap);
 cm.scrollTop=0;cmi.scrollTop=0;
 if(!cm.open){pushModalHistory();showModal()}
 cmi.scrollTop=0;
 if(img.complete&&img.naturalWidth)fitLightbox();else img.onload=fitLightbox;
}
function openSirajMeshModal(){
 lastF=document.activeElement;cm.style.width='';cm.classList.remove('sr-lb');cm.classList.add('figm');
 cmx.setAttribute('aria-label','Close mesh-convergence graph');document.body.style.overflow='hidden';
 var rows=SIRAJ_MESH.map(function(d,i){
  var chg=i===0?'\u2014':((((d.cd-SIRAJ_MESH[i-1].cd)/SIRAJ_MESH[i-1].cd)*100)>=0?'+':'')+(((d.cd-SIRAJ_MESH[i-1].cd)/SIRAJ_MESH[i-1].cd)*100).toFixed(2)+'%';
  return '<tr'+(d.sel?' class="is-sel"':'')+'><td>'+d.m+(d.sel?' (Selected)':'')+'</td><td>'+fmtInt(d.n)+'</td><td>'+d.cd.toFixed(4)+'</td><td>'+chg+'</td></tr>';
 }).join('');
 cmi.innerHTML='<div class="figm-head"><div><span class="sr-lb-kicker">Figure 8 \u00b7 SIRAJ-01</span><h2 id="cmt">Supersonic CFD Mesh-Convergence Study (<var>M</var><sub>&infin;</sub> = 1.523)</h2></div><span class="figm-sub">8 Grid Levels \u00b7 Selected M6</span></div>'+
  '<div class="figm-stage">'+renderSirajMeshSvg(true)+'</div>'+
  '<div class="figm-bar"><p class="figm-cap">Drag coefficient (<var>C</var><sub>D</sub>) versus element count on a logarithmic scale across eight refinement levels. Values report successive mesh-to-mesh changes used to evaluate grid sensitivity; the predicted drag coefficient shows a slight increase between M7 (0.9578) and M8 (0.9705), despite the finer mesh.</p></div>'+
  '<div class="figm-tblw"><table class="figm-tbl sr-mesh-tbl" aria-label="CFD mesh-convergence numerical data"><thead><tr><th>Mesh</th><th>Elements</th><th>Drag coeff. (<var>C</var><sub>D</sub>)</th><th>Mesh-to-mesh change</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
 cm.scrollTop=0;cmi.scrollTop=0;if(!cm.open){pushModalHistory();showModal()}cmi.scrollTop=0;
}
function openChartModal(k,pi,stay){
 var sc=SOLVER_SCHEMES.filter(function(x){return x.k===k})[0],d=SOLVER_DATA[k];if(!sc||!d)return;
 if(!stay){lastF=document.activeElement;cm.style.width='';cm.classList.remove('sr-lb');cm.classList.add('figm');cmx.setAttribute('aria-label','Close graph');document.body.style.overflow='hidden'}
 var pe=SOLVER_PES[pi],hasOF=!!d.of;
 var peBtns=SOLVER_PES.map(function(v,idx){return '<button type="button" aria-pressed="'+(idx===pi)+'" data-mpe="'+idx+'"><var>Pe</var> = '+v+'</button>'}).join('');
 var ths='<th>Series</th>'+[1,2,3,4,5,6,7].map(function(n){return '<th>&Phi;<sub>'+n+'</sub></th>'}).join('');
 var exRow='<tr><td>Exact</td>'+[1,2,3,4,5,6,7].map(function(n){return '<td>'+exactPhi(SOLVER_XS[n],pe).toFixed(4)+'</td>'}).join('')+'</tr>';
 var vbaRow='<tr><td>VBA</td>'+d.vba[pi].map(function(v){return '<td>'+(v<0?'\u2212'+Math.abs(v).toFixed(4):v.toFixed(4))+'</td>'}).join('')+'</tr>';
 var ofRow=hasOF?'<tr><td>OpenFOAM</td>'+d.of[pi].map(function(v){return '<td>'+(v<0?'\u2212'+Math.abs(v).toFixed(4):v.toFixed(4))+'</td>'}).join('')+'</tr>':'';
 cmi.innerHTML='<div class="figm-head"><h2 id="cmt">'+sc.title+' &mdash; <var>Pe</var> = '+pe+'</h2><span class="figm-sub">'+sc.badge+'</span></div>'+
  '<div class="figm-pe" role="group" aria-label="Select Péclet number">'+peBtns+'</div>'+
  '<div class="figm-stage">'+renderPlotSvg(k,pi,true)+'</div>'+
  '<div class="figm-bar">'+plotLegend(hasOF)+'<p class="figm-cap">'+sc.note+'</p></div>'+
  '<div class="figm-tblw"><table class="figm-tbl" aria-label="Cell-center scalar values"><thead><tr>'+ths+'</tr></thead><tbody>'+exRow+vbaRow+ofRow+'</tbody></table></div>';
 cmi.querySelectorAll('[data-mpe]').forEach(function(b){b.onclick=function(){openChartModal(k,+b.dataset.mpe,true)}});
 cm.scrollTop=0;cmi.scrollTop=0;if(!cm.open){pushModalHistory();showModal()}cmi.scrollTop=0;
}
document.addEventListener('click',function(e){var b=e.target.closest('.cbtn');if(b)openC(+b.dataset.i)});
cmx.onclick=closeModal;
cm.addEventListener('click',function(e){if(e.target===cm)closeModal()});
addEventListener('popstate',function(){if(cm.open){closingFromPop=true;closeModal();closingFromPop=false}});
cm.addEventListener('close',function(){
 cm.style.width='';if(lbImg){lbImg.style.width='';lbImg.style.height=''}lbImg=null;
 cm.classList.remove('figm','sr-lb');document.body.style.overflow='';
 if(lastF&&document.documentElement.contains(lastF)&&lastF.focus)lastF.focus();
 lastF=null;
 if(!closingFromPop&&history.state&&history.state.cmOpen)history.back();
});
addEventListener('resize',fitLightbox);

/* project stack opening animation */
var stg=document.getElementById('stg'),cards=stg?[].slice.call(stg.children):[],hint=document.getElementById('hint'),intro=document.getElementById('intro'),sw=document.querySelector('.stgw'),fx=false,op=false;
function setFx(){
 if(!stg||!hint)return;
 fx=!still&&innerWidth>900;root.classList.toggle('fx',fx);hint.hidden=!fx;
 if(fx){op=false;cards.forEach(function(c,i){c.style.setProperty('--i',i)});measure();check()}
 else{op=true;stg.classList.add('open');cards.forEach(function(c){c.style.removeProperty('--tx');c.style.removeProperty('--ty');c.style.removeProperty('--rot')})}
}
function measure(){
 if(!fx||!home)return;
 stg.classList.add('nomo','open');
 var s=stg.getBoundingClientRect(),ir=intro.getBoundingClientRect(),w=innerWidth>760,cx=s.left+s.width*(w?.76:.5);
 cards.forEach(function(c,i){
  var r=c.getBoundingClientRect(),o=i-1.5,dx=cx-(r.left+r.width/2),dy=(w?ir.top:s.top)-r.top;
  c.style.setProperty('--tx',(dx+o*-12).toFixed(1)+'px');
  c.style.setProperty('--ty',(dy+i*-7).toFixed(1)+'px');
  c.style.setProperty('--rot',(o*4)+'deg');
  c.style.setProperty('--br',(1-i*.035).toFixed(2));
 });
 stg.classList.toggle('open',op);void stg.offsetWidth;raf(function(){stg.classList.remove('nomo')});
}
function setOp(v){op=v;stg.classList.toggle('open',v);hint.style.opacity=v?0:1}
function check(){
 if(!fx||!home)return;
 var t=sw.getBoundingClientRect().top,H=innerHeight;
 if(!op){if(t<H*.1)setOp(true)}else if(t>H*.5)setOp(false);
}
var rz;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){calcMaxScroll();if((!still&&innerWidth>900)!==fx)setFx();measure();check()},150)});

/* scroll progress bar, active nav section, email copy */
var bar=document.getElementById('bar'),tick=false,maxScroll=1,lastBarS='',clearedTop=false,isScrolling=false,scrollIdleT=0;
var emLnk=document.getElementById('em-lnk'),emLbl=document.getElementById('em-lbl'),emT=0;
if(emLnk&&emLbl){
 emLnk.addEventListener('click',function(){
  if(navigator.clipboard&&navigator.clipboard.writeText){
   navigator.clipboard.writeText('abdelkader.lahmar@etu.enp-oran.dz').then(function(){
    clearTimeout(emT);emLbl.textContent='Email \u00b7 Copied';emT=setTimeout(function(){emLbl.textContent='Email'},2200);
   }).catch(function(){});
  }
 });
}
function calcMaxScroll(){maxScroll=Math.max(1,root.scrollHeight-innerHeight)}
function upd(){
 tick=false;var y=scrollY;check();
 var s=(y/maxScroll).toFixed(3);
 if(s!==lastBarS){lastBarS=s;bar.style.setProperty('--s',s)}
 if(home){
  if(y<160){if(!clearedTop){clearedTop=true;links.forEach(function(a){a.removeAttribute('aria-current')})}}
  else clearedTop=false;
 }
}
addEventListener('scroll',function(){if(!tick){tick=true;raf(upd)}},{passive:true});
var sections=[].slice.call(document.querySelectorAll('main#top section[id]'));
if(sections.length&&window.IntersectionObserver){
 var io=new IntersectionObserver(function(es){
  es.forEach(function(e){if(e.isIntersecting)links.forEach(function(a){a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+e.target.id)})});
 },{rootMargin:'-45% 0px -50% 0px'});
 sections.forEach(function(x){io.observe(x)});
}
var projOpenT=0;
document.addEventListener('click',function(e){
 if(!e.target.closest('a[href="#work"]'))return;
 clearTimeout(projOpenT);
 projOpenT=setTimeout(function(){if(fx&&home&&!op){var r=sw.getBoundingClientRect();if(r.top<innerHeight*0.85&&r.bottom>0)setOp(true)}},1400);
});
setFx();calcMaxScroll();upd();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){calcMaxScroll();measure();check()});
addEventListener('load',function(){calcMaxScroll();measure();check()});

/* custom selectable-text cursor (paused while scrolling) */
if(!still&&window.matchMedia('(hover:hover) and (pointer:fine)').matches){
 var curRaf=0,curX=0,curY=0,curT=null,curDown=false;
 var INT_SEL='a,button,[role=button],.pc,.cc,.cbtn,.sr-fhit,.sr-mesh-card,.sr-mesh-hit,.sc-plot,.sc-plot-hit,summary,select,nav,input,textarea';
 var hitText=function(x,y,el){
  if(!el||!el.closest||el.closest(INT_SEL))return false;
  var node=null,off=0;
  if(document.caretPositionFromPoint){var p=document.caretPositionFromPoint(x,y);if(p){node=p.offsetNode;off=p.offset}}
  else if(document.caretRangeFromPoint){var g=document.caretRangeFromPoint(x,y);if(g){node=g.startContainer;off=g.startOffset}}
  if(!node||node.nodeType!==3)return false;
  var s=node.nodeValue||'';if(!s.trim())return false;
  var a=Math.max(0,off-1),b=Math.min(s.length,off+1);
  if(a===b||!s.slice(a,b).trim())return false;
  var r=document.createRange();r.setStart(node,a);r.setEnd(node,b);
  var rects=r.getClientRects(),pad=3;
  for(var i=0;i<rects.length;i++){var rc=rects[i];if(rc.width>0&&rc.height>0&&x>=rc.left-pad&&x<=rc.right+pad&&y>=rc.top-pad&&y<=rc.bottom+pad)return true}
  return false;
 };
 var syncCur=function(){curRaf=0;if(curDown||isScrolling)return;root.classList.toggle('over-txt',hitText(curX,curY,curT))};
 document.addEventListener('pointermove',function(e){if(e.pointerType&&e.pointerType!=='mouse')return;curX=e.clientX;curY=e.clientY;curT=e.target;if(!curRaf)curRaf=raf(syncCur)},{passive:true});
 document.addEventListener('pointerdown',function(){curDown=true},{passive:true});
 document.addEventListener('pointerup',function(){curDown=false},{passive:true});
 document.addEventListener('pointerleave',function(){root.classList.remove('over-txt')},{passive:true});
 addEventListener('scroll',function(){isScrolling=true;clearTimeout(scrollIdleT);scrollIdleT=setTimeout(function(){isScrolling=false},120);if(root.classList.contains('over-txt'))root.classList.remove('over-txt')},{passive:true});
}

/* entrance reveals */
if(!still&&window.IntersectionObserver){
 root.classList.add('js');
 var ro=new IntersectionObserver(function(es){
  es.forEach(function(e){if(e.isIntersecting){var t=e.target;ro.unobserve(t);t.classList.add('in');setTimeout(function(){t.classList.remove('rv','in')},1300)}});
 },{rootMargin:'0px 0px -8% 0px'});
 document.querySelectorAll('.rv').forEach(function(e,i){e.style.setProperty('--d',((i%3)*.08)+'s');ro.observe(e)});
}
})();
