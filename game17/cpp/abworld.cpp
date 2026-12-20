// ===== AREBuild：世界づくり＋ブロックのメッシュ作り（C++ → WebAssembly）=====
//  ・ab_gen()          … 地形（草・土・石・岩）を つくる。js/ab-world.js の base()／terrainHeight() と おなじ 答えに なる
//  ・ab_build(cx, cz)  … 16×16 のチャンクの 頂点（位置・法線・UV・色＝かげ）と 三角形を つくる。js の buildChunk() と おなじ 並び・おなじ 値
//  ・JS の World は このメモリを そのまま「cells」として つかう（置いたり こわしたり する ときも）
//  ビルド：sh game17/build.sh（clang++ と wasm-ld。Emscripten は いらない）。 ネイティブ試験：g++ -DAB_NATIVE
//  つかえない ブラウザ・ビルドして いない ときは、JS の 版に じどうで もどる（見た目も あそびも おなじ）
#include <stdint.h>

#ifdef AB_NATIVE
#define AB_EXPORT extern "C"
#else
#define AB_EXPORT extern "C" __attribute__((used, visibility("default")))
extern "C" {
__attribute__((used)) void *memcpy(void *d, const void *s, unsigned long n){ unsigned char *a = (unsigned char *)d; const unsigned char *b = (const unsigned char *)s; while(n--) *a++ = *b++; return d; }
__attribute__((used)) void *memset(void *d, int v, unsigned long n){ unsigned char *a = (unsigned char *)d; while(n--) *a++ = (unsigned char)v; return d; }
}
#endif

