const roomForm = document.getElementById('room-form');
const roomInput = document.getElementById('room-code');
const usernameInput = document.getElementById('user-name');
const createButton = document.getElementById('create-room');
const joinButton = document.getElementById('join-room');

console.log('Client script loaded');

createButton.addEventListener('click', async (e) => {
    e.preventDefault();
    const username = usernameInput.value.trim();
    console.log(username);
    const request = await fetch(`/create-room/${username}`, {
        method: 'POST'
    });
    const data = await request.json();

    if(request.ok){
        window.location.href = `/lobby/${data.roomId}?username=${username}`;
    }else{
        alert('Erro ao criar sala! Tente novamente.');
    }
});

joinButton.addEventListener('click', async () => {
    const roomId = roomInput.value.trim();
    const username = usernameInput.value.trim();
    if (!roomId || !username) {
        alert('Por favor, preencha ambos os campos!');
        return;
    }

    const request = await fetch(`/lobby/${roomId}?username=${username}`);
    if (request.ok) {
        window.location.href = `/lobby/${roomId}?username=${username}`;
    } else {
        alert('Sala não encontrada! Verifique o código e tente novamente.');
    }

});

