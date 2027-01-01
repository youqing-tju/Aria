/** A tabletop scene with a mint kitten, a tiny clay bird and a daisy. */
import {studio} from './illustration.mjs'
import {random} from './pixels.mjs'
const {define,gradient,oval,rect,path,line,group,end,place,save}=studio()
const rand=random(23), cream='fff8d8', cocoa='573844'
gradient('peach',['fff4d8','ffd8bf','ffc5bd'],'cx=".29" cy=".22" r=".87"')
gradient('table',['fb967f','ffb699','ffc9b6'],'x2="0" y2="1"',true)
for(const [id,swatches] of Object.entries({
    mint:['f5ffe6','aeecd2','72d6bc','52b6a6','418e84','6bbda4'],
    milk:['ffffff','fffae0','fff2cd','ffd89c','d99572','ffc69b'],
    lemon:['fffbc5','ffdf61','ffbb32','ff9227','d66229','ff9a47'],
    berry:['ffedde','ffb5ae','ff8178','ef6055','ba3e45','f37c7d'],
    jelly:['fbedff','e6c1ff','cea0ef','bb7ed9','9567ac','b693d4'],
    leaf:['f7ffc5','c9ed80','93ce60','67ad52','4b8041','8dbe65'],
    ink:['976969','70444a','58343e','492733','37222c','754855']
})) gradient(id,swatches.map((c,i)=>c+':'+[0,.26,.55,.76,.91,1][i]),'cx=".33" cy=".22" r=".83"')
for(let n of [1,2,4,7]) define('<filter id="s'+n+'" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="'+n+'"/></filter>')
function shadow(x,y,w,h,blur=2,amount=.32) {
    oval(x,y,w,h,'a4494c','filter="url(#s'+blur+')" opacity="'+amount+'"')
}
function bead(x,y,r,c,tilt=0) {
    place(x,y,tilt)
    shadow(1,r*.65,r*.92,r*.6,2,.27)
    oval(0,0,r,r,'@'+c)
    oval(-.34*r,-.5*r,r*.23,r*.12,'ffffff','opacity=".54" transform="rotate(-23)"')
    end()
}
rect(0,0,384,154,'@peach')
path('M140 150Q175 106 258 108C324 110 348 80 388 95V160H136Z','@table')
// Puffy horizon and small loose confetti.
function cloud(x,y,scale) {
    place(x,y,0,scale)
    shadow(3,6,29,8,4,.2)
    path('M-21 4C-34 4 -34 -12 -22 -12Q-16 -12 -15 -15C-6 -33 14 -29 15 -13C33 -19 37 3 23 4Z','@milk')
    line('M-10 -19Q-4 -25 3 -23','ffffff',2.8,'opacity=".8"')
    end()
}
cloud(183,32,.59);cloud(366,79,.81)
for(let [x,y,a,c] of [[8,72,-20,'milk'],[150,44,22,'berry'],[134,12,-40,'milk'],[17,6,14,'lemon'],[200,7,40,'jelly'],[373,102,40,'lemon'],[168,108,35,'milk']]) {
    place(x,y,a)
    shadow(1,2,2,5,1,.13)
    rect(-2,-5,4,10,'@'+c,'rx="2"')
    end()
}
function flower(x,y,scale,turn) {
    place(x,y,turn,scale)
    shadow(2,3,18,19,4,.3)
    for(let i=0;i<7;i++) {
        place(0,0,i*360/7)
        oval(0,-11,5.4,9.2,'@milk')
        end()
    }
    bead(0,0,8,'lemon')
    end()
}
function heart(x,y,scale,turn) {
    place(x,y,turn,scale)
    shadow(2,5,12,10,4,.21)
    path('M0 13C-5 13 -21 -4 -12 -11C-6 -16 -1 -11 0 -9C7 -18 19 -11 14 -1Q5 13 0 13','@berry')
    line('M-10 -7Q-8 -10 -5 -9','ffeadd',2.8,'opacity=".75"')
    end()
}
heart(210,46,.71,-16);heart(344,57,.48,11)
flower(356,113,1.26,16)
bead(175,50,5,'lemon');bead(156,26,3.6,'mint');bead(310,47,4,'jelly')
bead(373,136,9,'jelly');bead(197,138,12,'milk')
// A mint kitten. Each lobe casts a soft local occlusion shadow.
shadow(271,139,59,9,7,.33)
shadow(273,140,46,6,2,.32)
place(267,86,5)
line('M20 43C59 62 68 15 50 20Q41 22 43 29','5b9c90',13)
line('M20 41C59 60 68 13 50 18Q41 20 43 27','8fd7be',12)
line('M46 41Q59 38 57 24','bdebc9',3)
oval(4,29,31,29,'@mint')
oval(4,35,19,18,'@milk')
for(let x of [-20,25]) {
    shadow(x,52,13,6,2,.22)
    oval(x,47,13,10,'@mint')
    for(let j of [-1,1]) line('M'+(x+j*3)+' 49l-1 3','3e948b',1,'opacity=".5"')
}
shadow(2,12,31,10,4,.44)
for(let x of [-23,22]) {
    place(x,-29,x<0?-18:18)
    path('M-13 15Q-13 -13 -4 -17C4 -24 13 0 15 10Z','@mint')
    path('M-8 5Q-8 -14 -4 -12Q0 -14 6 3Z','@berry')
    line('M-9 -8Q-7 -14 -4 -15','e8ffdf',2.1)
    end()
}
oval(0,-6,42,32,'@mint')
path('M-35 -16Q-29 -30 -15 -31','none','stroke="#fffde5" stroke-width="2.6" stroke-linecap="round" opacity=".5"')
for(let i=-1;i<=1;i++){
    place(i*7,-31,i*13)
    rect(-2,-4,4,10,'64bbaa','rx="2" opacity=".59"')
    end()
}
oval(0,5,17,13,'@milk')
for(let x of [-16,16]) {
    shadow(x,-6,4,6,1,.19)
    oval(x,-7,4,5.5,'@ink')
    oval(x-1,-9,1.4,1.7,'ffffff')
    oval(x*1.41,3,6.7,3.7,'@berry','opacity=".78"')
}
line('M-7 5Q-3 10 0 4Q3 10 7 5',cocoa,2.1)
line('M0 2V4',cocoa,1.8)
path('M-4 0Q-3 -3 0 -2Q4 -3 4 0Q0 7 -4 0','@ink')
for(const dir of [1,-1]) {
    for(let j of [0,5]) line('M'+(dir*30)+' '+(j+2)+'l'+dir*9+' '+(j-3),'4e968a',1.25)
}
place(-1,30,-11)
shadow(1,4,21,17,4,.38)
path('M-4 -16Q0 -23 5 -16L9 -10L17 -8Q23 -6 19 0L13 6L13 15Q11 21 5 17L0 14L-8 17Q-15 20 -14 12L-13 6L-19 0Q-23 -7 -15 -9L-9 -10Z','@lemon')
line('M-15 -5L-6 -7L-2 -14','fff8ad',2.5)
oval(-4,0,1.4,2.1,cocoa);oval(4,0,1.4,2.1,cocoa)
line('M-2 3Q0 6 2 3',cocoa,1.15)
end()
for(let x of [-19,17]) {
    place(x,26,x<0?33:-33)
    shadow(3,4,12,8,2,.36)
    oval(0,0,13,8.5,'@mint')
    line('M-7 -4Q-3 -7 2 -6','e7ffda',1.7)
    end()
}
end()
// The little desk bird and front flower.
place(218,119,-7)
shadow(0,17,17,4,2,.29)
oval(0,0,17,17,'@lemon')
oval(5,-4,2,2.7,'@ink');oval(5,-5,.75,.75,'ffffff')
oval(13,0,5,3,'@berry')
oval(-8,5,8,5,'@lemon');oval(-1,1,3,1.5,'ffa278')
line('M-5 -14Q-11 -23 -4 -21Q-2 -20 -1 -15','ffa84d',3)
end()
flower(323,133,.91,26)
bead(337,136,5,'berry')
flower(225,9,.43,12)
// Barely visible flecks suggest the material rather than a glossy screen.
for(let i=0;i<1700;i++) {
    const x=rand()*384,y=rand()*154
    oval(x,y,rand()*.44,.3,rand()>.5?'793542':'ffffff','opacity=".09"')
}
save('clay')
