// The microscope is fixed to the centre of the view. Hits must remain
// continuous; leaving the target or losing tracking cancels a partial scan.
class DetailLens {
  constructor(exhibit){this.exhibit=exhibit;this.file=atlasFiles[exhibit.id];this.reset();}
  reset(){this.active=false;this.locked=false;this.elapsed=0;this.last=null;this.panX=0;this.panY=0;}
  start(){this.reset();this.active=true;}
  update(time,hit){
    if(!this.active||this.locked)return;
    if(!hit){this.elapsed=0;this.last=null;return;}
    if(this.last!==null)this.elapsed+=Math.min(120,Math.max(0,time-this.last));
    this.last=time;
    if(this.elapsed>=850){
      this.locked=true;scanned.add(this.exhibit.id);save();
    }
  }
  get zoom(){return this.locked?3:1.6;}
  get label(){
    if(this.locked)return '3× · '+this.file.detail+' — '+this.file.reward;
    if(this.elapsed>0)return 'Scanning · '+Math.min(99,Math.floor(this.elapsed/8.5))+'%';
    return this.file.sign;
  }
  // Sphere / ray intersection in local XR space, using the viewer's forward axis.
  spatialHit(viewer,placed,yaw,scale,base){
    const [x,y,z]=this.file.point, c=Math.cos(yaw),s=Math.sin(yaw);
    const centre=[placed[12]+scale*(c*x+s*z),placed[13]+scale*(base+y),placed[14]+scale*(c*z-s*x)];
    const p=viewer.position,m=viewer.matrix;
    if(!m||!p)return false;
    const dx=centre[0]-p.x,dy=centre[1]-p.y,dz=centre[2]-p.z;
    const along=-(dx*m[8]+dy*m[9]+dz*m[10]);
    const r=this.file.radius*scale;
    return along>0 && along<2.5 && dx*dx+dy*dy+dz*dz-along*along<=r*r;
  }
}
function drawDeskLens(ctx,scratch,w,h,dpr,lens){
  const radius=Math.min(57,w*.16,h*.23),x=w/2,y=h/2;
  const side=Math.ceil(radius*2*dpr);
  if(scratch.width!==side){scratch.width=side;scratch.height=side;}
  const out=scratch.getContext('2d');out.clearRect(0,0,side,side);
  const src=side/lens.zoom;
  out.drawImage(ctx.canvas,x*dpr-src/2,y*dpr-src/2,src,src,0,0,side,side);
  ctx.save();ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.clip();
  ctx.fillStyle='#1b211cf0';ctx.fillRect(x-radius,y-radius,2*radius,2*radius);
  ctx.drawImage(scratch,x-radius,y-radius,radius*2,radius*2);ctx.restore();
  ctx.save();ctx.lineWidth=3;ctx.strokeStyle=lens.locked?'#e9be6a':'#f2dfb2';
  ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(x+radius*.71,y+radius*.71);ctx.lineTo(x+radius*.98,y+radius*.98);ctx.stroke();
  ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x-4,y);ctx.lineTo(x+4,y);ctx.moveTo(x,y-4);ctx.lineTo(x,y+4);ctx.stroke();
  ctx.lineWidth=4;ctx.strokeStyle='#c46441';ctx.beginPath();ctx.arc(x,y,radius+4,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,lens.elapsed/850));ctx.stroke();ctx.restore();
}
