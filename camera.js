// Keep rendering and hit targets in the same 960 × 640 coordinate space.
const sceneCamera={x:0,y:0,z:1,wantsFocus:false,preference:null};
function presentCamera(points, moving=false){
 const zoom=sceneCamera.wantsFocus&&!moving&&points.length>0;
 const W=960,H=640;
 const min=(p,k)=>Math.min(...p.map(x=>x[k]));
 const max=(p,k)=>Math.max(...p.map(x=>x[k]));
 const px=116,py=94;
 const z=zoom?Math.max(1,Math.min(1.78,W/(max(points,"x")-min(points,"x")+px*2),H/(max(points,"y")-min(points,"y")+py*2))):1;
 const windowW=W/z,windowH=H/z;
 const clamp=(v,m)=>Math.min(m,Math.max(0,v));
 sceneCamera.z=z;
 sceneCamera.x=zoom?clamp((max(points,"x")+min(points,"x")-windowW)/2,W-windowW):0;
 sceneCamera.y=zoom?clamp((max(points,"y")+min(points,"y")-windowH)/2,H-windowH):0;
}
const scenePoint=({x,y})=>({x:(x-sceneCamera.x)*sceneCamera.z,y:(y-sceneCamera.y)*sceneCamera.z});
