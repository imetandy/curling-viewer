// Match the live exposure to an empty-house frame from the same lighting cycle.
function sample(frame) {
  const rgb = [];
  for (let y = 6; y < frame.height; y += 12) {
    for (let x = 6; x < frame.width; x += 12) {
      const j = 4 * (y * frame.width + x);
      rgb.push(frame.data[j], frame.data[j+1], frame.data[j+2]);
    }
  }
  return Uint8Array.from(rgb);
}

function neutralLight(rgb) {
  let sum = 0;
  for (let i = 0; i < rgb.length; i += 3) {
    const low = Math.min(rgb[i], rgb[i+1], rgb[i+2]);
    const high = Math.max(rgb[i], rgb[i+1], rgb[i+2]);
    sum += low * low / (high + 1);
  }
  return sum / (rgb.length / 3);
}

export class RinkLighting {
  constructor() { this.frames = []; this.best = null; }

  capture(frame) {
    const pixels = sample(frame);
    const entry = {frame, pixels, quality: neutralLight(pixels)};
    if (this.frames.length >= 45) return;
    this.frames.push(entry);
    if (!this.low) {
      this.low = new Uint8Array(frame.data);
      this.high = new Uint8Array(frame.data);
    } else {
      for (let j=0; j<frame.data.length; j++) {
        this.low[j] = Math.min(this.low[j],frame.data[j]);
        this.high[j] = Math.max(this.high[j],frame.data[j]);
      }
    }
    if (!this.best || entry.quality > this.best.quality) this.best = entry;
  }

  correct(frame) {
    const current = sample(frame);
    let closest, error = Infinity;
    for (const entry of this.frames) {
      if (entry.frame.width !== frame.width || entry.frame.height !== frame.height) continue;
      let total = 0;
      for (let i = 0; i < current.length; i++) {
        total += Math.min(48, Math.abs(current[i] - entry.pixels[i]));
      }
      if (total < error) { closest = entry; error = total; }
    }
    if (!closest || error / current.length > 23 ||
        neutralLight(current) < Math.max(12, this.best.quality * .52)) return null;

    // Estimate each channel's gain locally. The median resists stones crossing a patch.
    // Estimate the current illuminant on the same pale ice patches seen in the
    // clearest reference. Classify handles from their observed colour so the
    // white stone body over a red band cannot turn into a synthetic blue handle.
    const channels=[[],[],[]], reference=this.best.pixels;
    for(let i=0;i<reference.length;i+=3){
      const lo=Math.min(reference[i],reference[i+1],reference[i+2]);
      const hi=Math.max(reference[i],reference[i+1],reference[i+2]);
      if(lo<105 || hi-lo>60)continue;
      for(let k=0;k<3;k++)channels[k].push(current[i+k]);
    }
    const white=channels.map(v=>v.sort((a,b)=>a-b)[v.length>>1] || 180);
    if(Math.max(...white)>Math.min(...white)*1.40 && this.frames.some(entry=>entry.quality<this.best.quality*.5))return null;
    const balance=white.map(v=>Math.max(...white)/Math.max(35,v));
    const {width,height,data} = frame;
    this.teams=new Uint8Array(width*height);this.foreground=new Uint8Array(width*height);
    const base = closest.frame.data, neutral = this.best.frame.data;
    const corrected = new ImageData(width,height);
    const tile = 64;
    let inconsistent = 0, samples = 0;
    for (let top = 0; top < height; top += tile) {
      for (let left = 0; left < width; left += tile) {
        const right = Math.min(left+tile,width), bottom = Math.min(top+tile,height);
        const ratios = [[],[],[]];
        for (let y=top+2; y<bottom; y+=7) for (let x=left+2; x<right; x+=7) {
          const j = 4*(y*width+x);
          for (let k=0; k<3; k++) ratios[k].push((data[j+k]+12)/(base[j+k]+12));
        }
        const gain = ratios.map(values => values.sort((a,b)=>a-b)[values.length>>1] || 1);
        for (let y=top; y<bottom; y++) for (let x=left; x<right; x++) {
          const j = 4*(y*width+x);
          let residual = 0, novel = false;
          for(let k=0;k<3;k++) {
            if(data[j+k]<this.low[j+k]-14 || data[j+k]>this.high[j+k]+14) novel=true;
          }
          const r=data[j]*balance[0],g=data[j+1]*balance[1],b=data[j+2]*balance[2];
          const red=r>g*1.44 && r>b*1.42 && r-g>18;
          const blue=b>g*1.36 && b>r*1.65 && b-r>18;
          // A new handle colour can fall inside all three independent channel
          // ranges. Compare its colour contrast against the matched exposure.
          const priorContrast=(base[j]+12)*gain[0]-(base[j+2]+12)*gain[2];
          const colourShift=data[j]-data[j+2]-priorContrast;
          if(red && colourShift>55 && neutral[j]-neutral[j+2]<24)novel=true;
          if(blue && colourShift< -55 && neutral[j+2]-neutral[j]<24)novel=true;
          for (let k=0; k<3; k++) {
            const expected = Math.min(255,Math.max(0,(base[j+k]+12)*gain[k]-12));
            const delta = data[j+k]-expected;
            residual = Math.max(residual,Math.abs(delta));
            corrected.data[j+k] = neutral[j+k] + Number(novel)*delta*Math.min(3,(neutral[j+k]+28)/(expected+28));
          }
          corrected.data[j+3] = 255;
          this.foreground[j/4]=Number(novel && residual>24);
          if(novel){
            if(red)this.teams[j/4]=2;
            else if(blue)this.teams[j/4]=1;
          }
          if (x%8===0 && y%8===0) { samples++; if(residual>32) inconsistent++; }
        }
      }
    }
    return inconsistent > samples*.23 ? null : corrected;
  }
}

export function sameLayout(a,b) {
  if (!a || a.length !== b.length) return false;
  const unmatched = b.slice();
  for (const stone of a) {
    const index = unmatched.findIndex(other => other.team===stone.team &&
      Math.hypot(other.x-stone.x,other.y-stone.y)<=Math.max(4,(stone.right-stone.left)*.22));
    if(index<0) return false;
    unmatched.splice(index,1);
  }
  return true;
}

// Each accepted camera frame casts one vote per spatial cluster. This keeps a
// single washed-out frame or a reflection from adding or removing a stone.
export function persistentStones(history) {
  const clusters=[];
  for(const frame of history){
    const used=new Set();
    for(const stone of frame.stones){
      let nearest=null,limit=Math.max(5,(stone.right-stone.left)*.32);
      for(const group of clusters){
        if(used.has(group) || group.stone.team!==stone.team)continue;
        const d=Math.hypot(group.stone.x-stone.x,group.stone.y-stone.y);
        if(d<limit){limit=d;nearest=group;}
      }
      if(!nearest){nearest={samples:[],stone};clusters.push(nearest);}
      nearest.samples.push(stone);nearest.stone=stone;used.add(nearest);
    }
  }
  return clusters.filter(g=>g.samples.length>=Math.max(2,history.length*.58)).map(group=>{
    const median=key=>group.samples.map(s=>s[key]).sort((a,b)=>a-b)[group.samples.length>>1];
    return {...group.stone,x:median('x'),y:median('y'),cm:median('cm')};
  });
}
