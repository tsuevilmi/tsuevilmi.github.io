// Hintergrundmusik: startet bei 0 s, springt am Ende zurück auf 3 s (Schleife ab 3 s)
(function () {
  const DATEI = "flapps.mp3"; // <- Pfad zu deiner Audiodatei anpassen
  const SCHLEIFE_AB = 3;     // Sekunde, ab der die Schleife läuft

  const audio = new Audio(DATEI);
  audio.preload = "auto";

  // Am Ende nicht bei 0, sondern bei 3 Sekunden weiterspielen
  audio.addEventListener("ended", function () {
    audio.currentTime = SCHLEIFE_AB;
    audio.play();
  });

  function starten() {
    audio.play().then(entfernenListener).catch(function () {
      // Browser blockiert Autoplay -> beim ersten Klick/Tastendruck/Touch starten
    });
  }

  function entfernenListener() {
    ["click", "keydown", "touchstart"].forEach(function (e) {
      document.removeEventListener(e, starten);
    });
  }

  ["click", "keydown", "touchstart"].forEach(function (e) {
    document.addEventListener(e, starten);
  });

  starten(); // Versuch, sofort beim Seitenaufruf zu starten
})();
