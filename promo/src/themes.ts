import {mixColor} from './lib/anim';

/** BEN TV themes, colours sampled from the app's "Thème" screen (img/06-themes.jpg). */
export type Theme = {name: string; tiles: [string, string, string, string]; bgTop: string; bgBot: string; accent: string};

export const THEMES: Theme[] = [
  {name: 'Océan', tiles: ['#1593c9', '#22b8d6', '#2aa0c4', '#6fd3e8'], bgTop: '#0a3a56', bgBot: '#031420', accent: '#22b8d6'},
  {name: 'Violet', tiles: ['#8b3dff', '#d04fd0', '#b24bd6', '#ff9a5a'], bgTop: '#2c1260', bgBot: '#0d0522', accent: '#a259ff'},
  {name: 'Forêt', tiles: ['#14b86a', '#4ade4a', '#8ad62e', '#d6e61a'], bgTop: '#0a3a24', bgBot: '#03110a', accent: '#2fd07a'},
  {name: 'Rouge cinéma', tiles: ['#d6213a', '#ff3b3b', '#e0442a', '#ffaa1a'], bgTop: '#4a0a14', bgBot: '#130205', accent: '#e0233d'},
  {name: 'Coucher de soleil', tiles: ['#ff3d6e', '#ff8a2e', '#ff6a3d', '#ffb02e'], bgTop: '#4a1424', bgBot: '#14050a', accent: '#ff6a3d'},
  {name: 'Noir et or', tiles: ['#b8921f', '#e0b81f', '#c9a227', '#ffe07a'], bgTop: '#221b08', bgBot: '#060503', accent: '#e9b44c'},
  {name: 'Rose', tiles: ['#b23dff', '#ff4fd0', '#e05ad6', '#ff8ac0'], bgTop: '#34103c', bgBot: '#0e0310', accent: '#ff4fd0'},
  {name: 'Bleu nuit', tiles: ['#2a6bff', '#8b2bff', '#c03dff', '#ff5a4a'], bgTop: '#151a63', bgBot: '#090b2e', accent: '#4a5bff'},
  {name: 'Glace', tiles: ['#3d8be0', '#5ad6d0', '#5ac8ff', '#a0d6e0'], bgTop: '#0c2a44', bgBot: '#040c16', accent: '#5ac8ff'},
];
export const BLEU_NUIT = THEMES[7];

export const mixTheme = (a: Theme, b: Theme, t: number): Theme => ({
  name: t < 0.5 ? a.name : b.name,
  tiles: a.tiles.map((c, i) => mixColor(c, b.tiles[i], t)) as Theme['tiles'],
  bgTop: mixColor(a.bgTop, b.bgTop, t),
  bgBot: mixColor(a.bgBot, b.bgBot, t),
  accent: mixColor(a.accent, b.accent, t),
});
