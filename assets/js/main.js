
(function(){
  var d=document.querySelector('[data-drawer]'),b=document.querySelector('[data-burger]');
  function lock(on){document.documentElement.style.overflow=on?'hidden':'';document.body.classList.toggle('is-locked',on);}
  function close(){if(!d)return;d.classList.remove('is-open');if(b)b.setAttribute('aria-expanded','false');lock(false);}
  if(b&&d){b.addEventListener('click',function(){var open=d.classList.toggle('is-open');b.setAttribute('aria-expanded',open?'true':'false');lock(open);});
    d.addEventListener('click',function(e){if(e.target===d)close();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});}

  /* погрузка паллет в жёсткий кузов 4,5 x 1,7 x 1,8 м */
  var box=document.getElementById('load'); if(!box) return;
  var BW=4.5, BL=1.7, BH=1.8, MAXW=2000;
  var TYPES={'eur':{w:1.2,l:0.8,n:'EUR 1200×800'},'fin':{w:1.2,l:1.0,n:'FIN 1200×1000'},'half':{w:0.8,l:0.6,n:'полпаллета 800×600'}};
  var st={t:'eur',count:6,h:1.2,weight:900};

  function plural(n,a){var m=n%100,k=n%10;if(m>10&&m<20)return a[2];if(k===1)return a[0];if(k>=2&&k<=4)return a[1];return a[2];}
  function perLayer(t){
    var a=Math.floor(BW/t.w)*Math.floor(BL/t.l), c=Math.floor(BW/t.l)*Math.floor(BL/t.w);
    return Math.max(a,c);
  }
  function layout(t){
    var a={cols:Math.floor(BW/t.w),rows:Math.floor(BL/t.l),w:t.w,l:t.l};
    var c={cols:Math.floor(BW/t.l),rows:Math.floor(BL/t.w),w:t.l,l:t.w};
    return (c.cols*c.rows>a.cols*a.rows)?c:a;
  }
  function draw(){
    var t=TYPES[st.t], pl=perLayer(t), lay=Math.max(1,Math.floor(BH/st.h));
    var cap=pl*lay, volPal=0;
    var byPlace=Math.ceil(st.count/cap), byWeight=Math.ceil(st.weight/MAXW);
    var trips=Math.max(1,byPlace,byWeight);
    var fillPlace=Math.round(st.count/cap*100), fillWeight=Math.round(st.weight/MAXW*100);
    var lim=fillWeight>fillPlace?'вес':'место';

    document.getElementById('p-type').textContent=t.n;
    document.getElementById('p-cap').textContent=cap+' паллет';
    document.getElementById('p-layer').textContent=pl+' в ряд · '+lay+' '+plural(lay,['ярус','яруса','ярусов']);
    var fillAll=Math.max(fillPlace,fillWeight);
    document.getElementById('p-fill').textContent=(fillAll>100?'100 % +':fillAll+' %');
    document.getElementById('p-trips').textContent=trips===1?'один рейс':(trips+' '+plural(trips,['рейс','рейса','рейсов']));

    var v=document.getElementById('p-verdict'), n=document.getElementById('p-note');
    if(trips===1){
      v.textContent='Влезает в один рейс. Ограничивает '+(lim==='вес'?'вес: '+st.weight+' кг из '+MAXW+' кг':'место: '+st.count+' из '+cap+' паллет');
      v.removeAttribute('data-bad');
      n.textContent='Остаётся место: '+(cap-st.count)+' паллет и '+(MAXW-st.weight)+' кг до предела.';
    }else{
      v.setAttribute('data-bad','1');
      v.textContent='В один рейс не входит: нужно '+trips+' '+plural(trips,['рейс','рейса','рейсов'])+'. Ограничивает '+(byWeight>=byPlace?'вес':'место');
      n.textContent='Можно разбить партию: '+(byPlace>1?'по '+cap+' паллет в рейс':'по весу до '+MAXW+' кг в рейс')+'. Скажем, как выгоднее, по телефону.';
    }

    /* схема пола кузова */
    var pad=22, W=460, H=200, s=Math.min((W-pad*2)/BW,(H-pad*2)/BL);
    var cw=BW*s, ch=BL*s, x0=(W-cw)/2, y0=(H-ch)/2;
    var L=layout(t), g='';
    g+='<rect x="'+x0.toFixed(1)+'" y="'+y0.toFixed(1)+'" width="'+cw.toFixed(1)+'" height="'+ch.toFixed(1)+'" rx="8" fill="#FFF1F6" stroke="#E23C8E" stroke-width="2"/>';
    var i=0;
    for(var r=0;r<L.rows;r++){
      for(var c=0;c<L.cols;c++){
        var px=x0+c*L.w*s, py=y0+r*L.l*s, pw=L.w*s-3, ph=L.l*s-3;
        var used=i<pl;
        var full=used&&i<Math.min(pl,st.count);
        g+='<rect x="'+(px+1.5).toFixed(1)+'" y="'+(py+1.5).toFixed(1)+'" width="'+pw.toFixed(1)+'" height="'+ph.toFixed(1)+'" rx="4" fill="'+(full?'#1F3A93':(used?'#E9DCE6':'#FFF7F9'))+'" stroke="'+(used?'#1F3A93':'#D9C6D2')+'" stroke-width="1.2"'+(full?'':' stroke-dasharray="4 3"')+'/>';
        i++;
      }
    }
    g+='<text x="'+(x0+cw/2).toFixed(1)+'" y="'+(y0+ch+16).toFixed(1)+'" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="11" fill="#6C5B6E">4,5 м · борт 1,7 м</text>';
    document.getElementById('p-plan').innerHTML=g;
  }
  box.addEventListener('click',function(e){
    var btn=e.target.closest('button'); if(!btn)return;
    var t=btn.getAttribute('data-pal');
    if(t){st.t=t;box.querySelectorAll('[data-pal]').forEach(function(x){x.setAttribute('aria-pressed',x===btn?'true':'false');});draw();}
  });
  var cnt=document.getElementById('p-count'), wgt=document.getElementById('p-weight'), hgt=document.getElementById('p-h');
  function sync(){
    st.count=+cnt.value; st.weight=+wgt.value; st.h=+hgt.value;
    document.getElementById('p-count-v').textContent=st.count+' шт.';
    document.getElementById('p-weight-v').textContent=st.weight+' кг';
    document.getElementById('p-h-v').textContent=String(st.h).replace('.',',')+' м';
    draw();
  }
  [cnt,wgt,hgt].forEach(function(el){el.addEventListener('input',sync);});
  sync();
})();
