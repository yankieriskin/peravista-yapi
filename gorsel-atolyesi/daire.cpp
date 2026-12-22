// PeraVista daire içi: tek oda, tek kamera, yedi iş aşaması.
//   ./daire isin <aşama 0-6> <malzeme 0-2> <ölçek> <örnek> <çıktı.bin>   -> float32 RGB
//   ./daire sira <aşama 1-6 | 7=malzeme> <ölçek> <çıktı.bin>              -> float32 [sıra, yakınlık, yumuşaklık]
// Aşama: 0 eski, 1 söküm, 2 tesisat, 3 sıva-boya, 4 zemin, 5 mutfak, 6 ışık
// Ölçüler metre. X sağa, Y derine, Z yukarı. Oda: x 0..4.8, y -2.6..5, z 0..2.75
#define AKSAM_KUTUPHANE
#include "aksam.cpp"
static inline float smoothstepF(float a,float b,float x){x=min(1.f,max(0.f,(x-a)/(b-a)));return x*x*(3-2*x);}
enum DM{ARKA=100,SOLD,SAGD,OND,TAVANM,YERM,SUP,CERC,EDOLAP,ETEZGAH,EFAYANS,BEYAZ,KULP,PETEK,TUP,SICAKB,SOGUKB,GIDERB,HORTUM,PRIZ,TABLOK,DOLAPM,DOLAPIC,TEZGAH,FAYANS,ADAM,RAFM,METAL,SERAMIK,KOYUSER,KUMAS,ABAJUR,ABAJURIC,MERD,MOLOZ,CUVAL,KOVA,KABLO,OCAK,DISM,AMPUL,LEDM,KITAP};
static int E=0,P=0;
static const F XR=4.8f,YF=5.f,YN=-2.6f,H=2.75f,WY0=1.2f,WY1=4.3f,WZ0=.04f,WZ1=2.4f;
struct Isk{int tip;V a,b;F r;V c;F I;};static vector<Isk> LI;static vector<F> LK;static F LT=0;

static void ver(size_t b,F v){for(size_t i=b;i<T.size();i++)T[i].v=v;}
static void ku(V a,V b,int m,F v=0){size_t s=T.size();kutu(a,b,m);ver(s,v);}
static void du(V a,V b,V c,V d,int m,F v=0){quad(a,b,c,d,m,v);}
static void boru(const vector<V>&y,F r,int m,F v0=0,F v1=0){F top=0;for(size_t i=1;i<y.size();i++)top+=len(y[i]-y[i-1]);F al=0;
  for(size_t i=1;i<y.size();i++){V a=y[i-1],b=y[i],d=norm(b-a),u=norm(cross(d,fabsf(d.z)>.9f?V{1,0,0}:V{0,0,1})),w=cross(d,u);F l=len(b-a);int bol=max(1,(int)(l/.05f));
    for(int k=0;k<bol;k++){V p0=lerp(a,b,(F)k/bol),p1=lerp(a,b,(F)(k+1)/bol);F v=v0+(v1-v0)*(al+l*(k+.5f)/bol)/top;const int n=10;
      for(int j=0;j<n;j++){F t0=2*M_PI*j/n,t1=2*M_PI*(j+1)/n;V o0=(u*cosf(t0)+w*sinf(t0))*r,o1=(u*cosf(t1)+w*sinf(t1))*r;quad(p0+o0,p0+o1,p1+o1,p1+o0,m,v);}}al+=l;}}
static void donel(V c,const vector<pair<F,F>>&pr,int n,int m,F v=0){for(size_t i=1;i<pr.size();i++)for(int j=0;j<n;j++){F a=2*M_PI*j/n,b=2*M_PI*(j+1)/n;auto q=[&](pair<F,F> k,F t){return c+V{k.first*cosf(t),k.first*sinf(t),k.second};};quad(q(pr[i-1],a),q(pr[i-1],b),q(pr[i],b),q(pr[i],a),m,v);}}
static void topak(V c,F x,F y,F z,int m,F v=0,F buz=0,uint64_t th=1){const int A=20,B=12;for(int i=0;i<B;i++)for(int j=0;j<A;j++){auto q=[&](int a,int b){F t=M_PI*a/B,f=2*M_PI*(b%A)/A;V d{sinf(t)*cosf(f),sinf(t)*sinf(f),cosf(t)};F k=1+buz*(fbm(d*1.7f+V{(F)th,0,0},4)-.47f)*1.6f;V p=c+V{d.x*x*k,d.y*y*k,d.z*z*k};p.z=max(.004f,p.z);return p;};quad(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),m,v);}}
// Yatan çuval: ortası dolu, kısa kenarları dikişli ve yassı, uçlara doğru kırışık.
static void cuval(V c,F x,F y,F z,F don,uint64_t th){const int A=40,B=64;F cs=cosf(don),sn=sinf(don);
  auto q=[&](int i,int j,F yon){F u=-1+2.f*i/A,v=-1+2.f*j/B,u2=u*u,v2=v*v;F dolu=powf(max(0.f,1-u2*u2),.5f)*powf(max(0.f,1-v2*v2*v2),.55f);
    F en=x*(1-.05f*v2)+.006f*sinf(v*9+th),kir=.010f*v2*v2*sinf(u*17+th*2.1f)+.012f*(fbm(V{u*1.6f,v*2.2f,(F)th},3)-.47f)*2;
    F h=z*(yon>0?.40f+.60f*dolu+kir/z*dolu:.40f-.40f*dolu);V p{u*en,v*y*(1-.03f*u2*u2),max(.004f,h)};return c+V{p.x*cs-p.y*sn,p.x*sn+p.y*cs,p.z};};
  for(int i=0;i<A;i++)for(int j=0;j<B;j++)for(F k:{1.f,-1.f})quad(q(i,j,k),q(i+1,j,k),q(i+1,j+1,k),q(i,j+1,k),CUVAL,.8f);}
static void lam(V p,F r,V c,F I,bool gor=true,F v=0){LI.push_back({0,p,p,r,c,I});if(gor)topak(p,r,r,r,AMPUL,v);}
static void cizgiIsik(V a,V b,F r,V c,F I){LI.push_back({1,a,b,r,c,I});}

