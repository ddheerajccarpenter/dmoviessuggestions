"use client";
import {useState} from 'react';
export function Probe(){
 const [status,setStatus]=useState('Run scroll');
 return <button style={{position:'fixed',top:'10%',right:6,zIndex:58,fontSize:12,background:'#eee',color:'#111',padding:4}} onClick={()=>{
 setStatus('Testing…');window.scrollTo({top:0,behavior:"instant"});const spans:number[]=[];let last=0;let start=0;const travel=Math.max(0,document.documentElement.scrollHeight-innerHeight);
 function tick(now:number){
 if(!last){start=now;}else{spans.push(now-last);}
 last=now;
 if(now-start<2400){window.scrollTo({top:travel*(1-Math.abs((now-start)/1200-1)),behavior:"instant"});requestAnimationFrame(tick);return}
 const a=spans.sort((x,y)=>x-y);const canvases=Array.from(document.querySelectorAll('canvas'));
 setStatus(JSON.stringify({n:a.length,p50:a[Math.floor(.5*a.length)],p95:a[Math.floor(.95*a.length)],max:a.at(-1),long:a.filter(n=>n>50).length,canvas:canvases.length,pixels:canvases.reduce((sum,c)=>sum+c.width*c.height,0),dpr:devicePixelRatio}))
 } requestAnimationFrame(tick);
 }}>{status}</button>
}
