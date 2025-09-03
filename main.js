const tabs = document.querySelectorAll('.tab');
const tabsContent = document.querySelectorAll('.tab-content');

const characterForm = document.getElementById('character-form');

const addMemberButton = document.getElementById('add-member');
const addEnemyButton = document.getElementById('add-enemy');
const addSkillButton = document.getElementById('add-skill');
const startGameButton = document.getElementById('start-button');

const maxPartySizeInput = document.getElementById('max-party-size');
const maxEnemySizeInput = document.getElementById('max-enemy-size');

const downloadCharactersAnchor = document.getElementById('download-characters-anchor');
const uploadCharactersInput = document.getElementById('upload-characters-input');
const downloadEnemiesAnchor = document.getElementById('download-enemies-anchor');
const uploadEnemiesInput = document.getElementById('upload-enemies-input');


function initTabs() {
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.target;
            setActiveTab(target);
        });
    });
}

function setActiveTab(target){
    tabs.forEach(tab => {
        tab.classList.remove('active');
    });
    const activeTab = [...tabs].find(tab => tab.dataset.target === target);
    if (activeTab) {
        activeTab.classList.add('active');
    }

    tabsContent.forEach(content => {
        content.classList.remove('active');
    });
    const activeContent = [...tabsContent].find(content => content.id === target);
    if (activeContent) {
        activeContent.classList.add('active');
    }
}


async function getPlayersData(){
    const charactersData = "./data/playable_characters.json";
    const response = await fetch(charactersData);
    const playersCharacters = await response.json();

    return playersCharacters;
}

async function getEnemyData() {
    const charactersData = "./data/enemy_characters.json";
    const response = await fetch(charactersData);
    const enemyCharacters = await response.json();

    return enemyCharacters;
}

function renderAvailableCharacters(characters, type='player') {
    let containerType = 'party-actors';
    if(type === 'enemy') {
        containerType = 'enemies-actors'
    }
    const container = document.querySelector(`.${containerType}`);
    const charactersContainer = container.querySelector('.available-characters-container');
    const cardTemplate = document.getElementById('template-character-card');
    charactersContainer.innerHTML = '';

    characters.forEach(character => {
        const cardFragment = cardTemplate.content.cloneNode(true);
        const cardDiv = cardFragment.querySelector('.character-card');
        cardDiv.querySelector('h3').textContent = character.name;
        cardDiv.querySelector('.edit-character').id = `edit-${character.id}`;
        cardDiv.querySelector('.edit-character').addEventListener('click', (event) =>  {
            event.stopPropagation();
            handleEditCharacter(event, character);
        });
        cardDiv.querySelector('p:nth-of-type(1)').textContent = `HP: ${character.health}`;
        cardDiv.querySelector('p:nth-of-type(2)').textContent = `SP: ${character.sp}`;
        
        if(type === 'enemy') {
            cardDiv.querySelector('p:nth-of-type(2)').remove();
        }
       

        cardDiv.addEventListener('click', (event) => handleCharacterSelection(event, type, character));
        charactersContainer.appendChild(cardDiv);
    });
}

function handleCharacterSelection(event, type, character) {
    let maxPartySize = parseInt(maxPartySizeInput.value) || 3;
    let maxEnemySize = parseInt(maxEnemySizeInput.value) || 1;

    if (type === 'player' && selectedParty.length >= maxPartySize) {
        alert(`Você só pode selecionar até ${maxPartySize} membros para a equipe.`);
        return;
    }

    if (type === 'enemy' && selectedEnemies.length >= maxEnemySize) {
        alert(`Você só pode selecionar até ${maxEnemySize} inimigos.`);
        return;
    }

    const selectedCard = event.currentTarget;
    const characterName = selectedCard.querySelector('h3').textContent;

    let containerType = 'party-actors';
    if(type === 'enemy') {
        containerType = 'enemies-actors'
        selectedEnemies.push(characterName);
    }else{
        selectedParty.push(characterName);
    }

    const container = document.querySelector(`.${containerType}`);

    // Adiciona o personagem à div de selecionados
    const selectedContainer = container.querySelector('.selected-characters-container');
    const selectedCardClone = document.importNode(selectedCard, true);
    selectedCardClone.querySelector('.edit-character').id = `edit-${character.id}`;
    selectedCardClone.querySelector('.edit-character').addEventListener('click', (event) =>  {
        event.stopPropagation();
        handleEditCharacter(event, character);
    });
    selectedCardClone.addEventListener('click', (event) => handleCharacterRemoval(event, type, character));
    selectedContainer.appendChild(selectedCardClone);
    // Remove o personagem da lista de disponíveis
    selectedCard.remove();

}

