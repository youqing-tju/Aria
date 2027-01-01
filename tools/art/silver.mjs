/** A nocturne in ink and gold wash. The city is drawn front to back in layers. */
import {studio} from './illustration.mjs'
import {random} from './pixels.mjs'
const {gradient,oval,rect,path,line,group,end,place,save}=studio()
const rand=random(711), dark='142337', deep='0e1a2c', ink='182737', pale='dbe8de'
const brass='bc8d54', gold='f7c984', flame='ffe2a1', light='fff0bc'
const op=q=>'opacity="'+q+'"'
const ring=(x,y,r,c,w=1)=>oval(x,y,r,r,'none','stroke="#'+c+'" stroke-width="'+w+'"')
gradient('sky',['213551','53728a','94afa6','d9be8e','eb9b69'],'x2="0" y2="1"',true)
gradient('shade',['102031:0','112334:.27:.93','122033:.57:0'],'x2="1" y2="0"',true)
gradient('ground',['455266','1a293b','111929'],'x2="0" y2="1"',true)
gradient('lantern',['fffda1:0:1','ffcf70:.18:.88','fa9943:.46:.38','ee7e39:1:0'])
gradient('halo',['fff9dc:0:1','bceaff:.33:.4','aeddff:1:0'])
gradient('silver',['72849d','e2e8dc','7d92a8','314863','b7ccce','f6ecd1','8b97a5'],'x2=".6" y2="1"',true)
gradient('metal',['cbb283','ffebb3','996649','443c42','dfaa6b','ffedb6','815a49'],'x2=".35" y2="1"',true)
gradient('dial',['fff9df','f6e2ad','d7ad76','a67356'],'cx=".38" cy=".37" r=".75"')
gradient('whale',['90b3ca','f8f6e3','8bb0c7','537895'],'x2="0" y2="1"',true)
rect(0,0,384,154,'@sky')
oval(260,27,64,56,'@halo',op(.73))
oval(260,27,17.5,17.5,'f8f0ce',op(.88))
// Long strokes of fog and moonlit cloud.
for(let [x,y,w] of [[14,52,78],[129,31,68],[188,24,33],[209,40,69],[234,34,57],[322,33,68],[304,55,81],[250,69,42],[80,76,98]]) {
    place(x,y,0,w/70)
    path('M-11 5Q-1 2 19 1Q15 -2 25 -3Q29 -10 37 -5Q44 -6 47 -2Q56 -3 59 0Q74 0 83 3Q47 1 -11 5','cedbc7',op(.37))
    line('M-7 6Q34 2 66 4','ffe1ae',.5,op(.69))
    line('M22 -2Q28 -5 36 -6','ffefd1',.7,op(.55))
    end()
}
for(let i=0;i<70;i++) {
    let x=rand()*384,y=rand()*53
    oval(x,y,rand()*.7,.4,pale,op(rand()*.8))
}
// A silver sky-whale and wisps drifting behind its flukes.
place(215,26,6,.93)
path('M-36 0Q-31 -11 -18 -10Q-9 -13 0 -10Q15 -6 22 -7C32 -7 36 -14 40 -18Q36 -27 44 -26L51 -25Q47 -23 45 -19Q50 -22 56 -19L60 -16Q50 -12 43 -16Q37 -3 24 -2Q19 2 15 4C0 12 -22 12 -33 6Q-39 4 -36 0','@whale')
line('M-36 0Q-31 -11 -18 -10Q-9 -13 0 -10Q15 -6 22 -7C32 -7 36 -14 40 -18Q36 -27 44 -26','e0fbff',1.1)
line('M-36 3Q-29 10 -9 8Q15 7 25 -3Q37 -6 43 -16Q51 -13 60 -16','345875',.9)
path('M-8 0Q0 6 11 3Q9 10 6 12Q-5 11 -8 0','bcd5d9')
path('M-12 2Q-9 13 1 19Q9 22 0 13L-1 5','@whale')
line('M-12 2Q-9 13 1 19Q9 22 0 13','46728a',.65)
for(let i=0;i<6;i++)line('M'+(-32+i*3)+' '+(1+i*.29)+'q5 6 15 6','527897',.45)
line('M-35 1Q-28 -1 -18 0Q-11 2 -7 -2Q-3 -4 4 -3','4c6a87',.6)
line('M-32 -3Q-19 -9 -7 -6Q5 -3 10 -4','e0fcff',.75)
oval(-18,-1,1.5,1.15,dark);oval(-18,-1,.7,.6,flame)
for(let i=0;i<15;i++)oval(-14+i*2.8,rand()*3-5,.47,.42,light,op(.8))
line('M-4 9Q5 16 19 10T45 0','dfffff',.55,op(.8))
line('M2 12Q8 18 21 13T55 -1','dfffff',.4,op(.6))
end()
// Silhouettes recede into a warm bank of steam.
for(let layer=0;layer<3;layer++) {
    let c=['707c84','515d6d','37485d'][layer]
    for(let x=0;x<395;){
        let w=5+rand()*16, h=44+layer*17+rand()*35
        rect(x,h,w,109,c)
        if(rand()>.43) path('M'+x+' '+h+'l'+w*.55+' -'+(4+rand()*18)+'L'+(x+w)+' '+h+'Z',c)
        if(rand()>.45) rect(x+w*.75,h-8,1.6,10,c)
        for(let i=2;i<w-2;i+=4)for(let j=h+3;j<134;j+=6){
            if(rand()<.34)rect(x+i,j,1.4,2.4,rand()>.5?flame:'ae957c',op(.58))
        }
        x+=w-.4
    }
}
function spire(x,y,k,c) {
    place(x,y,0,k)
    rect(-4,0,8,61,c)
    path('M-5 2L-2 -6L0 -20L2 -6L5 2Z',c)
    line('M0 -20V-24',c,.7);oval(0,-20,1,1,brass)
    line('M-4 2L0 -13L1 -7L3 0',brass,.6)
    for(let i=0;i<3;i++) {
        rect(-5,i*9+2,10,1,c);rect(-5,i*9+2,9,.44,brass)
        rect(-1,i*9+4,1.5,4,flame,op(.7))
    }
    end()
}
spire(188,58,.72,'535769');spire(199,57,.52,'535769');spire(315,66,.83,'394558')
spire(328,65,1.2,'3c485f');spire(335,68,.87,'3c485f');spire(375,54,1.43,'27394d')
// The old observatory has a copper roof and an illuminated dial.
place(280,61,-1)
rect(-13,-14,28,77,'354154')
rect(-11,-13,20,69,'57606b')
rect(8,-13,5,69,'2b3748')
path('M-14 -15L-10 -19L-7 -27L-5 -28L0 -48L5 -28L7 -27L11 -19L14 -15Z',ink)
line('M-14 -15L-9 -19L-5 -28L0 -48L2 -27L7 -18',brass,.94)
line('M-8 -17L0 -43L0 -19M3 -25L10 -16','658783',1.1)
line('M-13 -14L10 -14L14 -15M-7 -26H7M-10 -19H11',brass,1.25)
line('M0 -48V-57M-2 -54H2',dark,1);oval(0,-48,1.5,1.5,gold)
for(let x of [-12,10]) {
    for(let y=12;y<51;y+=12) {
        rect(x,y,2,11,'938067');line('M'+x+' '+y+'v11',dark,.5)
    }
}
for(let x of [-8,-3,2,7]) {
    rect(x,17,2.6,18,ink);rect(x+.4,18,1.5,15,flame,op(.74))
    line('M'+x+' 16l1.3 -2l1.3 2','b09875',.6)
}
for(let y of [-12,11,14,36,40]) {
    rect(-15,y,30,2,dark)
    rect(-15,y,29,.7,brass)
}
oval(-1,0,17,17,'@lantern',op(.8))
oval(-1,0,10,10,dark);oval(-1,0,9,9,'@dial');ring(-1,0,8,brass,.5)
for(let i=0;i<12;i++) {
    place(-1,0,30*i)
    line('M0 -7.3V-5.9',dark,.7)
    end()
}
line('M-5 -3L-1 0L3 -5',dark,1.2);oval(-1,0,.95,.95,dark)
end()
spire(266,48,.55,'273748');spire(293,45,.64,'273748')
// Haze catches at roof level. A riveted viaduct crosses the canal.
path('M158 96C189 77 204 99 232 90S295 91 314 89S362 77 386 85V120H158Z','bb9b86',op(.4))
rect(0,107,384,47,'@ground')
for(let i=0;i<220;i++){
    let x=rand()*385,y=rand()*44+110
    rect(x,y,rand()*8+.6,.55,rand()<.36?brass:'8cafbb',op(.35))
}
for(let x=127;x<390;x+=35) {
    place(x,0)
    path('M0 101H36V126H33C33 101 3 101 3 126H0Z',ink)
    line('M3 120C8 103 27 103 32 120','897966',1.6)
    for(let j=0;j<35;j+=3.5)line('M'+j+' 97v5',ink,.9)
    end()
}
line('M127 102H384M127 97H384',deep,1.6)
line('M127 103H384',brass,.65)
// Explicit highlights, silhouettes and gilded curls in the foreground.
function lamp(x,y,k) {
    place(x,y,0,k)
    oval(0,0,29,33,'@lantern')
    rect(-2,11,4,87,deep);rect(-1.5,14,.7,85,brass)
    path('M-6 -6L-5 8L0 14L5 8L6 -6L8 -7L0 -13L-8 -7Z',deep)
    path('M-4 -5L-3 7L0 10L3 7L4 -5Z',flame)
    path('M-3 -5L-2 6L0 8V-5Z',light)
    line('M0 -5V10M-7 -6H7M-5 7H4M-3 14H3M-3 18H3','7a533a',.9)
    line('M-7 -8L0 -13L7 -8M0 -13V-17',ink,1.1)
    oval(0,-17,1.2,1.2,brass)
    line('M-1 30Q-6 27 -9 21Q-11 16 -8 16Q-5 16 -6 19M1 30Q7 25 7 20T4 20',deep,1.2)
    end()
}
lamp(238,87,.54);lamp(306,85,.72);lamp(208,64,1.15)
rect(0,0,384,154,'@shade')
path('M0 147Q151 140 220 135L264 124L384 127V154H0Z',deep)
path('M212 148L272 118L337 135L305 154H223Z','8b694e')
path('M215 146L273 119L337 136L299 154H233Z','d3b88a')
for(let i=0;i<8;i++)line('M'+(239+i*4)+' '+(140-i*1.9)+'l34 9','735c48',.7,op(.73))
line('M237 142Q245 137 260 145T278 147','4c5560',.9)
// Watch chain: alternating brass links with a narrow specular edge.
for(let i=0;i<20;i++) {
    const a=i*.18
    let x=352+30*Math.sin(a),y=85+20*Math.cos(a)+i*.68
    place(x,y,75-i*10)
    oval(0,0,1.65,3.2,'none','stroke="#111d2d" stroke-width="2.5"')
    oval(0,0,1.65,3.2,'none','stroke="url(#metal)" stroke-width="1.4"')
    end()
}
place(329,123,19)
oval(0,4,35,35,deep)
ring(0,-40,6,dark,3);ring(0,-40,6,gold,1.25)
rect(-5,-38,10,7,'@metal','rx="1.8"')
for(let i=-3;i<=3;i+=1.5)rect(i,-37,.4,5,ink)
for(let [r,c] of [[34,ink],[33,'@silver'],[30,'@metal'],[28,deep],[26,'@dial']])oval(0,0,r,r,c)
ring(0,0,23,'946c44',.6);ring(0,0,18,'876b50',.42)
for(let i=0;i<60;i++){
    place(0,0,i*6)
    line('M0 -25V-'+(i%5===0?20:23.7),dark,i%5===0?1.3:.53)
    if(i%5===0) path('M-1.4 -19.6H1.4L0 -16Z',ink)
    if(i%2===0)oval(0,-29.1,.7,.7,flame)
    end()
}
ring(0,10,5.2,'795b45',.6);line('M0 10L-2 7','795b45',.65)
line('M0 0L-10 -6M1 0L6 -16',dark,1.7)
path('M-8 -7L-13 -8L-10 -4ZM4 -14L7 -19L7 -13Z',dark)
line('M-3 -3L15 11','aa4f40',.7)
oval(0,0,2.6,2.6,dark);oval(0,0,1.45,1.45,gold)
line('M-31 -9Q-25 -28 -9 -31M20 25Q25 22 29 14','fff9e5',1.4)
end()
// A few liquid silver drops on the desk.
for(let [x,y,r] of [[221,137,3.6],[227,133,1.6],[283,146,5],[290,140,1.7],[371,145,4.7],[377,142,2.2]]){
    oval(x,y+1,r*1.24,r*.8,ink,op(.64));oval(x,y,r,r*.87,'@silver')
    oval(x-r*.32,y-r*.39,r*.33,r*.19,'ffffff')
}
for(let i=0;i<1800;i++) {
    let x=rand()*384,y=rand()*154
    line('M'+x+' '+y+'l'+rand()*1.9+' -.48',rand()>.5?light:deep,.3,op(rand()*.19))
}
save('silver')
