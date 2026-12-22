// PeraVista konsept yapı: tek 3B modelden iki katman.
//   ./sahne isin  <genislik> <ornek> cikti.ppm [x0 y0 x1 y1]   -> ışığı hesaplanmış cephe
//   ./sahne cizgi cikti.json                                    -> aynı kameradan çizim (gizli çizgileri silinmiş)
// Ölçüler metre. X sağa, Y derine, Z yukarı. Yapı köşesi (0,0).
#include <algorithm>
#include <atomic>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <functional>
#include <string>
#include <thread>
#include <vector>
using namespace std;
typedef float F;
struct V { F x=0,y=0,z=0; };
static inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}
static inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
static inline V operator*(V a,F s){return{a.x*s,a.y*s,a.z*s};}
static inline V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
static inline F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline F len(V a){return sqrtf(dot(a,a));}
static inline V norm(V a){F l=len(a);return l>0?a*(1/l):a;}
static inline V lerp(V a,V b,F t){return a*(1-t)+b*t;}
struct Rng{uint64_t s;Rng(uint64_t k):s(k*0x9E3779B97F4A7C15ull+0x1234567ull){next();next();}
  uint32_t next(){s^=s>>12;s^=s<<25;s^=s>>27;return (s*2685821657736338717ull)>>32;}
  F u(){return (next()>>8)*(1.f/16777216.f);} F r(F a,F b){return a+(b-a)*u();}};

enum Mat{TAS,SIVA,ZEMINTAS,BRONZ,CAM,KASA,ICDUVAR,ICZEMIN,PERDE,KALDIRIM,YOL,YAPRAK,GOVDE,CEVRE,ISIK,AHSAP,TOPRAK,KORKULUK,SAKSI,CEVRECAM,BORDUR};
struct Tri{V a,e1,e2,n;int m;F v;};
static vector<Tri> T;
static bool cizgiKipi=false;

static void tri(V a,V b,V c,int m,F v=0){Tri t;t.a=a;t.e1=b-a;t.e2=c-a;t.n=norm(cross(t.e1,t.e2));t.m=m;t.v=v;T.push_back(t);}
static void quad(V a,V b,V c,V d,int m,F v=0){tri(a,b,c,m,v);tri(a,c,d,m,v);}

// ---- çizgi kaydı
enum Sinif{ANA,ORTA,INCE,TARAMA};
struct Poli{vector<V> p;int s;int g;};
static vector<Poli> L;
enum Grup{KUTLE,CEPHE,GIRIS,CEVREG};
static int G=CEPHE;
static void cizgi(V a,V b,int s){L.push_back({{a,b},s,G});}
static void coklu(vector<V> p,int s){L.push_back({p,s,G});}

static void kutu(V a,V b,int m,int cs=-1){
  V p[8]={{a.x,a.y,a.z},{b.x,a.y,a.z},{b.x,b.y,a.z},{a.x,b.y,a.z},{a.x,a.y,b.z},{b.x,a.y,b.z},{b.x,b.y,b.z},{a.x,b.y,b.z}};
  int f[6][4]={{0,1,5,4},{1,2,6,5},{2,3,7,6},{3,0,4,7},{4,5,6,7},{0,1,2,3}};
  for(auto&q:f)quad(p[q[0]],p[q[1]],p[q[2]],p[q[3]],m);
  if(cs>=0){int e[12][2]={{0,1},{1,2},{2,3},{3,0},{4,5},{5,6},{6,7},{7,4},{0,4},{1,5},{2,6},{3,7}};for(auto&k:e)cizgi(p[k[0]],p[k[1]],cs);}
}
// Cephe düzlemi: on=true -> y=0 (u=x), değilse x=0 (u=y); d içeri doğru derinlik
struct Duz{bool on;V P(F u,F z,F d)const{return on?V{u,d,z}:V{-d,u,z};}};
static const Duz ON{true},YAN{false};
struct Bos{F u0,u1,z0,z1;};
static void duvar(const Duz&D,F u0,F u1,F z0,F z1,const vector<Bos>&h,int m,F der=0.32f){
  vector<F> U{u0,u1},Z{z0,z1};
  for(auto&b:h){U.push_back(b.u0);U.push_back(b.u1);Z.push_back(b.z0);Z.push_back(b.z1);}
  sort(U.begin(),U.end());sort(Z.begin(),Z.end());
  for(size_t i=0;i+1<U.size();i++)for(size_t j=0;j+1<Z.size();j++){
    if(U[i+1]-U[i]<1e-4||Z[j+1]-Z[j]<1e-4)continue;
    F cu=(U[i]+U[i+1])/2,cz=(Z[j]+Z[j+1])/2;bool ic=false;
    for(auto&b:h)if(cu>b.u0&&cu<b.u1&&cz>b.z0&&cz<b.z1)ic=true;
    if(!ic)quad(D.P(U[i],Z[j],0),D.P(U[i+1],Z[j],0),D.P(U[i+1],Z[j+1],0),D.P(U[i],Z[j+1],0),m);
  }
  for(auto&b:h){
    quad(D.P(b.u0,b.z0,0),D.P(b.u0,b.z1,0),D.P(b.u0,b.z1,der),D.P(b.u0,b.z0,der),m);
    quad(D.P(b.u1,b.z0,0),D.P(b.u1,b.z1,0),D.P(b.u1,b.z1,der),D.P(b.u1,b.z0,der),m);
    quad(D.P(b.u0,b.z0,0),D.P(b.u1,b.z0,0),D.P(b.u1,b.z0,der),D.P(b.u0,b.z0,der),SIVA);
    quad(D.P(b.u0,b.z1,0),D.P(b.u1,b.z1,0),D.P(b.u1,b.z1,der),D.P(b.u0,b.z1,der),m);
    coklu({D.P(b.u0,b.z0,0),D.P(b.u1,b.z0,0),D.P(b.u1,b.z1,0),D.P(b.u0,b.z1,0),D.P(b.u0,b.z0,0)},ORTA);
  }
}
static void dkutu(const Duz&D,F u0,F u1,F z0,F z1,F d0,F d1,int m,int cs=-1){V a=D.P(u0,z0,d0),b=D.P(u1,z1,d1);
  kutu({min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)},{max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)},m,cs);}
