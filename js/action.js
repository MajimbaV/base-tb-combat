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
        console.log(players);
        const target = players[Math.floor(Math.random() * players.length)];

        return target;
    }

    getRandomEnemyTarget(actors) {
        const enemies = actors.filter(actor => actor.type === 'enemy' && actor.isAlive());
        const target = enemies[Math.floor(Math.random() * enemies.length)];

        return target;
    }


    procAction(user, actors){
        let chosen_target = this.target

        if(this.target === 'player_random') {
            chosen_target = this.getRandomPlayerTarget(actors);
        } else if(this.target === 'enemy_random') {
            chosen_target = this.getRandomEnemyTarget(actors);
        } else if(this.target === 'self') {
            chosen_target = user;
        }

        if(user.type === 'player') {
            if(this.cost > user.sp) {
                HUD.addEventLog('error', `${user.name} não tem SP suficiente para usar ${this.actionName}.`);
                return 0;
            }
            user.reduceSP(this.cost);
        }

        HUD.addEventLog('action', `${user.name} usou ${this.actionName} em ${chosen_target.name}.`);


        switch(this.effect) {
            case 'damage':
                chosen_target.takeDamage(this.value);
                return 1;
            case 'heal':
                chosen_target.healDamage(this.value);
                return 1;
            case 'defense':
                chosen_target.defensePower += this.value;
                return 1;
            default:
                console.error('Tipo de ação desconhecido:', this.effect);
                return 0;
        }

        
    }



}