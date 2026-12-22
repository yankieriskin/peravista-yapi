// Kameranın içinden geçtiği açık pencere: akşam cephesinin 2. kat penceresi, karşıdan. Açıklığın içi saydamdır.
//   ./pencere <ölçek> <örnek> <çıktı.bin> [x0,x1,y0,y1]  -> aksam.cpp ile aynı 12 kanal + saydamlık (13. kanal)
#define AKSAM_KUTUPHANE
#include "aksam.cpp"
static const F PX0=-13.2f,PX1=-10.4f,PZ0=7.12f,PZ1=9.62f; // açıklık
int main(int c,char**v){
  if(c<4)return 1;F ol=atof(v[1]);int spp=atoi(v[2]);
  Kam K=anaKam();KAM=K.o;kur();cevreEk();donat();
  // orta kayıt, cam ve perde kalkar: pencere sonuna kadar açık
  {vector<Tri> S;for(auto&t:T){V m=t.a+(t.e1+t.e2)*(1/3.f);bool ic=m.x>PX0+.075f&&m.x<PX1-.075f&&m.z>PZ0-.02f&&m.z<PZ1-.075f&&m.y>.2f&&m.y<.9f;if(ic&&(t.m==KASA||t.m==CAM||t.m==PERDE))continue;if((t.m==YAPRAK||t.m==GOVDE)&&t.a.y<-2.5f)continue;S.push_back(t);}T=S;}
  SK.var=true;SK.o={-11.8f,-13.5f,8.42f};SK.on={0,1,0};SK.sag={1,0,0};SK.yuk={0,0,1};SK.f=1400;
  bvhKur(T);F X0=-900,X1=900,Y0=-600,Y1=600;if(c>4)sscanf(v[4],"%f,%f,%f,%f",&X0,&X1,&Y0,&Y1);int W=lroundf((X1-X0)*ol),H=lroundf((Y1-Y0)*ol);const int C=3+GSAY;fprintf(stderr,"%zu üçgen %dx%d\n",T.size(),W,H);
  vector<float> im((size_t)W*H*C),kl((size_t)W*H*7),sa((size_t)W*H);atomic<int> sat{0};int nt=max(1u,thread::hardware_concurrency()-6);vector<thread> th;
  for(int q=0;q<nt;q++)th.emplace_back([&]{int y;while((y=sat++)<H)for(int x=0;x<W;x++){Rng r((uint64_t)(y+99)*200003ull+x+1);double s[C]={0},gd[7]={0},a=0;
    for(int i=0;i<spp;i++){F fx=r.u()+r.u()-1,fy=r.u()+r.u()-1;V d=SK.isin(X0+(x+.5f+fx*.75f)/ol,Y0+(y+.5f+fy*.75f)/ol);
      F u=(.40f-SK.o.y)/d.y;V p=SK.o+d*u;Vur h;bool delik=p.x>PX0&&p.x<PX1&&p.z>PZ0&&p.z<PZ1&&!kes(SK.o,d,1e-3f,u,h);if(delik)a+=1;
      Kt k;izleA(SK.o,d,r,k);gd[0]+=k.ga.x;gd[1]+=k.ga.y;gd[2]+=k.ga.z;gd[3]+=k.gn.x;gd[4]+=k.gn.y;gd[5]+=k.gn.z;gd[6]+=k.gz;s[0]+=min(2.5f,k.o.x);s[1]+=min(2.5f,k.o.y);s[2]+=min(2.5f,k.o.z);for(int g=0;g<GSAY;g++)s[3+g]+=min(7.f,k.g[g]);}
    size_t j=(size_t)y*W+x;for(int g=0;g<C;g++)im[j*C+g]=s[g]/spp;for(int g=0;g<7;g++)kl[j*7+g]=gd[g]/spp;sa[j]=1-a/spp;}});
  for(auto&t:th)t.join();temizle(im,kl,W,H,C,nt);
  FILE*f=fopen(v[3],"wb");int bas[3]={W,H,C+1};fwrite(bas,4,3,f);for(size_t i=0;i<sa.size();i++){fwrite(&im[i*C],4,C,f);fwrite(&sa[i],4,1,f);}fclose(f);
}
