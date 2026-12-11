const shotStarts = [0, 5200, 11600, 19200];
const filmLength = shotStarts[3];
function easeInOut(value) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

class ExhibitFilm {
  constructor(exhibit, reducedMotion) {
    this.exhibit = exhibit;
    this.reduced = reducedMotion;
    this.restart();
  }
  restart() {
    this.time = 0;
    this.playing = !this.reduced;
    this.lastTime = null;
  }
  tick(now) {
    if (this.playing && this.lastTime !== null) {
      this.time = Math.min(filmLength, this.time + Math.min(Math.max(0, now - this.lastTime), 150));
      if (this.done) this.playing = false;
    }
    this.lastTime = now;
  }
  get done() { return this.time >= filmLength; }
  get shot() { return this.time < shotStarts[1] ? 0 : this.time < shotStarts[2] ? 1 : 2; }
  get progress() { return (this.time - shotStarts[this.shot]) / (shotStarts[this.shot + 1] - shotStarts[this.shot]); }
  select(index) { this.time = shotStarts[index]; this.lastTime = null; }
  toggle() {
    if (this.done) this.select(0);
    this.playing = !this.playing;
    this.lastTime = null;
  }
  finish() { this.time = filmLength; this.playing = false; }
  pose() {
    const time = this.time, reduced = this.reduced;
    const focus = reduced ? Number(this.shot === 1) :
      easeInOut((time - 4200) / 2400) * (1 - easeInOut((time - 10600) / 2200));
    return {
      scatter: reduced ? 0 : .94 * (1 - easeInOut(time / 3400)),
      focus,
      turn: reduced ? 0 : -.35 * (1 - easeInOut(time / 4700)) + .13 * focus,
      time: time / 1000
    };
  }
}

// One control panel is reused in the viewer and the immersive DOM overlay.
function filmPanel(host, film, onChange) {
  host.classList.add('film-panel');
  host.innerHTML = '<div class="film-controls"><div class="shots" aria-label="Story shots"></div>' +
    '<div class="transport"><button type="button" data-transport></button><button type="button" data-free>Skip story</button></div></div>' +
    '<p class="film-caption" aria-live="polite" aria-atomic="true"></p>';
  const caption = host.querySelector('.film-caption');
  const transport = host.querySelector('[data-transport]'), skip = host.querySelector('[data-free]');
  let previous = '';
  const buttons = film.exhibit.shots.map(([label], index) => {
    const button = document.createElement('button');
    button.className = 'shot-button';
    button.innerHTML = '<small>0' + (index + 1) + '</small><span></span>';
    button.querySelector('span').textContent = label;
    button.onclick = () => { film.select(index); onChange(); };
    host.querySelector('.shots').append(button);
    return button;
  });
  transport.onclick = () => { film.toggle(); onChange(); };
  skip.onclick = () => { film.finish(); onChange(); };
  return () => {
    const index = film.shot, key = [index,film.done,film.playing].join('/');
    if (key !== previous) {
      previous = key;
      caption.textContent = film.done ? '' : film.exhibit.shots[index][1];
      caption.hidden = film.done;
      transport.textContent = film.done ? 'Replay story' : film.playing ? 'Pause' : 'Play';
      skip.hidden = film.done;
      buttons.forEach((b,i) => b.setAttribute('aria-pressed', String(!film.done && i === index)));
    }
    buttons.forEach((b,i) => {
      const p = film.done || i < index ? 100 : i === index ? Math.floor(film.progress * 100) : 0;
      if (b.dataset.progress !== String(p)) {
        b.dataset.progress = String(p);
        b.style.setProperty('--progress', p + '%');
      }
    });
  };
}

