// starfield.js
// Starfield Animation - parâmetros fáceis de manipular
const canvas = document.getElementById('starfield');
const ctx = canvas.getContext('2d');
let w = window.innerWidth;
let h = window.innerHeight;
canvas.width = w;
canvas.height = h;
// Parâmetros editáveis
const colors = ['#fff', '#fff', '#fff', '#fff', '#fff', '#0ff', '#0CF', '#f90'];
const numStars = 500; // quantidade de estrelas
let speed = 0.1;      // velocidade das estrelas
// Parâmetros para deslocar o ponto de origem das estrelas
let originX = 0.5;    // 0 = esquerda, 0.5 = centro, 1 = direita
let originY = 0.5;    // 0 = topo,    0.5 = centro, 1 = fundo

let stars = [];
function randomStar() {
    // Espalha as estrelas em toda a tela, ângulo aleatório de 0 a 2PI
    let theta = Math.random() * 2 * Math.PI;
    let radius = Math.random() * Math.sqrt(w * w + h * h) * 0.5 + 40; // cobre toda tela, mínimo para não ficar no centro
    let x = w * originX + radius * Math.cos(theta);
    let y = h * originY + radius * Math.sin(theta);
    return {
        x,
        y,
        z: Math.random() * w,
        r: Math.random() * 1.8 + 0.7,
        color: colors[Math.floor(Math.random() * colors.length)]
    };
}
for (let i = 0; i < numStars; i++) stars.push(randomStar());
function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, w, h);
    for (let star of stars) {
        let k = 128.0 / star.z;
        let sx = w / 2 + (star.x - w / 2) * k;
        let sy = h / 2 + (star.y - h / 2) * k;
        let r = star.r * k * 0.5;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, 2 * Math.PI);
        ctx.fillStyle = star.color;
        ctx.shadowColor = star.color;
        ctx.shadowBlur = 12;
        ctx.globalAlpha = 0.85;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
    }
}
function animate() {
    for (let star of stars) {
        star.z -= speed;
        if (star.z < 1) {
            Object.assign(star, randomStar(), { z: w });
        }
    }
    draw();
    requestAnimationFrame(animate);
}
window.addEventListener('resize', () => {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
});
animate();
// Para manipular: altere os valores de speed, angle, numStars, colors no script acima
