/** Orbital Academy. Each logical pixel occupies a two-by-two square at 96 DPI. */
import {Pen, random, mix, appIcon} from './pixels.mjs'

const g=new Pen(192,77)
const rng=random(8133)
const rand=(a,b)=>Math.floor(a+rng()*(b-a+1))
const pi=Math.PI
const sea=[0x015767,0x03828c,0x13adb0,0x62ddcc,0xdfffea]
const leaf=[0x083f43,0x066051,0x0c8056,0x3d9b48,0x84bb3c,0xd6da4a]
const ink=0x204c51,deep=0x093b49,cloud=0xfffbe2,white=0xffffe9
const stone=[0x467478,0x89a69a,0xccbe91,0xffdfa5,0xfff3c9,0xffffe7]
const gold=[0x865c28,0xd68d35,0xfcbe45,0xffea89,0xffffcc]

// Sea spray, luminous cloud rims and the far cliffs.
for(let y=0;y<77;++y)
    g.box(0,y,192,1,mix(0x068f9e,0x67e1d4,Math.floor(Math.min(y,50)/5)/10))
for(const [x,y,w] of [[10,35,18],[33,45,24],[69,43,12],[87,38,14],[147,40,23],[189,33,15]]) {
    for(let i=-w;i<=w;i+=3) {
        let r=rand(3,7),t=y-rand(0,3)-Math.floor(Math.sin((i+w)*pi/(w*2))*5)
        g.oval(x+i,t,r+2,r,cloud)
        g.oval(x+i,t+2,r+1,r-1,0xc1f2e3)
        g.oval(x+i+2,t+5,r+2,r-1,0x8ddbd7)
    }
    g.box(x-w-6,y+2,w*2+10,2,0xaff4e4)
    g.box(x-w-10,y+2,w+10,1,cloud)
}
for(let i=0;i<19;++i) g.box(rand(2,180),rand(38,48),rand(2,13),1,0xd4fbe7)
for(let n=0;n<3;++n) {
    let x=-4,h=rand(4,9)
    while(x<192) {
        const w=rand(4,15),y=54+3*n-h
        let c=[0x76bec0,0x4faeb0,0x268d92][n]
        g.box(x,y,w,65-y,c)
        g.box(x,y,w,1,mix(c,0xdfffbd,.65))
        g.box(x,y,2,65-y,mix(c,cloud,.27))
        x+=w
        h=rand(3,10)
    }
}
for(let y=60;y<77;++y) {
    g.box(0,y,192,1,sea[1+Math.floor((77-y)/10)])
    for(let i=0;i<30;++i) g.box(rand(0,192),y,rand(1,6),1,sea[rand(1,4)])
}
// Several different inclinations make the brass orrery read clearly at small scale.
g.arc(122,29,116,15,-.21,0,2*pi,0xcaf9d2)
g.arc(121,29,116,15,-.21,1.32,2.18,white)
g.arc(121,25,94,14,.34,pi,2*pi,0xbaeee1)
g.arc(116,33,85,26,-.33,pi,2*pi,0x7dc8b6)
function ring(cx,cy,rx,ry,tilt,d,c) {
    for(let i=0;i<d;++i)
        g.arc(cx,cy,rx-i,ry-i,tilt,pi-.18,2*pi+.12,c[i])
    for(let a=pi+.22;a<2*pi;a+=.32) {
        let p=k=>[cx+(rx-k)*Math.cos(a)*Math.cos(tilt)-(ry-k)*Math.sin(a)*Math.sin(tilt),
                  cy+(rx-k)*Math.cos(a)*Math.sin(tilt)+(ry-k)*Math.sin(a)*Math.cos(tilt)]
        g.line(...p(0),...p(d-1),0x91774a)
        g.dot(...p(1),0xffefbc)
    }
}
ring(107,53,104,63,.085,7,[ink,stone[1],stone[3],stone[5],gold[1],0x247468,deep])
ring(128,58,65,54,-.18,5,[0xb58245,white,stone[3],0x87aa77,ink])
ring(129,57,55,42,-.14,3,[stone[4],0x609390,ink])
g.arc(129,56,48,38,-.12,pi,2*pi,0xf9d782)
function planet(x,y,r) {
    g.oval(x,y,r+1,r+1,0x246763)
    g.oval(x,y,r,r,gold[1])
    g.oval(x-1,y-1,r-1,r-1,gold[2])
    g.oval(x-1,y-2,r-2,r-2,gold[3])
    g.box(x-2,y-3,2,2,white)
    g.arc(x,y,r+5,2,-.31,0,pi,white)
    g.arc(x,y,r+5,2,-.31,pi,pi+1.1,white)
    g.arc(x,y,r+5,2,-.31,1.86*pi,2*pi,white)
}
planet(96,14,4)
g.line(71,5,60,12,0xa5ebda)
g.star(60,12,white)
for(let [x,y] of [[81,17],[103,25],[109,18],[139,14],[52,4],[88,30],[150,31],[6,21]]) g.star(x,y,white,1)
for(let i=0;i<22;++i) g.dot(rand(70,156),rand(0,34),0xffefae)

