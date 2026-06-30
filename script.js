const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startBtn = document.getElementById("startBtn");
const loadingScreen = document.getElementById("loadingScreen");

const player = {
    x: 800,
    y: 450,
    w: 30,
    h: 60,
    speed: 4,
    health: 100,
    armor: 100,
    ammo: 100,
    money: 500
};

const keys = {};

const allies = [];
const enemies = [];
const civilians = [];
const bullets = [];

for(let i=0;i<5;i++){
    allies.push({
        x:player.x-80+i*35,
        y:player.y+90,
        health:100
    });
}

for(let i=0;i<12;i++){
    enemies.push({
        x:Math.random()*1600,
        y:Math.random()*900,
        health:100
    });
}

for(let i=0;i<40;i++){
    civilians.push({
        x:Math.random()*1600,
        y:Math.random()*900,
        dx:(Math.random()-.5)*1.5,
        dy:(Math.random()-.5)*1.5
    });
}

document.addEventListener("keydown",e=>{
    keys[e.key.toLowerCase()]=true;
});

document.addEventListener("keyup",e=>{
    keys[e.key.toLowerCase()]=false;
});

canvas.addEventListener("click",e=>{
    if(player.ammo<=0)return;

    player.ammo--;

    const rect=canvas.getBoundingClientRect();

    const mx=e.clientX-rect.left;
    const my=e.clientY-rect.top;

    const angle=Math.atan2(my-player.y,my-player.x);

    bullets.push({
        x:player.x,
        y:player.y,
        dx:Math.cos(angle)*10,
        dy:Math.sin(angle)*10
    });
});

startBtn.onclick=()=>{
    loadingScreen.style.display="none";
};

function update(){

    if(keys["w"]||keys["arrowup"]) player.y-=player.speed;
    if(keys["s"]||keys["arrowdown"]) player.y+=player.speed;
    if(keys["a"]||keys["arrowleft"]) player.x-=player.speed;
    if(keys["d"]||keys["arrowright"]) player.x+=player.speed;

    player.x=Math.max(15,Math.min(1585,player.x));
    player.y=Math.max(30,Math.min(870,player.y));

    allies.forEach(a=>{

        a.x+=(player.x-a.x)*0.03;
        a.y+=(player.y-a.y)*0.03;

        enemies.forEach(e=>{

            const dx=e.x-a.x;
            const dy=e.y-a.y;

            if(Math.hypot(dx,dy)<140){

                e.x-=dx*0.02;
                e.y-=dy*0.02;

            }

        });

    });

    enemies.forEach(e=>{

        const dx=player.x-e.x;
        const dy=player.y-e.y;

        const d=Math.hypot(dx,dy);

        if(d<250){

            e.x+=dx/d*1.6;
            e.y+=dy/d*1.6;

        }

        if(d<40){

            player.health-=0.1;

        }

    });

    civilians.forEach(c=>{

        c.x+=c.dx;
        c.y+=c.dy;

        if(c.x<0||c.x>1600)c.dx*=-1;
        if(c.y<0||c.y>900)c.dy*=-1;

    });

    bullets.forEach((b,i)=>{

        b.x+=b.dx;
        b.y+=b.dy;

        enemies.forEach(e=>{

            if(
                Math.abs(b.x-e.x)<20 &&
                Math.abs(b.y-e.y)<40 &&
                e.health>0
            ){

                e.health-=50;

                bullets.splice(i,1);

                if(e.health<=0){

                    player.money+=100;

                }

            }

        });

    });

    document.getElementById("money").textContent=player.money;

    document.getElementById("healthBar").style.width=player.health+"%";
    document.getElementById("armorBar").style.width=player.armor+"%";
    document.getElementById("ammoBar").style.width=player.ammo+"%";

}

function drawHuman(x,y,color){

    ctx.fillStyle=color;

    ctx.beginPath();
    ctx.arc(x,y-25,10,0,Math.PI*2);
    ctx.fill();

    ctx.fillRect(x-6,y-15,12,24);

    ctx.fillRect(x-14,y-12,8,18);
    ctx.fillRect(x+6,y-12,8,18);

    ctx.fillRect(x-5,y+10,4,18);
    ctx.fillRect(x+1,y+10,4,18);

}

function draw(){

    ctx.clearRect(0,0,canvas.width,canvas.height);

    ctx.fillStyle="#2f8c2f";
    ctx.fillRect(0,0,1600,900);

    ctx.strokeStyle="#555";
    ctx.lineWidth=18;

    for(let i=0;i<1600;i+=200){

        ctx.beginPath();
        ctx.moveTo(i,0);
        ctx.lineTo(i,900);
        ctx.stroke();

    }

    for(let i=0;i<900;i+=200){

        ctx.beginPath();
        ctx.moveTo(0,i);
        ctx.lineTo(1600,i);
        ctx.stroke();

    }

    drawHuman(player.x,player.y,"dodgerblue");

    allies.forEach(a=>drawHuman(a.x,a.y,"lime"));

    enemies.forEach(e=>{
        if(e.health>0)
        drawHuman(e.x,e.y,"crimson");
    });

    civilians.forEach(c=>drawHuman(c.x,c.y,"white"));

    ctx.fillStyle="yellow";

    bullets.forEach(b=>{

        ctx.beginPath();
        ctx.arc(b.x,b.y,3,0,Math.PI*2);
        ctx.fill();

    });

}

function gameLoop(){

    update();

    draw();

    requestAnimationFrame(gameLoop);

}

gameLoop();