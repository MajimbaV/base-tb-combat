import { Action } from "./action.js";
import { HUD } from "./hud.js";

export class Item extends Action {
    constructor(name, cost, effects, quantity, targetType = 'player', targetQuantity = "single", duration = 0, value = 0, detail = '') {
        super(name, cost, effects, targetType, targetQuantity, duration, value, detail);
        this.quantity = quantity;
    }


    useItem(user, game){
        return this.getTargets(user, game);
    }

    procAction(user, game, targets){
        let chosen_targets = targets;
        let actionSuccess = true;

        if(!chosen_targets || chosen_targets.length === 0) {
            return 0; // Ação não procede por falta de alvo
        }

        const chosen_targetsNames = chosen_targets.map(target => target.name).join(", ");
        HUD.addEventLog('action', `${user.name} usou ${this.actionName} em ${chosen_targetsNames}.`);

        

        chosen_targets.forEach(target => {
            this.effects.forEach(effect => {
                switch(effect) {
                    case 'damage':
                        target.takeDamage(this.value);
                        this.getSoundEffect();
                        break;
                    case 'burn':
                        target.applyCondition('burn', this.duration);
                        this.getSoundEffect();
                        break;
                    case 'heal':
                        target.healDamage(this.value);
                        this.getSoundEffect();
                        break;
                    case 'recovery':
                        target.recoverSP(this.value);
                        this.getSoundEffect();
                        break;
                    case 'defense_buff':
                        target.applyCondition('defense_buff', this.duration);
                        this.getSoundEffect();
                        break;
                    default:
                        console.error('Tipo de ação desconhecido:', this.effects);
                        actionSuccess = false;
                }
            });
        });

        if(actionSuccess){
            game.reduceItem(this.actionName, 1);
            game.changeActor();
        }
    }
}