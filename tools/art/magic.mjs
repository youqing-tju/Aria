/** An evening in the west tower. The window, candlelight and book are all hand plotted. */
import {Pen,mix,random} from './pixels.mjs'
const p=new Pen(192,77), rand=random(944), ink=0x150f27, trim=0x603130, gold=0xd17b39
for(let y=0;y<77;y++) for(let x=0;x<192;x++){
    const sky=mix(0x0e1535,0x70659d,Math.pow(y/77,1.3))
    p.dot(x,y,mix(sky,0x311931,Math.max(0,88-x)/96))
}
for(let i=0;i<130;i++) {
    const x=Math.floor(rand()*192),y=Math.floor(rand()*47)
    p.dot(x,y,rand()<.15?0xfff2b8:0x9989b8)
}
for(let [x,y,r] of [[5,17,1],[27,5,1],[70,8,2],[86,25,1],[112,8,1],[133,18,2],[102,15,1],[128,29,1],[91,3,2]]) p.star(x,y,0xffdd8e,r)
p.oval(122,14,10,10,0x6c647e)
p.oval(122,14,9,9,0xffe398)
p.oval(122,13,8,8,0xfff3c3)
p.oval(126,11,7,8,mix(0x0e1535,0x70659d,.10))
p.star(124,14,0xffdd85,1)
p.path([80,16,89,11,102,6],0x8b719a);p.path([80,16,86,13],0xe8b77b)
for(let i=0;i<26;i++) {
    let x=rand()*170|0,y=rand()*18+23|0
    p.box(x,y,rand()*13+2|0,1,0x514374)
    p.box(x+2,y-1,rand()*6+2|0,1,0x514374)
}
for(let x=0;x<192;x++) {
    const y=43+Math.round(4*Math.sin(x/9)+6*Math.sin(x/5)+rand()*2)
    p.box(x,y,1,22,0x383459)
    p.box(x,51+Math.sin(x/9)*4+rand()*2,1,17,0x211f40)
}
p.box(0,56,192,9,0x302854)
for(let i=0;i<80;i++) p.box(84+rand()*66,56+rand()*7,1+rand()*4,1,rand()>.8?0xac7390:0x5a4974)
p.poly([81,60,90,52,97,52,103,45,113,49,117,47,132,49,144,55,148,60],0x211b36)
function turret(x,y,w,h,roof){
    p.box(x,y,w,h,0x221b34); p.box(x+w-2,y,2,h,0x4c3452)
    p.poly([x-1,y,x+(w>>1),y-roof,x+w,y],0x17182f)
    p.line(x+(w>>1),y-roof,x+w,y,0x69537c)
    p.box(x-1,y,w+2,1,ink);p.box(x,y+1,w,1,0x624256)
    p.box(x+(w>>1),y-roof-3,1,4,ink)
    if(roof>9) p.path([x+(w>>1)+1,y-roof-3,x+(w>>1)+4,y-roof-2,x+(w>>1)+5,y-roof-3],0xb95948)
    for(let a=2;a<w-1;a+=3) for(let k=3;k<h-2;k+=5){
        let light=rand()>.4
        p.box(x+a,y+k,1,2,light?0xffb448:0x735268)
        if(light) p.dot(x+a,y+k,0xffec9a)
    }
}
turret(92,43,6,11,9);turret(99,35,8,16,13);turret(108,42,9,10,8)
turret(115,31,7,19,11);turret(124,39,7,12,12);turret(131,44,9,10,8)
turret(104,40,5,11,8);turret(112,46,9,9,5)
for(let x of [90,95,100,132,136,141]) for(let y=0;y<5;y++) p.box(x-y,50+y*2,1+y*2,2,ink)
// Dark leaded window frame and the shelves on each side.
for(let x of [78,144]) {
    p.box(x,0,6,67,ink);p.box(x+1,0,2,67,0x3b2438)
    p.box(x+3,0,1,65,0x69403f);p.box(x,57,6,2,0x91503e)
    for(let k=0;k<4;k++) p.box(x-3+k,59+k,12-k*2,1,k%2?ink:trim)
}
for(let t=0;t<3;t++){
    let c=[0x24172a,0x674040,0x2c1a2b][t]
    p.path([81+t,37,84+t,23,90+t,12,100+t,4,111+t,-2],c,2)
    p.path([146-t,37,144-t,23,138-t,12,128-t,4,117-t,-2],c,2)
}
p.box(83,61,63,2,0x6b3940)
for(let [a,b] of [[0,77],[149,192]]) {
    p.box(a,0,b-a,66,ink)
    for (let y of [11,31,51]) {
        let x=a
        while(x<b-4) {
            const w=2+Math.floor(rand()*5),h=9+Math.floor(rand()*8)
            const c=[0x603038,0x2d263c,0x59313f,0x4d2934,0x1e303b][Math.floor(rand()*5)]
            p.box(x,y-h,w,h,c);p.box(x,y-h,1,h,mix(c,0xfc9252,.25))
            for(let k of [y-h+2,y-3]) p.box(x,k,w,1,mix(c,gold,rand()*.55))
            if(w>=5) p.dot(x+2,y-h+5,gold)
            x+=w+1
        }
        p.box(a,y,b-a,4,0x392137);p.box(a,y,b-a,1,0x693439);p.box(a,y+1,b-a,1,trim)
    }
}
// A curtain leaves a quiet field for the clock.
for(let y=0;y<61;y++) for(let x=0;x<78;x++) {
    let c=mix(0x1b152e,0x493047,(Math.sin(x/6+y/24)+1)/3.1)
    if(x<71||x<74-y/18) p.dot(x,y,c)
}
p.box(69,0,1,61,0x8c4a38);p.box(72,0,1,61,0x5f3139)
for(let [x,y] of [[7,6],[33,5],[62,31],[53,7],[21,26],[66,47],[47,30],[56,49],[5,45],[72,15]]) p.star(x,y,0x976241,1)
for(let y=63;y<77;y++) {
    p.box(0,y,192,1,mix(0x79403c,0x351d32,(y-63)/14))
    for(let i=0;i<20;i++)p.box(rand()*190,y,rand()*8,1,rand()>.55?0x4f2534:0x8c4734)
}
function candle(x,y,h,w) {
    for(let j=-15;j<=15;j++) for(let i=-15;i<=15;i++) {
        const at=((y-h+j-4)*p.w+x+i)*4
        const current=p.rgba.readUIntBE(Math.max(0,Math.min(p.rgba.length-3,at)),3)
        const s=Math.max(0,1-Math.hypot(i,j)/16)
        p.dot(x+i,y-h+j-4,mix(current,0xff973e,s*s*.72))
    }
    p.oval(x,y,w+3,2,ink);p.oval(x,y-1,w+2,1,gold)
    p.box(x-w-1,y-5,w*2+3,2,0x733934);p.line(x-w-1,y-5,x+w+1,y-5,0xffc96b)
    for(let i=-w;i<=w;i++)p.box(x+i,y-h,1,h-5,[0xffc86b,0xffe69a,0xfeb851,0xe68444,0xae5538,0x853735,0x6e3236][i+w])
    p.box(x-w-1,y-h+1,1,3,0xffc766);p.box(x+1,y-h,1,6,0xffdf80)
    p.line(x-w,y-h,x+w,y-h,0xffee9a);p.line(x,y-h,x,y-h-2,ink)
    p.poly([x,y-h-1,x-2,y-h-4,x+1,y-h-10,x+2,y-h-4],0xff9041)
    p.poly([x,y-h-2,x-1,y-h-4,x+1,y-h-8,x+1,y-h-4],0xffe36f)
    p.line(x,y-h-3,x,y-h-5,0xffffcb)
}
candle(154,62,28,3);candle(164,64,18,2);candle(101,69,16,2)
for(const [x,y] of [[161,29],[151,20],[171,37],[138,39],[98,46],[107,50],[128,55],[155,43],[80,43]]) p.star(x,y,0xffbf52,1)
// An open folio with gilt edges.
for(const [dy,c] of [[4,ink],[3,0xb65d35],[2,0x723431],[1,0xd79043],[0,0xffdc87]]) {
    p.poly([110,59+dy,124,58+dy,134,62+dy,145,59+dy,153,59+dy,163,69+dy,147,68+dy,134,71+dy,120,68+dy,102,69+dy],c)
}
p.poly([111,59,124,58,134,62,134,69,122,65,106,67],0xffedac)
p.path([124,59,133,62,134,69,136,62,145,59],0xc77b3d)
for(let i=0;i<3;i++) {
    p.path([114-i,60+i*2,122,60+i*2,129,62+i*2],0xcb8b55)
    p.path([138,63+i*2,144,61+i*2,151+i,61+i*2],0xc07a42)
}
p.path([134,68,142,70,144,75],0x9f2434,2)
p.oval(172,70,6,3,ink);p.box(168,65,9,6,0x33304a);p.box(169,65,2,5,0x767395)
p.box(169,63,7,2,gold);p.box(169,63,4,1,0xffdb69)
p.poly([172,62,174,50,180,42,188,38,186,47,182,53,176,56],0xb78f82)
p.poly([173,59,175,50,181,42,187,39,184,46,180,50],0xffe4b5)
p.path([171,64,177,53,184,44],0xffca6f)
p.line(0,76,191,76,ink)
p.write('assets/magic.png')
