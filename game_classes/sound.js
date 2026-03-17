
export class Sound {
    static volumeSFX = 0.5
    static volumeBGM = 0.5
    static currentBGM = null

    static playSFX(src) {
        const audio = new Audio(src);
        const audioContext = new AudioContext();
        const soundEffect = audioContext.createMediaElementSource(audio);
        soundEffect.connect(audioContext.destination);

        audio.onplay = () => {
            if (audioContext.state === 'suspended') {
                audioContext.resume();
            }
        };

        audio.currentTime = 0;
        audio.volume = this.volumeSFX; // Set volume to SFX volume
        audio.play();
    }

    static playBGMusic(src) {
        const audio = new Audio(src);
        const audioContext = new AudioContext();
        const soundEffect = audioContext.createMediaElementSource(audio);
        soundEffect.connect(audioContext.destination);
        this.currentBGM = audio;

        audio.onplay = () => {
            if (audioContext.state === 'suspended') {
                audioContext.resume();
            }
        };

        audio.currentTime = 0;
        audio.volume = this.volumeBGM; // Set volume to BGM volume
        audio.loop = true; // Loop the background music
        audio.play();
    }

    static setBGMVolume(volume) {
        this.volumeBGM = volume;

        if(this.currentBGM){
            this.currentBGM.volume = this.volumeBGM; // Set BGM volume to new volume
        }
    }

    static setSFXVolume(volume) {
        this.volumeSFX = volume;
    }

    static getBGM(musicFile){
        fetch('static/music/musicList.json')
            .then(response => response.json())
            .then(musicList => {
                const music = musicList.find(m => m.file === musicFile);
                if (music) {
                    this.playBGMusic(`./static/music/${music.file}`);
                } else {
                    console.error('BGM not found:', musicFile);
                    this.getRandomBGM();
                }
            })
            .catch(error => console.error('Error loading BGM files:', error));
    }

    static getRandomBGM() {
        fetch('static/music/musicList.json')
            .then(response => response.json())
            .then(bgmFiles => {
                if (bgmFiles.length > 0) {
                    const randomFile = bgmFiles[Math.floor(Math.random() * bgmFiles.length)];
                    this.playBGMusic(`./static/music/${randomFile.file}`);
                } else {
                    console.error('No BGM files found.');
                }
            })
            .catch(error => console.error('Error loading BGM files:', error));
    }

    static playBattleStartSFX(){
        this.playSFX('./static/sounds/snd_battlestart.wav');
    }

    static playMenuHoverSFX(){
        this.playSFX('./static/sounds/snd_menumove.wav');
    }

    static playMenuSelectSFX(){
        this.playSFX('./static/sounds/snd_select.wav');
    }

    static playDamageSFX() {
        this.playSFX('./static/sounds/snd_damage.wav');
    }

    static playSmallAttackSFX() {
        this.playSFX('./static/sounds/snd_smallswing.wav');
    }

    static playBigAttackSFX() {
        this.playSFX('./static/sounds/snd_heavyswing.wav');
    }

    static playSpellSFX() {
        this.playSFX('./static/sounds/snd_spellcast.wav');
    }

    static playHealSFX() {
        this.playSFX('./static/sounds/snd_power.wav');
    }

    static playItemSFX() {
        this.playSFX('./static/sounds/snd_item.wav');
    }
}