function handleCharacterRemoval(event, type = 'player', character){
    const removedCard = event.currentTarget;
    const characterName = removedCard.querySelector('h3').textContent;

    let containerType = 'party-actors';

    // Remove o personagem da array de selecionados
    if(type === 'enemy') {
        containerType = 'enemies-actors'
        const index = selectedEnemies.indexOf(characterName);
        if (index > -1) {
        selectedEnemies.splice(index, 1);
        }
    }else{
        const index = selectedParty.indexOf(characterName);
        if (index > -1) {
            selectedParty.splice(index, 1);
        }
    }

    // Remove o personagem da div de selecionados
    const container = document.querySelector(`.${containerType}`);
    const selectedContainer = container.querySelector('.selected-characters-container');
    selectedContainer.removeChild(removedCard);


    // Adiciona o personagem de volta à lista de disponíveis
    const availableContainer = container.querySelector('.available-characters-container');
    const availableCardClone = document.importNode(removedCard, true);
    availableCardClone.querySelector('.edit-character').id = `edit-${character.id}`;
    availableCardClone.querySelector('.edit-character').addEventListener('click', (event) =>  {
        event.stopPropagation();
        handleEditCharacter(event, character);
    });
    availableCardClone.addEventListener('click', (event) => handleCharacterSelection(event, type));
    availableContainer.appendChild(availableCardClone);

}

function handleEditCharacter(event, character) {
    event.stopPropagation();
    showForm();

    characterForm.querySelector('#char-name').value = character.name;
    characterForm.querySelector('#char-health').value = character.health;
    characterForm.querySelector('#char-sp').value = character.sp;
    characterForm.querySelector('#char-attack').value = character.attackPower;
    characterForm.querySelector('#char-defense').value = character.defensePower;

    // Preencher as skills
    const skillsFieldSet = characterForm.querySelector('fieldset[name="skills"]');
    const skillsList = skillsFieldSet.querySelector('#skills-list');
    skillsList.innerHTML = ''; // Limpar skills existentes
    character.skills.forEach(skill => {
        const skillForm = addSkillForm();
        skillForm.querySelector('.skill-actionName').value = skill.actionName;
        skillForm.querySelector('.skill-cost').value = skill.cost;
        skillForm.querySelector('.skill-duration').value = skill.duration;
        skillForm.querySelector('.skill-value').value = skill.value;
        skillForm.querySelector('.skill-targetType').value = skill.targetType;
        skillForm.querySelector('.skill-targetQuantity').value = skill.targetQuantity;
        skillForm.querySelector('.skill-detail').value = skill.detail;

        // Adicionar efeitos
        const effectsContainer = skillForm.querySelector('.skill-effect-list');
        skill.effects.forEach(effect => {
            const effectInput = addEffectInput(skillForm);
            effectInput.value = effect;
        });
        effectsContainer.children[0].remove(); // Remove o primeiro efeito vazio adicionado por padrão

        skillsList.appendChild(skillForm);
    });

    characterForm.removeEventListener('submit', addCharacter);
    characterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        editCharacter(character);
    });
}

function showForm(isEnemy = false) {
    characterForm.classList.remove('hidden');
    if (isEnemy) {
        characterForm.classList.add('enemy-form');
    }
    document.addEventListener('click', hideFormClickOutside);
}

function hideFormClickOutside(event) {
    if (!characterForm.contains(event.target) && !event.target.classList.contains('add-button')) {
        characterForm.classList.add('hidden');
        characterForm.classList.remove('enemy-form');
        document.removeEventListener('click', hideFormClickOutside);
    }
}

function resetCharacterForm() {
    characterForm.reset();
    characterForm.removeEventListener('submit', editCharacter);
    characterForm.removeEventListener('submit', addCharacter);
    characterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        addCharacter(e);
    });
    characterForm.classList.add('hidden');
    characterForm.classList.remove('enemy-form');
    characterForm.querySelector('#skills-list').innerHTML = '';
}

function addSkillForm() {
    const template = document.getElementById('template-skill-form');
    const clone = document.importNode(template.content, true);
    document.getElementById('skills-list').appendChild(clone);

    const lastSkillForm = document.getElementById('skills-list').lastElementChild;
    const addEffectButton = lastSkillForm.querySelector('.add-effect');
    addEffectButton.addEventListener('click', () => addEffectInput(lastSkillForm));

    const removeSkillButton = lastSkillForm.querySelector(".remove-skill");
    removeSkillButton.addEventListener('click', removeSkillForm);

    return lastSkillForm;
}