// The second and third shots have their own small point-drawn props.
function storyProp(id) {
  const rows = [], gold = [1,.78,.42], cream = [.98,.91,.72], red = [.93,.32,.21], blue = [.57,.78,.81];
  function line(x1,y1,x2,y2,color,group=0,z=0) {
    const steps = Math.ceil(Math.hypot(x2-x1,y2-y1)*105);
    for (let i=0; i<=steps; i++) {
      const t = i / Math.max(1,steps);
      rows.push([x1+(x2-x1)*t,y1+(y2-y1)*t,z,...color,group]);
    }
  }
  function outline(x,y,w,h,color,group=0) {
    line(x,y,x+w,y,color,group); line(x+w,y,x+w,y+h,color,group);
    line(x+w,y+h,x,y+h,color,group); line(x,y+h,x,y,color,group);
  }
  function wheel(x,y,r) {
    for(let i=0;i<90;i++){const a=i*Math.PI/45;rows.push([x+r*Math.cos(a),y+r*Math.sin(a),.015,...cream,0]);}
  }
  if (id === 'address') {
    outline(-.43,-.22,.86,.44,cream);
    outline(.25,.04,.12,.13,red);line(.27,.065,.35,.145,red);
    const digits=[
      [[0,.10],[.02,.13],[.07,.13],[.085,.105],[.08,.08],[0,0],[.09,0]],
      [[0,.10],[.02,.13],[.07,.13],[.085,.105],[.08,.08],[0,0],[.09,0]],
      [[.01,.095],[.045,.13],[.045,0]],
      [[0,0],[0,.13],[.055,.13],[.08,.113],[.08,.085],[.055,.068],[0,.068],[.06,.068],[.085,.049],[.085,.018],[.06,0],[0,0]]
    ];
    digits.forEach((glyph,index)=>{
      const x=-.27+index*.116;
      for(let i=1;i<glyph.length;i++)line(x+glyph[i-1][0],glyph[i-1][1]-.03,x+glyph[i][0],glyph[i][1]-.03,gold);
    });
    line(-.27,-.08,.15,-.08,cream);line(-.27,-.12,-.02,-.12,cream);
    line(-.43,-.22,-.33,-.14,cream); line(.43,-.22,.33,-.14,cream);
  } else if (id === 'detective') {
    outline(-.43,-.13,.86,.29,red); line(-.40,.19,.31,.19,red);
    for (let i=0;i<5;i++){
      outline(-.37+i*.15,.055,.115,.075,cream);
      outline(-.37+i*.15,-.055,.115,.072,blue);
    }
    line(-.41,-.09,.41,-.09,red); wheel(-.26,-.145,.058);wheel(.27,-.145,.058);
  } else {
    outline(-.93,-.22,1.86,.46,blue);
    line(-.93,-.14,.93,-.14,red);line(-.93,.19,.93,.19,cream);
    for(const x of [-.85,-.59,.36,.62])outline(x,-.015,.20,.14,gold);
    for(const [x,group] of [[-.15,-1],[0,1]]){
      outline(x,-.20,.15,.36,cream,group);outline(x+.025,.005,.10,.11,blue,group);
    }
    wheel(-.63,-.24,.07);wheel(.63,-.24,.07);
  }
  return rows;
}

const storyFraming = {
  address:   {x:0, y:.8, zoom:1.24},
  detective: {x:-.25, y:.34, zoom:.93},
  street:    {x:0, y:.08, zoom:.76}
};

