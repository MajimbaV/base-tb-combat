import { HUD } from "./hud.js";

export class Action {
    constructor(name, cost = 0, effect, target, duration = 0, value = 0, detail = ''){
        this.actionName = name
        this.cost = cost;
        this.effect = effect;
        this.target = target;
        this.duration = duration;
        this.value = value;
        this.detail = detail;
    }

    getRandomPlayerTarget(actors) {
        const players = actors.filter(actor => actor.type === 'player' && actor.isAlive());
        const target = players[Math.floor(Math.random() * players.length)];

        return target;
    }

    getRandomEnemyTarget(actors) {
        const enemies = actors.filter(actor => actor.type === 'enemy' && actor.isAlive());
        const target = enemies[Math.floor(Math.random() * enemies.length)];

        return target;
    }


    procAction(user, actors){
        if(this.target === 'player_random') {
            this.target = this.getRandomPlayerTarget(actors);
        } else if(this.target === 'enemy_random') {
            this.target = this.getRandomEnemyTarget(actors);
        } else if(this.target === 'self') {
            this.target = user;
        }

        HUD.addEventLog('action', `${user.name} usou ${this.actionName} em ${this.target.name}.`);

        switch(this.effect) {
            case 'damage':
                this.target.takeDamage(this.value);
                break;
            case 'heal':
                this.target.healDamage(this.value);
                break;
            case 'defense':
                this.target.defensePower += this.value;
                break;
            default:
                console.error('Tipo de ação desconhecido:', this.effect);
        }

        
    }



}