function removeSkillForm(event){
    event.stopPropagation();
    const skillForm = event.currentTarget.closest('.skill-form');
    skillForm.remove();
}

function addEffectInput(skillDiv){
    const effectInput = skillDiv.querySelector(".skill-effect-input");
    const clone = document.importNode(effectInput, true);
    const removeOption = document.createElement('option');
    removeOption.value = "remove";
    removeOption.textContent = "Remover Efeito";
    clone.appendChild(removeOption);
    skillDiv.querySelector(".skill-effect-list").appendChild(clone);

    const lastEffectInput = skillDiv.querySelector(".skill-effect-list").lastElementChild;
    lastEffectInput.addEventListener('change', (event) => {
        const value = event.target.value;
        if(value == "remove"){
            removeEffectInput(event);
        }
    });

    return lastEffectInput;
}

function removeEffectInput(event){
    event.stopPropagation();
    const effectInput = event.target
    effectInput.remove();
}

function addCharacter(event){
    event.preventDefault();
    const characterForm = event.target;
    const skillFieldSet = characterForm.querySelector('fieldset[name="skills"]');
    const skills = Array.from(skillFieldSet.querySelectorAll('.skill-form')).map(skillForm => {
        const skillData = {};
        const inputs = skillForm.querySelectorAll('input, select');
        const effects = Array.from(skillForm.querySelectorAll('.skill-effect-input')).map(effectInput => effectInput.value);
        inputs.forEach(input => {
            if(input.name && input.name !== 'skill-effect-input') {
                const inputName = input.name.replace("skill-", "")
                if(input.type === 'number') {
                    skillData[inputName] = parseInt(input.value);
                } else {
                    skillData[inputName] = input.value;
                }
            }
        });
        skillData.effects = effects;
        return skillData;
    });
    const characterData = {
        name: characterForm.querySelector('#char-name').value,
        health: parseInt(characterForm.querySelector('#char-health').value),
        sp: parseInt(characterForm.querySelector('#char-sp').value) || 0,
        attackPower: parseInt(characterForm.querySelector('#char-attack').value),
        defensePower: parseInt(characterForm.querySelector('#char-defense').value),
        skills: skills
    };

    const isEnemy = characterForm.classList.contains('enemy-form');
    if(isEnemy) {
        enemyData.push(characterData);
        renderAvailableCharacters(enemyData, 'enemy');
        storeCharacters(enemyData, 'enemy');
        resetCharacterForm();
        return
    }
    playersData.push(characterData);
    renderAvailableCharacters(playersData, 'player');
    storeCharacters(playersData);
    resetCharacterForm();

}

function editCharacter(character){
    const skillFieldSet = characterForm.querySelector('fieldset[name="skills"]');
    const skills = Array.from(skillFieldSet.querySelectorAll('.skill-form')).map(skillForm => {
        const skillData = {};
        const inputs = skillForm.querySelectorAll('input, select');
        const effects = Array.from(skillForm.querySelectorAll('.skill-effect-input')).map(effectInput => effectInput.value);
        inputs.forEach(input => {
            if(input.name && input.name !== 'skill-effect-input') {
                const inputName = input.name.replace("skill-", "")
                if(input.type === 'number') {
                    skillData[inputName] = parseInt(input.value);
                } else {
                    skillData[inputName] = input.value;
                }
            }
        });
        skillData.effects = effects;
        return skillData;
    });
    const characterData = {
        name: characterForm.querySelector('#char-name').value,
        health: parseInt(characterForm.querySelector('#char-health').value),
        sp: parseInt(characterForm.querySelector('#char-sp').value) || 0,
        attackPower: parseInt(characterForm.querySelector('#char-attack').value),
        defensePower: parseInt(characterForm.querySelector('#char-defense').value),
        skills: skills
    };

    
    if (character.type === 'enemy') {
        const characterIndex = enemyData.findIndex(c => c.name === character.name);
        if (characterIndex !== -1) {
            enemyData[characterIndex] = characterData;
            renderAvailableCharacters(enemyData, 'enemy');
            storeCharacters(enemyData, 'enemy');
            resetCharacterForm();
            return;
        }
    }else{
        const characterIndex = playersData.findIndex(c => c.name === character.name);
        if (characterIndex !== -1) {
            playersData[characterIndex] = characterData;
            renderAvailableCharacters(playersData);
            storeCharacters(playersData);
            resetCharacterForm();
            return;
        }
    }
}