static void pencereKur(){
  // duvar kalınlığı .3; dışarıda kavisli balkon
  F x=XR,d=.28f;
  du({x,WY0,WZ0},{x+d,WY0,WZ0},{x+d,WY0,WZ1},{x,WY0,WZ1},SAGD);du({x,WY1,WZ0},{x+d,WY1,WZ0},{x+d,WY1,WZ1},{x,WY1,WZ1},SAGD);
  du({x,WY0,WZ1},{x+d,WY0,WZ1},{x+d,WY1,WZ1},{x,WY1,WZ1},SAGD);du({x,WY0,WZ0},{x+d,WY0,WZ0},{x+d,WY1,WZ0},{x,WY1,WZ0},TEZGAH);
  bool yeni=E>=3;F k=yeni?.045f:.075f,g=x+.12f;F v=.86f;int m=yeni?CERC:BEYAZ;
  if(E!=1&&E!=2){
    ku({g,WY0,WZ0},{g+.07f,WY1,WZ0+k},m,v);ku({g,WY0,WZ1-k},{g+.07f,WY1,WZ1},m,v);ku({g,WY0,WZ0},{g+.07f,WY0+k,WZ1},m,v);ku({g,WY1-k,WZ0},{g+.07f,WY1,WZ1},m,v);
    int n=yeni?2:4;for(int i=1;i<n;i++){F y=WY0+(WY1-WY0)*i/n;ku({g,y-k*.6f,WZ0},{g+.07f,y+k*.6f,WZ1},m,v);}
    if(!yeni)ku({g,WY0,.95f},{g+.07f,WY1,1.02f},m,v);
    du({g+.035f,WY0,WZ0},{g+.035f,WY1,WZ0},{g+.035f,WY1,WZ1},{g+.035f,WY0,WZ1},CAM);
  }else{ku({g,WY0,WZ0},{g+.05f,WY0+.04f,WZ1},MERD,.5f);ku({g,WY1-.04f,WZ0},{g+.05f,WY1,WZ1},MERD,.5f);}
  // balkon: kavisli parapet ve korkuluk
  vector<V> y;for(int i=0;i<=8;i++)y.push_back({6.35f,-3+i*.9f,0});for(int i=1;i<=24;i++){F a=M_PI*.5f*i/24;y.push_back({4.75f+1.6f*cosf(a),4.2f+1.6f*sinf(a),0});}
  for(size_t i=1;i<y.size();i++){V a=y[i-1],b=y[i];V u{0,0,.36f},w{0,0,.92f},w2{0,0,.96f},al{0,0,-.3f};du(a+al,b+al,b+u,a+u,DISM,.42f);V n=norm(V{b.y-a.y,a.x-b.x,0})*-.12f;du(a+u,b+u,b+u+n,a+u+n,DISM,.5f);du(a+n+al,b+n+al,b+u+n,a+u+n,DISM,.34f);du(a+w+n*.5f,b+w+n*.5f,b+w2+n*.5f,a+w2+n*.5f,DISM,.05f);
    int s=max(1,(int)(len(b-a)/.11f));for(int j=0;j<s;j++){V q=lerp(a,b,(j+.5f)/s)+n*.5f;ku({q.x-.006f,q.y-.006f,.36f},{q.x+.006f,q.y+.006f,.92f},DISM,.05f);}}
  du({XR+.28f,-3,-.02f},{6.4f,-3,-.02f},{6.4f,5.9f,-.02f},{XR+.28f,5.9f,-.02f},DISM,.3f);
  // karşı yapılar
  Rng q(5);for(int i=0;i<9;i++){F yy=-6+i*7.5f+q.r(-1,1),xx=26+q.r(0,16),h=q.r(-3,5.5f);ku({xx,yy,-12},{xx+9,yy+q.r(5.5f,7),h},DISM,.16f);
    for(int a=0;a<4;a++)for(int b=0;b<3;b++)if(q.u()<.30f){F wy=yy+.7f+a*1.4f,wz=h-1.9f-b*2.6f;ku({xx-.03f,wy,wz},{xx,wy+.8f,wz+1.2f},DISM,9.f+q.u());}}
}
static void perdeKur(F y0,F y1,F gen,uint64_t t){Rng r(t);F f=r.u()*6;V pa,pb;int n=70;for(int i=0;i<=n;i++){F y=y0+(y1-y0)*i/n;F x=XR-.09f-gen*(.5f+.5f*sinf(i*.62f+f))-.01f*sinf(i*.23f);V a{x,y,.02f},b{XR-.10f-gen*.35f*(.5f+.5f*sinf(i*.62f+f)),y,2.52f};if(i)quad(pa,a,b,pb,PERDE,.6f);pa=a;pb=b;}}

