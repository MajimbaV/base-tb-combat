import { HUD } from "./hud.js";
import { Sound } from "./sound.js";

const gameStates = {
    PLAYER_TURN: 'player_turn',
    ENEMY_TURN: 'enemy_turn',
    WAITING_ACTION: 'waiting_action',
    GAME_OVER: 'game_over'
}

export class Game {
    constructor(characters, inventory = []) {
        this.state = gameStates.WAITING_ACTION;
        this.actors = characters;
        this.inventory = inventory;
        
        this.currentActor = this.actors[0];
        this.turnCount = 0;
    }

    static maxInventorySize = 10;

    addItem(item) {
        const existingItem = this.inventory.find(i => i.actionName === item.actionName);
        if (existingItem) {
            existingItem.quantity += item.quantity;
        } else if (this.inventory.length < Game.maxInventorySize) {
            this.inventory.push(item);
        }else{
            HUD.addEventLog('error', 'Inventário cheio! Não é possível adicionar mais itens.');
        }
    }

    reduceItem(itemName, quantity) {
        const item = this.inventory.find(item => item.actionName === itemName);
        if (item) {
            item.quantity -= quantity;
            if (item.quantity <= 0) {
                this.inventory = this.inventory.filter(item => item.actionName !== itemName);
            }
        }
    }

    get turnCount() {
        return this.turnCount;
    }

    addTurnCount() {
        this.turnCount++;
        HUD.updateTurnCounter(this.turnCount);
    }

    startGame(){
        this.state = gameStates.PLAYER_TURN;
        this.addTurnCount();
        this.actors.forEach(actor => {
            HUD.renderActorsStats(actor);
        });
        HUD.renderButtons(this);

        Sound.playBattleStartSFX();
        setTimeout(() => {
            Sound.getBGM(sessionStorage.getItem('battleMusic'));
        }, 1500);

        HUD.checkActorState(this.currentActor, this.actors);
        HUD.addEventLog('system', 'O jogo começou!');
        HUD.addEventLog('system', `É o turno de ${this.currentActor.name}.`);
    }

    checkWin(){
        const allEnemiesDefeated = this.actors.every(actor => actor.type === 'player' || !actor.isAlive());
        if (allEnemiesDefeated) {
            HUD.addEventLog('system', 'Todos os inimigos foram derrotados! Você venceu!');
            this.state = gameStates.GAME_OVER;
        }
        const allPlayersDefeated = this.actors.every(actor => actor.type === 'enemy' || !actor.isAlive());
        if (allPlayersDefeated) {
            HUD.addEventLog('system', 'Todos os jogadores foram derrotados! Você perdeu!');
            this.state = gameStates.GAME_OVER;
        }
    }

    changeActor(){
        const currentIndex = this.actors.indexOf(this.currentActor);
        let nextIndex = (currentIndex + 1) % this.actors.length;
        this.currentActor = this.actors[nextIndex];
        if(!this.currentActor.isAlive()) return this.changeActor(); // Pula atores mortos
        HUD.disableInputs();
        setTimeout(() => {
            this.handleTurnStates();
        }, 1000);
    }

    handleTurnStates(){
        if(this.currentActor.type == 'player'){
            this.state = gameStates.PLAYER_TURN;
        } else {
            this.state = gameStates.ENEMY_TURN;
        }
        this.handleTurn();
    }

    handleTurn(){
        this.checkWin();
        if (this.state !== gameStates.GAME_OVER){
            this.addTurnCount();
            HUD.checkActorState(this.currentActor, this.actors);
            if (this.state === gameStates.PLAYER_TURN) {
                HUD.enableInputs();
                HUD.addEventLog('system', `É o turno de ${this.currentActor.name}.`);
                this.currentActor.checkConditions();
            }
            else if (this.state === gameStates.ENEMY_TURN) {
                HUD.addEventLog('system', `É o turno de ${this.currentActor.name}.`);
                this.currentActor.checkConditions();
                setTimeout(() => {
                    this.currentActor.randomAction(this);
                }, 1000);
            }

        }else{
            HUD.disableInputs();
        }
}
}

