// ====== A CARTA ======
// h = título | p = parágrafo | i = item com coraçãozinho | s = subtítulo | d = frase em destaque
const CARTA = [
  ["h", "Nosso primeiro Natal juntos, mas separados."],
  ["p", "E a primeira vez que fico tanto tempo sem te ver."],
  ["p", "É engraçado que, em certos momentos, me pego te procurando, e que em pequenas coisas vejo o quanto te amo e o quanto vc é importante pra mim:"],
  ["i", "Como na igreja, sentado no banco, escutando a pregação, me vejo olhando em direção ao banheiro, esperando vc voltar e sentar do meu lado."],
  ["i", "Na lição, esperando vc zoar alguém quando fala alguma coisa errada."],
  ["s", "Sinto falta..."],
  ["i", "Das nossas lutinhas de capoeira de manco."],
  ["i", "De fazer alguma coisa em casa e um encher o saco do outro, vc pegando na minha bunda, e depois sairmos correndo um atrás do outro."],
  ["p", "Vivemos em uma eterna série de comédia romântica."],
  ["i", "Falta do seu carinho na minha barba, do seu cheiro (sem ser do seu pum, lgc, esse pode deixar aí KASKASA), do seu abraço..."],
  ["d", "E o mais importante: sinto falta de vc por completo!!"],
  ["p", "É nessas coisas que vejo com quem quero passar o resto da vida, se divertindo e enchendo o saco kakskak"],
  ["p", "Mas não fico triste, porque sei que está se divertindo, e a viagem, por mais que cheia de presepadas e caganeiras, está sendo muito boa."],
  ["d", "Se vc está feliz, eu estou feliz²"],
  ["p", "E nesse Natal (por mais que seja crente), meu desejo é exatamente o que fala nessa música..."]
];
// ====== FINAL ======
const FINAL = { foto: "Meu maior presente é você", amor: "Te amo de múltiplos",
  pedido: "Coloque sua chave Pix pra eu abençoar ela",
  // cada parte da bênção aparece junto com um movimento da mão
  bencao: ["Deus, abençoa essa chave Pix", "em nome do Pai,", "do Filho", "e do Espírito Santo, amém!"],
  pronto: "Pronto, tá abençoada 🙌" };
// ====== MÚSICAS (YouTube): vídeo e segundo em que começa ======
// "arquivo" só é usado quando o jogo é aberto no seu computador; a pasta musicas/ não vai para o site
const MUSICA  = { arquivo: "musicas/01.mp4", video: "TDVlDUAIz5k", reserva: ["8Gl9h5FZdxk"], inicio: 14 };
const MUSICA2 = { arquivo: "musicas/02.mp4", video: "Bx_SVWnK_Ro", reserva: ["YWc4UD8xU5o", "KAFnkKl9whY"], inicio: 5, isYou: 45.5 };
// ====== SUA VOZ ======
// Coloque voz01 (estrada) e voz02 (final) na pasta voz/, em .mp3 ou .m4a. O jogo usa sozinho no lugar do YouTube.
// inicio = segundo em que começa | isYou = segundo em que as polaroides sobem (0 = junto com a última frase do legenda.js) | os tempos das frases do céu ficam em legenda.js
const LOCAL = { inicio1: 0, inicio2: 0, isYou: 0, t: [] };