static void eskiMutfak(){
  F y1=YF,y0=4.42f;
  ku({.06f,4.36f,.03f},{.70f,YF-.03f,1.62f},BEYAZ,.10f);ku({.05f,4.335f,.04f},{.71f,4.36f,1.12f},BEYAZ,.10f);ku({.05f,4.335f,1.135f},{.71f,4.36f,1.62f},BEYAZ,.10f);ku({.64f,4.30f,.75f},{.67f,4.335f,1.05f},KULP,.1f);ku({.64f,4.30f,1.2f},{.67f,4.335f,1.4f},KULP,.1f);
  ku({.78f,y0+.03f,.09f},{3.62f,y1,.86f},EDOLAP,.3f);ku({.76f,y0-.03f,.86f},{3.64f,y1,.90f},ETEZGAH,.4f);
  for(int i=0;i<5;i++){F a=.78f+i*.568f;ku({a+.008f,y0+.008f,.12f},{a+.560f,y0+.03f,.68f},EDOLAP,.3f+i*.07f);ku({a+.008f,y0+.008f,.70f},{a+.560f,y0+.03f,.845f},EDOLAP,.33f+i*.07f);ku({a+.22f,y0-.012f,.765f},{a+.35f,y0+.008f,.78f},KULP,.3f);ku({a+(i%2?.05f:.49f),y0-.012f,.52f},{a+(i%2?.065f:.505f),y0+.008f,.64f},KULP,.3f);}
  ku({.78f,y1-.34f,1.46f},{3.62f,y1,2.12f},EDOLAP,.08f);
  for(int i=0;i<5;i++){F a=.78f+i*.568f;ku({a+.008f,y1-.362f,1.47f},{a+.560f,y1-.34f,2.11f},EDOLAP,.05f+i*.06f);ku({a+(i%2?.05f:.49f),y1-.382f,1.5f},{a+(i%2?.065f:.505f),y1-.362f,1.62f},KULP,.1f);}
  du({.72f,YF-.008f,.88f},{3.66f,YF-.008f,.88f},{3.66f,YF-.008f,1.48f},{.72f,YF-.008f,1.48f},EFAYANS,.4f);
  // ocak, davlumbaz, evye
  ku({2.55f,y0+.05f,.90f},{3.05f,y1-.08f,.93f},BEYAZ,.45f);for(int i=0;i<4;i++)donel({2.67f+(i%2)*.25f,y0+.17f+(i/2)*.24f,.93f},{{0,.012f},{.07f,.012f},{.08f,0}},18,OCAK,.45f);
  ku({1.35f,y0+.08f,.895f},{1.9f,y1-.12f,.905f},METAL,.5f);boru({{1.62f,y1-.04f,1.08f},{1.62f,y1-.14f,1.10f},{1.62f,y1-.26f,1.06f},{1.62f,y1-.27f,1.02f}},.011f,METAL,.5f,.5f);
  // petek
  for(int i=0;i<9;i++)ku({3.94f+i*.078f,YF-.13f,.14f},{4.0f+i*.078f,YF-.03f,.74f},PETEK,.5f);ku({3.92f,YF-.11f,.17f},{4.62f,YF-.05f,.21f},PETEK,.5f);ku({3.92f,YF-.11f,.66f},{4.62f,YF-.05f,.70f},PETEK,.5f);
  // sandalye ve masa
  F mx=2.55f,my=2.7f;ku({mx-.55f,my-.38f,.71f},{mx+.55f,my+.38f,.745f},ETEZGAH,.2f);for(int i=0;i<4;i++){F a=mx+(i%2?.48f:-.48f),b=my+(i/2?.31f:-.31f);ku({a-.018f,b-.018f,0},{a+.018f,b+.018f,.71f},KULP,.2f);}
  for(int s:{-1,1}){F cx=mx+s*.82f,cy=my+.05f*s;ku({cx-.2f,cy-.2f,.43f},{cx+.2f,cy+.2f,.465f},EDOLAP,.25f);for(int i=0;i<4;i++){F a=cx+(i%2?.18f:-.18f),b=cy+(i/2?.18f:-.18f);ku({a-.014f,b-.014f,0},{a+.014f,b+.014f,(a-cx)*s>0?.88f:.43f},KULP,.25f);}ku({cx+s*.17f,cy-.2f,.68f},{cx+s*.195f,cy+.2f,.88f},EDOLAP,.25f);}
  // floresan
  ku({1.75f,2.6f,H-.07f},{3.15f,2.78f,H},BEYAZ,.0f);boru({{1.85f,2.69f,H-.09f},{3.05f,2.69f,H-.09f}},.016f,AMPUL,0,0);cizgiIsik({1.85f,2.69f,H-.10f},{3.05f,2.69f,H-.10f},.02f,{.84f,1.f,.90f},9.5f);
}
static void santiye(){
  if(E>=1&&E<=5){boru({{2.35f,2.35f,H},{2.36f,2.34f,2.4f},{2.35f,2.35f,2.16f}},.006f,KABLO,.5f,.5f);donel({2.35f,2.35f,2.02f},{{.17f,0},{.13f,.045f},{.06f,.10f},{.013f,.14f}},36,ABAJURIC,.5f);donel({2.35f,2.35f,2.023f},{{.172f,0},{.132f,.046f},{.062f,.102f},{.015f,.143f}},36,KABLO,.5f);lam({2.35f,2.35f,2.035f},.045f,{1.f,.76f,.50f},5.6f,true,.5f);}
  if(E>=1&&E<=3){ // merdiven
    F x0=3.32f,x1=3.86f,y=3.55f,h=1.72f;auto ray=[&](F x,F xt,F ya){boru({{x,ya,0},{xt,y,h}},.02f,MERD,.5f,.5f);};ray(x0,x0+.09f,y-.46f);ray(x1,x1-.09f,y-.46f);ray(x0,x0+.09f,y+.46f);ray(x1,x1-.09f,y+.46f);
    for(int i=1;i<=6;i++){F k=i/6.4f;ku({x0+.09f*k,y-.46f*(1-k)-.045f,h*k-.012f},{x1-.09f*k,y-.46f*(1-k)+.045f,h*k+.012f},MERD,.5f);}ku({x0+.07f,y-.1f,h-.02f},{x1-.07f,y+.1f,h+.015f},MERD,.5f);}
  if(E==1){Rng g(8);for(int i=0;i<170;i++){F a=g.u()*6.283f,q=powf(g.u(),.7f);F x=1.05f+q*.75f*cosf(a),y=3.35f+q*.5f*sinf(a),z=.02f+(1-q)*.3f*g.u();F s=g.r(.02f,.085f);V d=norm(V{g.r(-1,1),g.r(-1,1),g.r(-.6f,.6f)}),u=norm(cross(d,V{.2f,.3f,1})),w=cross(d,u);F t=g.r(.006f,.03f);V c{x,y,z+.01f};V A=d*s,B=u*s*g.r(.5f,1),C=w*t;V p[8];for(int k=0;k<8;k++)p[k]=c+A*(k&1?1:-1)+B*(k&2?1:-1)+C*(k&4?1:-1);int f[6][4]={{0,1,3,2},{4,5,7,6},{0,1,5,4},{2,3,7,6},{0,2,6,4},{1,3,7,5}};F v=g.u();for(auto&e:f)quad(p[e[0]],p[e[1]],p[e[2]],p[e[3]],MOLOZ,v);}
    cuval({.44f,2.72f,0},.27f,.40f,.17f,.10f,3);cuval({.46f,2.76f,.145f},.27f,.39f,.16f,-.16f,9);cuval({.42f,2.70f,.28f},.26f,.38f,.16f,.22f,14);cuval({4.3f,4.5f,0},.27f,.36f,.17f,.5f,5);cuval({4.28f,4.52f,.145f},.26f,.36f,.16f,.2f,7);}
  if(E==2||E==3){donel({1.15f,3.2f,0},{{0,.005f},{.115f,.005f},{.135f,.27f},{.125f,.27f},{.112f,.22f},{0,.22f}},28,KOVA,.5f);donel({1.52f,3.05f,0},{{0,.005f},{.09f,.005f},{.105f,.2f},{.0f,.2f}},24,KOVA,.7f);}
  if(E==2){Rng g(3);F y=YF-.018f;auto du2=[&](F x,F z,F r,int m){return V{x,y-r,z};};(void)du2;
    // sıcak ve soğuk su, gider
    boru({{.52f,y,H-.01f},{.52f,y,1.02f},{1.52f,y,1.02f},{1.52f,y,.56f}},.014f,SICAKB,.03f,.30f);
    boru({{.62f,y,H-.01f},{.62f,y,.92f},{1.66f,y,.92f},{1.66f,y,.56f}},.014f,SOGUKB,.10f,.38f);
    boru({{1.59f,y-.02f,.46f},{1.59f,y-.02f,.28f},{.18f,y-.02f,.17f},{.18f,y-.02f,.0f}},.030f,GIDERB,.36f,.52f);
    // elektrik
    auto hat=[&](vector<V> p,F a,F b){boru(p,.011f,HORTUM,a,b);V q=p.back();ku({q.x-.042f,YF-.03f,q.z-.042f},{q.x+.042f,YF,q.z+.042f},PRIZ,b);};
    hat({{2.1f,y,H-.01f},{2.1f,y,1.16f}},.44f,.58f);hat({{2.22f,y,H-.01f},{2.22f,y,2.2f},{2.75f,y,2.2f},{2.75f,y,1.16f}},.50f,.68f);hat({{2.34f,y,H-.01f},{2.34f,y,2.3f},{3.45f,y,2.3f},{3.45f,y,1.16f}},.56f,.78f);hat({{2.46f,y,H-.01f},{2.46f,y,2.4f},{4.35f,y,2.4f},{4.35f,y,.42f}},.62f,.90f);
    boru({{2.1f,y,H-.015f},{2.15f,2.95f,H-.015f}},.011f,HORTUM,.40f,.70f);boru({{2.46f,y,H-.015f},{2.95f,2.95f,H-.015f}},.011f,HORTUM,.46f,.76f);
    // sıva altı kutu
    ku({.012f-.012f,3.1f,1.5f},{.03f,3.4f,1.9f},PRIZ,.8f);boru({{.018f,3.25f,H-.01f},{.018f,3.25f,1.9f}},.012f,HORTUM,.62f,.78f);}
}
static vector<V> stadyum(F hx,F r,int n,F oluk){vector<V> o;F cev=4*hx+2*M_PI*r;for(int i=0;i<=n;i++){F s=cev*i/n;V p,q;F t=s;if(t<2*hx){p={-hx+t,-r,0};q={0,-1,0};}else if((t-=2*hx)<M_PI*r){F a=-M_PI/2+t/r;p={hx+r*cosf(a),r*sinf(a),0};q={cosf(a),sinf(a),0};}else if((t-=M_PI*r)<2*hx){p={hx-t,r,0};q={0,1,0};}else{t-=2*hx;F a=M_PI/2+t/r;p={-hx+r*cosf(a),r*sinf(a),0};q={cosf(a),sinf(a),0};}
    F k=oluk>0?fabsf(sinf(M_PI*s/.046f)):0;o.push_back(p+q*(oluk*k));}return o;}
