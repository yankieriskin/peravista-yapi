/**
 * Şerit şöminenin alevi. Yan yana diller kendi hızlarında uzayıp kısalır, yukarı çıktıkça savrulur; üst üste gelen yer daha sıcaktır.
 * Hazır resimdeki alevi aynı formülle gorsel-atolyesi/oda/alev.mjs çizer: biri değişirse öteki de değişmeli.
 */
export const ALEV = `
float dil(vec2 t,float z,float ara,float kok){
  float i0=floor(t.x/ara),s=0.;
  for(int k=-2;k<=2;k++){
    float i=i0+float(k),r=hs(vec2(i+40.,kok)),q=hs(vec2(i+40.,kok+7.));
    float boy=(.34+.66*r*r)*(.70+.46*gr(vec3(i*3.7,z*(.8+.9*q),kok))),y=t.y/max(boy,.05);
    if(y>=1.)continue;
    float sav=gr(vec3(i*1.9,t.y*1.5-z*1.35,kok+3.))*.55+gr(vec3(i*5.1+t.x*7.,t.y*4.2-z*2.8,kok+5.))*.30;
    float d=t.x-(i+.5+(q-.5)*.6)*ara-sav*ara*(.05+1.5*t.y);
    float en=ara*(.46+.30*q)*(1.-y*y*.55)*sqrt(1.-y)*(.55+.45*smoothstep(0.,.25,y)),b=max(0.,1.-d*d/(en*en));
    s+=b*b*(1.-y*y)*(.55+.6*q);}
  return s;}
// rgb: alevin ışığı, a: arkasını örttüğü pay. t.x metre, t.y 0 taban 1 tavan, kok: hangi sıra
vec4 alev(vec2 t,float z,float kok){
  if(t.y<=0.||t.y>=1.)return vec4(0.);
  float g=dil(t,z,.105,kok)+.55*dil(vec2(t.x,t.y*1.9),z*1.35,.047,kok+11.);
  g=max(0.,g*(.80+.42*gr(vec3(t.x*38.,t.y*2.6-z*2.9,kok))))*mix(.45,1.,smoothstep(0.,.16,t.y));
  return vec4(min(vec3(1.25,.235,.022)*g+vec3(.55,.44,.13)*g*g,vec3(1.35,.86,.36)),min(1.,g*1.1));}
// Şömine kutusunun içi: arkadaki ve öndeki alev sırası. g: göz, i: ışın (ileri bileşeni 1)
vec3 ates(vec3 c,vec3 g,vec3 i,float z,float guc){
  vec2 k=g.xy+i.xy*(g.z+3.035);float ic=smoothstep(.745,.725,abs(k.x))*smoothstep(.603,.615,k.y)*smoothstep(.945,.925,k.y)*guc;
  if(ic<=0.)return c;
  for(int n=0;n<2;n++){
    vec2 h=g.xy+i.xy*(g.z+(n==0?3.178:3.150));vec4 l=alev(vec2(h.x,(h.y-.622)/.300),z,float(n)*31.);
    float e=ic*smoothstep(.735,.66,abs(h.x));c=c*(1.-l.a*e*.75)+l.rgb*e*(n==0?.45:1.);}
  return c;}
`;
