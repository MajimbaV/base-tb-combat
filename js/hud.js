import { Sound } from "./sound.js";

const hudCharStats = document.querySelector('.character-stats');


const attackButton = document.querySelector('#attack-button');
const skillsButton = document.querySelector('#skills-button');
const itemButton = document.querySelector('#item-button');
const blockButton = document.querySelector('#block-button');
const turnButton = document.querySelector('#end-turn-button');

const actionsButtons = document.querySelectorAll('.action-button');
const skillList = document.getElementById("skills-container");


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

        charStatDiv.id = `charStats-${actor.name.replace(/\s+/g, '-')}`
        charStatDiv.dataset.charStatId = `charStats-${actor.name.replace(/\s+/g, '-')}`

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
        const charStatDiv = document.getElementById(`charStats-${actor.name.replace(/\s+/g, '-')}`);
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

    static soundControlInputs(default_volume){
        const volumeMusic = document.getElementById("volume-music");
        const volumeSFX = document.getElementById("volume-sfx");
        volumeMusic.value = default_volume * 100;
        volumeSFX.value = default_volume * 100;
        Sound.setBGMVolume(default_volume);
        Sound.setSFXVolume(default_volume);

        volumeMusic.addEventListener("input", (event) => {
            const volume = (event.target.value)/100;
            Sound.setBGMVolume(volume); // Adjust music volume
        });

        volumeSFX.addEventListener("input", (event) => {
            const volume = (event.target.value)/100;
            Sound.setSFXVolume(volume); // Adjust SFX volume
        });
    }

    static checkActorState(acting_actor, actors) {
        actors.forEach(actor => {
            const charStatDiv = document.getElementById(`charStats-${actor.name.replace(/\s+/g, '-')}`);
            if (charStatDiv) {
                if (!actor.isAlive()) {
                    charStatDiv.classList.add("dead");
                    charStatDiv.classList.remove("acting");
                } else if (acting_actor === actor) {
                    charStatDiv.classList.add("acting");
                } else {
                    charStatDiv.classList.remove("acting");
                    charStatDiv.classList.remove("dead");
                }
            }
        });
    }

    static renderButtons(game){
        actionsButtons.forEach(button => {
            button.addEventListener('mouseenter', () => {
                Sound.playMenuHoverSFX();
            });
        });

        attackButton.addEventListener('click', () => {
            if(skillList.classList.contains("active")) {
                this.showSkillList()
            }
            if (game.currentActor.attack(game)) {
                Sound.playMenuSelectSFX();
            }
        });

        skillsButton.addEventListener('click', () => {
            Sound.playMenuSelectSFX();
            this.getSkills(game)
            this.showSkillList();
            this.clearTargetSelectionHandlers();
        });

        itemButton.addEventListener('click', () => {
            Sound.playMenuSelectSFX();
            game.currentActor.healDamage(20);
            game.changeActor();
        });

        turnButton.addEventListener('click', () => {
            Sound.playMenuSelectSFX();
            HUD.addEventLog('system', `Turno do ${game.currentActor.name} pulado.`);
            game.changeActor();
        });
    }

    static createSkillEntry(game, skill) {
        const skillTemplate = document.getElementById("template-skill-entry");
        const skillEntry = skillTemplate.content.cloneNode(true);
        const skillEntryDiv = skillEntry.querySelector(".skill-entry");
        skillEntryDiv.querySelector(".skill-name").textContent = skill.actionName;
        skillEntryDiv.querySelector(".skill-cost-value").textContent = skill.cost;

        skillEntryDiv.addEventListener('mouseenter', () => {
            this.updateSkillDetail(skill);
            Sound.playMenuHoverSFX();
        });

        skillEntryDiv.addEventListener('click', () => {
            if(skill.useAction(game.currentActor, game)){
                Sound.playMenuSelectSFX();
                this.showSkillList();
            }
            
        });

        return skillEntryDiv;
    }

    static updateSkillDetail(skill){
        const skillDetails = document.querySelector(".skill-details");
        skillDetails.innerHTML = `
            <p>${skill.detail}</p>
            <p>${skill.effect}</p>
            <p>${skill.target}</p>
        `;
    }

    static getSkills(game){
        const skills = game.currentActor.getSkills();
        const skillsContainer = document.getElementById("skills-container");
        const skillsList = skillsContainer.querySelector(".skills-list");
        skillsList.innerHTML = ""; // Clear previous skills
        skills.forEach(skill => {
            const skillEntry = this.createSkillEntry(game, skill)
            if(game.currentActor.sp < skill.cost){
                skillEntry.classList.add("disabled");
            }
            skillsList.appendChild(skillEntry);
        });
    }

    static showSkillList(){
        skillList.classList.toggle("active");
    }

    static activeClickHandlers = [];

    static showTargetSelection(actors, targetType = 'enemy', numberOfTargets = 1) {
        // Limpa handlers anteriores
        if( this.activeClickHandlers.length > 0) {
            this.clearTargetSelectionHandlers();
            return 0;
        }
        const filteredActors = actors.filter(actor => actor.type === targetType && actor.isAlive());
        const actorElements = document.querySelectorAll('.charStat');
        let currentTargets = 0;
        const selectedTarget = [];

        return new Promise((resolve) => {
            filteredActors.forEach(actor => {
                actorElements.forEach(element => {
                    if (element.dataset.charStatId === `charStats-${actor.name.replace(/\s+/g, '-')}`) {
                        element.classList.add('target-option');
                        const handler = () => {
                            element.classList.toggle('target-selected');
                            currentTargets += element.classList.contains('target-selected') ? 1 : -1;
                            if(!selectedTarget.includes(actor)) {
                                selectedTarget.push(actor);
                            }else {
                                selectedTarget.splice(selectedTarget.indexOf(actor), 1);
                            }
                            if(currentTargets === numberOfTargets || currentTargets === filteredActors.length) {
                                // Remove listeners e classes
                                HUD.clearTargetSelectionHandlers();
                                resolve(selectedTarget);
                            }
                        };
                        element.addEventListener('click', handler);
                        HUD.activeClickHandlers.push({el: element, fn: handler});
                    }
                });
            });
        });
    };
    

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

    static playScreenDamageAnim() {
        document.body.classList.add('screenDamage');
        setTimeout(() => {
            document.body.classList.remove('screenDamage');
        }, 500);
    }

    static playScreenHealingAnim() {
        document.body.classList.add('screenHealing');
        setTimeout(() => {
            document.body.classList.remove('screenHealing');
        }, 500);
    }

    static clearTargetSelectionHandlers() {
        // Remove event listeners
        HUD.activeClickHandlers.forEach(({el, fn}) => {
            if (el && fn) el.removeEventListener('click', fn);
        });
        HUD.activeClickHandlers = [];

        // Limpa classes visuais
        const actorElements = document.querySelectorAll('.charStat');
        actorElements.forEach(el => {
            el.classList.remove('target-option');
            el.classList.remove('target-selected');
        });
    }
}