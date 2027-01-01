/** Lumen, Pip, Sorrel and Nova. Each miniature fits on a 48 by 48 grid. */
import {Pen} from './pixels.mjs'
const line=0x233047, night=0x2c4263, sea=0x197682, mint=0x67e7d0, sun=0xf4b53f
const white=0xfff9d8, shade=0xc8b892, snow=0xfffef4, brass=0xb57034, teal=0x244f63

function finish(p,n) {
    p.outline(line)
    p.star(5,26,white,2)
    p.dot(5,26,sun)
    p.star(43,12,white,1)
    p.write('assets/friend'+n+'.png')
}
function twin(p,draw) {
    for (const s of [1,-1]) {
        const x=n=>s===1?n:47-n
        const poly=(pts,c)=>p.poly(pts.map((n,i)=>i%2?n:x(n)),c)
        draw(x,poly,s)
    }
}
function eye(p,x,y,c=sea) {
    p.oval(x,y,2,3,line)
    p.box(x-1,y,3,3,c)
    p.box(x-1,y-2,2,2,snow)
    p.dot(x+1,y+2,mint)
}
function lumen() {
    const p=new Pen(48,48)
    p.arc(24,6,11,3,-.11,0,Math.PI*2,brass,2)
    p.arc(24,6,11,3,-.11,0,Math.PI*2,0xffdb66)
    p.star(32,4,white,2)
    twin(p,(x,poly)=>{
        poly([12,24,3,17,2,10,6,11,13,16],shade)
        poly([11,20,4,15,3,11,7,13,11,16],snow)
        poly([2,18,5,18,13,22,11,25,5,22],white)
        poly([3,33,10,29,13,30,14,35,5,37],shade)
        poly([4,33,11,30,11,33,4,35],snow)
        p.oval(x(10),32,2,2,sun)
        p.dot(x(10),32,snow)
    })
    p.oval(23,34,10,7,night)
    p.oval(23,34,9,6,sea)
    p.oval(23,32,8,6,shade)
    p.oval(23,32,8,5,white)
    p.poly([18,39,29,39,24,44],teal)
    p.poly([21,40,26,40,24,43],mint)
    p.oval(23,32,4,4,brass)
    p.oval(23,32,3,3,sun)
    p.star(23,32,snow,2)
    p.oval(23,20,14,10,shade)
    p.box(10,17,28,8,shade)
    p.oval(23,19,14,10,white)
    p.box(10,16,28,8,white)
    p.oval(23,18,11,8,snow)
    p.oval(23,21,12,7,teal)
    p.box(11,19,25,5,teal)
    p.oval(23,21,11,6,night)
    p.box(14,19,18,4,line)
    for(const x of [17,28]) {
        p.box(x,18,3,6,mint)
        p.box(x,18,3,2,snow)
        p.box(x+1,24,1,1,mint)
        p.box(x-2,25,3,1,0xf39781)
    }
    p.box(22,23,3,1,mint)
    for(const x of [8,36]) {
        p.box(x,19,3,6,brass)
        p.box(x,19,3,4,sun)
        p.box(x,19,2,2,white)
    }
    p.poly([20,12,23,9,26,12,23,15],sun)
    p.star(23,12,snow,1)
    finish(p,1)
}
function pip() {
    const p=new Pen(48,48), orange=0xf28336, rust=0xb95339, honey=0xffb749
    p.oval(34,35,9,6,rust)
    p.oval(37,32,6,6,orange)
    p.poly([35,29,42,23,43,32,40,34],white)
    for(const x of [19,28]) p.oval(x,42,3,2,night)
    p.poly([17,25,30,25,34,40,13,40],night)
    p.poly([18,26,28,26,31,38,16,38],sea)
    p.box(22,30,3,9,white)
    p.box(18,35,11,1,sun)
    twin(p,(x,poly)=>{
        poly([10,18,8,6,10,4,20,12],rust)
        poly([11,17,10,6,19,13],honey)
        poly([12,16,12,10,16,14],night)
    })
    p.oval(23,20,15,10,rust)
    p.oval(23,19,14,10,orange)
    p.oval(22,15,10,5,honey)
    twin(p,(x,poly)=>{
        poly([9,18,5,21,10,22,7,24,15,27,20,28],orange)
        poly([8,22,12,23,16,21,21,21,23,27,16,28,10,25],white)
    })
    p.oval(23,25,8,4,white)
    for(const x of [16,30]) eye(p,x,21)
    p.box(22,23,3,2,line); p.dot(23,25,line)
    p.path([21,26,22,27,23,26,24,27,25,26],brass)
    p.poly([15,12,11,8,25,5,36,8,30,12],night)
    p.path([14,9,24,7,31,8],teal)
    p.box(14,11,17,2,sea)
    p.star(24,10,sun,2)
    p.box(33,8,1,8,sun);p.box(32,14,3,3,sun)
    p.poly([12,29,23,31,34,28,32,35,24,37,13,35],brass)
    p.poly([13,29,23,31,33,29,32,34,23,36,14,34],white)
    p.line(23,31,23,35,shade)
    for(const x of [14,32]) p.oval(x,34,2,2,orange)
    finish(p,2)
}
function sorrel(){
    const p=new Pen(48,48), plume=0x625586, lilac=0xa4a1db
    for(const x of [18,29]) p.oval(x,41,3,2,sun)
    p.oval(23,28,14,13,plume)
    p.oval(23,32,9,8,shade)
    p.oval(23,31,8,8,white)
    for(const x of [18,23,28]) {
        p.path([x-1,35,x,36,x+1,35],brass)
        p.path([x-1,32,x,33,x+1,32],shade)
    }
    twin(p,(x,poly)=>{
        poly([11,24,8,17,7,9,19,14,23,15],plume)
        poly([10,12,17,15,14,17],lilac)
        poly([12,24,7,28,5,35,13,32,12,35,17,33],plume)
        poly([8,29,13,25,13,29,7,32],lilac)
    })
    p.oval(23,20,15,10,plume)
    p.oval(23,17,12,6,lilac)
    p.poly([15,25,31,25,37,37,32,36,28,30,14,29],sea)
    p.line(14,29,30,29,mint)
    for(const x of [16,30]) {
        p.oval(x,21,7,7,line)
        p.oval(x,21,7,6,sun)
        p.oval(x,21,6,5,white)
        eye(p,x,21,0x8c5646)
        p.box(x-4,17,4,1,snow)
    }
    p.poly([21,23,25,23,23,26],brass)
    p.line(22,23,24,23,sun)
    p.arc(23,9,11,4,.24,0,Math.PI*2,sun)
    p.oval(23,8,5,5,sea);p.oval(22,7,4,4,mint)
    p.path([18,8,23,9,28,9],white)
    p.dot(20,6,snow); p.star(35,7,white,2)
    finish(p,3)
}
function nova(){
    const p=new Pen(48,48), rose=0xeb8c84
    for(const x of [17,29]) {
        p.oval(x,41,4,3,shade);p.oval(x,40,4,2,white)
        p.box(x-2,40,1,2,brass)
    }
    p.oval(23,34,10,8,night);p.oval(23,34,8,7,teal)
    p.line(23,32,23,40,sun)
    p.poly([32,31,43,27,40,31,44,34,32,35],rose)
    for(const [x,y] of [[14,11],[30,10]]) {
        p.oval(x,y,4,8,shade); p.oval(x,y,3,8,snow)
        p.oval(x,y+1,2,6,rose)
    }
    p.oval(23,22,15,11,shade);p.oval(23,21,15,11,white)
    p.oval(23,24,13,7,snow)
    p.box(9,15,29,3,night)
    for(const x of [16,30]) {
        eye(p,x,23,night)
        p.oval(x,15,6,4,brass);p.oval(x,15,5,4,sun)
        p.oval(x,15,4,3,teal);p.oval(x,14,3,2,sea)
        p.line(x-2,15,x,13,mint);p.dot(x+1,15,snow)
        p.box(x-1,27,3,1,rose)
        p.oval(x,34,3,3,white)
    }
    p.box(22,25,3,1,rose)
    p.path([21,27,22,28,23,27,24,28,25,27],brass)
    p.box(14,30,19,3,rose);p.star(23,32,sun,2)
    finish(p,4)
}
lumen(); pip(); sorrel(); nova()
