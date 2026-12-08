// Label pixels, then search outward from red regions for the pale band and blue rim.
export function detectHouse(image) {
  const {width, height, data} = image;
  const labels = new Uint8Array(width * height);
  for (let i = 0; i < labels.length; i++) {
    const r=data[4*i], g=data[4*i+1], b=data[4*i+2];
    if (b-r > 18 && b > g*1.04 && b > r*1.15) labels[i] = 1;
    else if (r-g > 22 && r-b > 18 && r > g*1.18) labels[i] = 2;
    else if (Math.min(r,g,b)>88 && Math.max(r,g,b)-Math.min(r,g,b)<47) labels[i] = 3;
  }
  const regions=components(labels,width,height,2);
  let best=null;
  for(const seed of regions.slice(0,8)){
    const edges=[];
    let hits=0, largestGap=0, gap=0;
    for(let k=0;k<64;k++){
      const theta=k*Math.PI/32, dx=Math.cos(theta), dy=Math.sin(theta);
      let pale=0, blue=0, missed=0, edge=null;
      for(let d=2;d<=width+height;d++){
        const x=Math.round(seed.x+d*dx), y=Math.round(seed.y+d*dy);
        if(x<1 || y<1 || x>=width-1 || y>=height-1){edge=null;break;}
        const c=labels[y*width+x];
        if(c===1 && pale>=3){
          blue++; missed=0; edge={x,y};
        }else if(blue){
          if(++missed>=3) break;
        }else if(c===3) pale++;
        else pale=0;
      }
      if(blue<3) edge=null;
      edges.push(edge); if(edge) hits++;
    }
    for(const edge of [...edges,...edges]){
      gap=edge?0:gap+1; largestGap=Math.max(gap,largestGap);
    }
    if(hits>=48 && largestGap<=8 && (!best || hits>best.hits)) best={edges:edges.filter(Boolean),hits};
  }
  return {labels,house:best};
}

function components(labels,width,height,wanted){
  const seen = new Uint8Array(labels.length);
  const queue = new Int32Array(labels.length);
  const regions = [];
  for (let i=0; i<labels.length; i++) {
    if (seen[i] || labels[i]!==wanted) continue;
    let count=1, sx=0, sy=0, left=width, top=height, right=0, bottom=0;
    queue[0]=i; seen[i]=1;
    for(let j=0;j<count;j++){
      const p=queue[j], x=p%width, y=Math.floor(p/width);
      sx+=x; sy+=y; left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
      for(const n of [x>0?p-1:-1,x+1<width?p+1:-1,p-width,p+width]){
        if(n>=0 && n<labels.length && labels[n]===wanted && !seen[n]){
          seen[n]=1; queue[count++]=n;
        }
      }
    }
    if(count>=12) regions.push({x:sx/count,y:sy/count,count,left,right,top,bottom});
  }
  regions.sort((a,b)=>b.count-a.count);
  return regions;
}

// Compare hue by the direction of the RGB vector after removing brightness.
export function chroma(r,g,b){
  const mean=(r+g+b)/3;
  const length=Math.hypot(r-mean,g-mean,b-mean);
  if(length<18) return null;
  return [(r-mean)/length,(g-mean)/length,(b-mean)/length];
}
export function detectTape(frame,background,colour){
  const {width,height,data}=frame;
  const matches=new Uint8Array(width*height);
  if(background.width!==width || background.height!==height)return {matches,roll:null};
  for(let i=0;i<matches.length;i++){
    const j=4*i,r=data[j],g=data[j+1],b=data[j+2];
    if(Math.max(Math.abs(r-background.data[j]),Math.abs(g-background.data[j+1]),Math.abs(b-background.data[j+2]))<32)continue;
    const axis=chroma(r,g,b);
    if(axis && axis[0]*colour[0]+axis[1]*colour[1]+axis[2]*colour[2]>.91)matches[i]=1;
  }
  const roll=components(matches,width,height,1).find(region=>{
    const w=region.right-region.left+1,h=region.bottom-region.top+1;
    return Math.min(w,h)>=4 && Math.min(w,h)/Math.max(w,h)>.19 && region.count>=24 &&
      region.count/(w*h)>.12 && w*h<width*height*.28;
  });
  return {matches,roll};
}

