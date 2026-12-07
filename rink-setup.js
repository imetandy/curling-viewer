// An operator can reload a fixed-camera setup between games. The file contains
// the empty rink only. Its geometry is in analysis-frame pixel coordinates.
export async function loadRinkSetup(file, camera, width, height) {
  if(file.size>20*1024*1024)throw Error('Calibration file is too large');
  const setup=JSON.parse(await file.text());
  if(setup.version!==1 || setup.camera!==camera.replace(/ \([a-f0-9]{4}:[a-f0-9]{4}\)$/i,'') || setup.width!==width || setup.height!==height)
    throw Error('Calibration requires the original camera and resolution');
  if(!Array.isArray(setup.rim) || setup.rim.length<5 || setup.rim.length>128 ||
     ![setup.tee,...setup.rim].every(p=>p && Number.isFinite(p.x) && Number.isFinite(p.y)) ||
     !Array.isArray(setup.frames) || !setup.frames.length || setup.frames.length>45)
    throw Error('Incomplete rink calibration');
  const edges=setup.rim.length===5 ? visibleRim(setup.rim) : setup.rim;
  const map=edges && rimMap(setup.tee,edges);
  if(!map)throw Error('Invalid rink geometry');
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const frames=[];
  for(const src of setup.frames){
    if(typeof src!=='string' || !src.startsWith('data:image/jpeg;base64,'))throw Error('Invalid empty-rink frame');
    const img=new Image();img.src=src;await img.decode();
    if(img.width!==width || img.height!==height)throw Error('Frame dimensions differ');
    ctx.drawImage(img,0,0);frames.push(ctx.getImageData(0,0,width,height));
  }
  return {frames,edges,map,tee:setup.tee};
}
