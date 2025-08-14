import { Game } from './game.js'
import { HUD } from './hud.js'
import { Player } from './player.js'
import { Enemy } from './enemy.js'
import { Action } from "./action.js";


const enemyActions = [
    new Action('Ataque Rápido', 5, 'damage', 'player_random', 1, 1, 20, "Um ataque simples, mas efetivo"),
    new Action('Cura Leve', 10, 'heal', 'self', 1, 1, 10, "Uma cura sútil, capaz de aliviar ferimentos leves"),
    new Action('Golpe Poderoso', 15, 'damage', 'player_random', 1, 1, 40, "Um ataque devastador, capaz de causar grandes danos"),
]

const playerActions = [
    new Action('Ataque Rápido', 5, 'damage', 'enemy', 1, 1, 20, "Um ataque simples, mas efetivo"),
    new Action('Cura Leve', 10, 'heal', 'self', 1, 1, 10, "Uma cura sútil, capaz de aliviar ferimentos leves"),
    new Action('Cura Forte', 20, 'heal', 'self', 1, 1, 35, "Uma cura poderosa, capaz de recuperar ferimentos pesados"),
    new Action('Golpe Poderoso', 15, 'damage', 'enemy', 2, 1, 40, "Um ataque devastador, capaz de causar grandes danos"),
]

const default_volume = 0;


const hero = new Player('Kris', 120, 25, 10, 2, playerActions)
const knight = new Player('Susie', 20, 10, 20, 5, playerActions);
const prince = new Player('Ralsei', 100, 40, 5, 0, playerActions);
const blackKnight = new Enemy('Roaring Knight', 200, 25, 5, enemyActions);
const lancer = new Enemy('Lancer', 60, 10, 2, enemyActions);

const game = new Game([hero, knight, prince, blackKnight, lancer]);


HUD.soundControlInputs(default_volume);
game.startGame();