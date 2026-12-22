// PeraVista akşam sahnesi: sahne.cpp'deki aynı model ve kamera, mavi saat ışığında.
// Işık katman katman hesaplanır; sitede her kat ayrı ayrı yakılabilir.
//   ./aksam <x0> <y0> <x1> <y1> <piksel/birim> <örnek> <çıktı.bin> [bos]
// Çıktı: int32 en, boy, kanal(12) + float32 [ortam R,G,B, giriş, zemin, kat1..kat4, şerit alt, şerit üst, çevre]
#define main sahne_main
#include "sahne.cpp"
#undef main
// Serbest kamera: son argüman kam=konumx,y,z,hedefx,y,z,odak ; kadraj birimleri o zaman merkezden ölçülür
struct Serbest{bool var=false;V o,on,sag,yuk;F f;V isin(F x,F y)const{return norm(on*f+sag*x-yuk*y);}};static Serbest SK;
enum IsikGrubu{GIR,ZEM,K1,K2,K3,K4,SERA,SERU,CEVR,GSAY};
struct Is{int tip;V p,d;F r,I;int g;F us;int k;F uzn;}; // tip 0 lamba, 1 spot, 2 balkon şeridi
static vector<Is> IS;static vector<F> IKUM;static F ITOP=0;
static vector<F> SAL;static F STOP=0;static const F SIC=.21f;
static int grupZ(F z){if(z<KAT[0]-.1f)return ZEM;for(int k=3;k>=0;k--)if(z>=KAT[k]-.1f)return K1+k;return K1;}
static const V SICAK{1.f,.63f,.32f};
static inline F lum(V c){return .2126f*c.x+.7152f*c.y+.0722f*c.z;}
static const F SICL=.2126f*1.f+.7152f*.63f+.0722f*.32f;
static inline F sic(V t){return lum(t*SICAK)/SICL;}

static void lamba(V p,F I,F r=.13f,bool sarkit=true,F tavan=0){int g=grupZ(p.z);IS.push_back({0,p,{0,0,-1},r,I,g,0,0,1});
  // küre abajur
  const int A=14,B=8;for(int i=0;i<B;i++)for(int j=0;j<A;j++){auto q=[&](int a,int b){F t=M_PI*a/B,f=2*M_PI*b/A;return p+V{r*sinf(t)*cosf(f),r*sinf(t)*sinf(f),r*cosf(t)*.8f};};quad(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),ISIK);}
  if(sarkit&&tavan>0)kutu({p.x-.012f,p.y-.012f,p.z+r*.7f},{p.x+.012f,p.y+.012f,tavan},KASA);}
static void spot(V p,V d,F I,F us,int g){IS.push_back({1,p,norm(d),.03f,I,g,us,0,1});}
static void tablo(V a,V b){kutu(a,b,AHSAP);}

