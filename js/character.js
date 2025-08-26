import { HUD } from "./hud.js";
import { Action } from "./action.js";
import { Sound } from "./sound.js";

export class Character {
    constructor(type, name, health = 100, attackPower = 5, defensePower = 0, skills = []) {
        this.type = type
        this.name = name;

        this.maxHealth = health;
        this.health = health;

        this.attackPower = attackPower;
        this.baseAttackPower = attackPower;

        this.baseDefensePower = defensePower;
        this.defensePower = defensePower;

        this.skills = skills;
        this.conditions = [];
    }

    isAlive() {
        return this.health > 0;
    }

    getHealthPercentage() {
        if (typeof this.health !== 'number' || typeof this.maxHealth !== 'number' || this.maxHealth <= 0) {
            return 0;
        }
        const percent = (this.health / this.maxHealth) * 100;
        return isFinite(percent) ? percent : 0;
    }

    getSPPercentagem() {
        if (typeof this.sp !== 'number' || typeof this.maxSP !== 'number' || this.maxSP <= 0) {
            return 0;
        }
        const percent = (this.sp / this.maxSP) * 100;
        return isFinite(percent) ? percent : 0;
    }

    getSkills() {
        return this.skills;
    }

    takeDamage(damage) {
        const protectedDamage = Math.floor(damage - (this.defensePower * 0.6));
        const takenDamage = protectedDamage < 0 ? 0 : protectedDamage;
        this.health -= takenDamage;
        if (this.health < 0) this.health = 0;
        HUD.updateActorStats(this);
        HUD.playScreenDamageAnim();
        Sound.playDamageSFX();
        HUD.addEventLog('damage', `${this.name} recebeu ${takenDamage} de dano.`);
    }

    healDamage(healing) {
        this.health += healing;
        if (this.health > this.maxHealth) this.health = this.maxHealth;
        HUD.updateActorStats(this);
        HUD.playScreenHealingAnim();
        Sound.playHealSFX();
        HUD.addEventLog('action', `${this.name} recebeu ${healing} de cura.`);
    }

    resetStats() {
        this.attackPower = this.baseAttackPower;
        this.defensePower = this.baseDefensePower;
    }

    applyCondition(condition, duration = 1) {
        if( this.conditions.some(c => c.conditionName === condition)) {
            this.conditions.find(c => c.conditionName === condition).duration += duration;
            if(this.conditions.find(c => c.conditionName === condition).duration > 3) {
                this.conditions.find(c => c.conditionName === condition).duration = 3;
            }
        } else {
            this.conditions.push({ conditionName:condition, duration:duration });
        }
        HUD.addEventLog('action', `${this.name} recebeu ${condition} por ${duration} rodada(s).`);
        HUD.playScreenBuffAnim();

    }

    checkConditions() {
        this.conditions.forEach(condition => {
            if (condition.duration > 0) {
                this.resetStats();
                this.procConditions();
                condition.duration--;
                if (condition.duration === 0) {
                    this.conditions = this.conditions.filter(c => c.conditionName !== condition.conditionName);
                }
            }
        });
    }

    procConditions(){
        this.conditions.forEach(condition => {
            switch(condition.conditionName) {
                case 'block':
                    this.defensePower = this.baseDefensePower * 2;
                    break;

                case 'attack_buff':
                    this.attackPower = Math.floor(this.baseAttackPower * 1.5);
                    break;

                case 'defense_buff':
                    this.defensePower = Math.floor(this.baseDefensePower * 1.5);
                    break;

                case 'burn':
                    this.takeDamage(5);
                    break;

                case 'bleed':
                    this.defensePower = this.defensePower - 3;
                    break;

                // Adicione outros casos conforme necessário
            }

        });
    }

    attack(game) {
        const attackAction = new Action('Attack', 0, ['damage'], 'enemy', 1, 0, this.attackPower);
        return attackAction.useAction(this, game);
    }

}