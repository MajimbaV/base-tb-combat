import { Game } from './game.js'
import { HUD } from './hud.js'
import { Player } from './player.js'
import { Enemy } from './enemy.js'
import { Action } from "./action.js";


const enemyActions = [
    new Action('Ataque Rápido', 5, 'damage', 'player_random', 0, 20),
    new Action('Cura Leve', 10, 'heal', 'self', 0, 10),
    new Action('Golpe Poderoso', 15, 'damage', 'player_random', 0, 40),
]

const playerActions = [
    new Action('Ataque Rápido', 5, 'damage', 'enemy_random', 0, 20),
    new Action('Cura Leve', 10, 'heal', 'player_random', 0, 10),
    new Action('Golpe Poderoso', 15, 'damage', 'enemy_random', 0, 40),
]


const hero = new Player('Kris', 120, 25, 10, 2, playerActions)
const knight = new Player('Susie', 20, 10, 20, 5, playerActions);
const prince = new Player('Ralsei', 100, 40, 5, 0, playerActions);
const blackKnight = new Enemy('Roaring Knight', 200, 25, 5, enemyActions);

const game = new Game([hero, knight, prince, blackKnight]);



game.startGame();