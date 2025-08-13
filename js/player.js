
import { Character } from './character.js';
import { Action } from './action.js';
import { HUD } from './hud.js';

export class Player extends Character {
    constructor(name, health, sp, attackPower, defensePower, skills) {
        super('player', name, health, attackPower, defensePower, skills);
        this.maxSP = sp;
        this.sp = sp;
    }

    // Ações específicas aos personagens de jogador

    reduceSP(cost) {
        this.sp -= cost;
        HUD.updateActorStats(this);
    }

    getSPPercentagem(){
        return (this.sp / this.maxSP) * 100;
    }

    randomAction(actors) {
        const action = this.skills[Math.floor(Math.random() * this.skills.length)];
        return action.procAction(this, actors)
    }

    block(){
        const blockAction = new Action('Block', 'defense', 0, `${this.name} se preparou para bloquear ataques.`, 0, this);
        blockAction.procAction();
    }

}