static Rng R0(77);
static void perde(const Duz&D,F u0,F u1,F z0,F z1,F d){
  int n=max(8,(int)((u1-u0)/0.035f));V pa,pb;
  for(int i=0;i<=n;i++){F u=u0+(u1-u0)*i/n;F k=d+0.045f*sinf(i*0.9f)+0.02f*sinf(i*0.37f+u0*7);
    V a=D.P(u,z0,k),b=D.P(u,z1,k);if(i)quad(pa,a,b,pb,PERDE);pa=a;pb=b;}
}
static void pencere(const Duz&D,Bos b,int bolme,F der=0.30f,int perdeKip=0){
  const F k=0.07f;
  dkutu(D,b.u0,b.u1,b.z0,b.z0+k,der-0.04f,der+0.05f,KASA);dkutu(D,b.u0,b.u1,b.z1-k,b.z1,der-0.04f,der+0.05f,KASA);
  dkutu(D,b.u0,b.u0+k,b.z0,b.z1,der-0.04f,der+0.05f,KASA);dkutu(D,b.u1-k,b.u1,b.z0,b.z1,der-0.04f,der+0.05f,KASA);
  coklu({D.P(b.u0+k,b.z0+k,der-0.045f),D.P(b.u1-k,b.z0+k,der-0.045f),D.P(b.u1-k,b.z1-k,der-0.045f),D.P(b.u0+k,b.z1-k,der-0.045f),D.P(b.u0+k,b.z0+k,der-0.045f)},INCE);
  for(int i=1;i<bolme;i++){F u=b.u0+(b.u1-b.u0)*i/bolme;dkutu(D,u-0.035f,u+0.035f,b.z0,b.z1,der-0.04f,der+0.05f,KASA);cizgi(D.P(u,b.z0+k,der-0.05f),D.P(u,b.z1-k,der-0.05f),INCE);}
  quad(D.P(b.u0,b.z0,der),D.P(b.u1,b.z0,der),D.P(b.u1,b.z1,der),D.P(b.u0,b.z1,der),CAM);
  F w=b.u1-b.u0;
  if(perdeKip==1){perde(D,b.u0,b.u0+w*R0.r(.24,.4),b.z0,b.z1,der+.22f);perde(D,b.u1-w*R0.r(.18,.34),b.u1,b.z0,b.z1,der+.22f);}
  if(perdeKip==2)perde(D,b.u0,b.u0+w*R0.r(.5,.72),b.z0,b.z1,der+.22f);
  if(perdeKip==3)perde(D,b.u0,b.u1,b.z0,b.z1,der+.22f);
}
// ---- balkon eğrisi (düz + geniş köşe yayı + düz)
struct Yol{vector<V> p,n;};
static Yol serit(F cik,F xb,F yb,F icR,int adim){ // cik: çıkma
  Yol y;auto ek=[&](F x,F yy,F nx,F ny){y.p.push_back({x,yy,0});y.n.push_back({nx,ny,0});};
  auto yay=[&](F cx,F cy,F r,F a0,F a1,int n){for(int i=0;i<=n;i++){F a=(a0+(a1-a0)*i/n)*M_PI/180;ek(cx+r*cosf(a),cy+r*sinf(a),cosf(a),sinf(a));}};
  yay(xb,0,cik,180,270,adim/2);
  yay(-icR,icR,icR+cik,270,360,adim);
  yay(0,yb,cik,0,90,adim/2);
  return y;
}
static vector<V> kaydir(const Yol&y,F ic,F z){vector<V> o;for(size_t i=0;i<y.p.size();i++){V q=y.p[i]-y.n[i]*ic;q.z=z;o.push_back(q);}return o;}
static void bant(const vector<V>&a,const vector<V>&b,int m){for(size_t i=0;i+1<a.size();i++)quad(a[i],a[i+1],b[i+1],b[i],m);}
static V KAM;static bool aksono=false;static V AKSD;
static void siluet(const Yol&y,F ic,F z0,F z1,int s){
  for(size_t i=0;i+1<y.p.size();i++){auto f=[&](size_t k){V d=aksono?AKSD:norm(V{KAM.x-y.p[k].x,KAM.y-y.p[k].y,0});return dot(y.n[k],d);};
    if((f(i)>0)!=(f(i+1)>0)){V q=y.p[i]-y.n[i]*ic;cizgi({q.x,q.y,z0},{q.x,q.y,z1},s);}}
}
static void yaprak(V c,F b,Rng&r){V d=norm(V{r.r(-1,1),r.r(-1,1),r.r(-.7,.5)});V u=norm(cross(d,V{r.r(-1,1),r.r(-1,1),r.r(-1,1)}));
  F v=r.u();V uc=c+d*b,s=u*(b*.24f),o=c+d*(b*.45f);quad(c,o+s,uc,o-s,YAPRAK,v);}
struct Kume{V c;F rx,ry,rz;};static vector<Kume> KM;
static void cali(V c,F rx,F ry,F rz,int n,F b,uint64_t t){Rng r(t);KM.push_back({c,rx,ry,rz});for(int i=0;i<n;i++){V d;do{d={r.r(-1,1),r.r(-1,1),r.r(-1,1)};}while(dot(d,d)>1);F k=powf(len(d),-0.45f);d=d*min(k,1.f/len(d));yaprak(c+V{d.x*rx,d.y*ry,d.z*rz},b*r.r(.7,1.3),r);}}
static void dal(V a,V b,F r0,F r1){V d=norm(b-a),u=norm(cross(d,fabsf(d.z)>.9?V{1,0,0}:V{0,0,1})),w=cross(d,u);const int n=7;V pa,pb;
  for(int i=0;i<=n;i++){F t=2*M_PI*i/n;V o=u*cosf(t)+w*sinf(t);V p=a+o*r0,q=b+o*r1;if(i)quad(pa,p,q,pb,GOVDE);pa=p;pb=q;}
  if(r0>.02f){cizgi(a+u*r0,b+u*r1,INCE);cizgi(a-u*r0,b-u*r1,INCE);}}
static void buyut(V p,V d,F l,F r,int der,F yb,Rng&g,int yp){
  V q=p+d*l;dal(p,q,r,r*.72f);
  if(der<=2){KM.push_back({q,l*.75f,l*.75f,l*.6f});for(int i=0;i<yp;i++){V c=p+d*(l*g.u())+V{g.r(-1,1),g.r(-1,1),g.r(-.8,.8)}*(l*.55f);yaprak(c,yb*g.r(.7,1.3),g);}}
  if(der==0)return;int n=der>3?3:(g.u()<.55?3:2);
  for(int i=0;i<n;i++){F az=2*M_PI*(i+g.u()*.7f)/n;V u=norm(cross(d,fabsf(d.z)>.9?V{1,0,0}:V{0,0,1})),w=cross(d,u);
    F ac=g.r(.42,.78);V e=norm(d*cosf(ac)+(u*cosf(az)+w*sinf(az))*sinf(ac)+V{0,0,.12f});buyut(q,e,l*g.r(.68,.84),r*.66f,der-1,yb,g,yp);}
}
static void agac(V p,F boy,F r,uint64_t t,F yb,int yp,int der=5){Rng g(t);buyut(p,norm(V{g.r(-.06,.06),g.r(-.06,.06),1}),boy*.34f,r,der,yb,g,yp);}

static const F KAT[5]={3.8f,7.0f,10.2f,13.4f,16.6f};
static const F SOL=-24,DER=14,UST=17.35f;
static Yol BALKON;

