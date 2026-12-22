// ===== CAMBIÁ ESTOS DATOS =====
const AUDIO = "cancion.mp3";                 // el archivo de la canción, junto a index.html
const TITULO_CANCION = "Una canción para ti"; // título de la canción, se muestra en el cartel

// Pegá acá la letra, una línea por renglón (las líneas vacías se ignoran)
const LETRA = `
Dicen que las flores no dejaban de cantar tu nombre
Tu nombre, cariño
Que las olas de los mares te hicieron un chal de espuma
De nubes y lirios
Y la Luna no se convenció
Y bajó a mirarte el corazón
Y al mirarte, dijo que no había visto un Sol radiante
Más bello que mi bendición
Tenerte, besarte
Andar de la mano contigo
Mi cielo, mirarte
Decirte un te quiero al oído
Yo te lo digo: ¡Qué bendición!
Dicen que las palmas aplaudían al oír tus pasos
Tus pasos, cariño
Que los ríos salen de su cauce al contemplar tus ojos
Tus ojos divinos
Y un lucero no se convenció
Y bajó a mirarte el corazón
Y al mirarte, dijo que no había visto Luna llena
Más bella que mi bendición
Tenerte (tenerte), besarte (besarte)
Andar de la mano contigo
Mi cielo (mi cielo), mirarte (mirarte)
Decirte un te quiero al oído
Yo te lo digo: ¡Qué bendición!
Cuando me hablas, oigo un coro de amor para dos
El falsete de un te quiero pegado a tu voz
¡Qué bendición!
Tenerte (tenerte), besarte (besarte)
Andar de la mano contigo
Mi cielo (mi cielo), mirarte (mirarte)
Decirte un te quiero al oído
Yo te lo digo: ¡Qué bendición!
(Tenerte, besarte)
Andar de la mano contigo
(Mi cielo) mi cielo, (mirarte) mirarte
Decirte un te quiero al oído
Yo te lo digo: ¡Qué bendición!
¡Qué bendición!
`;

// Segundo en que empieza cada línea, en el mismo orden. Ejemplo: [12.5, 17.2, 21.8]
// Si lo dejás vacío, las líneas se reparten parejo durante toda la canción.
// Para sacar los tiempos exactos abrí la página con  ?sync  al final de la dirección.
const TIEMPOS = [];
// ===============================