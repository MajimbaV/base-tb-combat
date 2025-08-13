
const hudCharStats = document.querySelector('.character-stats');


const attackButton = document.querySelector('#attack-button');
const skillsButton = document.querySelector('#skills-button');
const itemButton = document.querySelector('#item-button');
const blockButton = document.querySelector('#block-button');
const turnButton = document.querySelector('#end-turn-button');

const actionsButtons = document.querySelectorAll('.action-button');


const dialogContainer = document.querySelector('.container-dialog');
const dialogTurnCounter = document.querySelector('#turn-count');
const dialogContent = document.querySelector('.dialog-content');
const eventLog = []


export class HUD {

    static renderActorsStats(actor){
        const charStatsTemplate = document.getElementById("template-charStat")
        const charStatsFragment = charStatsTemplate.content.cloneNode(true)

        const charStatDiv = charStatsFragment.querySelector(".charStat")
        const charStatHP = charStatsFragment.querySelector(".charHealth-value")
        const charStatSP = charStatsFragment.querySelector(".charSpecial-value")
        const charStatName = charStatsFragment.querySelector(".charName")
        // const charStatIcon = charStatsFragment.querySelector(".charStat-icon")

        charStatDiv.id = `charStats-${actor.name}`
        charStatDiv.dataset.charStatId = `charStats-${actor.name}`

        charStatName.textContent = actor.name
        charStatHP.textContent = actor.health
        charStatSP.textContent = actor.sp

        if(actor.type === "enemy"){
            charStatDiv.classList.add("enemyStat")
        }

        // charStatIcon.setAttribute("src", characterData.stat_sprite_url)
        // charStatIcon.setAttribute("alt", `Ícone de Status de ${characterData.name}`)

        hudCharStats.appendChild(charStatDiv)

        return charStatDiv
    }

    static updateActorStats(actor) {
        const charStatDiv = document.getElementById(`charStats-${actor.name}`);
        if (charStatDiv) {
            const charStatHP = charStatDiv.querySelector(".charHealth-value");
            const charHPBar = charStatDiv.querySelector(".charHealthBar");
            const charStatSP = charStatDiv.querySelector(".charSpecial-value");
            const charSPBar = charStatDiv.querySelector(".charSpecialBar");
            charStatHP.textContent = actor.health;
            charHPBar.value = actor.getHealthPercentage();
            if(actor.type === 'player') {
                charStatSP.textContent = actor.sp;
                charSPBar.value = actor.getSPPercentagem();
            }
        }
    }

    static renderButtons(game){
        attackButton.addEventListener('click', () => {
            if (game.currentActor.attack(game.actors.find(actor => actor.type === 'enemy' && actor.isAlive()))) {
                game.changeActor();
            }
        });

        skillsButton.addEventListener('click', () => {
            if(game.currentActor.randomAction(game.actors)) {
                game.changeActor();
            }
        });

        itemButton.addEventListener('click', () => {
            game.currentActor.healDamage(20);
            game.changeActor();
        });

        turnButton.addEventListener('click', () => {
            HUD.addEventLog('system', `Turno do ${game.currentActor.name} pulado.`);
            game.changeActor();
        });
    }


    static disableInputs(){ 
        actionsButtons.forEach(button => button.disabled = true);
    }

    static enableInputs(){ 
        actionsButtons.forEach(button => button.disabled = false);
    }

    static addEventLog(type, detail = '') {
        const event = {type: type, detail: detail, timestamp: new Date().toLocaleTimeString()};
        eventLog.push(event);
        console.log(event);
        this.renderDialog();
    }

    static updateTurnCounter(turnCount) {
        dialogTurnCounter.textContent = `(Turno: ${turnCount})`;
    }

    static renderDialog() {
        dialogContent.textContent = ""
        for (const event of eventLog) {
            const p = document.createElement('p');
            p.textContent = `[${event.timestamp}] ${event.detail}`;
            p.classList.add(event.type)
            dialogContent.appendChild(p);
    }
}
}