static void kur(){
  const F icR=1.7f,cik=1.7f;
  BALKON=serit(cik,-7.7f,6.f,icR,cizgiKipi?56:180);
  // zemin
  G=CEVREG;
  quad({-90,-10.5f,0},{70,-10.5f,0},{70,70,0},{-90,70,0},KALDIRIM);
  quad({-90,-40,-.14f},{70,-40,-.14f},{70,-10.5f,-.14f},{-90,-10.5f,-.14f},YOL);
  kutu({-90,-10.8f,-.14f},{70,-10.5f,.004f},BORDUR);
  cizgi({-60,-10.5f,.02f},{24,-10.5f,.02f},INCE);cizgi({-60,-10.82f,.012f},{24,-10.82f,.012f},ORTA);
  for(int i=-16;i<8;i++)cizgi({i*2.4f,-10.4f,0},{i*2.4f,-2.4f,0},TARAMA);
  for(int j=0;j<3;j++)cizgi({-50,-8.f+j*2.4f,0},{30,-8.f+j*2.4f,0},TARAMA);
  // çevre kütleleri (maket beyazı)
  auto kom=[&](F x0,F y0,F x1,F y1,F h,int kat){kutu({x0,y0,0},{x1,y1,h},CEVRE,INCE);kutu({x0-.15f,y0-.15f,h},{x1+.15f,y1+.15f,h+.5f},CEVRE,INCE);
    for(int k=0;k<kat;k++)for(F x=x0+1.2f;x+1.4f<x1;x+=3.1f){F z=1.f+k*(h/kat);kutu({x,y0-.02f,z},{x+1.5f,y0+.4f,z+1.7f},CEVRECAM);coklu({{x,y0-.03f,z},{x+1.5f,y0-.03f,z},{x+1.5f,y0-.03f,z+1.7f},{x,y0-.03f,z+1.7f},{x,y0-.03f,z}},TARAMA);}};
  kom(-43,2.2f,-27.2f,15,12.4f,4);kom(-66,5,-45,18,15.6f,5);
  kom(-11.f,25,1.4f,37,12.6f,4);
  // ---- iç mekân
  G=CEPHE;
  for(int k=0;k<5;k++){F z=KAT[k];
    quad({SOL+.3f,.32f,z+.02f},{-1.7f,.32f,z+.02f},{-1.7f,DER-.3f,z+.02f},{SOL+.3f,DER-.3f,z+.02f},ICZEMIN);
    quad({-1.7f,1.7f,z+.02f},{-.32f,1.7f,z+.02f},{-.32f,DER-.3f,z+.02f},{-1.7f,DER-.3f,z+.02f},ICZEMIN);
    quad({SOL+.3f,.33f,z-.32f},{-1.7f,.33f,z-.32f},{-1.7f,DER-.3f,z-.32f},{SOL+.3f,DER-.3f,z-.32f},SIVA);
    quad({-1.7f,1.7f,z-.32f},{-.33f,1.7f,z-.32f},{-.33f,DER-.3f,z-.32f},{-1.7f,DER-.3f,z-.32f},SIVA);}
  for(F x:{-24.f+.3f,-18.1f,-14.1f,-9.2f})quad({x,.4f,0},{x,5.4f,0},{x,5.4f,UST-.8f},{x,.4f,UST-.8f},ICDUVAR);
  quad({SOL,5.4f,0},{-5.4f,5.4f,0},{-5.4f,5.4f,UST-.8f},{SOL,5.4f,UST-.8f},ICDUVAR);
  quad({-5.4f,5.4f,0},{-5.4f,DER,0},{-5.4f,DER,UST-.8f},{-5.4f,5.4f,UST-.8f},ICDUVAR);
  quad({-5.4f,8.2f,0},{-.4f,8.2f,0},{-.4f,8.2f,UST-.8f},{-5.4f,8.2f,UST-.8f},ICDUVAR);
  // sarkıt ışıklar
  F isiklar[][3]={{-3.4f,3.f,0},{-3.1f,2.8f,2},{-12.f,3.f,1},{-20.f,2.6f,2},{-16.4f,2.6f,0},{-7.f,2.8f,3},{-2.8f,2.6f,3},{-6.4f,2.6f,1}};
  for(auto&i:isiklar){F z=KAT[(int)i[2]]+2.05f;kutu({i[0]-.16f,i[1]-.16f,z},{i[0]+.16f,i[1]+.16f,z+.2f},ISIK);kutu({i[0]-.01f,i[1]-.01f,z+.2f},{i[0]+.01f,i[1]+.01f,z+.85f},KASA);}
  // ---- ön cephe, üst katlar (sol + orta aks)
  vector<Bos> h;
  for(int k=0;k<4;k++){F z=KAT[k];h.push_back({-21.5f,-18.7f,z+.12f,z+2.62f});h.push_back({-17.6f,-14.8f,z+.12f,z+2.62f});h.push_back({-13.2f,-10.4f,z+.12f,z+2.62f});}
  duvar(ON,SOL,-9.0f,KAT[0]-.05f,UST,h,TAS);
  int pk[12]={1,2,1,3,1,2,2,1,1,1,3,2};
  for(size_t i=0;i<h.size();i++)pencere(ON,h[i],2,.28f,pk[i]);
  // orta aks: ince söve + fransız balkon korkuluğu
  for(int k=0;k<4;k++){F z=KAT[k];
    dkutu(ON,-13.34f,-13.2f,z-.02f,z+2.76f,-.14f,.02f,SIVA,INCE);dkutu(ON,-10.4f,-10.26f,z-.02f,z+2.76f,-.14f,.02f,SIVA,INCE);
    dkutu(ON,-13.34f,-10.26f,z+2.62f,z+2.76f,-.14f,.02f,SIVA,INCE);dkutu(ON,-13.34f,-10.26f,z-.02f,z+.12f,-.2f,.02f,SIVA,INCE);
    dkutu(ON,-13.2f,-10.4f,z+1.08f,z+1.12f,-.12f,-.08f,KORKULUK);cizgi(ON.P(-13.2f,z+1.1f,-.125f),ON.P(-10.4f,z+1.1f,-.125f),INCE);
    for(F x=-13.1f;x<-10.4f;x+=.115f){dkutu(ON,x-.006f,x+.006f,z+.12f,z+1.08f,-.106f,-.094f,KORKULUK);}
    for(F x=-13.1f;x<-10.4f;x+=.23f)cizgi(ON.P(x,z+.12f,-.11f),ON.P(x,z+1.08f,-.11f),TARAMA);
  }
  // köşe pilastırı + balkon arkası dolu duvar üstleri
  duvar(ON,-9.0f,-8.0f,KAT[0]-.05f,UST,{},TAS);
  // ---- düşey güneş kırıcılar
  for(int i=0;i<=22;i++){F x=-21.95f+i*.345f;dkutu(ON,x-.028f,x+.028f,KAT[0]+.02f,UST-.62f,-.46f,-.14f,BRONZ);
    cizgi(ON.P(x+.028f,KAT[0]+.02f,-.46f),ON.P(x+.028f,UST-.62f,-.46f),i%2?INCE:ORTA);cizgi(ON.P(x-.028f,KAT[0]+.02f,-.46f),ON.P(x-.028f,UST-.62f,-.46f),TARAMA);}
  for(int k=0;k<5;k++){F z=k<4?KAT[k]-.02f:UST-.7f;dkutu(ON,-22.05f,-14.28f,z,z+.07f,-.48f,.02f,BRONZ,INCE);}
  // ---- köşe: yuvarlak cam cephe (balkonların arkası)
  auto icYol=[&](F ic){Yol y;auto ek=[&](F x,F yy,F nx,F ny){y.p.push_back({x-nx*ic,yy-ny*ic,0});y.n.push_back({nx,ny,0});};
    for(int i=0;i<=14;i++)ek(-8.f+6.3f*i/14,0,0,-1);for(int i=1;i<=30;i++){F a=(270+90.f*i/30)*M_PI/180;ek(-icR+icR*cosf(a),icR+icR*sinf(a),cosf(a),sinf(a));}
    for(int i=1;i<=10;i++)ek(0,icR+(6.6f-icR)*i/10,1,0);return y;};
  Yol dis=icYol(0),cam=icYol(.12f),prd=icYol(.42f);
  for(int k=0;k<4;k++){F z=KAT[k];
    bant(kaydir(cam,0,z),kaydir(cam,0,z+2.72f),CAM);
    bant(kaydir(dis,0,z+2.70f),kaydir(dis,0,z+3.2f),SIVA);bant(kaydir(dis,0,z+2.70f),kaydir(cam,.1f,z+2.70f),SIVA);
    bant(kaydir(cam,-.03f,z+2.64f),kaydir(cam,-.03f,z+2.71f),KASA);bant(kaydir(cam,-.03f,z),kaydir(cam,-.03f,z+.08f),KASA);
    coklu(kaydir(dis,-.005f,z+2.70f),INCE);
    vector<int> dk={0,3,6,9,12,15,20,25,30,35,40,44,49,54};
    for(int i:dk){if(i>=(int)cam.p.size())continue;V c=cam.p[i],n=cam.n[i],t{-n.y,n.x,0};V a=c+n*.04f-t*.035f,b=c+n*.04f+t*.035f,a2=c-n*.05f-t*.035f,b2=c-n*.05f+t*.035f;
      auto Z=[&](V q,F zz){q.z=zz;return q;};
      quad(Z(a,z),Z(b,z),Z(b,z+2.7f),Z(a,z+2.7f),KASA);quad(Z(a,z),Z(a2,z),Z(a2,z+2.7f),Z(a,z+2.7f),KASA);quad(Z(b,z),Z(b2,z),Z(b2,z+2.7f),Z(b,z+2.7f),KASA);
      cizgi(Z(c+n*.045f,z),Z(c+n*.045f,z+2.7f),INCE);}
    // perdeler
    Rng g(900+k);for(int s=0;s<5;s++){int a=g.u()*(prd.p.size()-9),n=4+g.u()*5;V pa,pb;for(int i=0;i<=n*8;i++){F t=a+i/8.f;int j=min((int)t,(int)prd.p.size()-2);F f=t-j;V q=lerp(prd.p[j],prd.p[j+1],f),nn=norm(lerp(prd.n[j],prd.n[j+1],f));q=q+nn*(.05f*sinf(i*1.25f));V A=q,B=q;A.z=z+.02f;B.z=z+2.7f;if(i)quad(pa,A,B,pb,PERDE);pa=A;pb=B;}}
  }
  // ---- yan cephe
  vector<Bos> y;for(int k=0;k<4;k++){F z=KAT[k];y.push_back({8.7f,10.5f,z+.12f,z+2.62f});y.push_back({11.4f,13.2f,z+.12f,z+2.62f});}
  duvar(YAN,6.6f,DER,KAT[0]-.05f,UST,y,TAS);for(size_t i=0;i<y.size();i++)pencere(YAN,y[i],2,.28f,1+(i*2)%3);
  for(int i=1;i<46;i++){F u=6.75f+i*.16f;for(F z0:{KAT[0]})cizgi(YAN.P(u,z0,-.01f),YAN.P(u,UST,-.01f),TARAMA);}
  // arka ve sol yüz, çatı
  quad({SOL,0,0},{SOL,DER,0},{SOL,DER,UST},{SOL,0,UST},TAS);quad({SOL,DER,0},{0,DER,0},{0,DER,UST},{SOL,DER,UST},TAS);
  quad({SOL,0,UST-.6f},{-1.7f,0,UST-.6f},{-1.7f,DER,UST-.6f},{SOL,DER,UST-.6f},SIVA);quad({-1.7f,1.7f,UST-.6f},{0,1.7f,UST-.6f},{0,DER,UST-.6f},{-1.7f,DER,UST-.6f},SIVA);
  dkutu(ON,SOL-.06f,-8.0f,UST,UST+.1f,-.1f,.4f,SIVA,INCE);dkutu(YAN,6.6f,DER+.06f,UST,UST+.1f,-.1f,.4f,SIVA,INCE);
  // ---- balkon şeritleri
  for(int k=0;k<5;k++){F z=KAT[k],alt=z-.30f,ust=k<4?z+.52f:z+.72f;
    auto o0=kaydir(BALKON,0,alt),o1=kaydir(BALKON,0,ust),i0=kaydir(BALKON,.14f,z),i1=kaydir(BALKON,.14f,ust);
    bant(o0,o1,SIVA);bant(i0,i1,SIVA);bant(o1,i1,SIVA);
    V mr{-3.6f,3.6f,0};for(size_t i=0;i+1<o0.size();i++){V a=mr,b=mr;a.z=alt;b.z=z;tri(a,o0[i],o0[i+1],SIVA);V p=o0[i],q=o0[i+1];p.z=q.z=z;tri(b,p,q,k<4?KALDIRIM:SIVA);}
    G=KUTLE;coklu(o0,ANA);coklu(o1,ANA);siluet(BALKON,0,alt,ust,ANA);G=CEPHE;
    coklu(kaydir(BALKON,-.003f,z-.02f),TARAMA);
    if(k<4){auto r0=kaydir(BALKON,.045f,z+1.0f),r1=kaydir(BALKON,.045f,z+1.045f),r2=kaydir(BALKON,.095f,z+1.0f),r3=kaydir(BALKON,.095f,z+1.045f);
      bant(r0,r1,KORKULUK);bant(r2,r3,KORKULUK);bant(r1,r3,KORKULUK);bant(r0,r2,KORKULUK);coklu(r1,INCE);
      auto m0=kaydir(BALKON,.06f,z+.76f),m1=kaydir(BALKON,.06f,z+.775f);bant(m0,m1,KORKULUK);coklu(m1,TARAMA);
      F al=0,son=-9;for(size_t i=1;i<BALKON.p.size();i++){int n=max(1,(int)(len(BALKON.p[i]-BALKON.p[i-1])/.05f));for(int j=0;j<n;j++){V q=lerp(BALKON.p[i-1],BALKON.p[i],(j+.5f)/n),nn=norm(lerp(BALKON.n[i-1],BALKON.n[i],(j+.5f)/n));al+=len(BALKON.p[i]-BALKON.p[i-1])/n;if(al-son>1.05f){son=al;q=q-nn*.07f;kutu({q.x-.014f,q.y-.014f,ust},{q.x+.014f,q.y+.014f,z+1.0f},KORKULUK);cizgi({q.x,q.y,ust},{q.x,q.y,z+1.0f},INCE);}}}
    }
  }
  G=KUTLE;
  cizgi({SOL,0,0},{SOL,0,UST+.1f},ANA);cizgi({SOL,0,UST+.1f},{-8.6f,0,UST+.1f},ANA);cizgi({0,DER,0},{0,DER,UST+.1f},ANA);cizgi({0,7.f,UST+.1f},{0,DER,UST+.1f},ANA);
  cizgi({SOL,0,0},{-10.2f,0,0},ANA);cizgi({-6.4f,0,0},{-1.7f,0,0},ANA);cizgi({0,1.7f,0},{0,DER,0},ANA);cizgi({SOL,0,KAT[0]-.05f},{-9.4f,0,KAT[0]-.05f},ORTA);cizgi({0,7.7f,KAT[0]-.05f},{0,DER,KAT[0]-.05f},ORTA);
  cizgi({SOL,DER,UST+.1f},{0,DER,UST+.1f},ANA);cizgi({SOL,0,UST+.1f},{SOL,DER,UST+.1f},ANA);
  G=CEPHE;
  // derz çizgileri (seyrek)
  for(F z=KAT[0]+.6f;z<UST;z+=1.2f){cizgi({SOL,-.002f,z},{-22.1f,-.002f,z},TARAMA);cizgi({-14.2f,-.002f,z},{-13.4f,-.002f,z},TARAMA);cizgi({-10.2f,-.002f,z},{-9.3f,-.002f,z},TARAMA);}
  // ---- zemin kat
  vector<Bos> zb={{-22.f,-19.6f,.95f,3.1f},{-18.f,-15.6f,.95f,3.1f},{-14.f,-11.9f,.95f,3.1f},{-10.2f,-6.4f,0,3.15f},{-5.2f,-2.2f,.5f,3.15f}};
  duvar(ON,SOL,-icR,0,KAT[0]-.05f,zb,ZEMINTAS,.4f);
  for(int i:{0,1,2,4})pencere(ON,zb[i],i==4?3:2,.34f,i==4?0:3);
  {Yol k;for(int i=0;i<=30;i++){F a=(270+90.f*i/30)*M_PI/180;k.p.push_back({-icR+icR*cosf(a),icR+icR*sinf(a),0});k.n.push_back({cosf(a),sinf(a),0});}
    bant(kaydir(k,0,0),kaydir(k,0,KAT[0]),ZEMINTAS);G=KUTLE;coklu(kaydir(k,0,0),ANA);G=CEPHE;for(F z=.4f;z<3.5f;z+=.4f)coklu(kaydir(k,-.004f,z),TARAMA);}
  duvar(YAN,icR,DER,0,KAT[0]-.05f,{{3.f,5.6f,.5f,3.15f},{8.7f,10.5f,.95f,3.1f},{11.4f,13.2f,.95f,3.1f}},ZEMINTAS,.4f);
  pencere(YAN,{3.f,5.6f,.5f,3.15f},3,.34f,0);pencere(YAN,{8.7f,10.5f,.95f,3.1f},2,.34f,3);pencere(YAN,{11.4f,13.2f,.95f,3.1f},2,.34f,3);
  for(F z=.4f;z<3.5f;z+=.4f){F s=-.004f;cizgi({SOL,s,z},{-10.25f,s,z},TARAMA);cizgi({-6.35f,s,z},{-1.7f,s,z},TARAMA);cizgi({.004f,1.7f,z},{.004f,DER,z},TARAMA);}
  dkutu(ON,SOL-.05f,-10.2f,0,.32f,-.05f,.02f,TAS,INCE);dkutu(ON,-6.4f,-1.7f,0,.32f,-.05f,.02f,TAS,INCE);
  // ---- giriş nişi
  G=GIRIS;
  const F gx0=-10.2f,gx1=-6.4f,gd=1.5f;
  quad({gx0,.4f,0},{gx0,gd,0},{gx0,gd,3.15f},{gx0,.4f,3.15f},AHSAP);quad({gx1,.4f,0},{gx1,gd,0},{gx1,gd,3.15f},{gx1,.4f,3.15f},ZEMINTAS);
  quad({gx0,0,3.15f},{gx1,0,3.15f},{gx1,gd,3.15f},{gx0,gd,3.15f},SIVA);quad({gx0,0,.30f},{gx1,0,.30f},{gx1,gd,.30f},{gx0,gd,.30f},KALDIRIM);
  auto yarim=[&](F r,F z0,F z1){vector<V> a,b;int n=48;for(int i=0;i<=n;i++){F t=(180+180.f*i/n)*M_PI/180;F x=-8.3f+2.3f*r*cosf(t)*1.0f,yy=1.15f*r*sinf(t)*1.0f;a.push_back({x,yy,z0});b.push_back({x,yy,z1});}
    bant(a,b,KALDIRIM);for(int i=0;i<n;i++)tri({-8.3f,0,z1},b[i],b[i+1],KALDIRIM);coklu(b,ORTA);coklu(a,INCE);};
  yarim(1.35f,0,.15f);yarim(1.0f,.15f,.30f);
  {F d=gd-.02f;dkutu(ON,gx0,gx0+.9f,.30f,3.15f,d-.02f,d+.1f,AHSAP);
   F a=gx0+.9f,b=a+1.9f;dkutu(ON,a,a+.06f,.3f,3.15f,d-.06f,d+.1f,BRONZ);dkutu(ON,b-.06f,b,.3f,3.15f,d-.06f,d+.1f,BRONZ);dkutu(ON,a,b,2.75f,2.81f,d-.06f,d+.1f,BRONZ);dkutu(ON,a,b,3.09f,3.15f,d-.06f,d+.1f,BRONZ);
   F m=(a+b)/2;quad({a,d,.3f},{b,d,.3f},{b,d,3.15f},{a,d,3.15f},CAM);dkutu(ON,m-.04f,m+.04f,.3f,2.75f,d-.05f,d+.05f,BRONZ);dkutu(ON,a+.06f,b-.06f,.3f,.52f,d-.03f,d+.04f,BRONZ);
   dkutu(ON,m-.17f,m-.13f,1.0f,2.0f,d-.12f,d-.08f,BRONZ);dkutu(ON,m+.13f,m+.17f,1.0f,2.0f,d-.12f,d-.08f,BRONZ);
   dkutu(ON,b,gx1,.30f,3.15f,d-.02f,d+.1f,ZEMINTAS);
   coklu({{a,d-.07f,.3f},{a,d-.07f,3.15f},{b,d-.07f,3.15f},{b,d-.07f,.3f}},ORTA);cizgi({m,d-.07f,.3f},{m,d-.07f,2.75f},INCE);cizgi({a,d-.07f,2.75f},{b,d-.07f,2.75f},INCE);cizgi({m-.15f,d-.13f,1},{m-.15f,d-.13f,2},INCE);cizgi({m+.15f,d-.13f,1},{m+.15f,d-.13f,2},INCE);
   cizgi({gx0,gd,.3f},{gx0,gd,3.15f},INCE);cizgi({gx1,gd,.3f},{gx1,gd,3.15f},INCE);cizgi({gx0,gd,3.15f},{gx1,gd,3.15f},INCE);
   for(F x=gx0+.12f;x<a-.05f;x+=.13f){dkutu(ON,x-.02f,x+.02f,.3f,3.15f,d-.06f,d,AHSAP);cizgi({x,d-.07f,.3f},{x,d-.07f,3.15f},TARAMA);}
   kutu({m-2.2f,4.4f,2.35f},{m+2.2f,4.5f,2.5f},ISIK);           // lobi ışığı
   for(F x:{gx0+1.9f-1.0f,gx1-.55f})kutu({x-.05f,gd-.12f,1.9f},{x+.05f,gd-.05f,2.25f},ISIK);
   for(F x:{-9.4f,-8.3f,-7.2f})kutu({x-.06f,.65f,3.12f},{x+.06f,.77f,3.149f},ISIK);}
  // ---- saksılar, çalılar, ağaçlar
  G=CEVREG;
  auto saksi=[&](F x,F yy,F r,F hh){vector<V> a,b;for(int i=0;i<=48;i++){F t=2*M_PI*i/48;a.push_back({x+r*.78f*cosf(t),yy+r*.78f*sinf(t),0});b.push_back({x+r*cosf(t),yy+r*sinf(t),hh});}bant(a,b,SAKSI);for(int i=0;i<48;i++)tri({x,yy,hh-.03f},b[i]-V{0,0,.03f},b[i+1]-V{0,0,.03f},TOPRAK);coklu(b,INCE);cizgi({x-r*.78f*.87f,yy-r*.4f,0},{x-r*.87f,yy-r*.45f,hh},INCE);cizgi({x+r*.78f*.87f,yy+r*.4f,0},{x+r*.87f,yy+r*.45f,hh},INCE);};
  G=GIRIS;saksi(-11.5f,-1.5f,.38f,.72f);saksi(-5.1f,-1.5f,.38f,.72f);G=CEVREG;
  agac({-11.5f,-1.5f,.6f},2.3f,.035f,31,.075f,60,4);agac({-5.1f,-1.5f,.6f},2.1f,.035f,47,.075f,60,4);
  G=GIRIS;
  // tarh
  auto tarh=[&](F x0,F x1,F y0,F y1){kutu({x0,y0,0},{x1,y1,.34f},SIVA,INCE);quad({x0+.08f,y0+.08f,.345f},{x1-.08f,y0+.08f,.345f},{x1-.08f,y1-.08f,.345f},{x0+.08f,y1-.08f,.345f},TOPRAK);
    int n=(x1-x0)/.55f;Rng g(int(x0*13)+500);for(int i=0;i<n;i++){F x=x0+.4f+(x1-x0-.8f)*(i+.5f)/n;cali({x+g.r(-.1,.1),(y0+y1)/2+g.r(-.08,.08),.56f+g.r(0,.14)},.42f,.36f,.34f+g.r(0,.14),1500,.085f,1000+i+int(-x0*7));}};
  tarh(-23.4f,-12.7f,-1.75f,-.75f);tarh(-4.2f,-1.6f,-1.75f,-.75f);
  G=CEVREG;
  // balkon bitkileri: parapetten sarkan
  {Rng g(5);struct S{int k;F a,b;};S s[]={{0,.62f,.72f},{1,.30f,.40f},{1,.80f,.86f},{2,.52f,.60f},{3,.24f,.31f},{3,.66f,.76f},{2,.10f,.17f},{0,.16f,.24f}};
   for(auto&q:s){int n=BALKON.p.size();F top=0;vector<F> al(n,0);for(int i=1;i<n;i++)al[i]=top+=len(BALKON.p[i]-BALKON.p[i-1]);
     for(F t=q.a*top;t<q.b*top;t+=.3f){int i=1;while(i<n-1&&al[i]<t)i++;F f=(t-al[i-1])/max(1e-4f,al[i]-al[i-1]);V p=lerp(BALKON.p[i-1],BALKON.p[i],f),nn=BALKON.n[i];p=p-nn*.28f;p.z=KAT[q.k]+.62f;
       cali(p,.24f,.24f,.2f+g.r(0,.14),520,.07f,g.next());
       if(g.u()<.6){V w=p+nn*.31f;w.z=KAT[q.k]+.34f-g.r(0,.15);cali(w,.13f,.13f,.2f+g.r(0,.12),160,.06f,g.next());}}}}
  // çatı bahçesi izi
  {Rng g(8);for(int i=0;i<13;i++){V p{-7.2f+i*.62f,-.4f+(i>9?(i-9)*.35f:0),UST+.05f};cali(p,.4f,.4f,.24f+g.r(0,.28),620,.09f,700+i);}}
  agac({-26.2f,-5.6f,0},8.6f,.13f,12,.13f,120,6);
  agac({7.4f,9.5f,0},8.2f,.13f,21,.13f,110,6);
  agac({-33.f,-3.6f,0},7.4f,.12f,41,.14f,70,5);
  agac({13.5f,12.f,0},7.8f,.12f,52,.14f,70,5);
  if(!cizgiKipi){agac({-22.f,-17.f,0},9.f,.13f,61,.14f,90,6);agac({-9.f,-26.5f,0},8.4f,.13f,71,.14f,80,6);} // kadraj dışı: yalnız gölgeleri görünür
}