namespace {
const int SX = 64, SY = 24, SZ = 64, CH = 16;
const int MAXF_O = 20000, MAXF_G = 6000;   // 1チャンクの 面の 数の うえげん（こえたら JS 版に まかせる）

uint8_t cells[SX * SY * SZ];

struct Buf { float *p, *n, *u, *c; uint32_t *i; int nv, ni, maxf; };
float po[MAXF_O * 4 * 3], no[MAXF_O * 4 * 3], uo[MAXF_O * 4 * 2], co[MAXF_O * 4 * 3]; uint32_t io[MAXF_O * 6];
float pg[MAXF_G * 4 * 3], ng[MAXF_G * 4 * 3], ug[MAXF_G * 4 * 2], cg[MAXF_G * 4 * 3]; uint32_t ig[MAXF_G * 6];
Buf B[2] = {{po, no, uo, co, io, 0, 0, MAXF_O}, {pg, ng, ug, cg, ig, 0, 0, MAXF_G}};

inline int idx(int x, int y, int z){ return (y * SZ + z) * SX + x; }
inline bool inb(int x, int y, int z){ return x >= 0 && x < SX && y >= 0 && y < SY && z >= 0 && z < SZ; }
inline int get(int x, int y, int z){ return inb(x, y, z) ? cells[idx(x, y, z)] : (y < 0 ? 3 : 0); }
inline bool isOpaque(int id){ return id == 1 || id == 2 || id == 3 || id == 4 || id == 8; }
inline bool isGlassy(int id){ return id == 9 || id == 10; }

// JS の hash() と ビットまで おなじ（かけ算の 2つめは JS では 倍精度なので、そこも 倍精度で）
double hashd(int x, int z, int s){
    int64_t t = (int64_t)x * 374761393LL + (int64_t)z * 668265263LL + (int64_t)s * 1274126177LL;
    int32_t h = (int32_t)(uint32_t)(uint64_t)t;
    int32_t a = h ^ (int32_t)((uint32_t)h >> 13);
    double p = (double)a * 1274126177.0; int64_t q = (int64_t)p;
    h = (int32_t)(uint32_t)(uint64_t)q;
    uint32_t r = (uint32_t)(h ^ (int32_t)((uint32_t)h >> 16));
    return (double)r / 4294967295.0;
}
double fl(double v){ int64_t i = (int64_t)v; double d = (double)i; return d > v ? d - 1.0 : d; }
double vnoise(double x, double z, int s){
    double xi = fl(x), zi = fl(z), xf = x - xi, zf = z - zi;
    double u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
    int ix = (int)xi, iz = (int)zi;
    double a = hashd(ix, iz, s), b = hashd(ix + 1, iz, s), c = hashd(ix, iz + 1, s), d = hashd(ix + 1, iz + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
int terrainHeight(int x, int z){
    double h = 4 + (vnoise(x / 14.0, z / 14.0, 3) - 0.5) * 6 + (vnoise(x / 6.0, z / 6.0, 9) - 0.5) * 2.2;
    double dx = x - SX / 2, dz = z - SZ / 2, r = __builtin_sqrt(dx * dx + dz * dz);
    if(r < 9){ double k = (r - 5) / 4; if(k > 1) k = 1; if(k < 0) k = 0; h = 4 + (h - 4) * k; }
    double rd = fl(h + 0.5); int hi = (int)rd;
    return hi < 2 ? 2 : (hi > 9 ? 9 : hi);
}
int baseAt(int x, int y, int z){
    int h = terrainHeight(x, z);
    if(y >= h){
        double rr = hashd(x >> 2, z >> 2, 21);
        double dx = x - SX / 2, dz = z - SZ / 2;
        if(rr > 0.93 && __builtin_sqrt(dx * dx + dz * dz) > 10){ int top = h + 1 + (int)fl(hashd(x, z, 22) * 2); if(y < top) return 3; }
        return 0;
    }
    if(y == h - 1) return 1;
    if(y >= h - 4) return 2;
    return 3;
}
int tileFor(int id, int face){
    switch(id){
        case 1: return face == 2 ? 0 : (face == 3 ? 2 : 1);
        case 2: return 2; case 3: return 3; case 4: return 4; case 8: return 5; case 9: return 6; case 10: return 7;
    }
    return 3;
}
const int FN[6][3] = {{1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1}};
const int FV[6][4][3] = {
    {{1,0,1},{1,0,0},{1,1,0},{1,1,1}}, {{0,0,0},{0,0,1},{0,1,1},{0,1,0}}, {{0,1,1},{1,1,1},{1,1,0},{0,1,0}},
    {{0,0,0},{1,0,0},{1,0,1},{0,0,1}}, {{0,0,1},{1,0,1},{1,1,1},{0,1,1}}, {{1,0,0},{0,0,0},{0,1,0},{1,1,0}}};
const int UVS[4][2] = {{0,0},{1,0},{1,1},{0,1}};
const double BR[4] = {0.42, 0.62, 0.82, 1.0};
}  // namespace

AB_EXPORT void ab_gen(){
    for(int y = 0; y < SY; y++) for(int z = 0; z < SZ; z++) for(int x = 0; x < SX; x++) cells[idx(x, y, z)] = (uint8_t)baseAt(x, y, z);
}
AB_EXPORT uint8_t *ab_cells(){ return cells; }
AB_EXPORT int ab_base(int x, int y, int z){ return baseAt(x, y, z); }

// 0＝できた、-1＝面が おおすぎ（JS に まかせる）
AB_EXPORT int ab_build(int cx, int cz){
    B[0].nv = B[0].ni = B[1].nv = B[1].ni = 0;
    const int x0 = cx * CH, z0 = cz * CH;
    for(int y = 0; y < SY; y++) for(int z = z0; z < z0 + CH; z++) for(int x = x0; x < x0 + CH; x++){
        const int id = cells[idx(x, y, z)];
        if(!isOpaque(id) && !isGlassy(id)) continue;
        const bool opq = isOpaque(id); Buf &o = B[opq ? 0 : 1];
        for(int f = 0; f < 6; f++){
            const int nb = get(x + FN[f][0], y + FN[f][1], z + FN[f][2]);
            if(opq ? isOpaque(nb) : (nb == id || isOpaque(nb))) continue;
            if(o.nv / 4 >= o.maxf) return -1;
            const int t = tileFor(id, f);
            const double tx = (t % 8) / 8.0, ty = 1.0 - ((double)(t / 8) + 1.0) / 8.0, e = 0.5 / 256, s = 1.0 / 8.0;
            const int base = o.nv; int ao[4] = {0, 0, 0, 0};
            const int ax = FN[f][0] ? 0 : (FN[f][1] ? 1 : 2), b1 = (ax + 1) % 3, b2 = (ax + 2) % 3;
            const double tint = (id == 1 && f == 2) ? 0.9 + hashd(x, z, 91 + y) * 0.2 : 1.0;
            for(int k = 0; k < 4; k++){
                const int *v = FV[f][k];
                o.p[(o.nv) * 3] = (float)(x + v[0]); o.p[o.nv * 3 + 1] = (float)(y + v[1]); o.p[o.nv * 3 + 2] = (float)(z + v[2]);
                o.n[o.nv * 3] = (float)FN[f][0]; o.n[o.nv * 3 + 1] = (float)FN[f][1]; o.n[o.nv * 3 + 2] = (float)FN[f][2];
                o.u[o.nv * 2] = (float)(tx + e + UVS[k][0] * (s - 2 * e)); o.u[o.nv * 2 + 1] = (float)(ty + e + UVS[k][1] * (s - 2 * e));
                double br = 1;
                if(opq){
                    const int d1 = v[b1] ? 1 : -1, d2 = v[b2] ? 1 : -1;
                    int c0[3] = {x + FN[f][0], y + FN[f][1], z + FN[f][2]};
                    int a[3], b[3], c[3];
                    for(int q = 0; q < 3; q++){ a[q] = b[q] = c[q] = c0[q]; }
                    a[b1] += d1; b[b2] += d2; c[b1] += d1; c[b2] += d2;
                    const int s1 = isOpaque(get(a[0], a[1], a[2])) ? 1 : 0, s2 = isOpaque(get(b[0], b[1], b[2])) ? 1 : 0, cr = isOpaque(get(c[0], c[1], c[2])) ? 1 : 0;
                    ao[k] = (s1 && s2) ? 0 : 3 - (s1 + s2 + cr);
                    br = BR[ao[k]];
                } else ao[k] = 3;
                o.c[o.nv * 3] = (float)(br * tint); o.c[o.nv * 3 + 1] = (float)(br * tint); o.c[o.nv * 3 + 2] = (float)(br * tint);
                o.nv++;
            }
            uint32_t *ix = o.i + o.ni; const uint32_t bs = (uint32_t)base;
            if(ao[0] + ao[2] < ao[1] + ao[3]){ ix[0] = bs + 1; ix[1] = bs + 2; ix[2] = bs + 3; ix[3] = bs + 1; ix[4] = bs + 3; ix[5] = bs; }
            else { ix[0] = bs; ix[1] = bs + 1; ix[2] = bs + 2; ix[3] = bs; ix[4] = bs + 2; ix[5] = bs + 3; }
            o.ni += 6;
        }
    }
    return 0;
}
AB_EXPORT int ab_nv(int g){ return B[g].nv; }
AB_EXPORT int ab_ni(int g){ return B[g].ni; }
AB_EXPORT float *ab_p(int g){ return B[g].p; }
AB_EXPORT float *ab_n(int g){ return B[g].n; }
AB_EXPORT float *ab_u(int g){ return B[g].u; }
AB_EXPORT float *ab_c(int g){ return B[g].c; }
AB_EXPORT uint32_t *ab_i(int g){ return B[g].i; }
