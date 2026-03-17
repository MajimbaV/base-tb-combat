import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io' 
// import { Game } from './game.js';


const STATUSES = {
    0: 'waiting',
    1: 'ready',
    2: 'playing',
    3: 'finished'
}

const PREVILEGES = {
    0: 'host',
    1: 'player',
    2: 'spectator'
}


const rooms = new Map();
const ROOM_LIMIT = 2;

function checkAllPlayersReady(roomId){
    const room = rooms.get(roomId);
    if (!room) return;

    const players = room.players.map(playerId => {
        const player = io.sockets.sockets.get(playerId);
        return player ? { id: player.id, username: player.data.username, status: player.data.status } : null;
    }).filter(Boolean);

    return players.every(player => player.status === STATUSES[1]);
}


const app = express();
const server = createServer(app);
const io = new Server(server);

app.use(express.static('public'));

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/public/index.html');
});

app.get('/lobby/:roomId', (req, res) => {
    const { roomId } = req.params;
    console.log(`Salas disponíveis: ${[...rooms.keys()].join(', ')}`);
    if (!rooms.has(roomId)) {
        return res.status(404).send('Sala não encontrada!');
    }

    if(rooms.get(roomId).players.length >= ROOM_LIMIT){
        return res.status(403).send('Sala cheia! Tente outra sala.');
    }
    
    res.sendFile(import.meta.dirname + '/public/lobby.html');
});


app.post('/create-room/:userId', (req, res) => {
    const { userId } = req.params;
    const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    if (rooms.has(roomId)) {
        return res.status(500).send('Erro ao criar sala! Tente novamente.');
    }
    console.log(`Criando sala ${roomId} para usuário ${userId}`);
    rooms.set(roomId, { host: userId, players: [] });
    res.json({ roomId });
});


// Socket.IO Handlers
io.on('connection', (socket) => {
    console.log(`Usuário conectado: ${socket.id}`);

    socket.on('joinRoom', (joinData) => {
        const { roomId, username, status } = joinData;

        const room = io.sockets.adapter.rooms.get(roomId);
        if (room && room.size >= ROOM_LIMIT) {
            socket.emit('serverError', 'Sala cheia! Tente outra sala.');
            return;
        }

        socket.data.username = username;
        socket.data.status = STATUSES[status] || STATUSES[0];
        if (room.host === username) {
            socket.data.previlege = PREVILEGES[0];
        } else {
            socket.data.previlege = PREVILEGES[1];
        }

        socket.join(roomId);
        rooms.get(roomId).players.push(socket.id);

        console.log(`${username} entrou na sala ${roomId} com status ${socket.data.status}`);
        socket.to(roomId).emit('serverMessage', `${username} entrou na sala!`);
    })

    socket.on('getReady', (roomId) => {
        socket.data.status = STATUSES[1];
        console.log(`${socket.data.username} está pronto na sala ${roomId}`);
        socket.to(roomId).emit('serverMessage', `${socket.data.username} está pronto!`);

        socket.to(roomId).emit('updatePlayerStatus', {
            username: socket.data.username,
            status: socket.data.status
        });
    });

    socket.on('hostStartGame', (roomId) => {
        if(socket.data.previlege !== PREVILEGES[0]){
            socket.emit('serverError', 'Apenas o host pode iniciar o jogo!');
            return;
        }

        if(rooms.get(roomId).players.length < 2){
            socket.emit('serverError', 'É necessário pelo menos 2 jogadores para iniciar o jogo!');
            return;
        }

        if(!checkAllPlayersReady(roomId)){
            socket.emit('serverError', 'Todos os jogadores precisam estar prontos para iniciar o jogo!');
            return;
        }

        socket.to(roomId).emit('serverMessage', `O host iniciou o jogo!`);
        io.to(roomId).emit('startGame');
    });

    socket.on('disconnect', () => {
        console.log(`Usuário desconectado: ${socket.id}`);
        rooms.forEach((room, roomId) => {
            if(room.players.includes(socket.id)){
                room.players = room.players.filter(playerId => playerId !== socket.id);
                socket.to(roomId).emit('serverMessage', `${socket.data.username} saiu da sala!`);
                if(room.players.length === 0){
                    rooms.delete(roomId);
                    console.log(`Sala ${roomId} deletada por estar vazia.`);
                }
            }
        });
    });
})


server.listen(3000, () => console.log('Server is running on http://localhost:3000'));