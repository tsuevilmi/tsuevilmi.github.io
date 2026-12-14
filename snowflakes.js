// Schneeflocken-Effekt: einfach per <script src="snowflakes.js"></script> einbinden
(function () {
  const ANZAHL = 120; // Menge der Flocken

  const canvas = document.createElement("canvas");
  canvas.style.cssText =
    "position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999";
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  function anpassen() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  anpassen();
  window.addEventListener("resize", anpassen);

  function neueFlocke(ganzerBildschirm) {
    return {
      x: Math.random() * canvas.width,
      y: ganzerBildschirm ? Math.random() * canvas.height : -10,
      radius: Math.random() * 3 + 1,
      speed: Math.random() * 1 + 0.5,
      drift: Math.random() * 2 * Math.PI, // Phase für das seitliche Schwanken
    };
  }

  const flocken = Array.from({ length: ANZAHL }, () => neueFlocke(true));

  function zeichnen() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(255,255,255,0.9)";

    for (const f of flocken) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      ctx.fill();

      f.y += f.speed;
      f.drift += 0.01;
      f.x += Math.sin(f.drift) * 0.5;

      // Unten raus -> oben neu starten
      if (f.y > canvas.height + 10) Object.assign(f, neueFlocke(false));
    }
    requestAnimationFrame(zeichnen);
  }
  zeichnen();
})();