static void donat(){ // iç mekân: aşağıdan bakan kameranın gördüğü şeyler
  Rng g(41);
  for(int k=0;k<4;k++){F z=KAT[k],t=z+2.88f;
    // A, B, C odaları
    F oda[3][2]={{-23.5f,-18.3f},{-17.9f,-14.3f},{-13.9f,-9.4f}};
    for(int o=0;o<3;o++){F m=(oda[o][0]+oda[o][1])/2;
      F guc=(o<2?1.9f:.95f)*(g.u()<.3f?.55f:1.f);lamba({m+g.r(-.5,.5),(o<2?1.5f:2.3f)+g.r(0,.7),z+1.95f+g.r(-.1,.15)},g.r(3.6f,5.6f)*guc,.15f,true,t);
      if(g.u()<.65f)lamba({oda[o][0]+.6f+g.r(0,.4),4.3f,z+1.35f},g.r(1.6f,2.6f),.12f,false);
      F x=oda[o][0]+g.r(.5,1.6);kutu({x,5.0f,z},{x+g.r(1.,1.8),5.36f,z+g.r(1.9,2.4)},AHSAP);                       // dolap
      tablo({m+g.r(.2,.8),5.33f,z+1.35f},{m+g.r(1.3,1.9),5.38f,z+2.25f});}
    // köşe salon
    F bx=k%2?-6.9f:-6.2f;
    F kg=k==1?1.15f:k==2?.8f:1.f;lamba({bx,2.5f,z+1.98f},4.6f*kg,.17f,true,t);lamba({bx+1.15f,2.5f,z+1.98f},3.4f*kg,.17f,true,t);
    lamba({-2.5f+g.r(-.4,.4),2.9f+g.r(0,.6),z+1.7f},4.2f*kg,.16f,k!=1,t);lamba({-1.35f,5.9f,z+1.5f},2.6f,.14f,false);lamba({-4.4f,7.3f,z+1.45f},2.4f,.14f,false);
    kutu({-5.3f,7.85f,z},{-3.0f,8.15f,z+2.35f},AHSAP);for(int r=0;r<5;r++)kutu({-5.2f,7.80f,z+.35f+r*.42f},{-3.1f,7.86f,z+.37f+r*.42f},SIVA);
    tablo({-2.4f,8.12f,z+1.25f},{-1.0f,8.17f,z+2.2f});
    tablo({-8.6f,5.33f,z+1.3f},{-6.6f,5.38f,z+2.3f});kutu({-9.1f,4.2f,z},{-8.7f,5.3f,z+2.1f},AHSAP);
    if(k!=2){V c{-1.0f+g.r(-.2,.2),2.6f,z+1.55f};dal({c.x,c.y,z},{c.x,c.y,z+1.1f},.03f,.02f);cali(c,.5f,.5f,.6f,420,.16f,300+k);}
    if(k!=0){V c{-7.6f,1.3f,z+1.35f};dal({c.x,c.y,z},{c.x,c.y,z+.9f},.03f,.02f);cali(c,.4f,.4f,.55f,300,.15f,340+k);}
  }
  // zemin kat: atölye vitrini + yan odalar
  lamba({-3.9f,2.2f,2.35f},5.4f,.2f,true,3.4f);lamba({-2.4f,2.6f,2.35f},5.4f,.2f,true,3.4f);lamba({-1.2f,4.6f,2.3f},4.f,.2f,true,3.4f);lamba({-3.f,6.4f,2.3f},4.f,.2f,true,3.4f);
  for(F x:{-20.8f,-16.8f,-13.f})lamba({x,2.6f,2.2f},4.2f,.15f,true,3.4f);
  kutu({-5.0f,7.7f,0},{-1.f,8.1f,2.5f},AHSAP);kutu({-4.6f,3.1f,0},{-2.f,3.9f,.95f},AHSAP);
  // giriş: lobi, niş tavanı, sokak duvarını yıkayan spotlar
  IS.push_back({0,{-8.35f,4.2f,2.42f},{0,0,-1},.3f,7.5f,GIR,0,0,1});IS.push_back({0,{-7.2f,3.4f,2.3f},{0,0,-1},.2f,3.4f,GIR,0,0,1});
  for(F x:{-9.4f,-8.3f,-7.2f})spot({x,.71f,3.10f},{0,.10f,-1},22.f,5,GIR);
  for(F x:{-9.2f,-6.95f})IS.push_back({0,{x,1.28f,2.1f},{0,0,-1},.06f,1.1f,GIR,0,0,1});
  Yol y=BALKON;auto o=kaydir(y,1.28f,KAT[0]-.34f);F son=-9,al=0;
  for(size_t i=1;i<o.size();i++){int n=max(1,(int)(len(o[i]-o[i-1])/.05f));for(int j=0;j<n;j++){V q=lerp(o[i-1],o[i],(j+.5f)/n);al+=len(o[i]-o[i-1])/n;
    if(al-son>1.55f&&!(q.x<-6.2f)){son=al;spot(q,{0,0,-1},15.f,7,GIR);}}}
  // balkon şeritleri: parapetin iç kenarında, yukarı bakan ince ışık
  SAL.assign(BALKON.p.size(),0);for(size_t i=1;i<BALKON.p.size();i++)SAL[i]=STOP+=len(BALKON.p[i]-BALKON.p[i-1]);
  for(int k=0;k<4;k++)IS.push_back({2,{0,0,KAT[k]+.40f},{0,0,1},.0f,1.55f,k<2?SERA:SERU,0,k,STOP});
  // güç dağılımı
  for(auto&i:IS){F w=i.tip==2?i.I*i.uzn*2.2f:i.tip==1?i.I*.6f:i.I;ITOP+=w;IKUM.push_back(ITOP);}
}
static void cevreEk(){ // uzakta, siste kaybolan kütleler: gökyüzü çizgisi
  Rng g(12);for(int i=0;i<16;i++){F x=-96+i*11.5f+g.r(-2,2),h=g.r(8,19),y=46+g.r(0,26);kutu({x,y,0},{x+g.r(9,13),y+12,h},CEVRE);if(g.u()<.6f)kutu({x+2,y+2,h},{x+4.5f,y+5,h+1.8f},CEVRE);}
}
// ---- mavi saat göğü
static V gokA(V d,bool gor){
  F e=max(0.f,d.z);
  if(gor){F k=powf(min(1.f,e/.72f),.62f);V a{.074f,.098f,.108f},b{.031f,.061f,.076f},c{.010f,.024f,.034f};V r=k<.45f?lerp(a,b,k/.45f):lerp(b,c,(k-.45f)/.55f);
    F s=fbm({d.x*3.2f,d.y*3.2f,d.z*15.f},5)-.46f;F w=expf(-powf((e-.20f)/.20f,2));return r*(1+s*.75f*w)+V{.040f,.020f,.012f}*(max(0.f,s)*w);}
  if(d.z<0)return V{.018f,.024f,.026f};
  F k=powf(d.z,.5f);V c=lerp(V{.078f,.098f,.110f},V{.036f,.072f,.096f},k);
  V bat=norm(V{-.78f,-.62f,.10f});F s=max(0.f,dot(d,bat));c=c+V{.42f,.235f,.150f}*(powf(s,6)*.62f)+V{.8f,.42f,.24f}*(powf(s,22)*.42f);
  if(d.y<.15f){F az=atan2f(d.x,-d.y);F h=.10f+.07f*hsh(floorf(az*9),3,1)+.03f*hsh(floorf(az*23),5,1);if(d.z<h)c=V{.016f,.021f,.023f};}
  return c;
}
static const V PUSA{.058f,.079f,.088f};
struct Kt{V o{0,0,0};F g[GSAY]={0};V ga{1,1,1},gn{0,0,0};F gz=300;bool gs=false;};
static inline V kure(Rng&r){F a=2*M_PI*r.u(),z=1-2*r.u(),q=sqrtf(max(0.f,1-z*z));return{q*cosf(a),q*sinf(a),z};}
// bir ışık adayı üret: konum + yön bağımlı şiddet
static F aday(const Is&i,V p,V n,F gc,Rng&r,V&y,F&uz,V&dir){
  F I=i.I;V c;if(i.tip==2){F t=r.u()*STOP;int a=lower_bound(SAL.begin(),SAL.end(),t)-SAL.begin();a=max(1,min((int)SAL.size()-1,a));F f=(t-SAL[a-1])/max(1e-5f,SAL[a]-SAL[a-1]);c=lerp(BALKON.p[a-1],BALKON.p[a],f)-BALKON.n[a]*SIC;c.z=i.p.z;I*=i.uzn;}
  else c=i.p+kure(r)*i.r;
  V d=c-p;uz=len(d);if(uz<1e-3f)return 0;dir=d*(1/uz);y=c;
  if(i.tip==2){F ce=-dir.z;if(ce<=0)return 0;I*=ce;}
  if(i.tip==1){F ce=-dot(dir,i.d);if(ce<=0)return 0;I*=powf(ce,i.us);}
  F cs=dot(n,dir);F w=cs>0?cs*(1-gc):-cs*gc;if(w<=0)return 0;
  F m=i.tip==2?.05f:.03f;return I*w/(uz*uz+m);
}
static void isikla(V p,V n,F gc,V Ta,Rng&r,Kt&K){
  const int M=10;F top=0,sec=0;V sd{0,0,1};F su=0;int sg=-1,sm=0;
  for(int m=0;m<M;m++){F x=r.u()*ITOP;int i=lower_bound(IKUM.begin(),IKUM.end(),x)-IKUM.begin();i=min(i,(int)IS.size()-1);F pw=(IKUM[i]-(i?IKUM[i-1]:0))/ITOP;
    V y,d;F uz;F f=aday(IS[i],p,n,gc,r,y,uz,d);if(f<=0)continue;F w=f/pw;top+=w;if(r.u()*top<w){sec=f;sd=d;su=uz;sg=IS[i].g;sm=IS[i].tip;}}
  if(sec<=0)return;F W=top/(M*sec);Vur h;F gec=1;V b=p+(dot(n,sd)>0?n:n*-1)*3e-3f;F pay=sm==0?.30f:.02f;if(su-pay<=2e-3f)return;
  if(kes(b,sd,1e-3f,su-pay,h,true,&gec)&&TT[h.i].m!=ISIK)return;
  K.g[sg]+=min(9.f,sic(Ta)*sec*W*gec*.318f);
}
static void izleA(V o,V d,Rng&r,Kt&K,V T1={1,1,1},int dal=0){
  bool ayna=true,ilk=true;
  for(int s=0;s<8;s++){
    Vur h;if(!kes(o,d,1e-3f,1e9f,h)){K.o=K.o+T1*gokA(d,ilk&&dal!=1);return;}
    const Tri&t=TT[h.i];V p=o+d*h.t;V n=dot(t.n,d)>0?t.n*-1:t.n;
    if(ilk&&dal==0){F pus=1-expf(-max(0.f,h.t-36)*.0135f*(SK.var?.7f:1.f));K.o=K.o+T1*PUSA*pus;T1=T1*(1-pus);}
    if(t.m==CAM){F c=fabsf(dot(n,d));F R=min(1.f,(.05f+.95f*powf(1-c,5))*1.25f);
      if(ilk&&dal==0){V m=norm(d-n*(2*dot(d,n)));izleA(p+n*2e-3f,m,r,K,T1*V{.97f,.98f,.97f}*R,1);izleA(p+d*2e-3f,d,r,K,T1*V{.86f,.88f,.86f}*(1-R),2);return;}
      if(r.u()<R){d=norm(d-n*(2*dot(d,n)));o=p+n*2e-3f;ilk=false;}else{o=p+d*2e-3f;T1=T1*V{.86f,.88f,.86f};}continue;}
    if(t.m==ISIK){if(ayna){int g=grupZ(p.z);if(g==ZEM&&p.x<-6.5f&&p.x>-10.5f)g=GIR;K.g[g]+=sic(T1)*5.2f;}return;}
    if(t.m==CEVRECAM&&ayna){F x0=p.y>20?-11.f:p.x<-44?-66.f:-43.f,hk=p.y>20?12.6f/4:p.x<-44?15.6f/5:12.4f/4;int a=floorf((p.x-x0-1.1f)/3.1f),b=floorf((p.z-.9f)/hk),q=(int)x0;if(hsh(a+q,b,4)<.17f){F u=(p.x-x0-1.2f)/3.1f;u-=floorf(u);K.g[CEVR]+=sic(T1)*(.22f+.5f*hsh(a,b+q,9))*(.55f+.6f*gur(p*1.9f))*(u>.24f?1.f:.75f);}}
    if(t.m==ISIK){}ilk=false;V a=albedo(t,p,n);if(t.m==CEVRE)a=V{.30f,.31f,.30f};if(t.m==CEVRECAM)a=V{.07f,.085f,.09f};
    if(t.m==BRONZ||t.m==KORKULUK||t.m==KASA){F c=fabsf(dot(n,d));F R=.05f+.5f*powf(1-c,5);if(r.u()<R){V m=d-n*(2*dot(d,n));d=norm(m+V{r.r(-1,1),r.r(-1,1),r.r(-1,1)}*.18f);if(dot(d,n)<=0)d=kosin(n,r);o=p+n*2e-3f;ayna=false;continue;}}
    if(!K.gs&&dal!=1){K.gs=true;K.ga=a;K.gn=n;K.gz=len(p-(SK.var?SK.o:KAM));}
    bool islak=(t.m==KALDIRIM||t.m==YOL)&&n.z>.9f; // hafif nemli taş: ışık yerde iz bırakır
    if(islak){F c=fabsf(dot(n,d));F R=(t.m==YOL?.06f:.035f)+.55f*powf(1-c,5);if(r.u()<R){V m=d-n*(2*dot(d,n));F q=t.m==YOL?.07f:.10f;d=norm(m+V{r.r(-1,1),r.r(-1,1),r.r(-1,1)}*q);if(d.z<=0)d.z=-d.z+.01f;d=norm(d);o=p+n*2e-3f;ayna=true;continue;}}
    bool say=t.m==YAPRAK||t.m==PERDE;F gc=t.m==YAPRAK?.38f:t.m==PERDE?.45f:0;
    T1=T1*a;isikla(p,n,gc,T1,r,K);
    V nn=n;if(say&&r.u()<gc)nn=n*-1;d=kosin(nn,r);o=p+nn*2e-3f;ayna=false;
    if(s>2){F q=max({T1.x,T1.y,T1.z});if(r.u()>q)return;T1=T1*(1/q);}
  }
}
// ---- kılavuzlu gürültü temizleme: yüzey rengi ayrılır, ışık yüzey yönü ve uzaklığa göre yumuşatılır
static void temizle(vector<float>&im,const vector<float>&kl,int W,int H,int C,int nt){
  auto kos=[&](function<void(int)> f){atomic<int> s{0};vector<thread> t;for(int i=0;i<nt;i++)t.emplace_back([&]{int y;while((y=s++)<H)f(y);});for(auto&q:t)q.join();};
  auto bol=[&](size_t i,int c){const float*k=&kl[i*7];return .03f+(c<3?k[c]:(.2126f*k[0]+.7152f*k[1]*.63f+.0722f*k[2]*.32f)/SICL);};
  kos([&](int y){for(int x=0;x<W;x++){size_t i=(size_t)y*W+x;for(int c=0;c<C;c++)im[i*C+c]/=bol(i,c);}});
  {vector<float> q=im;kos([&](int y){for(int x=0;x<W;x++)for(int c=0;c<C;c++){float b[8];int n=0;for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++)if(j||k){int X=min(W-1,max(0,x+k)),Y=min(H-1,max(0,y+j));b[n++]=q[((size_t)Y*W+X)*C+c];}
    nth_element(b,b+5,b+8);float u=b[5]*1.6f+.003f;float&v=im[((size_t)y*W+x)*C+c];if(v>u)v=u;}});} // tek piksellik parlamalar
  vector<float> o(im.size());const F K5[5]={.0625f,.25f,.375f,.25f,.0625f};
  for(int a=0;a<4;a++){int ad=1<<a;F sr=.55f*powf(.62f,a);
    kos([&](int y){vector<float> t(C),w(C);for(int x=0;x<W;x++){size_t i=(size_t)y*W+x;const float*g=&kl[i*7],*m=&im[i*C];for(int c=0;c<C;c++)t[c]=w[c]=0;
      // yerel ortalama: parlaklık toleransı buna göre ölçeklenir
      float yo[16];for(int c=0;c<C;c++)yo[c]=0;int n=0;for(int j=-1;j<=1;j++)for(int q=-1;q<=1;q++){int X=min(W-1,max(0,x+q*ad)),Y=min(H-1,max(0,y+j*ad));const float*e=&im[((size_t)Y*W+X)*C];for(int c=0;c<C;c++)yo[c]+=e[c];n++;}
      for(int j=-2;j<=2;j++)for(int q=-2;q<=2;q++){int X=x+q*ad,Y=y+j*ad;if(X<0||Y<0||X>=W||Y>=H)continue;size_t k=(size_t)Y*W+X;const float*h=&kl[k*7];
        F dn=(g[3]-h[3])*(g[3]-h[3])+(g[4]-h[4])*(g[4]-h[4])+(g[5]-h[5])*(g[5]-h[5]),dz=(g[6]-h[6])/(g[6]*.02f*ad+.05f),da=0;for(int c=0;c<3;c++)da+=(g[c]-h[c])*(g[c]-h[c]);
        F wg=K5[j+2]*K5[q+2]*expf(-dn*9.f-dz*dz*.5f-da*30.f);if(wg<1e-5f)continue;const float*e=&im[k*C];
        for(int c=0;c<C;c++){F ref=yo[c]/n+.004f,df=(e[c]-m[c])/(ref*sr+.002f);F ww=wg*expf(-min(30.f,df*df*.5f));t[c]+=ww*e[c];w[c]+=ww;}}
      for(int c=0;c<C;c++)o[i*C+c]=w[c]>0?t[c]/w[c]:m[c];}});
    im.swap(o);}
  kos([&](int y){for(int x=0;x<W;x++){size_t i=(size_t)y*W+x;for(int c=0;c<C;c++)im[i*C+c]*=bol(i,c);}});
}
#ifndef AKSAM_KUTUPHANE
int main(int c,char**v){
  if(c<8){fprintf(stderr,"kullanım: aksam x0 y0 x1 y1 olcek ornek cikti [bos]\n");return 1;}
  F x0=atof(v[1]),y0=atof(v[2]),x1=atof(v[3]),y1=atof(v[4]),ol=atof(v[5]);int spp=atoi(v[6]);bool bos=false;for(int i=8;i<c;i++){if(!strcmp(v[i],"bos"))bos=true;if(!strncmp(v[i],"kam=",4)){F q[7];sscanf(v[i]+4,"%f,%f,%f,%f,%f,%f,%f",q,q+1,q+2,q+3,q+4,q+5,q+6);SK.var=true;SK.o={q[0],q[1],q[2]};SK.on=norm(V{q[3]-q[0],q[4]-q[1],q[5]-q[2]});SK.sag=norm(cross(SK.on,V{0,0,1}));SK.yuk=cross(SK.sag,SK.on);SK.f=q[6];}}
  Kam K=anaKam();KAM=K.o;kur();cevreEk();
  if(bos){vector<Tri> S;for(auto&t:T){V m=t.a+(t.e1+t.e2)*(1/3.f);bool ic=m.x>-24.6f&&m.x<2.0f&&m.y>(m.z<6?-3.8f:-2.4f)&&m.y<14.6f&&(m.z>.003f||t.m==SIVA||t.m==SAKSI);if(!ic)S.push_back(t);}T=S;
    IS.push_back({0,{0,500,500},{0,0,-1},.1f,.0001f,CEVR,0,0,1});IKUM.push_back(ITOP=.0001f);
    quad({-24,0,.006f},{0,0,.006f},{0,14,.006f},{-24,14,.006f},TOPRAK);Rng g(3);for(int i=0;i<150;i++){F x=g.r(-23.6,-.4),y=.4f+13.2f*powf(g.u(),1.4f);cali({x,y,.05f},g.r(.12,.42),g.r(.12,.42),g.r(.08,.3),70+g.u()*120,.13f,4000+i);}
  }else donat();
  {vector<Tri> S;for(auto&t:T)if(!((t.m==YAPRAK||t.m==GOVDE)&&t.a.y<-8.5f))S.push_back(t);T=S;}
  bvhKur(T);int W=lroundf((x1-x0)*ol),H=lroundf((y1-y0)*ol);fprintf(stderr,"%zu üçgen, %zu ışık, %dx%d, %d örnek\n",T.size(),IS.size(),W,H,spp);
  const int C=3+GSAY;vector<float> im((size_t)W*H*C),kl((size_t)W*H*7);atomic<int> sat{0};int nt=max(1u,thread::hardware_concurrency()-3);vector<thread> th;
  for(int q=0;q<nt;q++)th.emplace_back([&]{int y;while((y=sat++)<H){for(int x=0;x<W;x++){Rng r((uint64_t)(y+7777)*200003ull+x+1);double s[C]={0},gd[7]={0};
    for(int i=0;i<spp;i++){Kt k;F fx=r.u()+r.u()-1,fy=r.u()+r.u()-1;{F a=x0+(x+.5f+fx*.75f)/ol,b=y0+(y+.5f+fy*.75f)/ol;izleA(SK.var?SK.o:K.o,SK.var?SK.isin(a,b):K.isin(a,b),r,k);}
      {gd[0]+=k.ga.x;gd[1]+=k.ga.y;gd[2]+=k.ga.z;gd[3]+=k.gn.x;gd[4]+=k.gn.y;gd[5]+=k.gn.z;gd[6]+=k.gz;}F m=max({k.o.x,k.o.y,k.o.z});if(m>2.5f)k.o=k.o*(2.5f/m);s[0]+=k.o.x;s[1]+=k.o.y;s[2]+=k.o.z;for(int g=0;g<GSAY;g++)s[3+g]+=min(7.f,k.g[g]);}
    float*p=&im[((size_t)y*W+x)*C];for(int j=0;j<C;j++)p[j]=s[j]/spp;float*q=&kl[((size_t)y*W+x)*7];for(int j=0;j<7;j++)q[j]=gd[j]/spp;}if(y%100==0)fprintf(stderr,"%d/%d\n",y,H);}});
  for(auto&t:th)t.join();
  temizle(im,kl,W,H,C,nt);
  FILE*f=fopen(v[7],"wb");int bas[3]={W,H,C};fwrite(bas,4,3,f);fwrite(im.data(),4,im.size(),f);fclose(f);
}
#endif
