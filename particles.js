// Points are sampled from the surfaces and mouldings of each exhibit.
// Preview, camera and spatial AR share the same geometry.
function exhibitCloud(id) {
  let seed=221;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pts=[], tau=Math.PI*2;
  const ivory=[.94,.89,.73], brass=[1,.72,.35], steel=[.62,.75,.70], vermilion=[.99,.36,.24], slate=[.43,.51,.52];
  function point(x,y,z,col){const light=.71+.29*rnd();pts.push([x,y,z,col[0]*light,col[1]*light,col[2]*light]);}
  function line(a,b,col,density=75){
    const count=Math.max(3,Math.ceil(Math.hypot(...a.map((v,i)=>b[i]-v))*density));
    for(let i=0;i<=count;i++){const t=i/count;point(...a.map((v,j)=>v+(b[j]-v)*t),col);}
  }
  function box(x,y,z,w,h,d,col,fill=0){
    const nodes=Array.from({length:8},(_,i)=>[x+((i&1)?1:-1)*w/2,y+((i&2)?1:-1)*h/2,z+((i&4)?1:-1)*d/2]);
    for(let i=0;i<8;i++)for(const bit of [1,2,4])if(!(i&bit))line(nodes[i],nodes[i|bit],col);
    for(let i=0;i<fill;i++)point(x+(rnd()-.5)*w,y+(rnd()-.5)*h,z+d/2,col);
  }
  function ring(x,y,z,r,thick,col,n=1100){for(let i=0;i<n;i++){const a=rnd()*tau,b=rnd()*tau,rr=r+thick*Math.cos(b);point(x+rr*Math.cos(a),y+rr*Math.sin(a),z+thick*Math.sin(b),col);}}
  function letters(word,x,y,z,w,h,col){
    const c=document.createElement('canvas');c.width=500;c.height=100;const g=c.getContext('2d',{willReadFrequently:true});
    g.fillStyle='#fff';g.font='bold 80px Arial';g.textBaseline='middle';g.textAlign='center';g.fillText(word,250,53,490);
    const px=g.getImageData(0,0,500,100).data;let min=500,max=0;
    for(let j=0;j<100;j+=2)for(let i=0;i<500;i+=2)if(px[(j*500+i)*4+3]>140){min=Math.min(i,min);max=Math.max(i,max);}
    for(let j=0;j<100;j+=4)for(let i=min;i<=max;i+=4)if(px[(j*500+i)*4+3]>120)point(x+((i-min)/(max-min)-.5)*w,y+(.5-j/100)*h,z,col);
  }
  if(id==='address'){
    box(0,-.10,0,.95,1.53,.14,steel,970);
    for(const x of [-.26,.26])for(const y of [-.59,-.05,.39]){
      const h=y<-.3?.38:y>.3?.22:.50;box(x,y,.087,.36,h,.035,ivory);box(x,y,.112,.30,h-.06,.025,steel);}
    for(const x of [-.55,.55])box(x,-.06,-.01,.10,1.73,.22,ivory,60);
    box(0,-.96,.075,1.31,.11,.40,slate,140);box(0,-.88,.02,1.17,.08,.32,ivory,100);
    for(const radius of [.48,.54,.59])for(let i=0;i<=165;i++){const a=Math.PI*i/165;point(Math.cos(a)*radius,.70+Math.sin(a)*radius,.10,ivory);}
    for(let i=0;i<9;i++){const a=Math.PI*i/8;line([0,.70,.09],[Math.cos(a)*.47,.70+Math.sin(a)*.47,.09],steel);}
    box(0,.65,.13,1.06,.09,.15,ivory);letters('221B',0,.80,.16,.58,.20,brass);
    ring(.02,.09,.15,.055,.011,brass,220);box(0,-.31,.12,.23,.042,.04,brass);
  }else if(id==='detective'){
    const cx=-.25,cy=.34;ring(cx,cy,0,.49,.045,brass,2400);ring(cx,cy,-.07,.49,.025,ivory,1100);
    for(let i=0;i<530;i++){const r=Math.sqrt(rnd())*.47,a=rnd()*tau;point(cx+r*Math.cos(a),cy+r*Math.sin(a),.07*(1-r*r/.24),steel);}
    const ax=.64,ay=-.77;
    for(let i=0;i<2200;i++){const t=rnd(),a=rnd()*tau,r=.064+.032*Math.sin(t*Math.PI)+.008*Math.cos(t*28*Math.PI),l=.48+t*.94;
      point(cx+ax*l-ay*Math.cos(a)*r,cy+ay*l+ax*Math.cos(a)*r,Math.sin(a)*r,t<.13||t>.93?brass:slate);}
  }else{
    ring(0,.08,0,.62,.098,vermilion,2900);ring(0,.08,.07,.72,.008,brass,610);
    box(0,.08,.13,1.79,.30,.11,slate,600);letters('BAKER STREET',0,.08,.20,1.51,.27,ivory);
    for(const x of [-.54,.54])box(x,-.68,-.08,.065,.72,.12,steel,65);
    box(0,-1.035,-.02,1.34,.075,.31,slate,130);
  }
  return pts;
}
let viewerRun=null;
function openViewer(e,unlocked){
  const dialog=$('viewer'),canvas=$('cloud'),video=$('feed'),stage=$('stage'),message=$('view-status');
  const points=exhibitCloud(e.id), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const context=canvas.getContext('2d');
  const run={live:true,frame:0,stream:null,session:null,angle:e.id==='address'?.21:-.18,pitch:-.07,last:0,drag:null};
  const film = new ExhibitFilm(e, reduced), scene = new StoryCloud(points, e.id);
  const framing = storyFraming[e.id];
  const lens=new DetailLens(e), lensBuffer=document.createElement('canvas');
  const scan=$('scan-toggle'),readout=$('lens-readout');
  const palette = new Map();
  const syncPanel = filmPanel($('film-panel'), film, updatePanel);
  function updatePanel() {
    syncPanel();
    $('model-story').hidden = lens.active || !film.done;
    $('film-panel').hidden = lens.active;
  }
  function freeView() { film.finish(); updatePanel(); }
  viewerRun=run;
  $('model-index').textContent='EXHIBIT '+e.number+' / POINT CLOUD';
  $('model-name').textContent=e.model;$('model-story').textContent=unlocked?e.story:e.fragment;
  $('mode').textContent='3D STUDY';message.textContent='Drag to turn the model. The camera view layers it over your surroundings.';
  $('camera').textContent='Use camera';$('camera').disabled=false;$('spatial').hidden=true;
  function setScan(active){
    if(active){freeView();lens.start();run.angle=0;run.pitch=0;}
    else lens.reset();
    scan.setAttribute('aria-pressed',String(active));scan.textContent=active?'Exit lens':'Scan details';
    readout.hidden=!active;$('rotate').hidden=active;updatePanel();
    if(active){message.textContent=lens.file.sign+' Drag or use the arrow keys to bring the detail to the centre. Hold still to scan.';canvas.focus({preventScroll:true});}
    else message.textContent='Drag to turn the model. Select Scan details to inspect it.';
  }
  setScan(false);scan.onclick=()=>setScan(!lens.active);
  function pan(x,y){
    lens.panX=Math.max(-stage.clientWidth/2,Math.min(stage.clientWidth/2,lens.panX+x));
    lens.panY=Math.max(-stage.clientHeight/2,Math.min(stage.clientHeight/2,lens.panY+y));
  }
  canvas.onkeydown=ev=>{
    if(!lens.active)return;
    const delta={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[ev.key];
    if(delta){ev.preventDefault();pan(...delta);}
  };
  $('rotate').onclick=()=>{freeView();run.angle+=Math.PI/6;};$('close-view').onclick=()=>dialog.close();
  canvas.onpointerdown=ev=>{freeView();canvas.setPointerCapture(ev.pointerId);run.drag=[ev.clientX,ev.clientY];};
  canvas.onpointermove=ev=>{if(!run.drag)return;const dx=ev.clientX-run.drag[0],dy=ev.clientY-run.drag[1];if(lens.active)pan(dx,dy);else{run.angle+=dx*.012;run.pitch=Math.max(-1,Math.min(1,run.pitch+dy*.009));}run.drag=[ev.clientX,ev.clientY];};
  canvas.onpointerup=canvas.onpointercancel=()=>{run.drag=null;};
  function render(t){
    if(!run.live)return;
    if(run.session){run.frame=requestAnimationFrame(render);return;}
    if(!document.hidden)film.tick(t);
    else film.lastTime=null;
    const pose=film.pose();
    scene.sample(film,pose);
    updatePanel();
    const w=stage.clientWidth,h=stage.clientHeight,ratio=Math.min(devicePixelRatio||1,2);
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);}
    context.setTransform(ratio,0,0,ratio,0,0);context.clearRect(0,0,w,h);
    if(film.done&&!lens.active&&!run.drag&&!reduced&&!run.stream)run.angle+=Math.min(t-(run.last||t),80)*.00013;
    run.last=t;
    const turn=run.angle+pose.turn, ca=Math.cos(turn),sa=Math.sin(turn),cp=Math.cos(run.pitch),sp=Math.sin(run.pitch);
    const scale=Math.min(w*.37,h*(e.id==='address'?.365:.39))*(1+framing.zoom*pose.focus);
    const centre=e.id==='address'?.12:0, offsetY=centre+(framing.y-centre)*pose.focus;
    const vertices=scene.vertices;
    for(let j=0;j<scene.length*6;j+=6){
      const x=vertices[j]-framing.x*pose.focus,py=vertices[j+1],z=vertices[j+2];
      const y=py-offsetY,xx=x*ca+z*sa,zz=z*ca-x*sa,yy=y*cp-zz*sp,depth=y*sp+zz*cp;
      const f=3.7/(3.7-depth),size=Math.max(1.05,Math.min(2.5,scale*.011*f));
      const red=Math.round(vertices[j+3]*31),green=Math.round(vertices[j+4]*31),blue=Math.round(vertices[j+5]*31);
      const swatch=(red<<10)|(green<<5)|blue;
      if(!palette.has(swatch))palette.set(swatch,'rgb('+Math.round(red*255/31)+','+Math.round(green*255/31)+','+Math.round(blue*255/31)+')');
      context.fillStyle=palette.get(swatch);
      context.fillRect(w/2+lens.panX+xx*scale*f,h/2+lens.panY-yy*scale*f,size,size);
    }
    if(lens.active){
      // Scan mode fixes pitch and yaw so aiming and magnification share the model projection.
      const [x,y,z]=lens.file.point,f=3.7/(3.7-z);
      const dx=lens.panX+x*scale*f,dy=lens.panY-(y-offsetY)*scale*f;
      const radius=Math.max(7,lens.file.radius*scale*f),wasLocked=lens.locked;
      lens.update(t,!document.hidden && Math.hypot(dx,dy)<=radius);
      drawDeskLens(context,lensBuffer,w,h,ratio,lens);
      const label=lens.locked?'3× · FILED':lens.elapsed?'SCANNING · '+Math.min(99,Math.floor(lens.elapsed/8.5))+'%':'1.6× · AIM';
      if(readout.textContent!==label)readout.textContent=label;
      if(!wasLocked&&lens.locked)message.textContent=lens.label+' Saved to your casebook.';
    }
    run.frame=requestAnimationFrame(render);
  }
  function stopVideo(){if(run.stream){run.stream.getTracks().forEach(t=>t.stop());run.stream=null;}video.srcObject=null;video.style.visibility='hidden';$('camera').textContent='Use camera';$('mode').textContent='3D STUDY';}
  $('camera').onclick=async()=>{
    if(run.stream){stopVideo();message.textContent='Camera off. Drag to inspect the model.';return;}
    if(!navigator.mediaDevices?.getUserMedia){message.textContent='Camera unavailable here. Open the HTTPS site in a browser, or continue in 3D.';return;}
    $('camera').disabled=true;message.textContent='Requesting the rear camera…';
    try{
      const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
      if(!run.live){stream.getTracks().forEach(t=>t.stop());return;}
      run.stream=stream;video.srcObject=stream;await video.play();if(!run.live)return;
      video.style.visibility='visible';$('camera').textContent='Stop camera';$('mode').textContent='CAMERA OVERLAY';
      if(!lens.active){film.restart();message.textContent='Camera overlay active. Drag the model to turn it.';}
      else message.textContent=lens.locked?lens.label:lens.file.sign+' Drag the point cloud into the centre of the lens.';
      updatePanel();
    }catch(err){if(run.live){stopVideo();message.textContent=err.name==='NotAllowedError'?'Camera permission was declined. You can still rotate the 3D model.':'No camera feed is available. The 3D study is ready.';}}
    finally{if(run.live)$('camera').disabled=false;}
  };
  if(navigator.xr&&window.isSecureContext)navigator.xr.isSessionSupported('immersive-ar').then(ok=>{if(run.live)$('spatial').hidden=!ok;}).catch(()=>{});
  $('spatial').onclick=async()=>{
    const button=$('spatial');button.disabled=true;if(lens.active)setScan(false);stopVideo();
    try{await spatialExhibit(run,scene,film,message,dialog,e,unlocked);}catch(err){console.warn('Spatial AR:',err);if(run.session)await run.session.end().catch(()=>{});if(run.live)message.textContent='Surface tracking could not start. Try Use camera or rotate the 3D study.';}
    finally{if(run.live)button.disabled=false;}
  };
  dialog.onclose=()=>{run.live=false;cancelAnimationFrame(run.frame);stopVideo();if(run.session)run.session.end().catch(()=>{});document.body.style.overflow='';if(viewerRun===run)viewerRun=null;};
  updatePanel();document.body.style.overflow='hidden';dialog.showModal();run.frame=requestAnimationFrame(render);
}
// A local-space placement stays fixed as the viewer walks around the point cloud.
async function spatialExhibit(run,scene,film,status,dialog,e,unlocked){
  const overlay=document.createElement('div');overlay.className='xr-panel';
  const text=document.createElement('p'),end=document.createElement('button'),panel=document.createElement('div');
  const lens=new DetailLens(e),scan=document.createElement('button');
  scan.hidden=true;scan.textContent='Scan details';scan.setAttribute('aria-pressed','false');
  end.textContent='Exit AR';overlay.append(text,panel,scan,end);dialog.append(overlay);
  panel.hidden=true;
  const syncFilm=filmPanel(panel,film,()=>updateStory());
  function updateStory(){
    syncFilm();
    if(lens.active){text.hidden=false;if(text.textContent!==lens.label)text.textContent=lens.label;return;}
    text.hidden=!film.done;
    if(film.done)text.textContent=(unlocked?e.story:e.fragment);
  }
  function toggleScan(){
    if(lens.active){lens.reset();}else{film.finish();lens.start();}
    panel.hidden=lens.active;scan.textContent=lens.active?'Exit lens':'Scan details';
    scan.setAttribute('aria-pressed',String(lens.active));updateStory();
  }
  scan.onclick=toggleScan;scan.addEventListener('beforexrselect',ev=>ev.preventDefault());
  text.textContent='Move your phone over a level surface. Tap when the placement ring appears.';
  let session;
  try{session=await navigator.xr.requestSession('immersive-ar',{requiredFeatures:['hit-test'],optionalFeatures:['dom-overlay'],domOverlay:{root:overlay}});}
  catch(err){overlay.remove();throw err;}
  run.session=session;let hitSource,gl,buf,reticle,quad,program,placed=null,candidate=null,yaw=0,eye,subtitle;
  const stop=()=>{hitSource?.cancel();if(gl){subtitle?.dispose();for(const buffer of [buf,reticle,quad])if(buffer)gl.deleteBuffer(buffer);if(program)gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext();}overlay.remove();run.session=null;film.lastTime=null;if(run.live)status.textContent='Spatial AR ended. Your exhibit is open in 3D.';};
  session.addEventListener('end',stop,{once:true});if(!run.live){await session.end();return;}
  overlay.style.display='flex';end.onclick=()=>session.end();end.addEventListener('beforexrselect',ev=>ev.preventDefault());
  panel.addEventListener('beforexrselect',ev=>ev.preventDefault());
  const surface=document.createElement('canvas');gl=surface.getContext('webgl',{alpha:true,xrCompatible:true,antialias:true});if(!gl)throw Error('WebGL unavailable');
  await gl.makeXRCompatible();
  const layer=new XRWebGLLayer(session,gl);session.updateRenderState({baseLayer:layer});
  const local=await session.requestReferenceSpace('local'),viewer=await session.requestReferenceSpace('viewer');
  hitSource=await session.requestHitTestSource({space:viewer});
  const vs=`attribute vec3 pos,col; uniform mat4 projection,view,model;
    uniform float px,mag; uniform highp int shape; varying vec3 color;
    void main(){
      gl_Position=shape==0 ? projection*view*model*vec4(pos,1.) : vec4(pos.xy,0.,1.);
      gl_Position.xy*=mag; gl_PointSize=clamp(px*mag/max(.25,gl_Position.w),1.,14.);color=col;
    }`;
  const fs=`precision highp float; varying vec3 color; uniform vec3 lensArea; uniform highp int shape;
    void main(){
      vec2 delta=gl_FragCoord.xy-lensArea.xy;float r=length(delta),radius=lensArea.z;
      if(shape==1){if(r>radius)discard;gl_FragColor=vec4(.09,.12,.09,1.);return;}
      if(shape==2){
        bool handle=delta.x>radius*.67 && delta.x<radius && abs(delta.x+delta.y)<2.;
        bool crosshair=max(abs(delta.x),abs(delta.y))<5. && min(abs(delta.x),abs(delta.y))<1.;
        if(abs(r-radius)>1.8 && !handle && !crosshair)discard;
        gl_FragColor=vec4(.98,.86,.6,1.);return;
      }
      if(radius>0. && r>radius)discard;
      if(distance(gl_PointCoord,vec2(.5))>.5)discard;gl_FragColor=vec4(color,1.);
    }`;
  function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
  program=gl.createProgram();for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const s=shader(type,src);gl.attachShader(program,s);gl.deleteShader(s);}gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
  const a=gl.getAttribLocation(program,'pos'),b=gl.getAttribLocation(program,'col');
  const u=Object.fromEntries(['projection','view','model','px','shape','mag','lensArea'].map(k=>[k,gl.getUniformLocation(program,k)]));
  const ring=Array.from({length:96},(_,i)=>[.095*Math.cos(i*Math.PI/48),.004,.095*Math.sin(i*Math.PI/48),1,.82,.46]);
  function buffer(rows){const obj=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,obj);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(rows.flat()),gl.STATIC_DRAW);return obj;}
  buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,scene.vertices.byteLength,gl.DYNAMIC_DRAW);
  reticle=buffer(ring);
  quad=buffer([[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,y])=>[x,y,0,0,0,0]));
  if(!session.domOverlayState)subtitle=immersiveCaption(gl);
  let base=0;for(let i=1;i<scene.base.length;i+=6)base=Math.max(base,-scene.base[i]);
  const s=e.id==='address'?.29:.24;
  session.addEventListener('select',()=>{
    if(placed && !session.domOverlayState){
      if(lens.active){toggleScan();film.restart();}
      else if(film.done)toggleScan();
      else if(film.shot===2)film.finish();
      else film.select(film.shot+1);
      updateStory();return;
    }
    if(lens.active||!candidate||!eye)return;
    if(!placed){film.restart();panel.hidden=false;scan.hidden=false;updateStory();}
    placed=Array.from(candidate);yaw=Math.atan2(eye.x-placed[12],eye.z-placed[14]);
  });
  function frame(now,f){
    if(!run.live||run.session!==session)return;session.requestAnimationFrame(frame);
    const pose=f.getViewerPose(local);if(!pose){lens.update(now,false);return;}eye=pose.transform.position;
    const hits=f.getHitTestResults(hitSource);candidate=hits.map(h=>h.getPose(local)?.transform.matrix).find(m=>m&&m[5]>.85)||null;
    gl.bindFramebuffer(gl.FRAMEBUFFER,layer.framebuffer);gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if(placed){
      if(lens.active)lens.update(now,lens.spatialHit(pose.transform,placed,yaw,s,base));
      film.tick(now);scene.sample(film,film.pose());updateStory();
      gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,scene.vertices.subarray(0,scene.length*6));
    }
    if(subtitle){
      const line=placed?(film.done?(unlocked?e.story:e.fragment):e.shots[film.shot][1]):text.textContent;
      const heading=placed&&!film.done?'0'+(film.shot+1)+' / 03   '+e.shots[film.shot][0]+'   ·   Tap to advance':e.model;
      if(lens.active)subtitle.set(lens.locked?'3× detail · Tap to replay':'Centre lens · Hold on the detail',lens.label);
      else subtitle.set(placed&&film.done?heading+'   ·   Tap to scan':heading,line);
    }
    function bind(buffer){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(b,3,gl.FLOAT,false,24,12);}
    function draw(buffer,count,m,size){bind(buffer);gl.uniformMatrix4fv(u.model,false,m);gl.uniform1f(u.px,size);gl.drawArrays(gl.POINTS,0,count);}
    function drawLensShape(shape){bind(quad);gl.uniform1i(u.shape,shape);gl.uniform1f(u.mag,1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
    for(const v of pose.views){const vp=layer.getViewport(v);gl.viewport(vp.x,vp.y,vp.width,vp.height);
      gl.useProgram(program);gl.enableVertexAttribArray(a);gl.enableVertexAttribArray(b);
      gl.uniformMatrix4fv(u.projection,false,v.projectionMatrix);gl.uniformMatrix4fv(u.view,false,v.transform.inverse.matrix);
      gl.uniform1i(u.shape,0);gl.uniform1f(u.mag,1);gl.uniform3f(u.lensArea,0,0,-1);
      if(candidate&&!lens.active)draw(reticle,ring.length,candidate,2);
      if(placed){
        const c=Math.cos(yaw)*s,n=Math.sin(yaw)*s;
        const model=new Float32Array([c,0,-n,0,0,s,0,0,n,0,c,0,placed[12],placed[13]+base*s,placed[14],1]);
        draw(buf,scene.length,model,1.8);
        if(lens.active){
          gl.uniform3f(u.lensArea,vp.x+vp.width/2,vp.y+vp.height/2,Math.min(vp.width,vp.height)*.17);
          gl.disable(gl.DEPTH_TEST);gl.depthMask(false);drawLensShape(1);
          gl.uniform1i(u.shape,0);gl.uniform1f(u.mag,lens.zoom);draw(buf,scene.length,model,1.8);
          drawLensShape(2);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);
        }
      }
      if(subtitle){
        gl.disableVertexAttribArray(a);gl.disableVertexAttribArray(b);
        subtitle.draw(vp.width,vp.height);
      }
    }
  }session.requestAnimationFrame(frame);
}
