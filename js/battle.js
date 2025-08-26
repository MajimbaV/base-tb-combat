import { Game } from './game.js'
import { HUD } from './hud.js'
import { Player } from './player.js'
import { Enemy } from './enemy.js'
import { Action } from "./action.js";
import { Item } from './item.js';

async function getPlayersData(){
    const charactersData = "./data/playable_characters.json";
    const response = await fetch(charactersData);
    const playersCharacters = await response.json();

    return playersCharacters;
}

async function getEnemyData() {
    const charactersData = "./data/enemy_characters.json";
    const response = await fetch(charactersData);
    const enemyCharacters = await response.json();

    return enemyCharacters;
}

function chooseRandomCharacters(charactersData, number=1) {
    const randomCharacters = []
    while(randomCharacters.length < number) {
        const randomIndex = Math.floor(Math.random() * charactersData.length);
        if(randomCharacters.includes(charactersData[randomIndex])) continue; // Evita duplicatas
        randomCharacters.push(charactersData[randomIndex]);
    }
    return randomCharacters;
}


function createPlayerParty(characters = []){
    const party = [];

    characters.forEach(character => {
        const skills = character.skills.map(skill => new Action(
            skill.actionName,
            skill.cost,
            skill.effects,
            skill.targetType,
            skill.targetQuantity,
            skill.duration,
            skill.value,
            skill.detail
        ));
        const player = new Player(
            character.name,
            character.health,
            character.sp,
            character.attackPower,
            character.defensePower,
            skills
        );
        party.push(player);
    });

    return party;
}


function createEnemyParty(characters = []){
    const party = [];

    characters.forEach(character => {
        const skills = character.skills.map(skill => new Action(
            skill.actionName,
            skill.cost,
            skill.effects,
            skill.targetType,
            skill.targetQuantity,
            skill.duration,
            skill.value,
            skill.detail
        ));
        const enemy = new Enemy(
            character.name,
            character.health,
            character.attackPower,
            character.defensePower,
            skills
        );
        party.push(enemy);
    });

    return party;
}

const playerItems = [
    new Item('Poção de Vida', ['heal'], 1, 'player', 1, 0, 30, "Uma poção que restaura 30 HP."),
    new Item('Poção de Mana', ['recovery'], 1, 'player', 1, 0, 20, "Uma poção que restaura 20 MP."),
    new Item('Elixir', ['heal', 'recovery'], 1, 'player', 1, 0, 50, "Um elixir que restaura 50 HP e MP."),
]

const default_volume = 0.2;

const pcData = await getPlayersData();
const enemyData = await getEnemyData();
const playerParty = createPlayerParty(sessionStorage.getItem('usedParty') ? JSON.parse(sessionStorage.getItem('usedParty')) : chooseRandomCharacters(pcData, 3));
const enemyParty = createEnemyParty(sessionStorage.getItem('usedEnemies') ? JSON.parse(sessionStorage.getItem('usedEnemies')) : chooseRandomCharacters(enemyData, 2));

const game = new Game([...playerParty, ...enemyParty], playerItems);


HUD.soundControlInputs(default_volume);
game.startGame();