static void yeniMutfak(){
  F y0=4.42f;const int G=16;auto g=[&](int i){return .02f+.9f*i/G;};
  // süpürgelik: zemin aşamasında gelir, burada yalnız dolap
  ku({.02f,y0+.06f,0},{4.12f,YF,.10f},DOLAPIC,g(0));
  ku({.02f,y0+.01f,.10f},{.80f,YF,2.42f},DOLAPIC,g(0));for(int i=0;i<2;i++)ku({.024f+i*.389f,y0-.012f,.104f},{.409f+i*.389f,y0+.01f,2.416f},DOLAPM,g(i));
  ku({.80f,y0+.02f,.10f},{4.12f,YF,.875f},DOLAPIC,g(1));
  for(int i=0;i<5;i++){F a=.803f+i*.664f;ku({a+.003f,y0-.002f,.104f},{a+.658f,y0+.02f,i==2||i==3?.47f:.845f},DOLAPM,g(2+i));if(i==2||i==3)ku({a+.003f,y0-.002f,.476f},{a+.658f,y0+.02f,.845f},DOLAPM,g(2+i));}
  ku({4.12f,y0-.002f,.0f},{4.142f,YF,.875f},DOLAPM,g(6));
  ku({.80f,y0-.022f,.875f},{4.16f,YF,.912f},TEZGAH,g(7));
  du({.80f,YF-.012f,.912f},{4.16f,YF-.012f,.912f},{4.16f,YF-.012f,1.50f},{.80f,YF-.012f,1.50f},FAYANS,g(8));du({4.16f,YF-.012f,.912f},{4.16f,YF,.912f},{4.16f,YF,1.50f},{4.16f,YF-.012f,1.50f},FAYANS,g(8));
  ku({.80f,YF-.27f,1.50f},{4.16f,YF,1.535f},RAFM,g(12));
  // evye, batarya, ocak
  ku({1.30f,y0+.09f,.908f},{1.92f,YF-.14f,.9135f},OCAK,g(9));boru({{1.61f,YF-.08f,.912f},{1.61f,YF-.08f,1.20f},{1.61f,YF-.11f,1.255f},{1.61f,YF-.17f,1.27f},{1.61f,YF-.235f,1.25f},{1.61f,YF-.25f,1.19f}},.0115f,METAL,g(9),g(9));boru({{1.61f,YF-.08f,.97f},{1.69f,YF-.08f,.985f}},.006f,METAL,g(9),g(9));
  ku({2.86f,y0+.07f,.9125f},{3.44f,YF-.1f,.917f},OCAK,g(9));
  // ada: iki ucu yuvarlak, düşey dilimli
  V c{2.55f,2.98f,0};auto o=stadyum(.66f,.36f,1100,.011f),u=stadyum(.66f,.43f,240,0),k=stadyum(.66f,.31f,160,0);
  auto ku2=[&](vector<V>&l,F z0,F z1,int m,F v,bool ust){for(size_t i=1;i<l.size();i++){quad(c+l[i-1]+V{0,0,z0},c+l[i]+V{0,0,z0},c+l[i]+V{0,0,z1},c+l[i-1]+V{0,0,z1},m,v);if(ust){tri(c+V{0,0,z1},c+l[i-1]+V{0,0,z1},c+l[i]+V{0,0,z1},m,v);tri(c+V{0,0,z0},c+l[i-1]+V{0,0,z0},c+l[i]+V{0,0,z0},m,v);}}};
  ku2(k,0,.08f,DOLAPIC,g(12),true);ku2(o,.08f,.885f,ADAM,g(13),false);{size_t b=T.size();(void)b;}ku2(u,.885f,.925f,TEZGAH,g(15),true);
}
static void yasam(){ // son aşama: lambalar ve evde yaşayanın eşyası
  V sic{1.f,.66f,.36f};
  for(F x:{2.13f,2.97f}){F y=2.98f,z=1.62f;donel({x,y,z},{{.165f,0},{.160f,.05f},{.140f,.10f},{.105f,.142f},{.055f,.168f},{.02f,.18f}},40,ABAJUR,.5f);donel({x,y,z},{{.160f,.002f},{.154f,.05f},{.134f,.097f},{.10f,.138f},{.05f,.162f},{.0f,.166f}},40,ABAJURIC,.5f);boru({{x,y,z+.18f},{x,y,H}},.004f,KABLO,.5f,.5f);donel({x,y,H-.03f},{{.05f,.03f},{.05f,0},{0,0}},20,ABAJUR,.5f);lam({x,y,z+.062f},.046f,sic,7.4f,true,.5f);}
  cizgiIsik({.86f,YF-.20f,1.492f},{4.10f,YF-.20f,1.492f},.01f,{1.f,.70f,.42f},4.4f);ku({.86f,YF-.206f,1.494f},{4.10f,YF-.194f,1.50f},LEDM,.5f);
  LI.push_back({2,{.86f,YF-.25f,1.55f},{4.10f,YF-.25f,1.55f},.01f,{1.f,.72f,.44f},2.6f});
  // raf: kâseler, kavanozlar, kitaplar
  F z=1.535f;auto kase=[&](F x,F r,F h,int m){donel({x,YF-.14f,z},{{r*.45f,0},{r*.8f,h*.35f},{r,h},{r*.94f,h},{r*.72f,h*.38f},{0,h*.2f}},26,m,.6f);};auto kav=[&](F x,F r,F h,int m){donel({x,YF-.14f,z},{{0,0},{r,0},{r*1.05f,h*.4f},{r*.95f,h*.75f},{r*.5f,h*.88f},{r*.55f,h},{0,h}},26,m,.6f);};
  kase(1.05f,.10f,.075f,SERAMIK);kase(1.05f,.085f,.12f,SERAMIK);kav(1.36f,.055f,.23f,KOYUSER);kav(1.52f,.045f,.16f,SERAMIK);Rng r(4);F x=2.02f;for(int i=0;i<9;i++){F w=r.r(.016f,.034f),h=r.r(.17f,.24f);ku({x,YF-.2f,z},{x+w,YF-.04f,z+h},KITAP,r.u());x+=w+.001f;}
  kav(2.72f,.07f,.19f,SERAMIK);kase(3.05f,.09f,.06f,KOYUSER);kav(3.62f,.05f,.26f,KOYUSER);kase(3.88f,.08f,.09f,SERAMIK);
  // tezgâh ve ada üstü
  donel({3.80f,YF-.2f,.912f},{{0,0},{.06f,0},{.075f,.10f},{.05f,.2f},{.055f,.23f},{0,.23f}},26,SERAMIK,.6f);ku({2.2f,YF-.10f,.912f},{2.52f,YF-.075f,1.32f},RAFM,.6f);
  donel({2.72f,2.93f,.925f},{{.07f,0},{.13f,.03f},{.16f,.075f},{.152f,.075f},{.12f,.036f},{0,.016f}},34,KOYUSER,.6f);for(int i=0;i<5;i++)topak({2.68f+.045f*(i%3),2.90f+.05f*(i/2),.965f+.02f*(i%2)},.034f,.034f,.036f,SAKSI,.6f);
  {V p{2.02f,3.02f,.925f};donel(p,{{0,0},{.05f,0},{.062f,.07f},{.035f,.17f},{.03f,.21f}},24,SERAMIK,.6f);for(int i=0;i<3;i++){V q=p+V{.05f*cosf(i*2.1f),.05f*sinf(i*2.1f),.45f};dal(p+V{0,0,.2f},q,.004f,.003f);cali(q,.10f,.10f,.12f,70,.07f,60+i);}}
  // tabureler
  for(F x2:{2.12f,2.98f}){F y=2.24f;donel({x2,y,.655f},{{0,0},{.165f,0},{.175f,.018f},{.165f,.036f},{0,.036f}},34,RAFM,.55f);for(int i=0;i<4;i++){F a=M_PI*(.25f+.5f*i);V u{cosf(a),sinf(a),0};boru({V{x2,y,.655f}+u*.11f,V{x2,y,0}+u*.19f},.011f,CERC,.55f,.55f);}donel({x2,y,.24f},{{.158f,0},{.165f,.008f},{.158f,.016f},{.15f,.008f},{.158f,0}},34,CERC,.55f);}
  // bitki
  {V p{4.30f,4.62f,0};donel(p,{{0,.004f},{.13f,.004f},{.165f,.30f},{.15f,.30f},{.145f,.26f},{0,.26f}},32,SERAMIK,.7f);Rng q(2);for(int i=0;i<7;i++){F a=q.u()*6.28f,l=q.r(.5f,1.05f);V t=p+V{.22f*cosf(a)*l,.20f*sinf(a)*l-.04f,.28f+l};if(t.x>4.72f)t.x=4.72f;dal(p+V{0,0,.26f},t,.012f,.006f);cali(t,.17f,.17f,.2f,46,.2f,80+i);}}
  // kilim ve perde
  perdeKur(1.0f,1.62f,.11f,3);perdeKur(3.98f,4.42f,.11f,7);boru({{XR-.12f,.95f,2.54f},{XR-.12f,4.48f,2.54f}},.012f,CERC,.6f,.6f);
}
static void kurDaire(){
  T.clear();LI.clear();
  du({0,YN,0},{XR,YN,0},{XR,YF,0},{0,YF,0},YERM);du({0,YN,H},{XR,YN,H},{XR,YF,H},{0,YF,H},TAVANM);
  du({0,YF,0},{XR,YF,0},{XR,YF,H},{0,YF,H},ARKA);du({0,YN,0},{0,YF,0},{0,YF,H},{0,YN,H},SOLD);du({0,YN,0},{XR,YN,0},{XR,YN,H},{0,YN,H},OND);
  auto sg=[&](F a,F b,F c,F d){du({XR,a,c},{XR,b,c},{XR,b,d},{XR,a,d},SAGD);};sg(YN,WY0,0,H);sg(WY1,YF,0,H);sg(WY0,WY1,WZ1,H);sg(WY0,WY1,0,WZ0);
  pencereKur();
  if(E>=4){F s=.012f,h=.075f;ku({0,YN,0},{s,YF,h},SUP,.9f);ku({4.16f,YF-s,0},{XR,YF,h},SUP,.9f);if(E==4)ku({0,YF-s,0},{4.16f,YF,h},SUP,.9f);ku({XR-s,YN,0},{XR,WY0-.02f,h},SUP,.9f);ku({XR-s,WY1+.02f,0},{XR,YF,h},SUP,.9f);}
  if(E==0){eskiMutfak();perdeKur(1.0f,2.3f,.06f,5);perdeKur(3.5f,4.42f,.06f,9);}
  santiye();
  if(E>=5)yeniMutfak();
  if(E==6)yasam();
  lam({1.1f,-1.9f,2.3f},.12f,E==0?V{.84f,1.f,.90f}:V{1.f,.74f,.48f},E==6?2.6f:E==0?1.6f:1.1f,false); // koridordan sızan ışık
  LT=0;LK.clear();for(auto&l:LI)LK.push_back(LT+=l.I*(l.tip?3.5f:1.f));
}
// ---- malzeme
struct Mz{V a;F f0=0,pr=.3f;bool metal=false;V n;};
static F kir(V p,F s,int o){return fbm(p*s,o)-.46f;}
static V ahsap(V p,V u,V a,F id){F k=1+(fbm({p.x*u.x+id*7.3f,p.y*u.y+id*3.1f,p.z*u.z},4)-.46f)*.75f+(hsh((int)(id*97),3,5)-.5f)*.26f;return a*k;}
static V tugla(V p,F u){F z=p.z;int r=floorf(z/.20f);F uu=u+(r&1)*.12f;int c=floorf(uu/.24f);F t=hsh(c,r,3);F fz=z/.20f-r;V b=lerp(V{.40f,.175f,.105f},V{.50f,.255f,.155f},t)*(1+kir(p,14,3)*.7f);b=b*(.86f+.14f*(fabsf(sinf(fz*M_PI*5))>.45f?1.f:0.f));if(derz(z,.20f,.011f)||derz(uu,.24f,.010f))b=V{.40f,.375f,.335f}*(1+kir(p,30,2)*.6f);return b;}
static Mz malz(const Tri&t,V p,V n){
  Mz m;m.n=n;F v=t.v;auto duz=[&](V a){m.a=a;return m;};
  static const V DUVAR[3]={{.125f,.185f,.168f},{.330f,.165f,.105f},{.270f,.262f,.240f}};
  static const V KIREC[3]={{.49f,.465f,.405f},{.50f,.455f,.385f},{.45f,.435f,.40f}};
  switch(t.m){
    case YERM:
      if(E==0){F g=.33f;int i=floorf(p.x/g),j=floorf(p.y/g);V a=((i+j)&1)?V{.40f,.36f,.27f}:V{.30f,.285f,.225f};a=a*(1+(hsh(i,j,2)-.5f)*.14f);F c=gur(p*70),c2=gur(p*46+V{9,3,0});if(c>.66f)a=a*.55f;else if(c2>.70f)a=a*1.45f;a=a*(1+kir(p,1.4f,4)*.55f);if(derz(p.x,g,.003f)||derz(p.y,g,.003f))a=a*.45f;m.f0=.035f;m.pr=.16f;return duz(a);}
      if(E<=3){V a=V{.300f,.283f,.255f}*(1+kir(p,1.1f,5)*.95f+kir(p,24,2)*.35f);F g=.33f;int i=floorf(p.x/g),j=floorf(p.y/g);if(E<3&&hsh(i,j,11)<.34f&&fbm(p*6.f+V{3,1,0},4)>.485f)a=V{.35f,.328f,.29f}*(1+.07f*(sinf((hsh(i,j,4)<.5f?p.x:p.y)*420)>0?1.f:-1.f))*(1+kir(p,8,3)*.5f);return duz(a);}
      if(P==2){F g=.8f;int i=floorf((p.x+.2f)/g),j=floorf(p.y/g);F d=fbm({p.x*1.3f+i*3.f,p.y*3.4f+j*5.f,1},5)-.46f;V a=V{.235f,.225f,.205f}*(1+d*1.0f+(hsh(i,j,6)-.5f)*.12f);if(derz(p.x+.2f,g,.0022f)||derz(p.y,g,.0022f))a=a*.5f;m.f0=.04f;m.pr=.13f;return duz(a);}
      {const F w=.185f,L=1.7f;int i=floorf(p.x/w);F yy=p.y+hsh(i,7,1)*L;int j=floorf(yy/L);F id=hsh(i,j,2);V a=ahsap(p,{34,2.2f,1},P==1?V{.155f,.092f,.055f}:V{.355f,.232f,.130f},id);if(derz(p.x,w,.0016f)||derz(yy,L,.0016f))a=a*.32f;m.f0=.04f;m.pr=.17f;return duz(a);}
    case TAVANM:if(E==0)return duz(V{.50f,.475f,.39f}*(1+kir(p,.9f,4)*.35f));if(E<3){V a=V{.36f,.345f,.315f}*(1+kir(p,1.2f,5)*.7f);if(derz(p.y,.5f,.006f))a=a*.75f;return duz(a);}return duz(KIREC[P]*(.94f+kir(p,2,3)*.05f));
    case ARKA:case SOLD:case SAGD:case OND:{F u=t.m==ARKA||t.m==OND?p.x:p.y;
      if(E==0){V a=V{.54f,.475f,.300f};F al=smoothstepF(1.17f,1.175f,p.z);if(al<.5f){a=V{.285f,.325f,.215f};m.f0=.04f;m.pr=.12f;}if(p.z>1.165f&&p.z<1.195f)a=V{.16f,.12f,.07f};a=a*(1+kir(p,1.1f,4)*.45f-.14f*smoothstepF(2.0f,2.7f,p.z)*gur(p*2));if(t.m==ARKA&&u>3.95f&&u<4.5f&&p.z>1.45f&&p.z<2.05f)a=a*1.28f;return duz(a);}
      if(E<=2){F s=fbm({u*1.5f,p.z*1.5f,t.m*3.f},5);bool acik=t.m==ARKA?(u>.10f&&u<3.95f&&p.z<2.28f?s>.30f:s>.60f):s>.57f;if(E==2&&t.m==ARKA&&u>1.9f)acik=acik&&s>.40f;
        if(acik)return duz(tugla(p,u));F q=fbm({u*3.1f,p.z*3.1f,t.m+7.f},4);V a=q>.50f?V{.49f,.435f,.300f}:V{.44f,.42f,.375f};return duz(a*(1+kir(p,5,4)*.5f));}
      if(t.m==ARKA){V a=DUVAR[P]*(1+kir({p.x*2,p.z*.6f,1},2,3)*.10f+kir(p,42,2)*.10f);return duz(a);}return duz(KIREC[P]*(1+kir(p,2.2f,3)*.06f+kir(p,40,2)*.05f));}
    case SUP:return duz(P==2?V{.10f,.105f,.10f}:V{.50f,.465f,.39f});
    case CERC:m.f0=.05f;m.pr=.2f;return duz({.045f,.045f,.042f});
    case EDOLAP:m.f0=.045f;m.pr=.10f;return duz(ahsap(p,{16,16,2.2f},{.205f,.105f,.050f},floorf(v*40)/40));
    case ETEZGAH:{V a{.40f,.36f,.28f};F c=gur(p*120);if(c>.68f)a=a*.45f;m.f0=.04f;m.pr=.1f;return duz(a*(1+kir(p,3,3)*.3f));}
    case EFAYANS:{F g=.15f;int i=floorf(p.x/g),j=floorf(p.z/g);V a=V{.56f,.50f,.375f}*(1+(hsh(i,j,1)-.5f)*.08f);if(hsh(i,j,9)<.13f){F x=p.x/g-i-.5f,z=p.z/g-j-.5f,q=sqrtf(x*x+z*z),w=atan2f(z,x);if(q<.30f+.08f*cosf(w*4)&&q>.08f)a=V{.36f,.19f,.085f};}if(derz(p.x,g,.0028f)||derz(p.z,g,.0028f))a=V{.24f,.21f,.16f};m.f0=.05f;m.pr=.05f;return duz(a);}
    case BEYAZ:m.f0=.045f;m.pr=.14f;return duz(V{.60f,.585f,.52f}*(1+kir(p,2,3)*.16f));
    case PETEK:m.f0=.04f;return duz(V{.56f,.53f,.45f});
    case KULP:m.f0=.5f;m.metal=true;m.pr=.25f;return duz({.42f,.40f,.36f});
    case SICAKB:m.f0=.05f;return duz({.46f,.085f,.045f});case SOGUKB:m.f0=.05f;return duz({.055f,.165f,.36f});case GIDERB:m.f0=.05f;return duz({.33f,.33f,.315f});
    case HORTUM:{return duz(V{.62f,.255f,.050f}*(.72f+.28f*(sinf((p.x+p.y+p.z)*560)>0?1.f:0.f)));}
    case PRIZ:return duz({.66f,.30f,.07f});
    case DOLAPM:m.f0=.035f;m.pr=.32f;if(P==1)return duz(V{.545f,.475f,.365f}*(1+kir(p,3,3)*.05f));if(P==2)return duz(V{.050f,.072f,.064f}*(1+kir(p,3,3)*.1f));return duz(ahsap(p,{30,30,1.5f},{.265f,.158f,.085f},floorf(v*60)/60));
    case DOLAPIC:return duz({.035f,.033f,.029f});
    case ADAM:m.f0=.035f;m.pr=.3f;{V a=P==1?V{.40f,.190f,.115f}:P==2?V{.270f,.165f,.092f}:V{.265f,.158f,.085f};return duz(P==1?a*(1+kir(p,3,3)*.05f):ahsap(p,{30,30,1.4f},a,.37f));}
    case RAFM:m.f0=.03f;return duz(ahsap(p,{2,26,26},P==1?V{.165f,.098f,.058f}:V{.285f,.172f,.094f},.61f));
    case TEZGAH:{F d=fbm({p.x*2.2f,p.y*2.2f,p.z*2.2f},5);F w=expf(-powf((d-.47f)/.012f,2));V a=P==1?V{.085f,.075f,.066f}:V{.53f,.50f,.43f};a=a*(1+kir(p,3,4)*.22f)*(P==1?1+w*1.4f:1-w*.32f);m.f0=.045f;m.pr=.07f;return duz(a);}
    case FAYANS:{F gx=.066f,gz=.196f;int i=floorf(p.x/gx),j=floorf((p.z-.912f)/gz);F h=hsh(i,j,5);V a=P==2?V{.25f,.30f,.27f}:P==1?V{.55f,.47f,.36f}:V{.52f,.485f,.395f};a=a*(.84f+.30f*h)*(1+kir(p,9,3)*.14f);if(derz(p.x,gx,.0016f)||derz(p.z-.912f,gz,.0016f))return duz(a*.5f);m.f0=.055f;m.pr=.035f;m.n=norm(n+V{(hsh(i,j,7)-.5f)*.10f+(gur(p*22)-.5f)*.05f,0,(hsh(i,j,8)-.5f)*.10f+(gur(p*22+V{4,1,2})-.5f)*.05f});return duz(a);}
    case METAL:m.f0=.72f;m.metal=true;m.pr=.12f;return duz(E==0?V{.62f,.62f,.60f}:V{.62f,.45f,.27f});
    case ABAJUR:m.f0=.6f;m.metal=true;m.pr=.28f;return duz({.58f,.40f,.225f});case ABAJURIC:return duz({.74f,.66f,.52f});
    case SERAMIK:m.f0=.04f;m.pr=.2f;return duz(V{.54f,.49f,.40f}*(1+kir(p,12,3)*.18f));case KOYUSER:m.f0=.05f;m.pr=.12f;return duz(V{.105f,.150f,.130f}*(1+kir(p,12,3)*.3f));
    case KITAP:{V r[5]={{.40f,.17f,.10f},{.12f,.19f,.16f},{.52f,.46f,.35f},{.33f,.22f,.12f},{.16f,.17f,.18f}};return duz(r[(int)(v*4.99f)]);}
    case MERD:m.f0=.03f;return duz(ahsap(p,{24,24,3},{.46f,.335f,.195f},.2f));
    case MOLOZ:return duz(v<.35f?V{.46f,.21f,.13f}:v<.7f?V{.50f,.465f,.38f}:V{.36f,.34f,.30f});
    case CUVAL:return duz(V{.50f,.455f,.36f}*(1+.10f*(sinf(p.x*330)*sinf(p.z*330)>0?1:-1)+kir(p,5,3)*.4f));
    case KOVA:m.f0=.04f;return duz(v>.6f?DUVAR[P]*1.5f:p.z>.2f?DUVAR[P]*1.2f:V{.52f,.50f,.45f});
    case KABLO:return duz({.03f,.03f,.028f});case OCAK:m.f0=.05f;m.pr=.05f;return duz({.022f,.022f,.022f});
    case SAKSI:return duz({.55f,.30f,.10f});case PERDE:return duz(E==0?V{.66f,.62f,.52f}:V{.62f,.56f,.46f});
    case YAPRAK:{V a{.085f,.135f,.060f},b{.17f,.225f,.10f};return duz(lerp(a,b,v));}
  }return duz(albedo(t,p,n));
}
static V gokD(V d,bool gor){F e=max(0.f,d.z);V c=lerp(V{.245f,.250f,.270f},V{.045f,.125f,.195f},powf(min(1.f,e/.42f),.5f));if(gor){F s=fbm({d.x*3,d.y*3,d.z*11},5)-.46f;c=c*(1+s*.7f);}if(d.z<0)c=lerp(V{.12f,.145f,.165f},V{.045f,.065f,.08f},min(1.f,-d.z*7));return c*(gor?.62f:1.25f);}
static V disR(const Tri&t,V p,V n){if(t.v>=9.f)return V{1.f,.60f,.28f}*(.35f+.6f*(t.v-9.f));V o=lerp(V{.11f,.115f,.125f},V{.060f,.10f,.13f},.5f+.5f*n.z)*t.v;if(p.x>10){F k=1-expf(-(p.x-10)*.03f);o=lerp(o,V{.075f,.095f,.115f},k);}else o=o+V{1.f,.62f,.34f}*(.05f*t.v*(E>=5?1.f:.5f));return o;}
static V yay(const Tri&t){if(t.m==LEDM)return V{1.f,.72f,.45f}*3.2f;return E==0?V{.88f,1.f,.94f}*4.2f:V{1.f,.80f,.55f}*6.5f;}
struct Kv{V a{0,0,0},n{0,0,0};F z=60;bool var=false;V kam;};
static V dogrudan(V p,V n,F gc,Rng&r){V L{0,0,0};
  {V q{XR+.2f,r.r(WY0,WY1),r.r(WZ0,WZ1)};V d=q-p;F l=len(d);if(l>.05f&&p.x<XR+.19f){d=d*(1/l);F cs=dot(n,d);F w=cs>0?cs*(1-gc):-cs*gc;if(w>0&&d.x>0){Vur h;F g=1;if(!kes(p+(cs>0?n:n*-1)*2e-3f,d,1e-3f,1e9f,h,true,&g))L=L+gokD(d,false)*(w*d.x/(l*l+.02f)*(WY1-WY0)*(WZ1-WZ0)*g*.3183f);}}}
  if(LT>0){F x=r.u()*LT;int i=lower_bound(LK.begin(),LK.end(),x)-LK.begin();i=min(i,(int)LI.size()-1);const Isk&s=LI[i];F pw=s.I*(s.tip?3.5f:1.f)/LT;V q=s.tip?lerp(s.a,s.b,r.u()):s.a+kure(r)*s.r;V d=q-p;F l=len(d);if(l>1e-3f){d=d*(1/l);F I=s.I;if(s.tip){V k=norm(s.b-s.a);F c=dot(d,k);F y=s.tip==2?-d.z:d.z;I*=sqrtf(max(0.f,1-c*c))*max(0.f,.25f+.75f*y)*.8f;}F cs=dot(n,d);F w=cs>0?cs*(1-gc):-cs*gc;if(w>0){Vur h;F g=1;F pay=s.tip?.03f:s.r*1.5f;bool k=l-pay>2e-3f&&kes(p+(cs>0?n:n*-1)*2e-3f,d,1e-3f,l-pay,h,true,&g);if(k&&(TT[h.i].m==AMPUL||TT[h.i].m==LEDM))k=false;if(!k)L=L+s.c*(I*w/(l*l+(s.tip?.045f:.012f))/pw*g*.3183f);}}}
  return L;}
