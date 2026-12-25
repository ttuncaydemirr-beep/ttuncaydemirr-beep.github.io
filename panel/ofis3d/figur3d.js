import * as T from './vendor/three.module.min.js';

export const SAC_RENKLERI=[0xc19b60,0x34241e,0x6e4a32,0x993f28,0xc9b787,0x211b19,0xa9633e,0x513a32,0x75554a];
export const SAC_BICIMLERI=['wave','long','bun','pony','bob','braid'];

function kabuk(profiles, sides=36, form=(x,y,z)=>[x,y,z]){
  const p=[],uv=[],idx=[];
  profiles.forEach(([y,xr,zr,zc],j)=>{
    for(let i=0;i<=sides;i++){
      const a=2*Math.PI*i/sides;
      p.push(...form(Math.sin(a)*xr,y,zc+Math.cos(a)*zr,a));
      uv.push(i/sides,j/(profiles.length-1));
      if(i&&j){const n=j*(sides+1)+i;idx.push(n-sides-2,n-sides-1,n,n-sides-2,n,n-1);}
    }
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();
  return g;
}

const gd=(x,y,z,cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2))*z;
const yuz=kabuk([
  [1.441,.012,.015,.009],[1.451,.041,.035,.005],[1.466,.054,.047,.001],
  [1.488,.064,.057,0],[1.516,.073,.063,-.004],[1.541,.079,.066,-.008],
  [1.565,.080,.065,-.008],[1.587,.078,.065,-.009],[1.610,.073,.066,-.013],
  [1.631,.060,.059,-.019],[1.647,.040,.041,-.022],[1.655,.002,.002,-.025]
],48,(x,y,z,a)=>{
  if(Math.cos(a)<.30)return [x,y,z];
  const ax=Math.abs(x);
  return [x,y,z+gd(ax,y,.011,.042,1.531,.022,.035)-gd(ax,y,.013,.028,1.557,.019,.015)
    +gd(x,y,.018,0,1.546,.015,.037)+gd(x,y,.010,0,1.505,.029,.025)];
});
const govde=kabuk([
  [.875,.112,.060,-.008],[.904,.151,.083,-.008],[.946,.137,.074,0],
  [.998,.105,.058,0],[1.043,.105,.062,0],[1.093,.119,.078,.002],
  [1.149,.147,.086,.007],[1.205,.150,.078,.003],[1.244,.154,.066,0],
  [1.276,.169,.062,-.005],[1.301,.142,.053,-.009],[1.323,.106,.048,-.007],[1.345,.050,.041,-.006]
],32,(x,y,z,a)=>[x+Math.sin(a*7+y*23)*.0024,y,z+Math.sin(a*8+y*25)*.0032]);
const etek=kabuk([
  [.52,.139,.094,.002],[.60,.147,.099,0],[.74,.153,.098,0],[.84,.150,.089,0],
  [.91,.145,.082,0],[.95,.131,.069,0],[.99,.109,.060,0]
],32,(x,y,z,a)=>[x+(1-y)*Math.sin(a*6)*.009,y,z+(1-y)*Math.sin(a*6)*.011]);
const globe=new T.SphereGeometry(1,20,14);
export const PAYLASILAN_FIGUR_GEOMETRILERI=new Set([yuz,govde,etek,globe]);

function volume(root, geometry, material, x=0,y=0,z=0, sx=1,sy=1,sz=1){
  const o=new T.Mesh(geometry,material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);
  o.castShadow=true;o.receiveShadow=true;root.add(o);return o;
}
function oval(root,material,x,y,z,sx,sy,sz){
  return volume(root,globe,material,x,y,z,sx,sy,sz);
}
function line(root,material,coords,radius){
  const c=new T.CatmullRomCurve3(coords.map(a=>new T.Vector3(...a)));
  return volume(root,new T.TubeGeometry(c,14,radius,5),material);
}
function join(root,x,y,z){const g=new T.Group();g.position.set(x,y,z);root.add(g);return g;}
const tone=n=>new T.Color(n);
function skinTint(value,h,s,l){return tone(value).offsetHSL(h,s,l).getHex();}

export function kadinFiguru(parent,o,mat){
  const {name,skin,coat,hair,hairStyle,wardrobe}=o;
  const root=new T.Group();root.name=name;parent.add(root);
  const ten=mat(skin,.56), giysi=mat(coat,.87,0,'cloth'), sac=mat(hair,.37);
  const sacIsik=mat(skinTint(hair,0,.03,.075),.47);
  const goz=mat(o.iris??0x493328,.32),beyaz=mat(0xece3da,.45),pupil=mat(0x271e1a,.35);
  const dudak=mat(skinTint(skin,-.042,.09,-.09),.49),dudakGolge=mat(skinTint(skin,-.047,.09,-.21),.62);
  const top=mat(o.skirtColor??0x404844,.79,0,'cloth'), leather=mat(0x352b29,.41,0,'leather'), brass=mat(0xb99461,.29,.7);
  const body=join(root,0,0,0), head=join(body,0,1.414,0), headForm=join(head,0,-1.414,0);
  volume(headForm,yuz,ten);
  oval(body,ten,0,1.392,-.010,.043,.066,.045);
  for(const s of [-1,1]){
    oval(headForm,ten,s*.076,1.538,-.010,.016,.028,.016);
    oval(headForm,mat(skinTint(skin,-.02,.05,-.08),.65),s*.083,1.538,.000,.006,.015,.006);
    oval(headForm,beyaz,s*.030,1.554,.058,.0145,.0058,.009);
    oval(headForm,goz,s*.030,1.5538,.066,.0066,.0066,.0022);
    oval(headForm,pupil,s*.030,1.5538,.068,.0034,.0038,.001);
    line(headForm,pupil,[[s*.014,1.554,.059],[s*.029,1.561,.067],[s*.046,1.556,.057]],.0017);
    line(headForm,sac,[[s*.014,1.570,.063],[s*.028,1.576,.063],[s*.048,1.571,.054]],.0022);
    oval(headForm,ten,s*.010,1.527,.070,.0067,.0051,.0070);
    oval(headForm,brass,s*.082,1.514,.005,.004,.006,.004);
  }
  oval(headForm,ten,0,1.532,.076,.012,.009,.013);
  line(headForm,dudak,[[-.019,1.504,.067],[-.008,1.507,.075],[0,1.505,.078],[.009,1.507,.075],[.019,1.504,.067]],.00265);
  line(headForm,dudak,[[-.018,1.504,.067],[0,1.500,.076],[.018,1.504,.067]],.0031);
  line(headForm,dudakGolge,[[-.018,1.503,.069],[0,1.503,.080],[.018,1.503,.069]],.00105);
  const long=['long','wave','braid','pony'].includes(hairStyle), flow=hairStyle==='wave'?.023:.006;
  oval(headForm,sac,0,1.606,-.025,.090,.064,.080);
  oval(headForm,sac,0,1.555,-.039,.086,.106,.060);
  for(const s of [-1,1]){
    const end=hairStyle==='bob'?1.443:long?1.214:1.534;
    for(let i=0;i<5;i++){
      const gap=i*.007,sweep=s===1?.023:0;
      const coords=[[s*(.012+gap),1.652-gap*.55,.012],
        [s*(.049+gap*.75),1.632-gap*.4,.048-sweep],
        [s*(.076+gap*.72),1.578,.029-i*.012],
        [s*(.075+gap+flow*.6),Math.max(end+.10,1.48),-.005-i*.012],
        [s*(.070+gap+Math.sin(i)*flow),end+gap,-.018-i*.010]];
      line(headForm,i%4===0?sacIsik:sac,coords,.011-i*.00065);
    }
  }
  if(hairStyle==='bun')oval(headForm,sac,0,1.611,-.109,.047,.040,.038);
  if(hairStyle==='pony')line(headForm,sac,[[0,1.603,-.090],[.011,1.558,-.126],[.043,1.410,-.108],[.030,1.263,-.095]],.032);
  if(hairStyle==='braid')for(let i=0;i<12;i++)oval(headForm,i%4?sac:sacIsik,.056+(i%2)*.012,1.467-i*.018,-.092,.019,.017,.020);
  volume(body,govde,giysi);
  line(body,top,[[-.049,1.319,.036],[-.065,1.251,.059],[-.018,1.164,.093]],.007);
  line(body,top,[[.049,1.319,.036],[.066,1.247,.061],[.017,1.163,.093]],.007);
  if(wardrobe==='skirt'||wardrobe==='dress')volume(body,etek,wardrobe==='dress'?giysi:top);
  line(body,leather,[[-.105,.987,.031],[-.075,.987,.061],[0,.987,.065],[.075,.987,.061],[.105,.987,.031]],.007);
  oval(body,brass,0,.989,.074,.014,.008,.004);
  const arms=[],legs=[],knees=[],elbows=[];
  for(const s of [-1,1]){
    const arm=join(body,s*.126,1.274,-.006),elbow=join(arm,s*.025,-.256,.001);
    oval(arm,giysi,s*.038,-.112,0,.054,.163,.049);
    oval(elbow,giysi,s*.007,-.087,0,.032,.133,.032);
    const hand=join(elbow,s*.009,-.206,.003);
    oval(hand,ten,0,-.022,.002,.022,.040,.013);
    for(let i=0;i<4;i++)oval(hand,ten,(i-1.5)*.009,-.053+Math.abs(1.5-i)*.005,.003,.0048,.016,.006);
    oval(hand,ten,-s*.020,-.028,.008,.008,.019,.008);
    arm.rotation.z=s*.085;
    const leg=join(root,s*.079,.877,-.004),knee=join(leg,0,-.401,.006);
    const legMat=['dress','skirt'].includes(wardrobe)?ten:top;
    oval(leg,legMat,0,-.161,0,.063,.239,.063);
    oval(knee,legMat,0,-.133,-.008,.042,.181,.041);
    oval(knee,legMat,0,-.309,-.009,.026,.104,.026);
    oval(knee,leather,0,-.388,.041,.035,.035,.090);
    oval(knee,leather,0,-.429,-.013,.014,.033,.014);
    arms.push(arm);legs.push(leg);knees.push(knee);elbows.push(elbow);
  }
  return {object:root,body,head,armL:arms[0],armR:arms[1],legL:legs[0],legR:legs[1],knees,elbows,
    hairStyle,wardrobe,role:'woman',height:1.69,headHeight:.226};
}
