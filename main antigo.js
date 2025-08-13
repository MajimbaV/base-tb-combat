import { handleTurn, enemyAction } from './js/game.js';


const dialogContainer = document.querySelector('.container-dialog');
const dialogContent = document.querySelector('.dialog-content');
const commandInput = document.querySelector('#input-command');
const commandTypeSelect = document.querySelector('#select-command-type');
const sendButton = document.querySelector('#send-command-button');
const turnButton = document.querySelector('#end-turn-button');

const eventLog = []
let currentActor = 'player';

sendButton.addEventListener('click', () => {
    const command = commandInput.value;
    const commandType = commandTypeSelect.value;
    addEventLog(commandType, `: ${command}`);
    commandInput.value = '';
});

turnButton.addEventListener('click', () => {
    changeTurn();
});

function changeTurn() {
    currentActor = handleTurn(currentActor);
    addEventLog('system', `É o turno do ${currentActor}.`);
}

function addEventLog(type, detail = '') {
    const event = {type: type, detail: detail, timestamp: new Date().toLocaleTimeString()};
    eventLog.push(event);
    console.log(event);
    renderDialog();
}

function checkActionAvailability() {
    if (currentActor === 'player') {
        commandInput.disabled = false;
        commandTypeSelect.disabled = false;
        sendButton.disabled = false;
        turnButton.disabled = false;
    } else {
        commandInput.disabled = true;
        commandTypeSelect.disabled = true;
        sendButton.disabled = true;
        turnButton.disabled = true;
    }
}

function renderDialog() {
    dialogContent.textContent = ""
    for (const event of eventLog) {
        const p = document.createElement('p');
        p.textContent = `[${event.timestamp}] ${event.detail}`;
        p.classList.add(event.type)
        dialogContent.appendChild(p);
    }
}

// while (eventLog.length < 10) {
//     checkActionAvailability()
//     if(currentActor == 'player') {
//         continue;
//     } else {
//         enemyAction();
//         changeTurn();
//     }
// }