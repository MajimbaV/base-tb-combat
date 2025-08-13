import { Game } from '/js/game.js'
import { HUD } from '/js/hud.js'
import { Player } from '/js/player.js'
import { Enemy } from '/js/enemy.js'
import { Action } from "/js/action.js";


const actions = [
    new Action('Ataque Rápido', 5, 'damage', 'player_random', 0, 20),
    new Action('Cura Leve', 10, 'heal', 'self', 0, 10),
    new Action('Golpe Poderoso', 15, 'damage', 'player_random', 0, 40),
]


const hero = new Player('Hero', 120, 25, 10, 2)
const knight = new Player('Knight', 20, 10, 20, 5);
const prince = new Player('Prince', 100, 40, 5, 0);
const blackKnight = new Enemy('Black Knight', 200, 25, 5, actions);

const game = new Game([hero, knight, prince, blackKnight]);



game.startGame();