// The aqueduct silhouette and arcade.
function arch(x,y,r,h,c) {
    g.box(x-r,y,2*r+1,h,c)
    g.oval(x,y,r,r,c)
}
for(let i=-1;i<18;i++) {
    const x=10+i*10
    g.arc(x,58,5,5,0,pi,2*pi,0x3c7772,2)
    g.arc(x,57,5,5,0,pi,2*pi,stone[4])
    g.box(x-5,57,3,6,stone[2])
    g.box(x-5,57,1,6,stone[4])
}
g.box(0,51,173,3,stone[1]);g.box(0,50,171,2,stone[4]);g.box(8,50,164,1,white)
const dome=[0x174d4e,0x0f6e57,0x1c9c68,0x50b66b,0xa7d98b]
function tower(x,y,w,h,roof=true) {
    g.box(x,y,w,h,stone[2]);g.box(x,y,w-3,h,stone[4])
    g.box(x+w-3,y,4,h,stone[1]);g.box(x-1,y,2,h,stone[5])
    for(let k=0;k<2;k++) {
        const top=y+3+k*8
        if(top+4>=y+h) break
        for(let i=x+2;i<x+w-1;i+=4) {
            g.box(i,top+1,2,4,ink);g.box(i,top,1,1,stone[0])
            g.box(i+1,top+1,1,2,0x6caca0)
            g.box(i-1,top,1,6,stone[3])
        }
        g.box(x-1,top+5,w+3,1,stone[2])
        g.box(x-1,top+6,w+2,1,white)
    }
    if(roof) {
        const r=Math.floor(w/2),l=x+r
        for(let j=r-1;j>=0;j--) {
            const k=Math.round(Math.sqrt(r*r-j*j))
            g.box(l-k,y-j,k*2+1,1,dome[0])
            g.box(l-k,y-j,k*2-1,1,dome[1])
            g.box(l-k,y-j,Math.max(1,k-1),1,dome[2])
            g.box(l-Math.floor(k*.65),y-j,1,1,dome[4])
            g.dot(l,y-j,gold[2]);g.dot(l+Math.floor(k*.63),y-j,gold[1])
        }
        g.box(l-1,y-r,3,1,gold[2])
        g.box(l,y-r-4,1,4,gold[0]);g.dot(l,y-r-4,white)
    }
    g.box(x-2,y,w+5,3,ink)
    g.box(x-2,y-1,w+4,2,stone[4])
    g.box(x-2,y,w+3,1,gold[2])
}
function foliage(x,y,r,level=0) {
    g.oval(x,y,r,Math.max(1,r-1),leaf[level])
    for(let k=0;k<r*r*1.1;k++) {
        const dx=rand(-r,r),dy=rand(-r,r)
        if(dx*dx+dy*dy>r*r*.95) continue
        const v=Math.max(0,Math.min(5,Math.floor((r-dy)*1.6/r)+rand(-1,1)+level))
        g.box(x+dx,y+dy,rand(1,3),1,leaf[v])
    }
    for(let k=0;k<r;k++) g.box(x+rand(-r+1,r-1),y-rand(r-2,r),2,1,leaf[Math.min(5,level+rand(3,4))])
}
for(let x=74;x<190;x+=7) foliage(x,52+rand(-2,1),rand(4,7),1)
tower(134,34,17,25)
tower(97,41,12,18)
tower(113,30,15,30,false)
// Armillary sphere with offset gilded ecliptic.
g.box(116,27,10,2,stone[4]);g.box(119,23,4,4,gold[1])
g.arc(121,19,8,8,0,0,pi*2,deep)
g.arc(121,19,7,7,0,0,pi*2,gold[2])
g.arc(121,19,4,8,.38,0,pi*2,stone[4])
g.arc(121,19,10,3,-.31,0,pi*2,gold[1])
g.arc(121,19,10,3,-.31,0,pi,gold[3])
g.oval(121,19,3,3,gold[1]);g.oval(120,18,2,2,gold[3]);g.dot(120,17,white)
g.star(128,14,white,2)
g.box(108,42,32,20,stone[2]);g.box(110,43,24,20,stone[4])
g.box(107,40,32,3,stone[0]);g.box(106,40,32,1,white)
for(let x=110;x<=136;x+=5) {
    g.box(x,44,3,6,stone[0]);g.box(x+1,44,1,4,0x134f54)
    g.box(x-1,44,1,6,stone[5]);g.box(x,43,2,1,gold[1])
}
g.box(78,52,87,12,stone[3])
g.box(78,53,86,1,stone[1]);g.box(78,51,87,2,stone[5])
for(let x=83;x<=165;x+=7){
    arch(x,57,2,6,stone[1]);arch(x,58,2,5,ink)
    g.box(x+3,54,1,9,white)
    g.box(x+2,54,3,1,stone[3])
}
arch(121,57,11,8,stone[2]);arch(121,57,10,8,stone[5])
arch(121,57,8,8,gold[1]);arch(121,57,7,8,stone[3]);arch(121,57,6,8,deep)
arch(122,58,5,7,0x368b80)
g.box(121,55,1,10,gold[2]);g.star(121,51,gold[3],2)
for(let i=0;i<4;i++) g.box(109-i*3,63+i*2,25+i*6,2,i%2?stone[2]:stone[4])
g.poly([114,67,130,67,119,76,75,76],stone[4])
g.line(128,68,101,76,stone[2]);g.line(113,68,83,76,white)
for(const [x,y,r] of [[98,52,6],[105,57,4],[142,50,7],[154,47,8],[92,58,5],[133,62,3]]) {
    g.box(x-1,y,2,11,0x855327);foliage(x,y,r,1)
}
for(let x=0;x<192;x+=4) {
    if(x>78 && x<117) continue
    foliage(x,74+rand(-2,3),rand(4,8),0)
}
for(let i=0;i<42;i++) {
    let x=rand(1,190)
    if(x>77 && x<118) continue
    let y=rand(69,77)
    g.box(x-1,y,3,2,0xe47030)
    g.box(x,y-1,1,3,0xffac28)
    g.dot(x,y,gold[3])
}
for(let [x,y,r] of [[189,0,12],[171,0,8],[185,11,9],[163,0,6],[154,-2,6],[159,4,4],[0,2,5]]) foliage(x,y,r)
// Preserve the arc but mute its high values under the live clock.
for(let y=0;y<36;y++) for(let x=0;x<86;x++){
    const amount=Math.min(1,(86-x)/11,(36-y)/8)*.71
    const value=g.rgba.readUIntBE((y*g.w+x)*4,3)
    g.dot(x,y,mix(value,0x075467,amount))
}
g.write('assets/academy.png')
appIcon()
