import * as THREE from 'three';

export const finishes={
  torre:'#b7654d',cappella:'#b9775c',campanile:'#af7459',galleria:'#c19c80',portico:'#b98e72',
  pietra:'#a7a291',oro:'#c89b48',tenda:'#ba6547',lanterna:'#c49c50','campanile-verde':'#497458',
  spirale:'#66825a',coste:'#6098b4',zigzag:'#b86359',scaglie:'#609074',diamanti:'#bc9b44',
  reticolo:'#699261',fune:'#538bae',torsione:'#689b78',basilio:'#668644'
};
const names=Object.keys(finishes);
const iconLoader=new THREE.TextureLoader();
const iconTexture=await iconLoader.loadAsync(new URL('./icona-sud.webp',import.meta.url).href).catch(()=>{
  const fallback=new THREE.DataTexture(new Uint8Array([175,151,108,255]),1,1);
  fallback.needsUpdate=true;
  return fallback;
});
iconTexture.colorSpace=THREE.SRGBColorSpace;
const shader= /* glsl */ `
uniform int basilKind;
uniform sampler2D basilIcon;
uniform bool basilCentralBody;
uniform bool basilClay, basilWire;
uniform float basilSelect;
uniform vec2 basilOrigin, basilZ;
varying vec3 basilP, basilEdge;
float band(float x,float at,float halfWidth){
  float aa=clamp(fwidth(x)*0.45,0.008,0.16);
  return 1.0-smoothstep(halfWidth,halfWidth+aa,abs(x-at));
}
float mask(float v){return smoothstep(-max(fwidth(v),0.015),max(fwidth(v),0.015),v);}
vec3 basilPaint(){
  vec3 p=basilP; vec2 xy=p.xy-basilOrigin;
  vec3 face=normalize(cross(dFdx(p),dFdy(p)));
  float a=atan(xy.y,xy.x)/6.2831853;
  float t=clamp((p.z-basilZ.x)/max(.01,basilZ.y-basilZ.x),0.0,1.0);
  vec3 stone=vec3(.73,.65,.49), chalk=vec3(.90,.82,.64), brick=vec3(.44,.145,.084);
  vec3 green=vec3(.055,.185,.102), gold=vec3(.77,.48,.105), blue=vec3(.046,.245,.47);
  vec3 red=vec3(.57,.105,.068);
  if(basilClay)return vec3(.70,.65,.54);
  if(basilKind==5)return vec3(.58,.54,.43);
  if(basilKind==6)return gold;
  if(basilKind>=10){
    float f=0.;
    if(basilKind==18){
      float h=clamp((p.z-13.25)/3.88,0.,1.);
      float u=fract(12.*(a-.135*h));
      float v=min(min(abs(h-10./112.),abs(h-26./112.)),min(abs(h-43./112.),abs(h-60./112.)))/.036;
      v=min(v,min(abs(h-77./112.),abs(h-91./112.))/.027);
      vec3 ribs=mix(green,chalk,mask(cos(6.2831853*u)-.18));
      return mix(ribs,red,mask(1.-max(abs(u-.5)/.175,v)));
    }
    if(basilKind==10 || basilKind==11 || basilKind==17){
      float n=basilKind==10?9.0:(basilKind==11?12.0:10.0);
      float twist=basilKind==10?.165:(basilKind==11?.045:-.18);
      f=mask(cos(6.2831853*n*(a-twist*t))-.02);
      return mix(basilKind==11?blue:green,chalk,f);
    }
    if(basilKind==12){
      float tri=1.-4.*abs(fract(19.*a)-.5);
      // Lo STL della sezione inizia 0,09 m sopra l'origine del bulbo.
      float base=basilZ.x-.09;
      float z=clamp((p.z-base)/(basilZ.y-base),0.,1.);
      float course=z;
      for(int j=0;j<5;j++){
        float fade=min(1.,course/.050)*(1.-.96*clamp((course-.22)/.63,0.,1.))*min(1.,(1.-course)/.12);
        course=z+.026*tri*fade;
      }
      return mix(red,chalk,mask(cos(6.2831853*8.*course)));
    }
    if(basilKind==13 || basilKind==14){
      float cols=basilKind==13?14.:17.,rows=basilKind==13?5.5:6.5;
      float rise=basilKind==13?t*rows:(t<.77?5.5*t/.77:5.5+3.5*(t-.77)/.23);
      float v=sin(3.141593*(a*cols+rise+.5))*sin(3.141593*(a*cols-rise+.5));
      vec3 lattice=mix(basilKind==13?red:gold,green,mask(v));
      return basilKind==14?mix(lattice,gold,smoothstep(.954,.978,t)):lattice;
    }
    if(basilKind==15){
      f=min(abs(fract(12.*a+4.5*t+.5)-.5),abs(fract(12.*a-4.5*t+.5)-.5));
      return mix(green,gold,smoothstep(.12,.17,f));
    }
    return mix(blue,gold,smoothstep(.82,.94,cos(6.2831853*(13.*a+2.21*t))));
  }
  if(basilKind==7 || basilKind==8){
    float angle=(fract(a*8.+.5)-.5)*.78539816;
    float x=length(xy)*cos(angle), u=length(xy)*sin(angle);
    float z=p.z;
    if(basilKind==8){
      if(z>51.17)return gold;
      if(z<47.72 || (z>48.14 && z<48.65) || z>50.24)return chalk;
      if(z<48.14)return mix(brick,stone,smoothstep(1.02,1.08,x));
      if(z<49.46)return x>1.0 ? chalk : (x<.89 ? red : green);
      return x<.89 ? vec3(.067,.10,.10) : brick;
    }
    float roofRadius=3.84-(z-35.64)*(2.91/11.91);
    float halfWidth=roofRadius*.38268343;
    float relief=x-roofRadius*.92387953;
    if(z<35.60)return chalk;
    // Le tre file del coronamento hanno fronti a profondità diverse.
    if(z<38.70 && x>3.0 && relief>.018){
      float lowerU=u-1.02*clamp(floor(u/1.02+.5),-1.,1.);
      if(x>=3.678 && z>35.50 && length(vec2(lowerU,max(z-35.91,0.)))<=.522)
        return x<3.75 ? brick : chalk;
      float upperU=abs(u)-.53;
      if(x>=3.508 && z>36.11 && length(vec2(upperU,max(z-36.56,0.)))<=.542)
        return x<3.57 ? brick : chalk;
      if(x>3.40 && abs(u)<1.22)return face.z>.43 ? green : chalk;
      if(x>3.27 && abs(u)<1.18)return (abs(u)<.09 && x>3.32) ? stone : brick;
    }
    if(abs(u)>halfWidth*.75){
      return mix(brick,gold,smoothstep(.094,.128,relief));
    }
    if(relief>.022){
      if(z>46.45 || (z>39.48 && z<39.96))return gold;
      if(z>39.89 && z<40.32)return u<-.18 ? green : vec3(.14,.099,.063);
      float darkTile=step(.51,abs(u)/halfWidth)*step(.5,fract((z-38.4)/1.82+.25));
      return mix(gold,vec3(.11,.14,.12),darkTile);
    }
    return brick;
  }
  if(basilKind==2){
    vec2 localXY=mat2(.987688,.156434,-.156434,.987688)*xy;
    float z=p.z;
    if(z<8.31){
      float along=min(abs(localXY.x),abs(localXY.y));
      if(-localXY.y>3.9 && abs(localXY.x)<2.88){
        if(z>6.70 && -localXY.y>4.18)return face.z>.35 ? green : gold;
        if(-localXY.y>4.012 && abs(localXY.x)<=1.503){
          float t=clamp(localXY.x/1.5,-1.,1.);
          float upper=5.98+.13*(1.-t*t)+.27*pow(max(0.,cos(1.57079633*t)),6.);
          float lower=2.33-.19*(1.-t*t)+.10*cos(6.28318531*t);
          if(z>=lower-.01 && z<=upper+.01){
            vec2 uv=vec2(.5+.5*t,(z-lower)/(upper-lower));
            return texture2D(basilIcon,clamp(uv,0.,1.)).rgb;
          }
        }
      }
      if(z>2.50 && z<7.75 && along<3.03)return chalk;
      return brick;
    }
    float sector=(fract((a+.025)*8.+.5)-.5)*.78539816;
    float r=length(xy), x=r*cos(sector), u=abs(r*sin(sector));
    if(z<9.48)return (z<8.45 || z>9.23) ? green : (x>3.70 ? chalk : brick);
    if(z<12.80 && x<3.64 && u<1.10)return vec3(.115,.103,.071);
    if(z<12.31 && u>.98 && u<1.38 && x>3.83)return chalk;
    if(z<12.80)return z>12.50 ? chalk : brick;
    if(z<14.15 && x>3.78)return chalk;
    return face.z>.45 ? green : brick;
  }
  if(basilKind==9){
    // Il campanile è ruotato di nove gradi rispetto agli assi del modello.
    float sector=fract((a+.025)*8.+.5)-.5;
    float rib=.5-abs(sector);
    float seam=1.-smoothstep(.023,.055+min(.04,fwidth(rib)),rib);
    float level=floor((p.z-14.50)/2.83);
    if(level>=0. && level<3.){
      float start=14.62+2.83*level, h=p.z-start;
      float slope=(4.23-.41)/13.08*.92387953;
      float base=4.23*.92387953-slope*(start-13.74);
      float lintel=1.10-.055*level;
      float width=2.*(base-slope*lintel)*.41421356*(.58+.035*level);
      float az=sector*.78539816, r=length(xy), u=abs(r*sin(az));
      float depth=r*cos(az)-base+.74*slope*h;
      if(h>=-.067 && h<=lintel+.57-.045*level && u<=width*.512){
        if(h>.08 && h<lintel && u<width*.224 && depth<-.15)
          return vec3(.068,.070,.057);
        if(depth>.032 || (h>lintel && depth>-.061 && depth<-.055)){
          if(h<=.075 || h>=lintel-.078) {
            if(face.z>.65 && h>lintel+.06)return green;
            return depth>.076 ? brick : chalk;
          }
          return u>width*.33 ? brick : chalk;
        }
      }
    }
    return mix(green,stone,.73*seam);
  }
  if(basilKind==3 || basilKind==4){
    bool porch=basilKind==4;
    float slope=abs(face.z);
    bool roof=porch?(p.z>5.85 && slope>.29 && slope<.94):
      (p.z>(basilOrigin.x>10.?4.83:8.87) && slope>.22);
    if(roof)return mix(green,vec3(.13,.30,.15),.40*slope);
    float bands=max(max(band(p.z,5.25,.36),band(p.z,6.45,.15)),band(p.z,8.65,.22));
    return mix(mix(brick,stone,porch?.53:.45),chalk,max(bands,.67*slope));
  }
  float z=p.z;
  if(basilCentralBody && z>34.65)
    return z>35.60 && face.z>.48 ? green : chalk;
  float rings=max(max(band(z,11.02,.28),band(z,16.91,.37)),max(band(z,20.56,.23),band(z,25.25,.27)));
  rings=max(rings,max(band(z,26.0,.22),band(z,35.42,.40)));
  if(basilKind==1)rings=max(band(z,7.40,.25),band(z,9.94,.27));
  float relief=smoothstep(.17,.85,abs(face.z))*.78;
  return mix(brick,chalk,max(rings,relief));
}
`;
export function makeMaterial(part, settings){
  const u={basilIcon:{value:iconTexture},basilKind:{value:names.indexOf(part.finish)},basilOrigin:{value:new THREE.Vector2(...part.anchor)},
    basilCentralBody:{value:part.key==='torre-centrale'},
    basilZ:{value:new THREE.Vector2(part.low,part.high)},basilWire:settings.wire,basilClay:settings.clay,basilSelect:{value:0}};
  const m=new THREE.MeshStandardMaterial({flatShading:true,roughness:.80,metalness:0});
  m.userData.selection=u.basilSelect;
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u);
    s.vertexShader='varying vec3 basilP,basilEdge;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      basilP=vec3(position.x,-position.z,position.y)*.4;
      int corner=gl_VertexID%3;
      basilEdge=vec3(corner==0,corner==1,corner==2);`);
    s.fragmentShader=shader+s.fragmentShader;
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 paint=basilPaint();
      diffuseColor.rgb=mix(paint,vec3(.87,.64,.20),max(0.,basilSelect)*.36);
      diffuseColor.rgb*=1.0+min(0.,basilSelect)*.22;`);
    s.fragmentShader=s.fragmentShader.replace('#include <colorspace_fragment>',`#include <colorspace_fragment>
      if(basilWire){
        vec3 px=max(fwidth(basilEdge),vec3(.000001));
        vec3 dist=basilEdge/px;
        float line=1.-smoothstep(.12,.94,min(min(dist.x,dist.y),dist.z));
        float alt=1./max(max(px.x,px.y),px.z);
        vec3 paper=mix(gl_FragColor.rgb,vec3(.9,.93,.87),.48);
        gl_FragColor.rgb=mix(paper,vec3(.035,.12,.08),line*mix(.17,.92,smoothstep(.60,3.2,alt)));
      }`);
  };
  return m;
}
