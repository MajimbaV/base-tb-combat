import { HUD } from "./hud.js";
import { Action } from "./action.js";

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
        return (this.health / this.maxHealth) * 100;
    }

    takeDamage(damage) {
        const takenDamage = (damage - this.defensePower) < 0 ? 0 : damage - this.defensePower
        this.health -= takenDamage;
        if (this.health < 0) this.health = 0;
        HUD.updateActorStats(this);
        HUD.addEventLog('damage', `${this.name} recebeu ${takenDamage} de dano.`);
    }

    healDamage(healing) {
        this.health += healing;
        if (this.health > this.maxHealth) this.health = this.maxHealth;
        HUD.updateActorStats(this);
        HUD.addEventLog('action', `${this.name} recebeu ${healing} de cura.`);
    }

    attack(target) {
        const attackAction = new Action('Attack', 0, 'damage', target, 0, this.attackPower);
        return attackAction.procAction(this);
    }
}