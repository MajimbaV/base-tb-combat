import { Character } from './character.js';


export class Enemy extends Character {
    constructor(name, health, attackPower, defensePower, skills) {
        super('enemy', name, health, attackPower, defensePower, skills);
    }

    randomAction(game) {
        const action = this.skills[Math.floor(Math.random() * this.skills.length)];
        return action.getTargets(this, game)
    }
}