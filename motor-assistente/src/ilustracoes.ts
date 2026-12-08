/**
 * Desenhos (SVG) usados pelas duas versões do app, copiados dos mockups aprovados.
 * São textos SVG simples: o React Native desenha com <SvgXml> e o Angular com [innerHTML].
 * Deixar aqui garante que os dois apps fiquem com o mesmo visual.
 */

export type TipoIlustracao = 'pao' | 'fatia' | 'baguete' | 'trigo' | 'rosca' | 'bolo' | 'massa' | 'pote' | 'maquina';

/** Ilustrações grandes (capas das receitas e categorias). */
export const ILUSTRACOES: Record<TipoIlustracao, string> = {
  pao: "<svg viewBox=\"0 0 120 90\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"> <ellipse cx=\"60\" cy=\"78\" rx=\"44\" ry=\"5\" fill=\"rgba(90,50,20,.15)\"/> <path d=\"M14 62c0-24 14-40 30-44 8-2 24-2 32 0 16 4 30 20 30 44 0 6-4 10-10 10H24c-6 0-10-4-10-10z\" fill=\"#F6E3BF\" stroke=\"#7A4522\" stroke-width=\"3.5\" stroke-linejoin=\"round\"/> <path d=\"M38 30c3 8 3 18 1 28M60 24c2 10 2 24 0 36M82 30c-3 8-3 18-1 28\" stroke=\"#7A4522\" stroke-width=\"3.5\" stroke-linecap=\"round\"/> </svg>",
  fatia: "<svg viewBox=\"0 0 120 90\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"> <ellipse cx=\"60\" cy=\"80\" rx=\"40\" ry=\"4.5\" fill=\"rgba(90,50,20,.15)\"/> <path d=\"M24 74V44c0-18 14-30 36-30s36 12 36 30v30c0 3-2 5-5 5H29c-3 0-5-2-5-5z\" fill=\"#F8E7C7\" stroke=\"#7A4522\" stroke-width=\"3.5\" stroke-linejoin=\"round\"/> <path d=\"M32 72V45c0-13 11-22 28-22s28 9 28 22v27\" stroke=\"#7A4522\" stroke-width=\"2\" opacity=\".35\"/> <circle cx=\"52\" cy=\"48\" r=\"2.5\" fill=\"#7A4522\" opacity=\".5\"/><circle cx=\"68\" cy=\"58\" r=\"2\" fill=\"#7A4522\" opacity=\".5\"/><circle cx=\"58\" cy=\"64\" r=\"1.8\" fill=\"#7A4522\" opacity=\".5\"/> </svg>",
  baguete: "<svg viewBox=\"0 0 120 90\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"> <ellipse cx=\"60\" cy=\"76\" rx=\"46\" ry=\"4.5\" fill=\"rgba(90,50,20,.15)\"/> <path d=\"M12 60L78 20c8-5 20-3 26 4s3 17-5 22L34 76c-8 4-18 1-22-6s-2-7 0-10z\" fill=\"#F6E3BF\" stroke=\"#7A4522\" stroke-width=\"3.5\" stroke-linejoin=\"round\"/> <path d=\"M34 54l10 8M50 44l10 8M66 34l10 8\" stroke=\"#7A4522\" stroke-width=\"3\" stroke-linecap=\"round\"/> </svg>",
  trigo: "<svg viewBox=\"0 0 120 90\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"> <path d=\"M60 84V14\" stroke=\"#7A4522\" stroke-width=\"3.5\" stroke-linecap=\"round\"/> <g fill=\"#F6E3BF\" stroke=\"#7A4522\" stroke-width=\"3\"> <ellipse cx=\"60\" cy=\"14\" rx=\"6\" ry=\"9\"/> <ellipse cx=\"49\" cy=\"27\" rx=\"6\" ry=\"9\" transform=\"rotate(-35 49 27)\"/><ellipse cx=\"71\" cy=\"27\" rx=\"6\" ry=\"9\" transform=\"rotate(35 71 27)\"/> <ellipse cx=\"49\" cy=\"42\" rx=\"6\" ry=\"9\" transform=\"rotate(-35 49 42)\"/><ellipse cx=\"71\" cy=\"42\" rx=\"6\" ry=\"9\" transform=\"rotate(35 71 42)\"/> <ellipse cx=\"49\" cy=\"57\" rx=\"6\" ry=\"9\" transform=\"rotate(-35 49 57)\"/><ellipse cx=\"71\" cy=\"57\" rx=\"6\" ry=\"9\" transform=\"rotate(35 71 57)\"/> </g> <path d=\"M60 84c-10-4-20-2-28 6M60 84c10-4 20-2 28 6\" stroke=\"#7A4522\" stroke-width=\"3\" stroke-linecap=\"round\"/> </svg>",
  rosca: "<svg viewBox=\"0 0 120 90\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"> <ellipse cx=\"60\" cy=\"78\" rx=\"40\" ry=\"4.5\" fill=\"rgba(90,50,20,.15)\"/> <circle cx=\"60\" cy=\"46\" r=\"32\" fill=\"#F6E3BF\" stroke=\"#7A4522\" stroke-width=\"3.5\"/> <path d=\"M60 20c14 0 24 10 24 24 0 10-7 17-16 17-7 0-12-5-12-11 0-5 3-8 7-8\" stroke=\"#7A4522\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"/> <path d=\"M60 26c-14 0-24 9-24 22 0 12 9 22 22 22\" stroke=\"#7A4522\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\" opacity=\".6\"/> </svg>",
  bolo: "<svg viewBox=\"0 0 120 90\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"> <ellipse cx=\"60\" cy=\"80\" rx=\"44\" ry=\"4.5\" fill=\"rgba(90,50,20,.15)\"/> <path d=\"M14 46c0-8 20-14 46-14s46 6 46 14v26c0 4-2 6-6 6H20c-4 0-6-2-6-6z\" fill=\"#F6E3BF\" stroke=\"#7A4522\" stroke-width=\"3.5\" stroke-linejoin=\"round\"/> <ellipse cx=\"60\" cy=\"46\" rx=\"46\" ry=\"14\" fill=\"#FBEFD8\" stroke=\"#7A4522\" stroke-width=\"3.5\"/> <path d=\"M30 44c4 6 10 6 14 0 4 6 10 6 14 0 4 6 10 6 14 0 4 6 10 6 14 0\" stroke=\"#7A4522\" stroke-width=\"2.5\" fill=\"none\" stroke-linecap=\"round\"/> <circle cx=\"60\" cy=\"20\" r=\"6\" fill=\"#C9533B\" stroke=\"#7A4522\" stroke-width=\"2.5\"/> <path d=\"M60 14c0-4 3-6 6-8\" stroke=\"#7A4522\" stroke-width=\"2.5\" stroke-linecap=\"round\"/> <path d=\"M14 60h92\" stroke=\"#7A4522\" stroke-width=\"2\" opacity=\".35\"/> </svg>",
  massa: "<svg viewBox=\"0 0 120 90\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"> <ellipse cx=\"60\" cy=\"80\" rx=\"40\" ry=\"4.5\" fill=\"rgba(90,50,20,.15)\"/> <g stroke=\"#F6E3BF\" stroke-width=\"9\" stroke-linecap=\"round\"> <path d=\"M34 14c-6 18 6 30 0 48\"/><path d=\"M50 12c-6 20 6 32 0 52\"/><path d=\"M66 12c-6 20 6 32 0 52\"/><path d=\"M82 14c-6 18 6 30 0 48\"/> </g> <g stroke=\"#7A4522\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\".6\"> <path d=\"M34 14c-6 18 6 30 0 48\"/><path d=\"M82 14c-6 18 6 30 0 48\"/> </g> <path d=\"M20 62c4 14 16 20 40 20s36-6 40-20z\" fill=\"#D98A62\" stroke=\"#7A4522\" stroke-width=\"3.5\" stroke-linejoin=\"round\"/> </svg>",
  pote: "<svg viewBox=\"0 0 120 90\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"> <ellipse cx=\"60\" cy=\"82\" rx=\"34\" ry=\"4\" fill=\"rgba(90,50,20,.15)\"/> <rect x=\"34\" y=\"22\" width=\"52\" height=\"58\" rx=\"10\" fill=\"#E4705A\" stroke=\"#7A4522\" stroke-width=\"3.5\"/> <rect x=\"30\" y=\"10\" width=\"60\" height=\"14\" rx=\"4\" fill=\"#F6E3BF\" stroke=\"#7A4522\" stroke-width=\"3.5\"/> <rect x=\"44\" y=\"40\" width=\"32\" height=\"26\" rx=\"4\" fill=\"#FBF1DC\" stroke=\"#7A4522\" stroke-width=\"2.5\"/> <circle cx=\"60\" cy=\"53\" r=\"6\" fill=\"#C9533B\" opacity=\".85\"/> <path d=\"M42 30v42\" stroke=\"#fff\" stroke-width=\"3\" opacity=\".35\" stroke-linecap=\"round\"/> </svg>",
  maquina: "<svg viewBox=\"0 0 120 100\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"> <ellipse cx=\"60\" cy=\"94\" rx=\"44\" ry=\"4\" fill=\"rgba(60,30,10,.18)\"/> <rect x=\"14\" y=\"22\" width=\"92\" height=\"68\" rx=\"14\" fill=\"#FFF8EC\" stroke=\"#5A3418\" stroke-width=\"3.5\"/> <rect x=\"26\" y=\"32\" width=\"40\" height=\"20\" rx=\"5\" fill=\"#3E5C4A\" stroke=\"#5A3418\" stroke-width=\"2.5\"/> <rect x=\"30\" y=\"37\" width=\"20\" height=\"3\" rx=\"1.5\" fill=\"#BFE3C8\"/><rect x=\"30\" y=\"43\" width=\"12\" height=\"3\" rx=\"1.5\" fill=\"#BFE3C8\" opacity=\".7\"/> <circle cx=\"78\" cy=\"38\" r=\"5\" fill=\"#E9A63C\" stroke=\"#5A3418\" stroke-width=\"2\"/><circle cx=\"92\" cy=\"38\" r=\"5\" fill=\"#F6E3BF\" stroke=\"#5A3418\" stroke-width=\"2\"/> <circle cx=\"78\" cy=\"50\" r=\"5\" fill=\"#F6E3BF\" stroke=\"#5A3418\" stroke-width=\"2\"/><circle cx=\"92\" cy=\"50\" r=\"5\" fill=\"#C9533B\" stroke=\"#5A3418\" stroke-width=\"2\"/> <rect x=\"26\" y=\"60\" width=\"68\" height=\"22\" rx=\"6\" fill=\"#F1DFBE\" stroke=\"#5A3418\" stroke-width=\"2.5\"/> <path d=\"M44 71c2-6 8-9 16-9s14 3 16 9z\" fill=\"#E3B06A\" stroke=\"#5A3418\" stroke-width=\"2\"/> </svg>",
};