static V izD(V o,V d,Rng&r,Kv&K,int dal=0){V L{0,0,0},A{1,1,1};bool ayna=true,ilk=true;
  for(int s=0;s<9;s++){Vur h;if(!kes(o,d,1e-3f,1e9f,h)){if(ayna)L=L+A*gokD(d,true);return L;}
    const Tri&t=TT[h.i];V p=o+d*h.t;V n=dot(t.n,d)>0?t.n*-1:t.n;
    if(t.m==CAM){F c=fabsf(dot(n,d)),R=min(1.f,.05f+.95f*powf(1-c,5));if(ilk&&dal==0){V m=norm(d-n*(2*dot(d,n)));Kv b;return L+A*(izD(p+n*2e-3f,m,r,b,1)*R+izD(p+d*2e-3f,d,r,K,2)*V{.88f,.9f,.89f}*(1-R));}if(r.u()<R){d=norm(d-n*(2*dot(d,n)));o=p+n*2e-3f;}else{o=p+d*2e-3f;A=A*V{.88f,.9f,.89f};}continue;}
    if(t.m==AMPUL||t.m==LEDM){if(ilk&&dal!=1&&!K.var){K.var=true;K.a={1,1,1};K.n=n;K.z=len(p-K.kam);}if(ayna)L=L+A*yay(t)*(ilk?1.f:.6f);return L;}
    if(t.m==DISM){if(!K.var&&dal!=1){K.var=true;K.a=V{.3f,.3f,.3f}*(.3f+min(1.f,t.v));K.n=n;K.z=len(p-K.kam);}if(ayna||s<4)L=L+A*disR(t,p,n)*(ayna?1.f:0.f);return L;}
    Mz m=malz(t,p,n);if(!K.var&&dal!=1){K.var=true;K.a=m.a;K.n=n;K.z=len(p-K.kam);}ilk=false;
    if(m.f0>0){V nn=m.n;F c=fabsf(dot(nn,d));F R=m.f0+(1-m.f0)*powf(1-c,5)*(m.metal?1.f:.75f);if(r.u()<R){V y=norm(d-nn*(2*dot(d,nn))+V{r.r(-1,1),r.r(-1,1),r.r(-1,1)}*m.pr);if(dot(y,n)<=0)y=norm(y-n*(2*dot(y,n)));if(m.metal)A=A*m.a*1.5f;d=y;o=p+n*2e-3f;ayna=true;continue;}}
    bool say=t.m==PERDE||t.m==YAPRAK;F gc=t.m==PERDE?.5f:t.m==YAPRAK?.35f:0;
    A=A*m.a;V D=dogrudan(p,n,gc,r);if(s>0){F q=max({D.x,D.y,D.z});if(q>1.6f)D=D*(1.6f/q);}L=L+A*D;
    V nn=n;if(say&&r.u()<gc)nn=n*-1;d=kosin(nn,r);o=p+nn*2e-3f;ayna=false;
    if(s>2){F q=max({A.x,A.y,A.z});if(r.u()>q)return L;A=A*(1/q);}
  }return L;}