// ---------------------------------------------------------------- BVH
struct Dug{F mn[3],mx[3];int sol,say;};
static vector<Dug> B;static vector<Tri> TT;
static void bvhKur(vector<Tri>&S){
  struct K{F mn[3],mx[3],c[3];int i;};vector<K> k(S.size());
  for(size_t i=0;i<S.size();i++){V a=S[i].a,b=a+S[i].e1,c=a+S[i].e2;F p[3][3]={{a.x,a.y,a.z},{b.x,b.y,b.z},{c.x,c.y,c.z}};for(int d=0;d<3;d++){k[i].mn[d]=min({p[0][d],p[1][d],p[2][d]})-1e-5f;k[i].mx[d]=max({p[0][d],p[1][d],p[2][d]})+1e-5f;k[i].c[d]=(k[i].mn[d]+k[i].mx[d])/2;}k[i].i=i;}
  B.clear();B.reserve(S.size()*2);B.push_back({});
  function<void(int,int,int)> bol=[&](int nd,int l,int r){
    Dug d;for(int a=0;a<3;a++){d.mn[a]=1e30f;d.mx[a]=-1e30f;}F cm[3]={1e30f,1e30f,1e30f},cx[3]={-1e30f,-1e30f,-1e30f};
    for(int i=l;i<r;i++)for(int a=0;a<3;a++){d.mn[a]=min(d.mn[a],k[i].mn[a]);d.mx[a]=max(d.mx[a],k[i].mx[a]);cm[a]=min(cm[a],k[i].c[a]);cx[a]=max(cx[a],k[i].c[a]);}
    int n=r-l;if(n<=3){d.sol=l;d.say=n;B[nd]=d;return;}
    F en=1e30f;int ea=-1,eb=0;const int NB=16;
    for(int a=0;a<3;a++){if(cx[a]-cm[a]<1e-6f)continue;struct Q{F mn[3],mx[3];int n;}q[NB];for(auto&t:q){t.n=0;for(int j=0;j<3;j++){t.mn[j]=1e30f;t.mx[j]=-1e30f;}}
      F s=NB/(cx[a]-cm[a]);for(int i=l;i<r;i++){int b=min(NB-1,(int)((k[i].c[a]-cm[a])*s));q[b].n++;for(int j=0;j<3;j++){q[b].mn[j]=min(q[b].mn[j],k[i].mn[j]);q[b].mx[j]=max(q[b].mx[j],k[i].mx[j]);}}
      F RA[NB];int RN[NB];F mn[3]={1e30f,1e30f,1e30f},mx[3]={-1e30f,-1e30f,-1e30f};int c=0;
      auto alan=[&]{F x=mx[0]-mn[0],y=mx[1]-mn[1],z=mx[2]-mn[2];return x*y+y*z+z*x;};
      for(int b=NB-1;b>0;b--){c+=q[b].n;for(int j=0;j<3;j++){mn[j]=min(mn[j],q[b].mn[j]);mx[j]=max(mx[j],q[b].mx[j]);}RA[b]=c?alan():0;RN[b]=c;}
      for(int j=0;j<3;j++){mn[j]=1e30f;mx[j]=-1e30f;}c=0;for(int b=0;b<NB-1;b++){c+=q[b].n;for(int j=0;j<3;j++){mn[j]=min(mn[j],q[b].mn[j]);mx[j]=max(mx[j],q[b].mx[j]);}if(!c||!RN[b+1])continue;F m=alan()*c+RA[b+1]*RN[b+1];if(m<en){en=m;ea=a;eb=b;}}}
    int o;if(ea<0)o=(l+r)/2;else{F s=NB/(cx[ea]-cm[ea]);o=partition(k.begin()+l,k.begin()+r,[&](const K&t){return min(NB-1,(int)((t.c[ea]-cm[ea])*s))<=eb;})-k.begin();if(o==l||o==r)o=(l+r)/2;}
    int s=B.size();B.push_back({});B.push_back({});d.sol=s;d.say=0;B[nd]=d;bol(s,l,o);bol(s+1,o,r);};
  bol(0,0,S.size());TT.resize(S.size());for(size_t i=0;i<S.size();i++)TT[i]=S[k[i].i];
}
struct Vur{F t=1e30f;int i=-1;};
static inline bool kutuV(const Dug&n,const V&o,const V&id,F tm,F&tn){F a=(n.mn[0]-o.x)*id.x,b=(n.mx[0]-o.x)*id.x;F t0=min(a,b),t1=max(a,b);a=(n.mn[1]-o.y)*id.y;b=(n.mx[1]-o.y)*id.y;t0=max(t0,min(a,b));t1=min(t1,max(a,b));a=(n.mn[2]-o.z)*id.z;b=(n.mx[2]-o.z)*id.z;t0=max(t0,min(a,b));t1=min(t1,max(a,b));tn=t0;return t1>=max(t0,0.f)&&t0<tm;}
static bool kes(V o,V d,F tmin,F tmax,Vur&h,bool golge=false,F*gec=nullptr){
  V id{1/(d.x==0?1e-9f:d.x),1/(d.y==0?1e-9f:d.y),1/(d.z==0?1e-9f:d.z)};int st[64],sp=0;st[sp++]=0;h.t=tmax;h.i=-1;F tn;if(!kutuV(B[0],o,id,h.t,tn))return false;
  while(sp){const Dug&n=B[st[--sp]];if(n.say){for(int i=n.sol;i<n.sol+n.say;i++){const Tri&t=TT[i];V p=cross(d,t.e2);F det=dot(t.e1,p);if(fabsf(det)<1e-10f)continue;F iv=1/det;V s=o-t.a;F u=dot(s,p)*iv;if(u<0||u>1)continue;V q=cross(s,t.e1);F v=dot(d,q)*iv;if(v<0||u+v>1)continue;F tt=dot(t.e2,q)*iv;if(tt>tmin&&tt<h.t){if(golge){if(t.m==CAM){*gec*=.82f;continue;}if(t.m==PERDE){*gec*=.45f;continue;}h.i=i;return true;}h.t=tt;h.i=i;}}}
    else{F a,b;bool x=kutuV(B[n.sol],o,id,h.t,a),y=kutuV(B[n.sol+1],o,id,h.t,b);if(x&&y){if(a<b){st[sp++]=n.sol+1;st[sp++]=n.sol;}else{st[sp++]=n.sol;st[sp++]=n.sol+1;}}else if(x)st[sp++]=n.sol;else if(y)st[sp++]=n.sol+1;}}
  return h.i>=0;
}
// ---------------------------------------------------------------- malzeme
static inline F hsh(int x,int y,int z){uint32_t h=x*374761393u+y*668265263u+z*2147483647u*3u;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&0xffffff)/16777216.f;}
static F gur(V p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);F fx=p.x-x,fy=p.y-y,fz=p.z-z;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);fz=fz*fz*(3-2*fz);F r=0;for(int i=0;i<8;i++){int a=i&1,b=i>>1&1,c=i>>2&1;r+=hsh(x+a,y+b,z+c)*(a?fx:1-fx)*(b?fy:1-fy)*(c?fz:1-fz);}return r;}
static F fbm(V p,int o){F s=0,a=.5f;for(int i=0;i<o;i++){s+=a*gur(p);p=p*2.07f+V{3.1f,1.7f,5.3f};a*=.5f;}return s;}
static inline F derz(F x,F per,F w){F f=x/per;f-=floorf(f);f*=per;F d=min(f,per-f);return d<w?1.f:0.f;}
static V albedo(const Tri&t,V p,V n){
  F u=fabsf(n.x)>.5f?p.y:p.x;
  switch(t.m){
    case TAS:{int pu=floorf(u/1.2f),pz=floorf((p.z-KAT[0])/.6f);F ton=hsh(pu,pz,7)*.09f-.045f;F dam=fbm({p.x*.8f+pu*3.1f,p.y*.8f,p.z*9.f+pz*1.7f},4)-.47f;F g=fbm(p*22,2)-.37f;F k=1+ton+dam*.40f+g*.14f;if(derz(u,1.2f,.0065f)||derz(p.z-KAT[0],.6f,.0065f))k*=.66f;return V{.68f,.60f,.485f}*k;}
    case ZEMINTAS:{F z=p.z;int pz=floorf(z/.4f);int pu=floorf((u+(pz&1)*.6f)/1.2f);F ton=hsh(pu,pz,3)*.14f-.07f;F dam=fbm({p.x*.9f+pu*2.3f,p.y*.9f,p.z*11.f},4)-.47f;F k=1+ton+dam*.42f+(fbm(p*26,2)-.37f)*.16f;if(derz(z,.4f,.012f))k*=.42f;else if(derz(u+(pz&1)*.6f,1.2f,.005f))k*=.72f;return V{.52f,.445f,.35f}*k;}
    case SIVA:{F k=1+(fbm(p*3,3)-.44f)*.07f+(fbm(p*30,2)-.37f)*.04f;return V{.76f,.715f,.63f}*k;}
    case BRONZ:{F k=1+(fbm({p.x*3,p.y*3,p.z*.7f},3)-.44f)*.22f;return V{.31f,.232f,.158f}*k;}
    case KASA:return{.085f,.078f,.066f};
    case KORKULUK:return{.13f,.108f,.082f};
    case ICDUVAR:return{.70f,.62f,.51f};
    case ICZEMIN:return{.42f,.29f,.18f};
    case PERDE:return{.86f,.83f,.76f};
    case KALDIRIM:{F k=1+(hsh(floorf(p.x/.8f),floorf(p.y/.8f),9)-.5f)*.10f+(fbm(p*5,3)-.44f)*.16f+(fbm(p*34,2)-.37f)*.1f;if(derz(p.x,.8f,.008f)||derz(p.y,.8f,.008f))k*=.72f;return V{.50f,.455f,.385f}*k;}
    case YOL:{F k=1+(fbm(p*1.3f,4)-.46f)*.3f+(fbm(p*30,2)-.37f)*.2f;return V{.25f,.238f,.218f}*k;}
    case BORDUR:return{.58f,.55f,.49f};
    case YAPRAK:{F v=t.v;V a{.105f,.150f,.060f},b{.225f,.265f,.115f},c{.27f,.25f,.12f};V r=v<.8f?lerp(a,b,v/.8f):lerp(b,c,(v-.8f)/.2f);return r;}
    case GOVDE:return V{.24f,.19f,.145f}*(1+(fbm({p.x*18,p.y*18,p.z*4},3)-.44f)*.6f);
    case CEVRE:return{.70f,.675f,.62f};
    case CEVRECAM:return{.44f,.445f,.43f};
    case AHSAP:{F k=1+(fbm({p.x*14,p.y*14,p.z*.9f},4)-.46f)*.7f;return V{.33f,.222f,.142f}*k;}
    case TOPRAK:return{.10f,.08f,.055f};
    case SAKSI:return{.50f,.44f,.36f};
  }return{.5f,.5f,.5f};
}
static const V GUNES=norm(V{-.60f,-.66f,.66f});
static const V GUNESR=V{1.0f,.87f,.70f}*5.4f;
static V gok(V d,bool gorunur){
  if(gorunur){F e=max(0.f,d.z);F k=powf(min(1.f,e/.62f),.75f);return lerp(V{1.42f,1.34f,1.20f},V{.80f,.93f,1.01f},k);}
  if(d.z<0)return V{.36f,.33f,.28f};
  F k=powf(d.z,.55f);V c=lerp(V{1.02f,.95f,.84f},V{.55f,.68f,.86f},k)*1.0f;
  F s=max(0.f,dot(d,GUNES));c=c+V{1.f,.84f,.62f}*(powf(s,9)*.9f);
  // karşı kaldırımın yansıması: alçak, yumuşak bir kent çizgisi
  if(d.y<.15f){F az=atan2f(d.x,-d.y);F h=.10f+.07f*hsh(floorf(az*9),3,1)+.03f*hsh(floorf(az*23),5,1);if(d.z<h)c=V{.36f,.335f,.29f};}
  return c;
}
static V kosin(V n,Rng&r){F a=2*M_PI*r.u(),z=1-2*r.u(),q=sqrtf(max(0.f,1-z*z));return norm(n+V{q*cosf(a),q*sinf(a),z}*.9999f);}
static const V PUS{1.36f,1.29f,1.16f};
static V izle(V o,V d,Rng&r,int dal=0){
  V L{0,0,0},T1{1,1,1};bool ayna=true,ilk=true;F pus=0;
  for(int s=0;s<9;s++){
    Vur h;if(!kes(o,d,1e-3f,1e9f,h)){L=L+T1*gok(d,ilk&&dal!=1);break;}
    const Tri&t=TT[h.i];V p=o+d*h.t;V n=dot(t.n,d)>0?t.n*-1:t.n;
    if(ilk&&dal==0){F u=h.t;pus=1-expf(-max(0.f,u-34)*.017f);L=L+PUS*pus;T1=T1*(1-pus);}
    if(t.m==CAM){F c=fabsf(dot(n,d));F R=.055f+.945f*powf(1-c,5);R=min(1.f,R*1.7f);if(ilk&&dal==0){V m=norm(d-n*(2*dot(d,n)));return L+T1*(izle(p+n*2e-3f,m,r,1)*V{.97f,.98f,.97f}*R+izle(p+d*2e-3f,d,r,2)*V{.80f,.83f,.80f}*(1-R));}if(r.u()<R){d=d-n*(2*dot(d,n));d=norm(d+V{(r.u()-.5f)*.004f,0,(r.u()-.5f)*.004f});o=p+n*2e-3f;if(ilk)ilk=false;T1=T1*V{.97f,.98f,.97f};ayna=true;}else{o=p+d*2e-3f;T1=T1*V{.80f,.83f,.80f};}continue;}
    if(t.m==ISIK){L=L+T1*V{1.0f,.72f,.42f}*(ayna?4.6f:3.2f);break;}
    ilk=false;V a=albedo(t,p,n);
    if((t.m==BRONZ||t.m==KORKULUK||t.m==KASA)){F c=fabsf(dot(n,d));F R=.05f+.5f*powf(1-c,5);if(r.u()<R){V m=d-n*(2*dot(d,n));d=norm(m+V{r.r(-1,1),r.r(-1,1),r.r(-1,1)}*.18f);if(dot(d,n)<=0)d=kosin(n,r);o=p+n*2e-3f;ayna=false;continue;}}
    bool saydam=t.m==YAPRAK||t.m==PERDE;F gc=t.m==YAPRAK?.38f:t.m==PERDE?.45f:0;
    // güneş
    V sd=norm(GUNES+V{r.r(-1,1),r.r(-1,1),r.r(-1,1)}*.011f);F cs=dot(n,sd);F w=cs>0?cs*(1-gc):(saydam?-cs*gc:0);
    if(w>0){Vur g;F gec=1;V b=p+(cs>0?n:n*-1)*2e-3f;if(!kes(b,sd,1e-3f,1e9f,g,true,&gec))L=L+T1*a*GUNESR*(w*gec*.318f*3.14159f*.62f);}
    T1=T1*a;V nn=n;if(saydam&&r.u()<gc)nn=n*-1;d=kosin(nn,r);o=p+nn*2e-3f;ayna=false;
    if(s>3){F q=max({T1.x,T1.y,T1.z});if(r.u()>q)break;T1=T1*(1/q);}
  }return L;
}
// ---------------------------------------------------------------- kamera
static const F GEN=1402,YUK=1122;
struct Kam{V o,sag,on;F f,cx,cy;bool ak=false;V aD,aU;F olc=1;
  V isin(F x,F y)const{return norm(on*f+sag*(x-cx)+V{0,0,1}*(cy-y));}
  bool pro(V p,F&x,F&y)const{if(ak){x=cx+dot(p,sag)*olc;y=cy-dot(p,aU)*olc;return true;}V q=p-o;F z=dot(q,on);if(z<.5f)return false;x=cx+dot(q,sag)*f/z;y=cy-q.z*f/z;return true;}
  V goz(V p)const{return ak?aD:norm(o-p);}
  F uz(V p)const{return ak?400.f:len(o-p);}};