export type NomeIcone = 'home' | 'book' | 'chat' | 'heart' | 'search' | 'back' | 'spark' | 'chev' | 'send' | 'check' | 'sliders' | 'scale' | 'clock' | 'star' | 'share';

/** Ícones de linha (24x24) da interface: abas, busca, voltar, coração... */
const CAMINHOS_ICONES: Record<NomeIcone, string> = {
  home: "<path d=\"M3 11.5 12 4l9 7.5\"/><path d=\"M5.5 10v10h13V10\"/><path d=\"M10 20v-6h4v6\"/>",
  book: "<path d=\"M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z\"/><path d=\"M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5\"/><path d=\"M8 7h8M8 10.5h6\"/>",
  chat: "<path d=\"M4 5h16v11H9l-5 4z\"/><path d=\"M8 9h8M8 12h5\"/>",
  heart: "<path d=\"M12 20.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.8a4.3 4.3 0 0 1 7.5 2.7c0 5.4-7.5 10-7.5 10z\"/>",
  search: "<circle cx=\"11\" cy=\"11\" r=\"6.5\"/><path d=\"m20 20-4.2-4.2\"/>",
  back: "<path d=\"M15 5l-7 7 7 7\"/>",
  spark: "<path d=\"M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z\"/><path d=\"M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z\"/>",
  chev: "<path d=\"M9 5l7 7-7 7\"/>",
  send: "<path d=\"M4 12 20 4l-3.5 16-4.5-6.5z\"/><path d=\"M12 13.5 20 4\"/>",
  check: "<path d=\"m5 12.5 4.5 4.5L19 7.5\"/>",
  sliders: "<path d=\"M4 7h10M18 7h2M4 17h4M12 17h8\"/><circle cx=\"16\" cy=\"7\" r=\"2\"/><circle cx=\"10\" cy=\"17\" r=\"2\"/>",
  scale: "<path d=\"M6 3h12l2 18H4z\"/><circle cx=\"12\" cy=\"10\" r=\"3.5\"/><path d=\"M12 10l1.5-1.8\"/>",
  clock: "<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M12 7.5V12l3 2\"/>",
  star: "<path d=\"M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.9l-5.3 2.8 1.1-5.9-4.3-4.1 5.9-.8z\"/>",
  share: "<circle cx=\"18\" cy=\"5.5\" r=\"2.5\"/><circle cx=\"6\" cy=\"12\" r=\"2.5\"/><circle cx=\"18\" cy=\"18.5\" r=\"2.5\"/><path d=\"m8.2 10.8 7.6-4M8.2 13.2l7.6 4\"/>",
};

/**
 * Monta o SVG de um ícone na cor e no tamanho pedidos.
 * @param preenchido quando true, pinta o miolo (usado no coração de favorito).
 */
export function icone(nome: NomeIcone, cor: string, tamanho = 22, preenchido = false): string {
  const miolo = preenchido ? cor : 'none';
  return `<svg width="${tamanho}" height="${tamanho}" viewBox="0 0 24 24" fill="${miolo}" stroke="${cor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${CAMINHOS_ICONES[nome]}</svg>`;
}
