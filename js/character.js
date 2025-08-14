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
        this.defensePower = defensePower;
        this.skills = skills;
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
        const takenDamage = (damage - this.defensePower) < 0 ? 0 : damage - this.defensePower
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

    attack(game) {
        const attackAction = new Action('Attack', 0, 'damage', 'enemy', 1, 0, this.attackPower);
        return attackAction.useAction(this, game);
    }
}