'use strict';
/* Cena 3D da fábrica (Three.js via CDN). Se o CDN falhar, o jogo segue sem 3D. */
window.Cena3D=(function(){
 const caixa=document.getElementById('cena3d');
 if(!caixa||typeof THREE==='undefined'){if(caixa)caixa.style.display='none';return{sincronizar(){},clique(){}};}
 let renderer;
 try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}
 catch(e){caixa.style.display='none';return{sincronizar(){},clique(){}};}
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));
 caixa.appendChild(renderer.domElement);

 const cena=new THREE.Scene();
 cena.fog=new THREE.Fog(0x0b0714,18,34);
 const camera=new THREE.PerspectiveCamera(46,2,0.1,100);
 camera.position.set(0,8.5,13.5);camera.lookAt(0,0.6,0);

 cena.add(new THREE.AmbientLight(0x8877cc,0.75));
 const luzRoxa=new THREE.PointLight(0xa855f7,1.5,30);luzRoxa.position.set(-7,7,5);cena.add(luzRoxa);
 const luzCiano=new THREE.PointLight(0x00e5ff,1.5,30);luzCiano.position.set(7,6,6);cena.add(luzCiano);
 const pulso=new THREE.PointLight(0xffd54a,0,12);pulso.position.set(0,2.2,3.4);cena.add(pulso);

 // chão da fábrica + grade neon
 const chao=new THREE.Mesh(new THREE.PlaneGeometry(30,20),
   new THREE.MeshStandardMaterial({color:0x140a2a,roughness:0.85,metalness:0.25}));
 chao.rotation.x=-Math.PI/2;chao.position.y=-0.02;cena.add(chao);
 const grade=new THREE.GridHelper(28,28,0x00e5ff,0x5b2ea6);
 grade.material.transparent=true;grade.material.opacity=0.32;grade.position.y=0.01;cena.add(grade);

 const mat=(cor,extra)=>new THREE.MeshStandardMaterial(Object.assign({color:cor,roughness:0.45,metalness:0.55},extra||{}));
 const brilho=(cor)=>new THREE.MeshBasicMaterial({color:cor});
 const caixa3=(w,h,d,cor,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(cor));m.position.set(x||0,y||0,z||0);return m;};
 const cil=(r1,r2,h,cor,x,y,z)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,14),mat(cor));m.position.set(x||0,y||0,z||0);return m;};
 const led=(cor,x,y,z,r)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r||0.07,10,10),brilho(cor));m.position.set(x,y,z);m.userData.led=true;return m;};

 const animados=[]; // {obj, tipo}
 function registrar(obj,tipo){animados.push({obj,tipo});return obj;}

 // --- construtores por tipo de gerador (primitivas) ---
 const construtores={
  rele(){const g=new THREE.Group();
    g.add(caixa3(0.55,0.8,0.4,0x2a1a52,0,0.4,0));
    g.add(caixa3(0.4,0.18,0.05,0x00e5ff,0,0.62,0.22));
    g.add(led(0x39ff88,0.16,0.78,0.22));g.add(led(0xffd54a,-0.16,0.78,0.22));
    return g;},
  sensor(){const g=new THREE.Group();
    g.add(cil(0.06,0.08,1.1,0x3a2a6e,0,0.55,0));
    g.add(caixa3(0.22,0.3,0.22,0x241457,0,1.2,0));
    const feixe=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.018,1.3,6),
      new THREE.MeshBasicMaterial({color:0xff3355,transparent:true,opacity:0.75}));
    feixe.rotation.z=Math.PI/2;feixe.position.set(0.75,1.2,0);g.add(feixe);
    g.add(led(0xff3355,0,1.42,0.1));return g;},
  contator(){const g=new THREE.Group();
    g.add(caixa3(0.8,1.0,0.6,0x1d1145,0,0.5,0));
    [-0.24,0,0.24].forEach(x=>g.add(cil(0.09,0.09,0.5,0xb87333,x,1.2,0)));
    g.add(led(0x00e5ff,0.28,0.85,0.32));return g;},
  inversor(){const g=new THREE.Group();
    g.add(caixa3(0.7,1.1,0.45,0x2a1a52,0,0.55,0));
    for(let i=0;i<5;i++)g.add(caixa3(0.06,0.9,0.55,0x4a2f8f,-0.28+i*0.14,0.55,-0.05));
    const tela=new THREE.Mesh(new THREE.PlaneGeometry(0.42,0.3),brilho(0x00e5ff));
    tela.position.set(0,0.8,0.24);g.add(tela);return g;},
  plc(){const g=new THREE.Group();
    g.add(caixa3(1.3,0.85,0.35,0x1d1145,0,0.75,0));
    g.add(caixa3(1.4,0.1,0.45,0x3a2a6e,0,0.28,0));
    for(let i=0;i<8;i++)g.add(led(i%3?0x39ff88:0xffd54a,-0.52+i*0.15,0.95,0.19,0.05));
    for(let i=0;i<6;i++)g.add(caixa3(0.12,0.28,0.05,0x00b8d9,-0.45+i*0.18,0.55,0.19));
    return g;},
  ihm(){const g=new THREE.Group();
    g.add(cil(0.07,0.1,0.9,0x3a2a6e,0,0.45,0));
    const painel=caixa3(1.05,0.75,0.09,0x150a2e,0,1.25,0);painel.rotation.x=-0.18;g.add(painel);
    const tela=new THREE.Mesh(new THREE.PlaneGeometry(0.92,0.62),brilho(0x7c3aed));
    tela.position.set(0,1.27,0.06);tela.rotation.x=-0.18;g.add(tela);
    const barra=new THREE.Mesh(new THREE.PlaneGeometry(0.7,0.1),brilho(0x00e5ff));
    barra.position.set(0,1.12,0.075);barra.rotation.x=-0.18;g.add(barra);return g;},
  servo(){const g=new THREE.Group();
    const corpo=cil(0.34,0.34,0.85,0x4a2f8f,0,0.45,0);corpo.rotation.z=Math.PI/2;g.add(corpo);
    const eixo=cil(0.09,0.09,0.45,0xc0c8ff,0.62,0.45,0);eixo.rotation.z=Math.PI/2;
    const disco=cil(0.24,0.24,0.08,0x00e5ff,0.85,0.45,0);disco.rotation.z=Math.PI/2;
    const giro=new THREE.Group();giro.position.set(0.45,0.45,0);
    eixo.position.set(0.17,0,0);disco.position.set(0.4,0,0);giro.add(eixo,disco);
    g.add(giro);registrar(giro,'servo');return g;},
  robo(){const g=new THREE.Group();
    g.add(cil(0.42,0.5,0.35,0x2a1a52,0,0.18,0));
    const base=new THREE.Group();base.position.y=0.35;g.add(base);
    base.add(caixa3(0.42,0.55,0.42,0xa855f7,0,0.28,0));
    const ombro=new THREE.Group();ombro.position.y=0.55;base.add(ombro);
    const braco1=caixa3(0.26,1.05,0.26,0x7c3aed,0,0.5,0);ombro.add(braco1);
    const cotovelo=new THREE.Group();cotovelo.position.y=1.0;ombro.add(cotovelo);
    cotovelo.add(caixa3(0.2,0.9,0.2,0x00b8d9,0,0.42,0));
    cotovelo.add(led(0xffd54a,0,0.92,0,0.1));
    ombro.rotation.z=0.5;cotovelo.rotation.z=-1.0;
    registrar({base,ombro,cotovelo},'robo');return g;},
  esteira(){const g=new THREE.Group();
    g.add(caixa3(2.6,0.14,0.75,0x1d1145,0,0.55,0));
    [-1.15,-0.6,0,0.6,1.15].forEach(x=>{const r=cil(0.11,0.11,0.7,0x5b2ea6,x,0.55,0);r.rotation.x=Math.PI/2;g.add(r);});
    [-1.2,1.2].forEach(x=>{g.add(caixa3(0.1,0.55,0.1,0x3a2a6e,x,0.27,0.3));g.add(caixa3(0.1,0.55,0.1,0x3a2a6e,x,0.27,-0.3));});
    const caixas=[];
    for(let i=0;i<4;i++){const c=caixa3(0.42,0.42,0.42,[0xb87333,0x7c3aed,0x00b8d9,0xffd54a][i],-1.1+i*0.72,0.84,0);g.add(c);caixas.push(c);}
    registrar(caixas,'esteira');return g;},
  linha(){const g=new THREE.Group();
    [-1.3,1.3].forEach(x=>g.add(caixa3(0.18,1.7,0.18,0x4a2f8f,x,0.85,0)));
    g.add(caixa3(2.9,0.22,0.3,0xa855f7,0,1.78,0));
    const cabine=caixa3(1.1,0.65,0.8,0x00b8d9,-0.3,0.55,0);g.add(cabine);
    g.add(caixa3(0.9,0.5,0.78,0x2a1a52,0.75,0.45,0));
    [-0.7,0.1,0.95].forEach(x=>{const r=cil(0.24,0.24,0.14,0x111111,x,0.24,0.42);r.rotation.x=Math.PI/2;g.add(r);});
    for(let i=0;i<5;i++)g.add(led(0x39ff88,-1.1+i*0.55,1.95,0.16,0.055));
    return g;},
  scania(){const g=new THREE.Group();
    g.add(caixa3(2.6,1.5,1.6,0x241457,0,0.75,0));
    const telhado=caixa3(2.8,0.16,1.8,0xa855f7,0,1.58,0);g.add(telhado);
    for(let i=0;i<4;i++){const j=new THREE.Mesh(new THREE.PlaneGeometry(0.4,0.5),brilho(0x00e5ff));
      j.position.set(-0.9+i*0.6,0.85,0.81);g.add(j);}
    g.add(cil(0.2,0.26,1.7,0x3a2a6e,0.95,2.2,-0.3));
    registrar({x:0.95,y:3.1,z:-0.3,grupo:g},'fumaca');return g;},
  ia(){const g=new THREE.Group();
    const nucleo=new THREE.Mesh(new THREE.SphereGeometry(0.42,20,20),
      new THREE.MeshStandardMaterial({color:0x7c3aed,emissive:0xa855f7,emissiveIntensity:0.9,roughness:0.3}));
    nucleo.position.y=1.05;g.add(nucleo);
    const anel=new THREE.Mesh(new THREE.TorusGeometry(0.75,0.045,10,40),brilho(0x00e5ff));
    anel.position.y=1.05;anel.rotation.x=Math.PI/2.4;g.add(anel);
    const anel2=new THREE.Mesh(new THREE.TorusGeometry(0.95,0.035,10,40),brilho(0xffd54a));
    anel2.position.y=1.05;anel2.rotation.x=Math.PI/1.7;anel2.rotation.y=0.6;g.add(anel2);
    g.add(cil(0.08,0.14,0.65,0x3a2a6e,0,0.32,0));
    registrar({nucleo,anel,anel2},'ia');return g;},
  autonoma(){const g=new THREE.Group();
    const domo=new THREE.Mesh(new THREE.SphereGeometry(1.35,24,14,0,Math.PI*2,0,Math.PI/2),
      new THREE.MeshStandardMaterial({color:0x1d3a6e,transparent:true,opacity:0.55,roughness:0.15,metalness:0.4,side:THREE.DoubleSide}));
    domo.position.y=0.05;g.add(domo);
    g.add(cil(1.4,1.45,0.14,0x2a1a52,0,0.07,0));
    g.add(caixa3(0.9,0.8,0.9,0x241457,0,0.5,0));
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2;g.add(led(0x00e5ff,Math.cos(a)*1.3,0.22,Math.sin(a)*1.3,0.06));}
    g.add(led(0xffd54a,0,1.5,0,0.1));return g;}
 };
 // zonas no chão pra cada tipo (x,z)
 const zonas={rele:[-4.6,2.6],sensor:[-3.1,2.9],contator:[-1.6,3.0],inversor:[1.6,3.0],
  plc:[3.2,2.7],ihm:[4.7,2.5],servo:[-4.9,0.4],robo:[-3.2,0.2],esteira:[0.2,0.6],
  linha:[3.6,0.1],scania:[-3.9,-2.6],ia:[0.4,-2.4],autonoma:[4.1,-2.6]};

 // relé herói no centro-frente (o que "clica")
 const heroi=construtores.rele();heroi.scale.setScalar(1.9);
 heroi.position.set(0,0,3.4);cena.add(heroi);
 const anelHeroi=new THREE.Mesh(new THREE.TorusGeometry(0.85,0.05,10,44),brilho(0x00e5ff));
 anelHeroi.rotation.x=Math.PI/2;anelHeroi.position.set(0,0.05,3.4);cena.add(anelHeroi);

 // objetos dos geradores comprados
 const grupos={};let assinatura='';
 function sincronizar(geradores,taxaAtual){
   velocidade=0.25+Math.min(3.2,Math.log10((taxaAtual||0)+1)*0.45);
   const sig=Object.keys(zonas).map(id=>Math.min(geradores[id]||0,3)).join(',');
   if(sig===assinatura)return;assinatura=sig;
   animados.length=0; // reconstrói tudo: nada de animar objeto removido
   Object.keys(zonas).forEach(id=>{
     if(grupos[id]){cena.remove(grupos[id]);delete grupos[id];}
     const n=geradores[id]||0;if(!n||!construtores[id])return;
     const g=new THREE.Group();const copias=Math.min(n,3);
     for(let i=0;i<copias;i++){
       const o=construtores[id]();
       o.position.set((i-(copias-1)/2)*0.95,0,(i%2)*0.35);
       o.rotation.y=(i-1)*0.22;g.add(o);
     }
     const escala=1+Math.min(0.7,Math.log10(n+1)*0.35);
     g.scale.setScalar(escala);
     g.position.set(zonas[id][0],0,zonas[id][1]);
     cena.add(g);grupos[id]=g;
   });
 }

 // faíscas (pool de partículas)
 const MAXF=260;
 const posF=new Float32Array(MAXF*3),velF=new Float32Array(MAXF*3),vidaF=new Float32Array(MAXF);
 for(let i=0;i<MAXF;i++)posF[i*3+1]=-50;
 const geoF=new THREE.BufferGeometry();
 geoF.setAttribute('position',new THREE.BufferAttribute(posF,3));
 const faiscas=new THREE.Points(geoF,new THREE.PointsMaterial({color:0xffd54a,size:0.14,transparent:true,opacity:0.95}));
 cena.add(faiscas);
 let cursorF=0,balanco=0;
 function explodir(qtd,cor){
   faiscas.material.color.setHex(cor);
   for(let k=0;k<qtd;k++){const i=cursorF;cursorF=(cursorF+1)%MAXF;
     posF[i*3]=(Math.random()-0.5)*0.5;posF[i*3+1]=1.5;posF[i*3+2]=3.4+(Math.random()-0.5)*0.5;
     velF[i*3]=(Math.random()-0.5)*4.5;velF[i*3+1]=2.2+Math.random()*3.2;velF[i*3+2]=(Math.random()-0.5)*4.5;
     vidaF[i]=0.55+Math.random()*0.5;}
 }
 function clique(critico){
   explodir(critico?110:34,critico?0xffd54a:0x00e5ff);
   pulso.intensity=critico?3.2:1.6;balanco=critico?1:0.55;
 }

 // fumaça da chaminé
 const MAXS=42,posS=new Float32Array(MAXS*3),idadeS=new Float32Array(MAXS);
 for(let i=0;i<MAXS;i++){idadeS[i]=Math.random()*3;posS[i*3+1]=-50;}
 const geoS=new THREE.BufferGeometry();
 geoS.setAttribute('position',new THREE.BufferAttribute(posS,3));
 const fumaca=new THREE.Points(geoS,new THREE.PointsMaterial({color:0x9d8fd0,size:0.34,transparent:true,opacity:0.4}));
 cena.add(fumaca);

 function redimensionar(){
   const w=caixa.clientWidth||320,h=caixa.clientHeight||240;
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
 }
 redimensionar();window.addEventListener('resize',redimensionar);

 let velocidade=0.3,rodando=true,ultimo=performance.now(),tempo=0;
 document.addEventListener('visibilitychange',()=>{rodando=!document.hidden;ultimo=performance.now();});
 function quadro(agora){
   requestAnimationFrame(quadro);
   if(!rodando)return;
   const dt=Math.min(0.05,(agora-ultimo)/1000);ultimo=agora;tempo+=dt;
   const v=velocidade;
   // câmera balançando suave
   camera.position.x=Math.sin(tempo*0.14)*1.6;
   camera.position.y=8.5+Math.sin(tempo*0.1)*0.5;
   camera.lookAt(0,0.6,0);
   // herói pulsa e balança ao clicar
   balanco=Math.max(0,balanco-dt*3.2);
   const s=1.9*(1+Math.sin(tempo*2.4)*0.025+Math.sin(balanco*18)*0.09*balanco);
   heroi.scale.setScalar(s);heroi.rotation.z=Math.sin(balanco*16)*0.14*balanco;
   anelHeroi.scale.setScalar(1+Math.sin(tempo*2.4)*0.07+balanco*0.35);
   pulso.intensity=Math.max(0,pulso.intensity-dt*7);
   luzRoxa.intensity=1.4+Math.sin(tempo*1.3)*0.25;
   luzCiano.intensity=1.4+Math.cos(tempo*1.1)*0.25;
   // LEDs piscando
   cena.traverse(o=>{if(o.userData.led)o.visible=Math.sin(tempo*5+o.position.x*7+o.position.y*3)>-0.55;});
   // animados
   animados.forEach(a=>{
     if(a.tipo==='robo'){a.obj.base.rotation.y=Math.sin(tempo*0.9*v)*0.9;
       a.obj.ombro.rotation.z=0.5+Math.sin(tempo*1.7*v)*0.35;
       a.obj.cotovelo.rotation.z=-1.0+Math.cos(tempo*1.7*v)*0.45;}
     else if(a.tipo==='esteira'){a.obj.forEach(c=>{c.position.x+=dt*0.85*v;if(c.position.x>1.25)c.position.x=-1.25;});}
     else if(a.tipo==='servo'){a.obj.rotation.x+=dt*4.5*v;}
     else if(a.tipo==='ia'){a.obj.anel.rotation.z+=dt*1.6*v;a.obj.anel2.rotation.z-=dt*1.1*v;
       a.obj.nucleo.position.y=1.05+Math.sin(tempo*2)*0.09;}
   });
   // faíscas
   for(let i=0;i<MAXF;i++){if(vidaF[i]<=0)continue;vidaF[i]-=dt;
     velF[i*3+1]-=7.5*dt;
     posF[i*3]+=velF[i*3]*dt;posF[i*3+1]+=velF[i*3+1]*dt;posF[i*3+2]+=velF[i*3+2]*dt;
     if(vidaF[i]<=0)posF[i*3+1]=-50;}
   geoF.attributes.position.needsUpdate=true;
   // fumaça (só se a Fábrica Scania existir)
   const fab=grupos.scania;
   for(let i=0;i<MAXS;i++){idadeS[i]+=dt*(0.7+v*0.25);if(idadeS[i]>3)idadeS[i]=0;
     if(!fab){posS[i*3+1]=-50;continue;}
     const t=idadeS[i];
     posS[i*3]=fab.position.x+0.95*fab.scale.x+Math.sin(t*2+i)*0.14*t;
     posS[i*3+1]=(3.05+t*0.85)*fab.scale.y;
     posS[i*3+2]=fab.position.z-0.3*fab.scale.z;}
   geoS.attributes.position.needsUpdate=true;
   renderer.render(cena,camera);
 }
 requestAnimationFrame(quadro);
 return{sincronizar,clique};
})();
