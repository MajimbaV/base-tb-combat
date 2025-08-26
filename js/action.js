import { HUD } from "./hud.js";
import { Sound } from "./sound.js";


export class Action {
    constructor(name, cost = 0, effects = [], targetType, targetQuantity = "single", duration = 0, value = 0, detail = ''){
        this.actionName = name
        this.cost = cost;
        this.effects = effects;
        this.targetType = targetType;
        this.targetQuantity = targetQuantity
        this.duration = duration;
        this.value = value;
        this.detail = detail;
    }

    useAction(user, game){
        if(user.type === 'player') {
            if(this.cost > user.sp) {
                HUD.addEventLog('error', `${user.name} não tem SP suficiente para usar ${this.actionName}.`);
                return 0;
            }
            return this.getTargets(user, game);
        }
    }

    async getTargets(user, game) {
        const actors = game.actors;
        let targets;

        console.log('User:', user.type);

        if(user.type === 'enemy') {
            if(this.targetType === 'player' || this.targetType === 'player_random') {
                targets = this.getRandomTarget(actors, 'player');
            } else if(this.targetType === 'enemy' || this.targetType === 'enemy_random') {
                targets = this.getRandomTarget(actors, 'enemy');
            } else if(this.targetType === 'self') {
                targets = [user];
            }
        }

        if (user.type === 'player' && this.targetType !== 'enemy_random' && this.targetType !== 'player_random' && this.targetType !== 'self') {
            targets = await HUD.showTargetSelection(actors, this.targetType, this.targetQuantity);
        } else {
            if (this.targetType === 'enemy_random') {
                targets = this.getRandomTarget(actors, 'enemy');
            } else if (this.targetType === 'player_random') {
                targets = this.getRandomTarget(actors, 'player');
            } else if (this.targetType === 'self') {
                targets = [user];
            }
        }
        return this.procAction(user, game, targets);
    }

    getRandomTarget(actors, type = 'enemy') {
        const possible_actors = actors.filter(actor => actor.type === type && actor.isAlive());
        const targets = []
        while(targets.length < this.targetQuantity && possible_actors.length > 0) {
            const randomIndex = Math.floor(Math.random() * possible_actors.length);
            targets.push(possible_actors[randomIndex]);
            possible_actors.splice(randomIndex, 1); // Remove o jogador selecionado para evitar duplicatas
        }
        return targets;
    }

    getSoundEffect() {
        switch (this.effects[0]) {
            case 'damage':
                if(this.value > 20) {
                    return Sound.playBigAttackSFX();
                } else {
                    return Sound.playSmallAttackSFX();
                }
            case 'heal':
                return Sound.playSpellSFX();
            case 'defense':
                return null;
            default:
                return null;
        }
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
                        const dealedDamage = Math.floor(parseInt(this.value) + parseInt(user.attackPower/2));
                        target.takeDamage(dealedDamage);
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
                    case 'defense_buff':
                        target.applyCondition('defense_buff', this.duration);
                        this.getSoundEffect();
                        break;
                    default:
                        actionSuccess = false;
                        console.error('Tipo de ação desconhecido:', this.effects);
                }
            });
        });

        if(actionSuccess){
            if(user.type === 'player') {
                user.reduceSP(this.cost);
            }
            game.changeActor();
        }
    }
}