
import { Character } from './character.js';
import { Action } from './action.js';

export class Player extends Character {
    constructor(name, health, sp, attackPower, defensePower, skills) {
        super('player', name, health, attackPower, defensePower, skills);
        this.sp = sp
    }

    // Ações específicas aos personagens de jogador

    block(){
        const blockAction = new Action('Block', 'defense', 0, `${this.name} se preparou para bloquear ataques.`, 0, this);
        blockAction.procAction();
    }

}