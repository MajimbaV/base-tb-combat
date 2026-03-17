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

async function getItemsData() {
    const itemsData = "./data/items.json";
    const response = await fetch(itemsData);
    const items = await response.json();

    return items;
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

function chooseRandomItems(itemsData, number=1) {
    const randomItems = []
    for(let i = 0; i < number; i++){
        const randomIndex = Math.floor(Math.random() * itemsData.length);
        const item = itemsData[randomIndex];
        const found = randomItems.find(it => it.name === item.name);
        if(found){
            found.quantity++;
        } else {
            randomItems.push({...item, quantity: 1});
        }
    }
    return randomItems;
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


function createPlayerInventory(items = []) {
    const inventory = [];

    items.forEach(item => {
        const newItem = new Item(
            item.name,
            item.cost,
            item.effects,
            item.quantity,
            item.target_type,
            item.target_quantity,
            item.duration,
            item.value,
            item.details
        );
        inventory.push(newItem);
    });

    return inventory;
}



const default_volume = 0.2;

const pcData = await getPlayersData();
const enemyData = await getEnemyData();
const itemsData = await getItemsData();
const playerParty = createPlayerParty(sessionStorage.getItem('usedParty') ? JSON.parse(sessionStorage.getItem('usedParty')) : chooseRandomCharacters(pcData, 3));
const enemyParty = createEnemyParty(sessionStorage.getItem('usedEnemies') ? JSON.parse(sessionStorage.getItem('usedEnemies')) : chooseRandomCharacters(enemyData, 2));
const playerItems = createPlayerInventory(sessionStorage.getItem('usedItems') ? JSON.parse(sessionStorage.getItem('usedItems')) : chooseRandomItems(itemsData, 5));

const game = new Game([...playerParty, ...enemyParty], playerItems);


HUD.soundControlInputs(default_volume);
game.startGame();