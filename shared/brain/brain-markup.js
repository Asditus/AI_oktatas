'use strict';

const BrainMarkup = {
 subject:`<div class="hero-subject">
   <img class="hero-human" src="../shared/brain/hero-brain.webp?v=1.1.1" width="1440" height="960" alt="Emberi agyat ábrázoló, barackszínű szobor. A modell helyén jelképes neurális háló is megjeleníthető." fetchpriority="high">
   <img class="hero-network" src="../shared/brain/hero-network.svg?v=1.1.1" alt="" width="960" height="640">
   <canvas id="brain-model" aria-label="Térbeli agymodell. A nyilak forgatnak, a plusz és mínusz nagyít és kicsinyít, az Enter kiválasztja a középső neuront, a Home visszaállítja a nézetet." tabindex="-1"></canvas>
 </div>`,
 controls:`<div class="hero-controls">
     <p class="brain-hint">Húzás · Forgatás <span></span> Shift + görgő · Nagyítás</p>
     <button class="hero-zoom" type="button" data-zoom="out" aria-label="Agy kicsinyítése" hidden>−</button>
     <button class="hero-zoom" type="button" data-zoom="in" aria-label="Agy nagyítása" hidden>+</button>
     <button class="hero-reset" type="button" aria-label="Agy alapnézete" hidden>↺</button>
     <button class="hero-pause" type="button" aria-label="Forgás szüneteltetése" aria-pressed="false" hidden>Ⅱ</button>
     <button class="hero-toggle" type="button" aria-pressed="false">Mutasd a hálót</button>
   </div>`,
 panel:`<aside class="neuron-panel" aria-label="A kiválasztott neuron kapcsolatai" hidden>
  <button class="neuron-close" type="button" aria-label="Neuron adatlapjának bezárása">×</button>
  <p class="neuron-eyebrow">Szemléltető háló</p>
  <h2 aria-live="polite"></h2>
  <p class="neuron-count"></p>
  <table><thead><tr><th scope="col">Kapcsolódó pont</th><th scope="col">Súly</th></tr></thead><tbody></tbody></table>
  <button class="neuron-focus" type="button">Nagyíts erre a neuronra</button>
  <p class="neuron-note">A súly a kapcsolat hatását jelzi. A szemléltető értékek nem mért adatok vagy egy betanított modell súlyai.</p>
 </aside>`
};
