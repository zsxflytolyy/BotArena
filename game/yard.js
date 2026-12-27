'use strict';
// Orthographic projection of a small freight terminal. x is truck length, y is depth, z is height.
function yard(canvas, side, count) {
  const c=canvas.getContext('2d');
  const cargo=side===2, mirror=side===1;
  const paint=side===0?['#4b83ff','#1d55d4','#13398f']:['#ff9565','#e45625','#ad3212'];
  const metal=['#fbfcff','#d6dfeb','#9baabd'], dark=['#48586b','#253448','#101f34'];
  const wood=['#f7be6e','#df9148','#a85a2e'];
  const scale=cargo?1.20:.94;
  c.setTransform(2,0,0,2,0,0);
  c.clearRect(0,0,360,150);
  c.translate(180,cargo?109:117);
  c.scale(mirror?-scale:scale,scale);
  const pt=([x,y,z])=>[x*.93+y*.66,x*.16-y*.35-z];
  function poly(color,...pts){
    c.beginPath();
    pts.map(pt).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.closePath();c.fillStyle=color;c.fill();
  }
  function block(x,y,z,w,d,h,p) {
    const b=x+w,e=y+d,t=z+h;
    poly(p[1],[x,y,z],[b,y,z],[b,y,t],[x,y,t]);
    poly(p[2],[b,y,z],[b,e,z],[b,e,t],[b,y,t]);
    poly(p[0],[x,y,t],[b,y,t],[b,e,t],[x,e,t]);
  }
  function stripe(x,y,z,w,d,h,color){block(x,y,z,w,d,h,[color,color,color])}
  function wheel(x,y){
    for(const [r,col,offset] of [[16,'#152031',5],[15,'#253140',0],[10,'#101925',0],[8,'#becbd6',0],[5,'#596777',0],[2,'#dce5ef',0]]){
      const [u,v]=pt([x,y+offset,16]);
      c.beginPath();c.ellipse(u,v,r*.93,r,.18,0,Math.PI*2);c.fillStyle=col;c.fill();
    }
  }
  const road=cargo?'#455666':'#8797a52e';
  for(let i=-4;i<5;i++) stripe(i*39,-39,0,20,1.6,.1,road);
  for(let i=-4;i<5;i++) stripe(i*39,47,0,20,1.6,.1,road);
  if(cargo){
    poly('#0b1522',[-77,-27,0],[66,-27,0],[77,24,0],[-67,24,0]);
    for(let x=-61;x<=50;x+=25)block(x,-23,1,9,48,6,wood);
    for(let y=-24;y<24;y+=10)block(-61,y,7,121,8,3,wood);
    for(let i=0;i<count;i++){
      const x=(i%3-Math.min(count,3)/2)*39+1,y=-18,z=10+Math.floor(i/3)*35;
      block(x,y,z,37,36,34,wood);
      stripe(x+15,y-.3,z,6,36.4,34.4,'#ffc980');
      stripe(x+3,y-.8,z+6,10,1,7,'#fff0d4');
      for(let j=0;j<4;j++)stripe(x+4+j*2,y-1,z+7,.9,1,4,'#46352a');
      for(let j=0;j<2;j++)stripe(x+25+j*4,y-1,z+22,1.8,1,6,'#764223');
    }
    return;
  }
  poly('#23364e25',[-146,-20,0],[101,-23,0],[127,28,0],[-116,32,0]);
  block(-124,-18,15,227,42,10,dark);
  block(-126,-20,25,158,45,60,paint);
  for(let i=0;i<26;i++)stripe(-123+i*6,-21,28,1,1,54,'#ffffff29');
  stripe(-127,-21,25,160,2,3,'#c6d2df');
  stripe(-126,-21,82,158,2,2,'#f8fbff');
  for(let i=0;i<3;i++)poly('#ffffff',[-92+i*17,-22,40],[-81+i*17,-22,40],[-67+i*17,-22,70],[-78+i*17,-22,70]);
  for(let i=0;i<5;i++)stripe(-120+i*31,-22,25,11,1,2,'#ffca3e');
  block(38,-19,23,54,43,47,metal);
  block(40,-20,65,49,45,9,paint);
  block(47,-20,43,45,45,20,dark);
  stripe(70,-21,43,3,1,21,'#e7edf1');
  poly('#69879d',[51,-21,60],[68,-21,60],[58,-21,45],[51,-21,45]);
  block(38,-21,26,55,47,16,paint);
  stripe(48,-22,35,8,1,2,'#172538');
  block(90,-18,25,5,42,12,dark);
  for(let i=0;i<4;i++)stripe(95,-9,26+i*3,1,24,1,'#8b9ca9');
  for(let j of [-17,17])stripe(95,j,29,2,6,5,'#fff5b2');
  block(91,-21,17,7,48,7,metal);
  block(82,-26,47,6,5,9,dark);
  block(-24,-19,11,41,10,12,metal);
  for(let x of [-101,-66,20,72])wheel(x,-21);
}
