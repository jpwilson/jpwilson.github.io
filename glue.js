/* Attachments: how each home ball is held to its spot on the string.
   step() runs once per frame on the home view and may write the draw-only offsets sk[j] (model space, same indexing as str; values not rewritten decay by .86 a frame).
   draw(b,ax,ay,ink,al) replaces the tether for bead b: (ax,ay) is its raw anchor on screen, b.s/b.r the ball, al the string's fade. */
(()=>{const X=window.JPX=window.JPX||{fx:{},glue:{},ant:{},shapes:[],looks:{}},G=X.glue;
G.step=()=>{};
// today's tether: a thin ink line, only once the ball has moved off its spot
G.draw=(b,ax,ay,ink,al)=>{const x=b.s[0],y=b.s[1];if(Math.hypot(ax-x,ay-y)<=3)return;
  ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(x,y);ctx.strokeStyle=rgba(ink,.55*al);ctx.lineWidth=1.2;ctx.stroke()};
})();