// Equal-size red/blue stones against a fixed, empty house reference.
export function findStones(frame,background,labels,radial,radiusFraction){
  const {data,width,height}=frame, changed=new Uint8Array(labels.length);
  for(let i=0;i<labels.length;i++){
    const j=i*4;
    if(labels[i]!==1 && labels[i]!==2)continue;
    if(Math.max(...[0,1,2].map(k=>Math.abs(data[j+k]-background.data[j+k])))>32)changed[i]=labels[i];
  }
  const stones=[];
  for(const [label,team] of [[1,'Blue'],[2,'Red']]){
    for(const region of components(changed,width,height,label)){
      const w=region.right-region.left+1,h=region.bottom-region.top+1;
      if(region.count<20 || Math.min(w,h)<4 || region.count/(w*h)<.17 || w*h>width*height*.18)continue;
      const d=radial(region);
      if(Number.isFinite(d) && d<=1+radiusFraction)stones.push({...region,team,cm:d});
    }
  }
  return stones;
}
export function frameMotion(a,b){
  if(!a || a.width!==b.width || a.height!==b.height)return true;
  let changed=0;
  for(let j=0;j<b.data.length;j+=8){
    if(Math.max(Math.abs(a.data[j]-b.data[j]),Math.abs(a.data[j+1]-b.data[j+1]),Math.abs(a.data[j+2]-b.data[j+2]))>26)changed++;
  }
  return changed>Math.max(7,b.width*b.height*.00023);
}

// Combine coloured fragments on the scale of a handle, then locate its pale
// base when visible. The base is closer to the ice plane on an angled camera.
export function trackedStones(frame,lighting,radial,expectedArea,limit){
  const labels=lighting.teams;
  for(let i=0;i<labels.length;i++)if(!lighting.foreground[i])labels[i]=0;
  // Elevated handles can project beyond the far rim while the base is in play.
  // Apply the radial cutoff after estimating the point on the ice.
  const parts=findStones(frame,lighting.best.frame,labels,()=>0,0)
    .filter(p=>p.count>=Math.max(20,expectedArea*.021) && p.count<=expectedArea*3)
    .sort((a,b)=>b.count-a.count);
  const radius=Math.max(5,Math.sqrt(expectedArea)*.79),stones=[];
  while(parts.length){
    const seed=parts.shift(),group=[seed];
    for(let i=parts.length-1;i>=0;i--){
      const p=parts[i];
      if(p.team===seed.team && Math.hypot(p.x-seed.x,p.y-seed.y)<=radius)group.push(...parts.splice(i,1));
    }
    const count=group.reduce((n,p)=>n+p.count,0);
    // Tiny colour fringes on a ring boundary also survive subtraction.
    // A handle needs enough connected colour to locate a stone reliably.
    if(count<Math.max(20,expectedArea*.045))continue;
    const x=group.reduce((n,p)=>n+p.count*p.x,0)/count;
    let y=group.reduce((n,p)=>n+p.count*p.y,0)/count;
    const left=Math.min(...group.map(p=>p.left)),right=Math.max(...group.map(p=>p.right));
    const top=Math.min(...group.map(p=>p.top));
    let bottom=Math.max(...group.map(p=>p.bottom));
    const half=Math.max(3,Math.min(radius*.55,(right-left+1)*.45));
    let base=0;
    for(let row=Math.ceil(y);row<=Math.min(frame.height-1,y+radius);row++){
      let pale=0;
      for(let col=Math.max(0,Math.ceil(x-half));col<=Math.min(frame.width-1,x+half);col++){
        const i=row*frame.width+col;
        if(lighting.foreground[i] && !labels[i])pale++;
      }
      if(pale>half*.8)base=row;
    }
    if(base>y+3){y=Math.max(y,base-half*.32);bottom=Math.max(bottom,base);}
    const stone={team:seed.team,x,y,top,bottom,left,right,count,cm:radial({x,y})};
    if(stone.cm<=limit)stones.push(stone);
  }
  // A colour cast on the body can produce a second colour below its handle.
  // Resolve it only when both components share the same contact point.
  return stones.filter(stone=>!stones.some(handle=>
    handle.team!==stone.team && handle.top+radius*.16<stone.top &&
    Math.hypot(handle.x-stone.x,handle.y-stone.y)<radius*.34 &&
    Math.min(handle.right,stone.right)-Math.max(handle.left,stone.left)>
      .5*Math.min(handle.right-handle.left,stone.right-stone.left)
  ));
}

// At the image border a stone can show its body while the handle or centre is
// out of frame. Look for a solid foreground patch inside the calibrated house.
export function obscuredEdge(frame, foreground, radial, fraction, expectedArea) {
  const {width,height}=frame;
  const band=Math.max(4,Math.min(16,Math.round(Math.sqrt(expectedArea)*.24)));
  const step=Math.max(3,Math.round(band/2));
  for(const side of ['right','left','bottom','top']){
    const vertical=side==='right' || side==='left';
    const length=vertical ? height : width;
    let run=0;
    for(let start=0;start+step<=length;start+=step){
      const far=side==='right' || side==='bottom';
      const cross=far ? (vertical ? width : height)-1 : 0;
      const along=start+step/2;
      const position=vertical ? {x:cross,y:along} : {x:along,y:cross};
      let changed=0;
      if(radial(position)<=1+fraction){
        for(let a=start;a<start+step;a++)for(let d=0;d<band;d++){
          const k=far ? cross-d : d;
          changed+=foreground[vertical ? a*width+k : k*width+a];
        }
      }
      run=changed>band*step*.55 ? run+1 : 0;
      if(run>=2)return side;
    }
  }
  return null;
}