// ---- kamera: ufuk düz, düşey çizgiler dik kalır
static const F X0=-1000,X1=800,Y0=-540,Y1=660,ODAK=1560;static V KO{2.05f,-2.1f,1.5f},ONV,SGV;
static V isinD(F x,F y){return norm(ONV*ODAK+SGV*x+V{0,0,-1}*y);}
static F yakinlik(V p){F z=max(1.2f,dot(p-KO,ONV));return min(1.f,2.4f/z);}
// ---- sıra: her piksel ne zaman değişir (0..1); ikinci sayı: 1 ise yavaş, bütün aşama boyunca karışır
static int sahneE(int e,int p){E=e;P=p;kurDaire();bvhKur(T);return 0;}
static bool ilkVur(V d,Vur&h,V&p){V o=KO;for(int i=0;i<4;i++){if(!kes(o,d,1e-3f,1e9f,h))return false;p=o+d*h.t;if(TT[h.i].m!=CAM)return true;o=p+d*2e-3f;}return true;}
struct Iz{int m=-1;V p{0,0,0};F v=0,y=.04f;};
static F rulo(F u,F gen,F uz,F z,F h){int i=floorf(u/gen);F f=min(1.f,max(0.f,z/h));if(i&1)f=1-f;return (i+f)*gen/uz;}
static void sira(int a,F ol,const char*ad){int W=lroundf((X1-X0)*ol),Hh=lroundf((Y1-Y0)*ol);vector<Iz> es((size_t)W*Hh),ye(es);
  auto topla=[&](vector<Iz>&k){for(int y=0;y<Hh;y++)for(int x=0;x<W;x++){Vur h;V p;Iz i;if(ilkVur(isinD(X0+(x+.5f)/ol,Y0+(y+.5f)/ol),h,p)){i.m=TT[h.i].m;i.p=p;i.v=TT[h.i].v;i.y=yakinlik(p);}k[(size_t)y*W+x]=i;}};
  if(a<7){sahneE(a-1,0);topla(es);sahneE(a,0);topla(ye);}else{sahneE(6,0);topla(ye);es=ye;}
  auto duvarmi=[](int m){return m==ARKA||m==SOLD||m==SAGD||m==OND;};auto santiyemi=[](int m){return m==MERD||m==KOVA||m==MOLOZ||m==CUVAL;};
  auto boyaS=[&](const Iz&i)->F{V p=i.p;if(i.m==ARKA)return .02f+.74f*rulo(p.x,.24f,XR,p.z,H);if(i.m==SOLD)return .10f+.62f*rulo(YF-p.y,.24f,4.5f,p.z,H);if(i.m==SAGD)return .32f+.6f*rulo(YF-p.y,.24f,4.5f,p.z,H);return .5f;};
  auto parkeS=[&](const Iz&i){int r=floorf(i.p.x/.185f);F yy=(YF-i.p.y+hsh(r,7,1)*.6f)/6.2f;return .02f+.93f*((r+.5f)/26.f*.62f+.38f*min(1.f,max(0.f,yy)));};
  vector<float> o((size_t)W*Hh*3);for(size_t i=0;i<es.size();i++){const Iz&A=es[i],&B=ye[i];F s=.5f,f=1;V p=B.p,q=A.p;
    if(a==1){f=0;if(santiyemi(B.m)||B.m==KABLO||B.m==AMPUL){s=B.m==MOLOZ||B.m==CUVAL?.47f:.25f;if(q.y<3.4f&&A.m!=YERM&&A.m!=-1&&!duvarmi(A.m)&&A.m!=TAVANM&&!(q.x<.74f))s=.55f+.05f*(q.x>2.55f);}
      else if(A.m==YERM){int x=floorf(q.x/.33f),y=floorf(q.y/.33f);s=.36f+.36f*(YF-q.y)/6.f+.2f*hsh(x,y,3);}
      else if(duvarmi(A.m)||A.m==TAVANM){F u=A.m==ARKA?q.x:A.m==TAVANM?q.x*.7f+3:q.y;F w=A.m==TAVANM?q.y:q.z;F en=9;const F hc=.14f;int ix=floorf(u/hc),iz=floorf(w/hc);F id=0;for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){F cx=(ix+k+hsh(ix+k,iz+j,1))*hc,cy=(iz+j+hsh(ix+k,iz+j,2))*hc;F dd=hypotf(u-cx,w-cy);if(dd<en){en=dd;id=hsh(ix+k,iz+j,5);}}s=.30f+.34f*(1-min(1.f,q.z/H))+.24f*id;if(A.m==TAVANM)s=.42f+.4f*id;}
      else if(A.m==EFAYANS){int x=floorf(q.x/.15f),z=floorf(q.z/.15f);s=.26f+.36f*hsh(x,z,8);}
      else if(A.m==DISM||A.m==-1||A.m==BEYAZ&&q.x>4.7f||A.m==PERDE){s=.3f;f=A.m==PERDE?0:1;if(A.m==PERDE)s=.03f+.2f*(1-q.z/2.5f);}
      else{ // kapak kapak: önce üst dolap ve buzdolabı, sonra tezgâh ve alt dolap; masa en son çıkar, yoksa arkası boş görünür
        int k=min(4,max(0,(int)floorf((q.x-.78f)/.568f)));if(q.y<3.4f)s=.55f+.05f*(q.x>2.55f);else if(q.x<.74f)s=.465f;else if(q.x>3.8f)s=.40f;else if(q.z>1.4f)s=.03f+.036f*k;else if(q.z>.855f)s=.33f+.02f*k;else s=.36f+.036f*k+(q.z>.69f?-.02f:0);}}
    if(a==2){bool h=B.m==SICAKB||B.m==SOGUKB||B.m==GIDERB||B.m==HORTUM||B.m==PRIZ;if(h){s=B.v;f=0;}else if(santiyemi(A.m)||santiyemi(B.m)){s=.03f;f=0;if(A.m==MERD&&B.m==MERD)f=1;}else f=1;}
    if(a==3){if(duvarmi(B.m)){s=boyaS(B);f=0;}else if(B.m==TAVANM){s=.05f+.8f*rulo(p.x,.3f,XR,YF-p.y,5.5f);f=0;}else if(B.m==CERC){s=.9f;f=0;}else f=1;}
    if(a==4){if(santiyemi(A.m)){F x=A.m==MERD?3.62f:q.x<1.34f?1.15f:1.52f,y=A.m==MERD?3.5f:3.1f;s=.02f+.93f*(x/4.81f*.62f+.38f*min(1.f,(YF-y+.3f)/6.2f));f=0;}else if(B.m==YERM){s=parkeS(B);f=0;}else if(B.m==SUP){s=.04f+.93f*(p.x/XR*.62f+.38f*min(1.f,max(0.f,(YF-p.y)/6.2f)));f=0;}else f=1;}
    if(a==5){bool d=B.m==DOLAPM||B.m==DOLAPIC||B.m==TEZGAH||B.m==FAYANS||B.m==RAFM||B.m==ADAM||B.m==METAL||B.m==OCAK;if(d&&!(B.m==TEZGAH&&p.x>4.75f)){f=0;s=B.v;if(B.m==DOLAPM||B.m==DOLAPIC)s+=.05f*min(1.f,p.z/2.4f);if(B.m==TEZGAH&&p.y>3.6f)s+=.05f*(p.x-.8f)/3.4f;if(B.m==ADAM)s+=.10f*min(1.f,p.z/.9f);if(B.m==FAYANS){int x=floorf(p.x/.066f),z=floorf((p.z-.912f)/.196f);s=.47f+.24f*((x/51.f)*.7f+.3f*z/3.f)+.03f*hsh(x,z,2);}
      bool ada=B.m==ADAM||B.m==TEZGAH&&p.y<3.6f||B.m==DOLAPIC&&p.y<3.6f;s=ada?(B.m!=TEZGAH?.02f+.09f*min(1.f,p.z/.9f):.13f):.17f+.83f*s;}else f=1;} // ada önde durur: önce o gelir, arkası sonra dolar
    if(a==6){bool e=B.m!=A.m;F dl=min(len(p-V{2.13f,2.98f,1.6f}),len(p-V{2.97f,2.98f,1.6f}));if(e&&B.m!=DISM&&A.m!=DISM){s=min(.55f,.04f+.10f*len(p-V{2.5f,3.f,1.f}));f=0;}else{s=min(.95f,dl/5.f);f=1;}}
    if(a==7){if(duvarmi(B.m)){s=boyaS(B);f=0;}else if(B.m==YERM){s=parkeS(B);f=0;}else if(B.m==TAVANM){s=.05f+.8f*rulo(p.x,.3f,XR,YF-p.y,5.5f);f=0;}else if(B.m==DOLAPM||B.m==DOLAPIC||B.m==ADAM||B.m==TEZGAH||B.m==RAFM){s=.12f+.72f*B.v;f=0;}else if(B.m==FAYANS){int x=floorf(p.x/.066f),z=floorf((p.z-.912f)/.196f);s=.2f+.6f*((x/51.f)*.7f+.3f*z/3.f);f=0;}else f=1;}
    if(f<.5f)s=(a==3||a==7)&&(duvarmi(B.m)||B.m==TAVANM)||(a==4&&!santiyemi(A.m)||a==7)&&B.m==YERM?0:max(.012f,s); // 0: sırayı tarayıcı yüzeyden hesaplar
    o[i*3]=min(1.f,max(0.f,s));o[i*3+1]=B.y;o[i*3+2]=f;}
  FILE*fl=fopen(ad,"wb");int bas[3]={W,Hh,3};fwrite(bas,4,3,fl);fwrite(o.data(),4,o.size(),fl);fclose(fl);}
