
import { Character } from './character.js';
import { Action } from './action.js';
import { HUD } from './hud.js';
import { Sound } from './sound.js';

export class Player extends Character {
    constructor(name, health, sp, attackPower, defensePower, skills) {
        super('player', name, health, attackPower, defensePower, skills);
        this.maxSP = sp;
        this.sp = sp;
    }

    // Ações específicas aos personagens de jogador

    recoverSP(amount) {
        this.sp += amount;
        if (this.sp > this.maxSP) {
            this.sp = this.maxSP;
        }
        HUD.updateActorStats(this);
        HUD.playScreenHealingAnim();
        Sound.playHealSFX();
        HUD.addEventLog('action', `${this.name} recuperou ${amount} de SP`);
    }

    reduceSP(cost) {
        this.sp -= cost;
        if(this.sp < 0) this.sp = 0;
        HUD.updateActorStats(this);
    }

    getSPPercentagem(){
        return (this.sp / this.maxSP) * 100;
    }

    block(){
        this.applyCondition('block');
        this.procConditions();
        this.recoverSP(5)
        HUD.addEventLog('action', `${this.name} se preparou para bloquear ataques.`);
    }
}