// Both renderers consume one packed vertex array, including moving props.
class StoryCloud {
  constructor(points, id) {
    this.id = id;
    this.base = new Float32Array(points.flat());
    this.prop = storyProp(id);
    this.vertices = new Float32Array(this.base.length + this.prop.length*6);
    this.spread = new Float32Array(points.length*3);
    this.detail = new Uint8Array(points.length);
    let seed = 221;
    const random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296);
    points.forEach(([x,y,z],i) => {
      const a = random()*2*Math.PI, radius = .5+random()*1.35;
      this.spread.set([Math.cos(a)*radius,(random()-.5)*1.8,Math.sin(a)*radius],i*3);
      if (id === 'address') this.detail[i] = +(y>.70 && y<.90 && z>.15);
      else if (id === 'detective') this.detail[i] = +(Math.hypot(x+.25,y-.34)<.54);
      else this.detail[i] = +(Math.abs(y-.08)<.16 && z>.18);
    });
    this.length = points.length;
    this.lastTime = -1;
  }
  sample(film, pose) {
    if (this.lastTime === film.time) return;
    this.lastTime = film.time;
    const v=this.vertices,base=this.base;
    for(let i=0,j=0;j<base.length;i++,j+=6) {
      const offset=i*3, detail=this.detail[i];
      v[j]=base[j]+pose.scatter*this.spread[offset];
      v[j+1]=base[j+1]+pose.scatter*this.spread[offset+1];
      v[j+2]=base[j+2]+pose.scatter*this.spread[offset+2];
      const light=1+pose.focus*(detail ? .27 : -.65);
      for(let k=3;k<6;k++)v[j+k]=Math.min(1,base[j+k]*light);
    }
    this.length=base.length/6;
    if(film.done)return;
    const time=film.reduced?[3.8,8.7,15.7][film.shot]:pose.time;
    const endFade=1-easeInOut((time-18.25)/.95);
    let x=0,y=0,z=0,angle=0,doorGap=0,opacity=0;
    if(this.id==='address'){
      const lift=easeInOut((time-11.5)/2.7);
      opacity=lift;x=.46-.39*lift;y=-.94+.58*lift;z=.29+.13*lift;angle=-.38+.26*lift;
    }else if(this.id==='detective'){
      const crossing=easeInOut((time-5.3)/11.7);
      x=-1.27+2.24*crossing;y=.34-.26*easeInOut((time-10.5)/4);z=.16;
      opacity=easeInOut((time-5.3)/1.4)*(1-.65*easeInOut((time-16.5)/1.7));
    }else{
      const arrival=easeInOut((time-9)/4.5);
      x=-2.3*(1-arrival);y=-.59;z=.23;
      doorGap=.19*easeInOut((time-13.5)/2);opacity=easeInOut((time-9)/2.2);
    }
    opacity*=endFade;
    if(opacity<.015)return;
    const c=Math.cos(angle),s=Math.sin(angle);
    for(const [px,py,pz,r,g,b,group] of this.prop){
      const xx=x+px*c-py*s+doorGap*group,yy=y+px*s+py*c;
      // While the bus is a reflection it can only be seen within the lens.
      if(this.id==='detective' && time<11.6 && Math.hypot(xx+.25,yy-.34)>.47)continue;
      const j=this.length++*6;
      v[j]=xx;v[j+1]=yy;v[j+2]=z+pz;v[j+3]=r*opacity;v[j+4]=g*opacity;v[j+5]=b*opacity;
    }
  }
}

// Some immersive browsers expose only the XR framebuffer. Draw the same
// captions there, once per eye, when there is no HTML overlay surface.
function immersiveCaption(gl) {
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=240;
  const ctx=canvas.getContext('2d'), texture=gl.createTexture(), quad=gl.createBuffer();
  const program=gl.createProgram();
  const shaders=[
    [gl.VERTEX_SHADER,'attribute vec2 corner;uniform vec2 size;varying vec2 uv;void main(){uv=vec2(corner.x,1.-corner.y);gl_Position=vec4((corner.x-.5)*size.x,-.93+corner.y*size.y,0.,1.);}'],
    [gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D card;varying vec2 uv;void main(){gl_FragColor=texture2D(card,uv);}']
  ];
  for(const [type,source] of shaders){
    const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('XR caption renderer unavailable');
  const corner=gl.getAttribLocation(program,'corner'),size=gl.getUniformLocation(program,'size');
  gl.bindBuffer(gl.ARRAY_BUFFER,quad);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D,texture);
  for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
  for(const filter of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,filter,gl.LINEAR);
  let previous='';
  return {
    set(heading,caption){
      const key=heading+' '+caption;if(key===previous)return;previous=key;
      ctx.fillStyle='#232720';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.fillStyle='#daca9f';ctx.font='bold 25px monospace';ctx.fillText(heading,30,38,964);
      ctx.fillStyle='#fbf2e3';ctx.font='32px Georgia';
      let line='',y=88;
      for(const word of caption.split(' ')){
        const candidate=line?line+' '+word:word;
        if(ctx.measureText(candidate).width>962&&line){ctx.fillText(line,30,y);line=word;y+=39;}
        else line=candidate;
      }
      ctx.fillText(line,30,y);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
    },
    draw(width,height){
      gl.useProgram(program);gl.disable(gl.DEPTH_TEST);
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.enableVertexAttribArray(corner);
      gl.vertexAttribPointer(corner,2,gl.FLOAT,false,0,0);
      const w=Math.min(1.86,1.55*height/width);
      gl.uniform2f(size,w,w*width/height*canvas.height/canvas.width);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disableVertexAttribArray(corner);gl.enable(gl.DEPTH_TEST);
    },
    dispose(){gl.deleteTexture(texture);gl.deleteBuffer(quad);gl.deleteProgram(program);}
  };
}