function storeCharacters(characterData, type='player') {
    localStorage.setItem(`characters_${type}`, JSON.stringify(characterData));
}

function downloadCharacters(characterData) {
    const json = JSON.stringify(characterData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    downloadCharactersAnchor.href = url;
    downloadCharactersAnchor.download = 'personagens.json';
}

function loadCharacters() {
    const file = uploadCharactersInput.files[0];
    if (!file) {
        alert("Por favor, selecione um arquivo para upload.");
        return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            playersData = JSON.parse(event.target.result);
            renderAvailableCharacters(playersData);
            storeCharacters(playersData);
            console.log(playersData);
        } catch (error) {
            alert("Erro ao ler o arquivo JSON.");
            console.error(error);
        }
    };
    reader.readAsText(file);
}

function downloadEnemies(characterData) {
    const json = JSON.stringify(characterData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    downloadEnemiesAnchor.href = url;
    downloadEnemiesAnchor.download = 'inimigos.json';
}

function loadEnemies(){
    const file = uploadEnemiesInput.files[0];
    if (!file) {
        alert("Por favor, selecione um arquivo para upload.");
        return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            enemyData = JSON.parse(event.target.result);
            renderAvailableCharacters(enemyData, 'enemy');
            storeCharacters(enemyData, 'enemy');
            console.log(enemyData);
        } catch (error) {
            alert("Erro ao ler o arquivo JSON.");
            console.error(error);
        }
    };
    reader.readAsText(file);
}

function getCharacter(characterName, characters){
    return characters.find(character => character.name === characterName);
}

function chooseRandomCharacters(charactersData, number=1) {
    const randomCharacters = []
    while(randomCharacters.length < number) {
        const randomIndex = Math.floor(Math.random() * charactersData.length);
        if(randomCharacters.includes(charactersData[randomIndex])) continue; // Evita duplicatas
        randomCharacters.push(charactersData[randomIndex]);
    }
    return randomCharacters;
}

function startGame(){
    const usedParty = [];
    const usedEnemies = [];

    if(selectedParty.length === 0) {
        usedParty.push(...chooseRandomCharacters(playersData, parseInt(maxPartySizeInput.value)));
    }

    if(selectedEnemies.length === 0) {
        usedEnemies.push(...chooseRandomCharacters(enemyData, parseInt(maxEnemySizeInput.value)));
    }

    selectedParty.forEach(character => {
        const characterData = getCharacter(character, playersData);
        if (characterData) {
            usedParty.push(characterData);
        }
    });
    
    selectedEnemies.forEach(character => {
        const characterData = getCharacter(character, enemyData);
        if (characterData) {
            usedEnemies.push(characterData);
        }
    });

    sessionStorage.setItem('usedParty', JSON.stringify(usedParty));
    sessionStorage.setItem('usedEnemies', JSON.stringify(usedEnemies));
    sessionStorage.setItem('battleMusic', document.getElementById('battle-music').value);
    window.location.href = 'battle.html';
}

async function populateMusicSelection(){
    const musicList = await fetch('./static/music/musicList.json').then(response => response.json());
    const battleMusicSelect = document.getElementById('battle-music');

    musicList.forEach(music => {
        const option = document.createElement('option');
        option.value = music.file;
        option.textContent = music.name;
        battleMusicSelect.appendChild(option);
    });
}

function renderEventListeners(){
    addMemberButton.addEventListener('click', () => {
        showForm();
    });
    addEnemyButton.addEventListener('click', () => {
        showForm(true);
    });
    addSkillButton.addEventListener('click', addSkillForm);
    characterForm.addEventListener('submit', addCharacter);
    startGameButton.addEventListener('click', startGame);
    uploadCharactersInput.addEventListener('change', loadCharacters);
    uploadEnemiesInput.addEventListener('change', loadEnemies);
}

function init(){
    renderEventListeners();
    populateMusicSelection();
    renderAvailableCharacters(playersData);
    renderAvailableCharacters(enemyData, 'enemy');
    downloadCharacters(playersData);
    downloadEnemies(enemyData);
    initTabs();
}

let playersData = localStorage.getItem('characters_player') ? JSON.parse(localStorage.getItem('characters_player')) : await getPlayersData();
let enemyData = localStorage.getItem('characters_enemy') ? JSON.parse(localStorage.getItem('characters_enemy')) : await getEnemyData();
const selectedParty = [];
const selectedEnemies = [];
init();