static Kam anaKam(){F a=30*M_PI/180;Kam k;k.sag={cosf(a),sinf(a),0};k.on={-sinf(a),cosf(a),0};k.f=1503;k.cx=701;k.cy=914;V c=k.on*-28.6f-k.sag*6.35f;c.z=2.25f;k.o=c;return k;}
static Kam aksKam(){Kam k;k.ak=true;F a=36*M_PI/180,e=27*M_PI/180;k.sag={cosf(a),sinf(a),0};V on{-sinf(a),cosf(a),0};k.aD=norm(on*-cosf(e)+V{0,0,1}*sinf(e));k.aU=norm(cross(k.aD,k.sag));if(k.aU.z<0)k.aU=k.aU*-1;k.olc=19.4f;V m{-11,5,7};k.cx=400-dot(m,k.sag)*k.olc;k.cy=346+dot(m,k.aU)*k.olc;return k;}

static void isinla(int w,int spp,const char*ad,F*kes4){
  Kam K=anaKam();F s=GEN/w;int h=lroundf(YUK/s);int X0=0,Y0=0,X1=w,Y1=h;if(kes4){X0=kes4[0]*w;Y0=kes4[1]*h;X1=kes4[2]*w;Y1=kes4[3]*h;}int W=X1-X0,H=Y1-Y0;
  vector<V> im(W*H);atomic<int> sat{0};int nt=max(1u,thread::hardware_concurrency()-2);vector<thread> th;
  for(int t=0;t<nt;t++)th.emplace_back([&]{int y;while((y=sat++)<H){for(int x=0;x<W;x++){Rng r((uint64_t)(y+Y0)*w+x+X0+1);V c{0,0,0};for(int i=0;i<spp;i++){F fx=r.u()+r.u()-1,fy=r.u()+r.u()-1;V l=izle(K.o,K.isin((x+X0+.5f+fx*.75f)*s,(y+Y0+.5f+fy*.75f)*s),r);F m=max({l.x,l.y,l.z});if(m>7)l=l*(7/m);c=c+l;}im[y*W+x]=c*(1.f/spp);}if(y%200==0)fprintf(stderr,"%d/%d\n",y,H);}});
  for(auto&t:th)t.join();
  // ton eğrisi: yumuşak omuz, hafif sıcak
  auto ton=[](F x){x*=.63f;F a=x*(x*.22f+.03f*0+.30f)+.0f;(void)a;x=max(0.f,x);F y=(x*(2.05f*x+.12f))/(x*(1.92f*x+.72f)+.16f);return min(1.f,y);};
  FILE*f=fopen(ad,"wb");fprintf(f,"P6\n%d %d\n255\n",W,H);Rng r(3);vector<unsigned char> o(W*3);
  for(int y=0;y<H;y++){for(int x=0;x<W;x++){V c=im[y*W+x];F l=.2126f*c.x+.7152f*c.y+.0722f*c.z;c=lerp(V{l,l,l},c,.93f);F k[3]={ton(c.x),ton(c.y),ton(c.z)};for(int j=0;j<3;j++){F v=k[j]<=.0031308f?12.92f*k[j]:1.055f*powf(k[j],1/2.4f)-.055f;o[x*3+j]=max(0.f,min(255.f,v*255+r.u()));}}fwrite(o.data(),1,W*3,f);}fclose(f);
}
// ---------------------------------------------------------------- gizli çizgi
static bool gorunur(const Kam&K,V p){Vur h;V d=K.goz(p);return !kes(p,d,.035f,K.uz(p)-.1f,h);}
static void yaz(FILE*f,const Kam&K,bool aks){
  bool ilk=true;fprintf(f,"[");
  for(auto&q:L){vector<vector<V>> par;vector<V> cur;
    for(size_t i=0;i+1<q.p.size();i++){V a=q.p[i],b=q.p[i+1];F l=len(b-a);int n=max(1,(int)ceilf(l/.045f));
      for(int j=0;j<=n;j++){if(j==0&&i>0)continue;V p=lerp(a,b,(F)j/n);bool g=gorunur(K,p);
        if(g){bool uc=j==0||j==n;if(cur.empty()||uc)cur.push_back(p);else{if(cur.size()>=2&&!(j==1&&cur.size()==1)){}/* düz parçada yalnız son nokta */
              static V son;son=p;if(cur.size()>=2&&len(cross(norm(cur.back()-cur[cur.size()-2]),norm(p-cur.back())))<1e-3f&&len(p-cur.back())<.06f)cur.back()=p;else cur.push_back(p);}}
        else if(!cur.empty()){if(cur.size()>1)par.push_back(cur);cur.clear();}}}
    if(cur.size()>1)par.push_back(cur);
    for(auto&r:par){F ux=0,uy=0,x,y;string s;bool ok=true;F top=0,mnx=1e9f,mxx=-1e9f,mny=1e9f,mxy=-1e9f;for(size_t i=0;i<r.size();i++){if(!K.pro(r[i],x,y)){ok=false;break;}if(i)top+=hypotf(x-ux,y-uy);ux=x;uy=y;mnx=min(mnx,x);mxx=max(mxx,x);mny=min(mny,y);mxy=max(mxy,y);char b[48];snprintf(b,48,"%s[%.2f,%.2f]",i?",":"",x,y);s+=b;}
      bool ic=mxx>0&&mnx<GEN&&mxy>0&&mny<YUK;if(!ok||top<2.0f||(!ic&&!aks))continue;fprintf(f,"%s{\"s\":%d,\"g\":%d,\"p\":[%s]}",ilk?"":",\n",q.s,q.g,s.c_str());ilk=false;}
  }fprintf(f,"]");
}
int main(int c,char**v){
  if(c<3)return 1;string kip=v[1];
  Kam K=anaKam();KAM=K.o;
  cizgiKipi=kip!="isin";
  if(kip=="isin"){kur();fprintf(stderr,"%zu üçgen\n",T.size());bvhKur(T);F k[4];if(c>8)for(int i=0;i<4;i++)k[i]=atof(v[5+i]);isinla(atoi(v[2]),atoi(v[3]),v[4],c>8?k:nullptr);return 0;}
  auto suz=[&]{vector<Tri> S;for(auto&t:T)if(t.m!=YAPRAK&&t.m!=PERDE&&!(aksono&&(t.m==GOVDE||t.m==CEVRE||t.m==CEVRECAM)))S.push_back(t);bvhKur(S);};
  FILE*f=fopen(v[2],"wb");kur();suz();
  fprintf(f,"{\"ana\":");yaz(f,K,false);
  // bitki maskesi (kontur için)
  {vector<Tri> S=T;bvhKur(S);int W=701,H=561;fprintf(f,",\"yaprak\":[");for(int y=0;y<H;y++){string s;for(int x=0;x<W;x++){int n=0;for(int i=0;i<9;i++){Vur h;if(kes(K.o,K.isin((x+(i%3+.5f)/3)*2,(y+(i/3+.5f)/3)*2),1e-3f,1e9f,h)&&TT[h.i].m==YAPRAK)n++;}s+=char('0'+n);}fprintf(f,"%s\"%s\"",y?",":"",s.c_str());}fprintf(f,"]");
   Rng g(17);fprintf(f,",\"damar\":[");int say=0;for(int i=0;i<900000&&say<2100;i++){const Tri&t=T[(size_t)(g.u()*T.size())];if(t.m!=YAPRAK)continue;V a=t.a,b=t.a+t.e1*.5f+t.e2*.5f;V u=t.a+(len(t.e2)>len(t.e1)?t.e2:t.e1);(void)b;Vur h;V m=lerp(a,u,.5f);if(kes(m,K.goz(m),.02f,K.uz(m)-.1f,h))continue;F x0,y0,x1,y1;K.pro(a,x0,y0);K.pro(u,x1,y1);F l=hypotf(x1-x0,y1-y0);if(l<2.f||x0<0||x0>GEN||y0<0||y0>YUK)continue;fprintf(f,"%s[[%.1f,%.1f],[%.1f,%.1f]]",say++?",":"",x0,y0,x1,y1);}fprintf(f,"]");}
  auto nok=[&](const char*a,V p){F x,y;K.pro(p,x,y);fprintf(f,",\"%s\":[%.2f,%.2f]",a,x/GEN*100,y/YUK*100);};
  nok("balkon",{.71f,-.71f,KAT[3]-.0f});nok("kirici",{-18.1f,-.46f,9.6f});nok("giris",{-8.35f,1.f,1.7f});
  // balkon eğrileri (kapanış çizgisi için)
  fprintf(f,",\"egri\":[");for(int k=0;k<5;k++){auto o=kaydir(BALKON,0,KAT[k]-.30f);fprintf(f,"%s[",k?",":"");bool i=true;for(auto&p:o){F x,y;K.pro(p,x,y);fprintf(f,"%s[%.2f,%.2f]",i?"":",",x,y);i=false;}fprintf(f,"]");}fprintf(f,"]");
  // aksonometri: süreç çizimi
  T.clear();L.clear();Kam A=aksKam();aksono=true;AKSD=norm(V{A.aD.x,A.aD.y,0});kur();suz();
  fprintf(f,",\"aks\":");yaz(f,A,true);
  auto akp2=[&](V p){F x,y;A.pro(p,x,y);fprintf(f,"[%.2f,%.2f]",x,y);};
  fprintf(f,",\"yolu\":[[");akp2({-10,-5,0});fprintf(f,",");akp2({-10,-1.3f,0});fprintf(f,"],[");akp2({-6.6f,-5,0});fprintf(f,",");akp2({-6.6f,-1.3f,0});fprintf(f,"]],\"agac\":[");
  {V ag[5]={{-24.6f,-3.4f,0},{-17.5f,-3.5f,0},{2.9f,-2.6f,0},{3.4f,6.2f,0},{3.2f,13.f,0}};for(int i=0;i<5;i++){fprintf(f,i?",[":"[");akp2(ag[i]);fprintf(f,",");akp2(ag[i]+V{0,0,3.1f});fprintf(f,"]");}}fprintf(f,"]");
  auto akp=[&](V p){F x,y;A.pro(p,x,y);fprintf(f,"[%.2f,%.2f]",x,y);};
  fprintf(f,",\"parsel\":[");V ps[5]={{-27.5f,-5,0},{5,-5,0},{5,17,0},{-27.5f,17,0},{-27.5f,-5,0}};for(int i=0;i<5;i++){if(i)fprintf(f,",");akp(ps[i]);}fprintf(f,"]");
  fprintf(f,",\"taban\":[");{V b[4]={{SOL,0,0},{SOL,DER,0},{0,DER,0},{0,1.7f,0}};akp(b[0]);for(int i=1;i<4;i++){fprintf(f,",");akp(b[i]);}for(int i=30;i>=0;i--){F a=(270+90.f*i/30)*M_PI/180;fprintf(f,",");akp({-1.7f+1.7f*cosf(a),1.7f+1.7f*sinf(a),0});}fprintf(f,",");akp(b[0]);}fprintf(f,"]}");
  fclose(f);
}