int main(int c,char**v){if(c<5)return 1;F yaw=8*M_PI/180;ONV={sinf(yaw),cosf(yaw),0};SGV={cosf(yaw),-sinf(yaw),0};
  if(!strcmp(v[1],"sira")){sira(atoi(v[2]),atof(v[3]),v[4]);return 0;}
  sahneE(atoi(v[2]),atoi(v[3]));F ol=atof(v[4]);int spp=atoi(v[5]);int W=lroundf((X1-X0)*ol),Hh=lroundf((Y1-Y0)*ol);fprintf(stderr,"%zu üçgen, %zu ışık, %dx%d, %d örnek\n",T.size(),LI.size(),W,Hh,spp);
  vector<float> im((size_t)W*Hh*3),kl((size_t)W*Hh*7);atomic<int> sat{0};int nt=max(1u,thread::hardware_concurrency()-4);vector<thread> th;
  for(int q=0;q<nt;q++)th.emplace_back([&]{int y;while((y=sat++)<Hh)for(int x=0;x<W;x++){Rng r((uint64_t)(y+777)*200003ull+x+1);double s[3]={0},g[7]={0};
    for(int i=0;i<spp;i++){Kv K;K.kam=KO;F fx=r.u()+r.u()-1,fy=r.u()+r.u()-1;V l=izD(KO,isinD(X0+(x+.5f+fx*.75f)/ol,Y0+(y+.5f+fy*.75f)/ol),r,K);F m=max({l.x,l.y,l.z});if(m>5)l=l*(5/m);s[0]+=l.x;s[1]+=l.y;s[2]+=l.z;g[0]+=K.a.x;g[1]+=K.a.y;g[2]+=K.a.z;g[3]+=K.n.x;g[4]+=K.n.y;g[5]+=K.n.z;g[6]+=K.z;}
    size_t j=(size_t)y*W+x;for(int k=0;k<3;k++)im[j*3+k]=s[k]/spp;for(int k=0;k<7;k++)kl[j*7+k]=g[k]/spp;}});
  for(auto&t:th)t.join();temizle(im,kl,W,Hh,3,nt);
  FILE*f=fopen(v[6],"wb");int bas[3]={W,Hh,3};fwrite(bas,4,3,f);fwrite(im.data(),4,im.size(),f);fclose(f);}
