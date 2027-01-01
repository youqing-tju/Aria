/** A small pixel pen for the original artwork. Run with Node 22.2 or newer. */
import {deflateSync, crc32} from 'node:zlib'
import {writeFileSync} from 'node:fs'

export function random(seed) {
    return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
}
export function mix(a,b,n) {
    const v = Math.max(0,Math.min(1,n))
    const ch = k => Math.round(((a >> k) & 255)*(1-v)+((b >> k) & 255)*v)
    return (ch(16)<<16) | (ch(8)<<8) | ch(0)
}
function chunk(name, data) {
    const tag = Buffer.from(name), n = Buffer.alloc(4), sum = Buffer.alloc(4)
    n.writeUInt32BE(data.length)
    sum.writeUInt32BE(crc32(Buffer.concat([tag,data])))
    return Buffer.concat([n,tag,data,sum])
}
export class Pen {
    constructor(w,h) {
        this.w=w; this.h=h
        this.rgba=Buffer.alloc(w*h*4)
    }
    dot(x,y,color) {
        x=Math.round(x); y=Math.round(y)
        if(x<0 || y<0 || x>=this.w || y>=this.h) return
        const i=(y*this.w+x)*4
        this.rgba[i]=color>>16
        this.rgba[i+1]=color>>8
        this.rgba[i+2]=color
        this.rgba[i+3]=255
    }
    box(x,y,w,h,color) {
        x=Math.round(x); y=Math.round(y)
        for(let j=y;j<y+h;++j) for(let i=x;i<x+w;++i) this.dot(i,j,color)
    }
    line(x,y,x2,y2,c,w=1) {
        const steps=Math.ceil(Math.max(Math.abs(x2-x),Math.abs(y2-y),1))
        for(let i=0;i<=steps;i++) this.box(x+(x2-x)*i/steps,y+(y2-y)*i/steps,w,w,c)
    }
    path(pts,c,w=1) {
        for(let i=2;i<pts.length;i+=2) this.line(pts[i-2],pts[i-1],pts[i],pts[i+1],c,w)
    }
    oval(x,y,rx,ry,c) {
        for(let j=-ry;j<=ry;j++) {
            let k=Math.floor(rx*Math.sqrt(1-j*j/(ry*ry)))
            this.box(x-k,y+j,k*2+1,1,c)
        }
    }
    poly(pts,c) {
        let top=Infinity,bottom=-Infinity
        for(let i=1;i<pts.length;i+=2){top=Math.min(top,pts[i]);bottom=Math.max(bottom,pts[i])}
        for(let y=top;y<=bottom;++y) {
            const xs=[]
            for(let j=pts.length-2,i=0;i<pts.length;j=i,i+=2) {
                if((pts[i+1]>y)!=(pts[j+1]>y)) xs.push(pts[i]+(y-pts[i+1])*(pts[j]-pts[i])/(pts[j+1]-pts[i+1]))
            }
            xs.sort((a,b)=>a-b)
            for(let i=0;i+1<xs.length;i+=2) this.line(Math.ceil(xs[i]),y,Math.floor(xs[i+1]),y,c)
        }
        this.path([...pts,pts[0],pts[1]],c)
    }
    arc(x,y,rx,ry,tilt,from,to,c,w=1) {
        let count=Math.ceil(Math.max(rx,ry)*(to-from)*1.6)
        for(let i=0;i<=count;i++) {
            let t=from+(to-from)*i/count
            let u=rx*Math.cos(t),v=ry*Math.sin(t)
            this.box(x+u*Math.cos(tilt)-v*Math.sin(tilt),y+u*Math.sin(tilt)+v*Math.cos(tilt),w,w,c)
        }
    }
    star(x,y,c,size=2) {
        this.box(x-size,y,size*2+1,1,c)
        this.box(x,y-size,1,size*2+1,c)
        if(size>=3) this.box(x-1,y-1,3,3,c)
    }
    outline(c) {
        const edge=[]
        for(let y=0;y<this.h;++y) for(let x=0;x<this.w;++x) {
            let i=(y*this.w+x)*4+3
            if(this.rgba[i]) continue
            if(this.rgba[i+4] || this.rgba[i-4] || this.rgba[i+this.w*4] || this.rgba[i-this.w*4]) edge.push([x,y])
        }
        for(let [x,y] of edge) this.dot(x,y,c)
    }
    png() {
        const header=Buffer.alloc(13)
        header.writeUInt32BE(this.w,0); header.writeUInt32BE(this.h,4)
        header[8]=8;header[9]=6
        const pixels=Buffer.alloc(this.h*(1+this.w*4))
        for(let y=0;y<this.h;y++) this.rgba.copy(pixels,y*(1+this.w*4)+1,y*this.w*4,(y+1)*this.w*4)
        return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),
            chunk('IDAT',deflateSync(pixels,{level:9})),chunk('IEND',Buffer.alloc(0))])
    }
    write(name) {writeFileSync(name,this.png())}
}
export function appIcon() {
    const sizes=[16,24,32,48,64]
    const dir=Buffer.alloc(6+16*sizes.length)
    dir.writeUInt16LE(1,2)
    dir.writeUInt16LE(sizes.length,4)
    let offset=dir.length
    const images=sizes.map((n,i)=>{
        const ctx=new Pen(n,n),s=n/16
        const rect=(x,y,w,h,c)=>ctx.box(x*s,y*s,w*s,h*s,c)
        rect(2,0,12,16,0x153d46);rect(0,2,16,12,0x153d46)
        rect(2,1,12,14,0x1c8880);rect(1,2,14,12,0x1c8880)
        rect(2,1,12,1,0x50c4b0);rect(1,2,1,12,0x50c4b0)
        ctx.arc(7*s,8*s,7*s,3*s,-.55,0,Math.PI*2,0xb4f5d5)
        rect(7,3,2,10,0xffedaf)
        rect(3,7,10,2,0xffedaf);rect(6,6,4,4,0xffc956);rect(7,7,2,2,0xfffcdd)
        rect(12,2,2,2,0xffe288)
        const bytes=ctx.png(),start=6+i*16
        dir[start]=dir[start+1]=n
        dir.writeUInt16LE(1,start+4);dir.writeUInt16LE(32,start+6)
        dir.writeUInt32LE(bytes.length,start+8);dir.writeUInt32LE(offset,start+12)
        offset+=bytes.length
        return bytes
    })
    writeFileSync('assets/aria.ico',Buffer.concat([dir,...images]))
}
