/** A tiny SVG writer. Effects are baked once, never applied by the desktop host. */
import {mkdirSync,writeFileSync} from 'node:fs'
export function studio() {
    let defs='',content=''
    const add=s=>content+=s
    const define=s=>defs+=s
    const color=c=>c[0]==='@'?'url(#'+c.slice(1)+')':c==='none'?'none':'#'+c
    function gradient(id,colors,args='',linear=false) {
        const tag=linear?'linearGradient':'radialGradient'
        define('<'+tag+' id="'+id+'" '+args+'>'+colors.map((c,i)=>{
            let [val,stop=i/(colors.length-1),opacity=1]=c.split(':')
            return '<stop stop-color="#'+val+'" offset="'+stop+'" stop-opacity="'+opacity+'"/>'
        }).join('')+'</'+tag+'>')
    }
    function oval(x,y,a,b,fill,more=''){
        add('<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+color(fill)+'" '+more+'/>')
    }
    function rect(x,y,w,h,fill,more='') {
        add('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+color(fill)+'" '+more+'/>')
    }
    function path(d,fill,more='') {add('<path d="'+d+'" fill="'+color(fill)+'" '+more+'/>')}
    function line(d,ink,width=1,more='') {
        path(d,'none','stroke="'+color(ink)+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round" '+more)
    }
    const group=flags=>add('<g '+flags+'>'),end=()=>add('</g>')
    const place=(x,y,angle=0,scale=1,more='')=>group('transform="translate('+x+' '+y+') rotate('+angle+') scale('+scale+')" '+more)
    function save(name){
        mkdirSync('build/art',{recursive:true})
        writeFileSync('build/art/'+name+'.svg','<svg xmlns="http://www.w3.org/2000/svg" width="768" height="308" viewBox="0 0 384 154"><defs>'+defs+'</defs>'+content+'</svg>\n')
    }
    return {add,define,color,gradient,oval,rect,path,line,group,end,place,save}
}
