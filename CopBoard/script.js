// Audio Context for mechanical clicks
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const masterSfxGain = audioCtx.createGain();
masterSfxGain.gain.value = 0.3;
masterSfxGain.connect(audioCtx.destination);
// Background Music (Gameplay)
const bgMusic = new Audio('assets/musics/game_music.opus');
bgMusic.loop = true;
bgMusic.volume = 0.5;

// Menu Music (Main Menu & Wanted Board)
const menuMusic = new Audio('assets/musics/menu_music.opus');
menuMusic.loop = true;
menuMusic.volume = 0.5;

// Sound Effects
const doorSound = new Audio('assets/musics/main_door.opus');
const sorguDoorSound = new Audio('assets/musics/sorgu_door.opus');

// Initialize master SFX volume based on the slider's default value
document.addEventListener('DOMContentLoaded', () => {
    updateArchiveButtonLockState();
    // Splash Screen Logic (Handling browser interaction requirements)
    const splash = document.getElementById('splash-screen');
    if (splash) {
        splash.addEventListener('click', () => {
            playClickSound();
            toggleFullscreen(true);

            splash.classList.add('hidden');
            startIntroSequence();
        });
    }

    const sfxVol = document.getElementById('sfx-vol');
    const sfxTrack = document.getElementById('sfx-track');
    if (sfxVol) {
        const setSfxVol = () => {
            masterSfxGain.gain.value = sfxVol.value / 100;
            if (sfxTrack) sfxTrack.style.setProperty('--val', sfxVol.value + '%');
        };
        setSfxVol();
        sfxVol.addEventListener('input', setSfxVol);
    }

    const mVol = document.getElementById('music-vol');
    const mTrack = document.getElementById('music-track');
    if (mVol) {
        const setMusicVol = () => {
            const vol = (mVol.value / 100);
            bgMusic.volume = vol;
            menuMusic.volume = vol;
            if (mTrack) mTrack.style.setProperty('--val', mVol.value + '%');
        };
        setMusicVol();
        mVol.addEventListener('input', setMusicVol);
    }

    setupNameEdit();
});

function playClickSound() {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    // Synthesize a mechanical click/thump
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(100, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(10, audioCtx.currentTime + 0.05);

    gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.05);

    osc.connect(gainNode);
    gainNode.connect(masterSfxGain);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.05);
}

function playTypewriterSound() {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    // Synthesize a mechanical keyboard key press
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1200 + Math.random() * 400, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.02);

    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2000, audioCtx.currentTime);

    gainNode.gain.setValueAtTime(0.06, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.02);

    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(masterSfxGain);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.02);
}

function playDoorOpenSound() {
    const sfxVol = document.getElementById('sfx-vol');
    if (sfxVol) doorSound.volume = sfxVol.value / 100;
    doorSound.play().catch(e => console.warn("Door sound failed:", e));
}

function synthesizeDoorSound() {
    // 1. Creak (Wood friction)
    const creakOsc = audioCtx.createOscillator();
    const creakGain = audioCtx.createGain();
    const creakFilter = audioCtx.createBiquadFilter();

    creakOsc.type = 'sawtooth';
    creakOsc.frequency.setValueAtTime(80, audioCtx.currentTime);
    creakOsc.frequency.exponentialRampToValueAtTime(120, audioCtx.currentTime + 1.2);

    creakFilter.type = 'bandpass';
    creakFilter.frequency.setValueAtTime(1000, audioCtx.currentTime);
    creakFilter.Q.setValueAtTime(10, audioCtx.currentTime);

    creakGain.gain.setValueAtTime(0, audioCtx.currentTime);
    creakGain.gain.linearRampToValueAtTime(0.03, audioCtx.currentTime + 0.1);
    creakGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.2);

    creakOsc.connect(creakFilter);
    creakFilter.connect(creakGain);
    creakGain.connect(masterSfxGain);

    creakOsc.start();
    creakOsc.stop(audioCtx.currentTime + 1.2);

    // 2. Thud (Door closing/locking)
    const thudOsc = audioCtx.createOscillator();
    const thudGain = audioCtx.createGain();

    thudOsc.type = 'sine';
    thudOsc.frequency.setValueAtTime(60, audioCtx.currentTime + 1.0);
    thudOsc.frequency.exponentialRampToValueAtTime(20, audioCtx.currentTime + 1.3);

    thudGain.gain.setValueAtTime(0, audioCtx.currentTime + 1.0);
    thudGain.gain.linearRampToValueAtTime(0.4, audioCtx.currentTime + 1.05);
    thudGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.5);

    thudOsc.connect(thudGain);
    thudGain.connect(masterSfxGain);

    thudOsc.start(audioCtx.currentTime + 1.0);
    thudOsc.stop(audioCtx.currentTime + 1.5);
}

// Add hover sound to interactive elements
const interactables = document.querySelectorAll('button.menu-row, .toggle-btn, input[type="range"]');
interactables.forEach(el => {
    el.addEventListener('mouseenter', playClickSound);
    el.addEventListener('focus', playClickSound);
});

// Accordion Logic
const btnSettings = document.getElementById('btn-settings');
const accordion = document.getElementById('settings-accordion');
const settingsWrapper = document.getElementById('settings-box');

function toggleSettingsMenu() {
    playClickSound();
    accordion.classList.toggle('open');
    if (accordion.style.display === 'block') {
        accordion.style.setProperty('display', 'none', 'important');
    } else {
        accordion.style.setProperty('display', 'block', 'important');
    }
}

btnSettings.addEventListener('click', toggleSettingsMenu);

// Settings Arrow Logic (clicking the arrow or button opens/closes)
document.getElementById('settings-arrow').addEventListener('click', toggleSettingsMenu);

// Slider Logic
const musicVol = document.getElementById('music-vol');
const musicTrack = document.getElementById('music-track');

musicVol.addEventListener('input', (e) => {
    const val = e.target.value;
    musicTrack.style.setProperty('--val', `${val}%`);
    const vol = (val / 100);
    bgMusic.volume = vol;
    menuMusic.volume = vol;
});

const sfxVol = document.getElementById('sfx-vol');
const sfxTrack = document.getElementById('sfx-track');

sfxVol.addEventListener('input', (e) => {
    const val = e.target.value;
    sfxTrack.style.setProperty('--val', `${val}%`);
    masterSfxGain.gain.value = val / 100;
    // play a small click for SFX feedback
    playClickSound();
});

// Volume Adjustment Buttons Logic
function setupVolAdjustButtons(sliderId, minusBtnId, plusBtnId) {
    const slider = document.getElementById(sliderId);
    const minusBtn = document.getElementById(minusBtnId);
    const plusBtn = document.getElementById(plusBtnId);

    if (slider && minusBtn && plusBtn) {
        minusBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            slider.value = Math.max(0, parseInt(slider.value) - 5);
            slider.dispatchEvent(new Event('input'));
            playClickSound();
        });

        plusBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            slider.value = Math.min(100, parseInt(slider.value) + 5);
            slider.dispatchEvent(new Event('input'));
            playClickSound();
        });
    }
}

setupVolAdjustButtons('music-vol', 'music-minus', 'music-plus');
setupVolAdjustButtons('sfx-vol', 'sfx-minus', 'sfx-plus');

// Toggles Logic
function setupToggleGroup(groupId, onChange) {
    const group = document.getElementById(groupId);
    const btns = group.querySelectorAll('.toggle-btn');

    btns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (!btn.classList.contains('active')) {
                playClickSound();
                // deactivate others
                btns.forEach(b => b.classList.remove('active'));
                // activate this
                btn.classList.add('active');

                if (onChange) {
                    onChange(btn.classList.contains('state-ac'));
                }
            }
        });
    });
}

function toggleFullscreen(isAc) {
    if (isAc) {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().then(() => {
                // Tarayıcının ESC tuşu ile tam ekrandan çıkmasını engelle
                if (navigator.keyboard && navigator.keyboard.lock) {
                    navigator.keyboard.lock(['Escape']).catch(e => console.warn('Klavye kilidi başarısız:', e));
                }
            }).catch(err => {
                console.warn(`Tam ekran moduna geçilemedi: ${err.message}`);
            });
        }
    } else {
        if (document.fullscreenElement) {
            if (navigator.keyboard && navigator.keyboard.unlock) {
                navigator.keyboard.unlock();
            }
            document.exitFullscreen();
        }
    }
}

document.addEventListener('fullscreenchange', () => {
    const group = document.getElementById('toggle-border');
    const btnAc = group.querySelector('.state-ac');
    const btnKapat = group.querySelector('.state-kapat');

    if (document.fullscreenElement) {
        btnAc.classList.add('active');
        btnKapat.classList.remove('active');
    } else {
        btnAc.classList.remove('active');
        btnKapat.classList.add('active');
    }
});

function refreshCensorship() {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
        // Sadece dosya isminde "sansur" ifadesi geçen veya censor-required sınıfı olan görselleri kontrol et
        const isSansurFile = img.src.includes('sansur');
        const isCensorRequiredNode = img.classList.contains('censor-required');
        
        if (isSansurFile || isCensorRequiredNode) {
            if (isCensored) {
                img.classList.add('censored');
            } else {
                img.classList.remove('censored');
            }
        } else {
            img.classList.remove('censored');
        }
    });
}

setupToggleGroup('toggle-censor', (isAc) => {
    isCensored = isAc;
    refreshCensorship();
});

setupToggleGroup('toggle-border', (isAc) => {
    toggleFullscreen(isAc);
});

// Game State variables
let notebookLog = [];
let selectedChoice = null;
let isCensored = true;
let isGameActive = false;
let isPaused = false;
let caseTypeInterval;
let isCaseTyping = false;
let currentCaseContent = '';
let stageHistory = [];
let currentStageKey = '';

// Start Game Logic
const btnStart = document.getElementById('btn-start');
btnStart.addEventListener('click', () => {
    playClickSound();

    // Auto-enter fullscreen on start
    toggleFullscreen(true);

    // Start menu music
    menuMusic.play().catch(e => console.warn("Audio play failed:", e));

    // Play a start sound
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.5);
    gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
    osc.connect(gainNode);
    gainNode.connect(masterSfxGain);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.5);

    // Check censorship setting
    const censorBtn = document.getElementById('toggle-censor').querySelector('.state-ac');
    isCensored = censorBtn.classList.contains('active');
    refreshCensorship();

    // Transition out
    document.getElementById('monitor').classList.add('glitch-out');

    // After glitch animation, show Story Selection / Wanted Board
    setTimeout(() => {
        document.getElementById('monitor').style.display = 'none';
        document.getElementById('wanted-board').classList.remove('hidden');
    }, 1000);
});

// Wanted Board Logic
const caseAgah = document.getElementById('case-agah');
if (caseAgah) {
    caseAgah.addEventListener('mouseenter', () => playClickSound());
    caseAgah.addEventListener('click', () => {
        playClickSound();

        // 1. Stop menu music and play door open sound
        menuMusic.pause();
        playDoorOpenSound();

        // 2. Reveal game desk IMMEDIATELY (Kart mekaniği)
        document.getElementById('wanted-board').classList.add('hidden');
        const bgLayer = document.querySelector('.bg-layer');
        bgLayer.style.backgroundImage = "url('https://r.resimlink.com/MyuQN.webp')";
        bgLayer.style.filter = 'blur(0px) brightness(0.8)';
        document.getElementById('game-ui').classList.remove('hidden');

        isGameActive = true;
        isPaused = false;
        if (btnCredits) btnCredits.style.display = 'none';

        // 3. Start gameplay logic immediately so cards are visible
        startGameplay();

        // 4. Start background music ONLY after door sound ends
        doorSound.onended = () => {
            bgMusic.play().catch(e => console.warn("Game music failed:", e));
        };
    });
}

const btnBoardBack = document.getElementById('btn-board-back');
if (btnBoardBack) {
    btnBoardBack.addEventListener('mouseenter', () => playClickSound());
    btnBoardBack.addEventListener('click', () => {
        playClickSound();
        document.getElementById('wanted-board').classList.add('hidden');

        const monitor = document.getElementById('monitor');
        monitor.classList.remove('glitch-out');
        monitor.style.display = 'flex';
    });
}

// Hover feedback for locked cases
document.querySelectorAll('.locked-case').forEach(el => {
    el.addEventListener('mouseenter', () => playClickSound());
    el.addEventListener('click', () => playClickSound());
});

// --- NEW EXPANDED GAME STAGES ---
const gameStages = {
    'kart1': {
        text: `Ünlü antikacı Agah Bey odasında ölü bulundu. Kapı içeriden kilitli ve asıl anahtar içeride takılı. Yaşlı kâhya kapının önünde çaresizce ağlıyor. Profesyonel bir dedektif olarak ilk adımınız nedir?`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'KAPI_KIR',
                img: 'assets/images/cards/card 1_choice a.webp',
                tooltip: '// SEÇENEK A<br>// KAPIYI OMUZLAYARAK KIRIP İÇERİ GİRİN.',
                analysis: 'Kapı kırılarak açıldı. Oda pencereleri sürgülü, şömine bacası dar. Kusursuz bir kapalı oda saptandı.',
                log: 'Kapıyı omuzlayarak olay yerine doğrudan müdahale ettiniz ve kapalı odayı saptadınız.'
            },
            {
                id: 'choice-2',
                evidence: 'KAHYA_IFADE',
                img: 'assets/images/cards/card 1_choice b.webp',
                tooltip: '// SEÇENEK B<br>// KÂHYANIN İLK SÖZLÜ İFADESİNİ ALIN.',
                analysis: 'Kapıyı açmadan önce kâhyaya, Agâh Bey ölmeden önce kimlerle görüştüğünü sordun ve kâhya ise size olay gecesi evde olan şüphelileri söyledi: Serkan, Leyla ve Cemil K.',
                log: 'Kâhyanın ifadesini alarak olay gecesi evde olan şüphelileri öğrendiniz: Serkan, Leyla, Cemil K.'
            }
        ]
    },
    'kart2': {
        text: `Odanın içi tamamen kapalı bir kutu gibi duruyor; dedektif sezgilerin bu odada tuhaf bir bilmecenin saklı olduğunu hissetmiş durumda. Masada duran maktulün bedenini fark ediyorsun. Soruşturmayı nereden başlatacaksınız?`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'MAKTUL_UST',
                img: 'assets/images/cards/card 2_choice a.webp',
                censor: true,
                tooltip: '// SEÇENEK A<br>// MAKTULÜN ÜZERİNDEKİ EŞYALARI VE GİYSİLERİNİ KONTROL EDİN.',
                analysis: '🚨 [SORGU KANITI: DURDURULAN SAAT] Agah Bey\'in kol saati darbesiz 03:15\'te durmuş. Sol avucunda ise küçük, pirinç bir saat anahtarı var.',
                log: '🚨 [SORGU KANITI: DURDURULAN SAAT] Agah Bey\'in kol saati darbesiz 03:15\'te durmuş. Sol avucunda ise küçük, pirinç bir saat anahtarı var.',
                tag: '🚨 [SORGU KANITI: DURDURULAN SAAT]'
            },
            {
                id: 'choice-2',
                evidence: 'MASA_EVRAK',
                img: 'assets/images/cards/card 2_choice b.webp',
                censor: true,
                tooltip: '// SEÇENEK B<br>// MASANIN ÜZERİNDEKİ RESMİ EVRAKLARI VE AÇILMIŞ ÇEKMECELERİ ARAYIN.',
                analysis: '🚨 [SORGU KANITI: TEHDİT NOTU] Çekmecede Agah Bey\'in el yazısıyla bir kâğıt bulundu: "Beni tehdit eden o..." Fail ismi yok.',
                log: '🚨 [SORGU KANITI: TEHDİT NOTU] Çekmecede Agah Bey\'in el yazısıyla bir kâğıt bulundu: "Beni tehdit eden o..." Fail ismi yok.',
                tag: '🚨 [SORGU KANITI: TEHDİT NOTU]'
            }
        ]
    },
    'kart11': {
        text: `Kâhyaya olay gecesini sorduktan sonra olay gecesi evde olanların isimlerini öğrendiniz (Serkan, Leyla, Cemil). Ancak odanın içine girip olay yerini henüz detaylıca incelemediniz. Ne yapacaksınız?`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'ERKEN_SORGU',
                img: 'assets/images/cards/card 11_choice a.webp',
                tooltip: '// SEÇENEK A<br>// PROSEDÜR GEREĞİ ŞÜPHELİLERDEN BİRİNİ HEMEN SORGULAYIN.',
                analysis: 'Olay yeri güvenliğini almadan veya elinizde hiçbir maddi delil yokken şüphelileri sorgulamaya kalktınız. Yaptığınız bu yanlış işlem sonrası sorguladığınız şahıslar tarafından hakkınızda usulsüzlük davası açıldı ve emniyet müdürü yetkilerinizi elinizden aldı. (HAYATINI KAYBETTİN // HARD RESET BAŞLIYOR)',
                log: 'Olay yeri güvenliği olmadan erken sorgu yapmaya çalışarak yetkilerinizi kaybettiniz.',
                death: true
            },
            {
                id: 'choice-2',
                evidence: 'EMNIYET_GIRIS',
                img: 'assets/images/cards/card 11_choice b.webp',
                censor: true,
                tooltip: '// SEÇENEK B<br>// OLAY YERİNİ EMNİYETE ALDIKTAN SONRA KAPIYI KIRARAK İÇERİ GİRİN.',
                analysis: 'Şüpheliler bilerek odaya giriş yapıldı. Odada klasik kapalı oda şartları mevcut.',
                log: 'Şüpheliler bilerek odaya giriş yapıldı. Odada klasik kapalı oda şartları mevcut.'
            }
        ]
    },
    'kart20': {
        text: `Odanın içi tamamen kapalı bir kutu gibi duruyor; ayrıca odadaki pencerelerin içeriden sürgülü olduğunu gördün. Masada Agâh Bey\'in cansız bedeni var. Elinde pirinç bir anahtar tutuyor.`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'ANAHTAR_TEYIT',
                img: 'assets/images/cards/card 20_choice a.webp',
                censor: true,
                tooltip: '// SEÇENEK A<br>// PİRİNÇ KURMA ANAHTARININ NE YAPTIĞINI KÂHYAYA TEYİT ETTİRİN.',
                analysis: '🚨 [SORGU KANITI: AYAKLI SAAT ANAHTARI] Kâhya, bulduğun pirinç anahtarın odaya ait olmadığını, köşedeki antika ayaklı saatin kurma anahtarı olduğunu sana söyledi. Bunun üzerine sen bu bilgiyi not defterine kaydettin.',
                log: '🚨 [SORGU KANITI: AYAKLI SAAT ANAHTARI] Kâhya, pirinç anahtarın antika ayaklı saatin kurma anahtarı olduğunu doğruladı.',
                tag: '🚨 [SORGU KANITI: AYAKLI SAAT ANAHTARI]'
            },
            {
                id: 'choice-2',
                evidence: 'KAHVE_MUHAFAZA',
                img: 'assets/images/cards/card 20_choice b.webp',
                censor: true,
                tooltip: '// SEÇENEK B<br>// KAHVE FİNCANINI DELİL TORBASINA KOYUP ANALİZE GÖNDERİN.',
                analysis: 'Kahve fincanındaki beyaz tortu laboratuvara gönderildi. Detaylı tahlil sonuçları bekleniyor.',
                log: 'Kahve fincanındaki beyaz tortu adli tahlil için laboratuvara gönderildi.'
            }
        ]
    },
    'kart3': {
        text: `Maktulün saatinin 03:15\'te durduğunu görüyorsun ayrıca maktülün avucunda duran kurmalı pirinç saat anahtarını da fark ediyorsun. Soruşturmanın devamını korumak için hangi adımı atacaksınız?`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'KAHYA_SORU',
                img: 'assets/images/cards/card 3_choice a.webp',
                tooltip: '// SEÇENEK A<br>// KÂHYAYI İÇERİ ÇAĞIRIP AGAH BEY\'İN KİMLERLE GÖRÜŞTÜĞÜNÜ SORUN.',
                analysis: 'Kâhya sorgulandı. Olay gecesi malikânede olan ve Agâh Bey ile görüşen 3 kişi öğrenildi: Serkan, Leyla ve Cemil K.',
                log: 'Kâhyadan olay gecesi evde olan 3 şüpheli ismini aldınız: Serkan, Leyla ve Cemil K.'
            },
            {
                id: 'choice-2',
                evidence: 'SAAT_ARAMA',
                img: 'assets/images/cards/card 3_choice b.webp',
                tooltip: '// SEÇENEK B<br>// ODADAKİ ANTİKA SAAT VE DUVAR PANELLERİNİ TEK TEK TARAYIN.',
                analysis: 'Şüpheli isimlerini öğrenmeden odadaki eşyaları detaylıca aramaya koyuldunuz.',
                log: 'Şüpheli isimlerini öğrenmeden odadaki eşyaları detaylıca aramaya koyuldunuz.'
            }
        ]
    },
    'kart12': {
        text: `Tehdit notunu buldunuz ancak notta isim yazmadığını fark ettiniz. Soruşturma odağını nereye kaydıracaksınız?`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'DARBE_IZI',
                img: 'assets/images/cards/card 12_choice a.webp',
                censor: true,
                tooltip: '// SEÇENEK A<br>// MAKTULÜN BEDENİNE YAKLAŞIP FİZİKSEL İZ ARAYIN.',
                analysis: '🚨 [SORGU KANITI: DURDURULAN SAAT] Kol saati 03:15\'te durmuş. Avucunda küçük pirinç bir kurmalı saat anahtarı bulundu.',
                log: '🚨 [SORGU KANITI: DURDURULAN SAAT] Kol saati 03:15\'te durmuş. Avucunda küçük pirinç bir kurmalı saat anahtarı bulundu.',
                tag: '🚨 [SORGU KANITI: DURDURULAN SAAT]'
            },
            {
                id: 'choice-2',
                evidence: 'TEHDIT_KAHYA',
                img: 'assets/images/cards/card 12_choice b.webp',
                censor: true,
                tooltip: '// SEÇENEK B<br>// ODADAN ÇIKIP KÂHYAYI TEHDİT MEKTUBU HAKKINDA SIKIŞTIRIN.',
                analysis: 'Tehdit notu üzerine kâhya dinlendi. O gece evde olan üç isim alındı: Serkan, Leyla ve Cemil K.',
                log: 'Tehdit notu üzerine kâhyadan olay gecesi malikanede olan 3 ismi aldınız: Serkan, Leyla ve Cemil K.'
            }
        ]
    },
    'kart14': {
        text: `Katilin kim olabileceğine dair hiçbir şüpheli fikriniz yokken odadaki mobilyaları aramaya devam ediyorsunuz. Dolabın kapağından gelen hafif bir gıcırtı sesi dikkatinizi çekiyor.`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'DOLAP_AC',
                img: 'assets/images/cards/card 14_choice a.webp',
                tooltip: '// SEÇENEK A<br>// DOLABI AÇIP İÇİNDEKİ BÖLMELERİ VE RAFLARI İNCELEYİN.',
                analysis: 'Gıcırtı gelen dolabı dikkatsizce açtınız. Katilin dolap kapağına kurduğu gizli, yaylı tetik mekanizması harekete geçti ve dikkatsiz davrandığınız için göğsünüze saplanan zehirli okla can verdiniz! (HAYATINI KAYBETTİN // HARD RESET BAŞLIYOR)',
                log: 'Dolap kapağındaki gizli yaylı tetik mekanizmasından zehirli ok fırladı ve can verdiniz.',
                death: true
            },
            {
                id: 'choice-2',
                evidence: 'DOLAP_VAZGEÇ',
                img: 'assets/images/cards/card 14_choice b.webp',
                tooltip: '// SEÇENEK B<br>// ARAMAYI BIRAKIP DIŞARIDAKİ KÂHYADAN ŞÜPHELİ LİSTESİ ALIN.',
                analysis: 'Boş aramadan vazgeçildi, kâhyadan kritik şüpheli listesi (Serkan, Leyla, Cemil) temin edildi.',
                log: 'Boş aramadan vazgeçildi, kâhyadan kritik şüpheli listesi (Serkan, Leyla, Cemil) temin edildi.'
            }
        ]
    },
    'kart13': {
        text: `Kâhyadan aldığın listeyle birlikte artık şüpheliler netleşti: Kumarbaz Serkan, Asistan Leyla, Kilit Uzmanı Cemil K. Masada ise şüpheli ve kötü kokan bir kahve fincanı duruyor.`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'KAHVE_ANALIZ',
                img: 'assets/images/cards/card 13_choice a.webp',
                tooltip: '// SEÇENEK A<br>// KAHVE FİNCANINI KRİMİNAL TAHLİLE GÖNDERİN.',
                analysis: 'Kahve fincanı tahlile yollandı. Analiz devam ederken soruşturma genişletiliyor.',
                log: 'Kahve fincanı kriminal analiz için merkeze gönderildi.'
            },
            {
                id: 'choice-2',
                evidence: 'SERKAN_IFADE',
                img: 'assets/images/cards/card 13_choice b.webp',
                tooltip: '// SEÇENEK B<br>// EN SON TARTIŞAN YEĞEN SERKAN\'IN İFADESİNİ ALIN.',
                analysis: '🚨 [SORGU KANITI: SERKAN\'IN YALANI] Serkan, amcasıyla borç konusunu konuştuklarını ifade etti ve olay gecesi saat 22.30\'da kumarhanede olduğunu gösteren resmî bir makbuz sundu. \'Katil o olamaz,\' dedin ancak kâhya, Serkan\'ın dediklerinin aksine Serkan ve Agâh\'ın kavga ettiklerini sana söyledi.',
                log: '🚨 [SORGU KANITI: SERKAN\'IN YALANI] Serkan borç krizini doğruladı ve alibi sundu ancak kâhya kavga ettiklerini belirtti.',
                tag: '🚨 [SORGU KANITI: SERKAN\'IN YALANI]'
            }
        ]
    },
    'kart5': {
        text: `Kahve fincanı için istediğin kriminal tahlil raporu eline ulaştı ve raporda: "Kahvede yüksek dozda diazepam (uyku ilacı) bulundu. Maktul darbe almadan önce, saat 00.30 civarı derin bir uykuya dalmış olmalı." ifadesinin yazılı olduğunu gördün.`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'LEYLA_SORGU',
                img: 'assets/images/cards/card 5_choice a.webp',
                tooltip: '// SEÇENEK A<br>// KAHVEYİ SERVİS EDEN ASİSTAN LEYLA\'YI SORGULAYIN.',
                analysis: '🚨 [SORGU KANITI: LEYLA ŞÜPHELİ DURUYOR] Rapordan sonra çağrılan Leyla, kahvede kesinlikle ilaç olmadığını, sadece kahve ikram ettiğini iddia ediyor. Ancak ifade verirken yaptığı davranışlar ondan şüphe duymana sebep oluyor.',
                log: '🚨 [SORGU KANITI: LEYLA ŞÜPHELİ DURUYOR] Asistan Leyla kahvede ilaç olmadığını reddetti ancak hareketleri şüphe uyandırdı.',
                tag: '🚨 [SORGU KANITI: LEYLA ŞÜPHELİ DURUYOR]'
            },
            {
                id: 'choice-2',
                evidence: 'ECZANE_ODASI',
                img: 'assets/images/cards/card 5_choice b.webp',
                tooltip: '// SEÇENEK B<br>// MALİKANENİN ÖZEL ECZANE ODASINA GİDİP İLAÇ DEFTERİNİ DURAĞANLAYIN.',
                analysis: 'Leyla\'yı sorgulamadan önce ilacın kaynağını bulmak için eczane odasındaki kayıtlar incelemeye alındı.',
                log: 'Zehir kaynağını araştırmak üzere Eczane Odası ilaç kayıtlarını incelemeye geçtiniz.'
            }
        ]
    },
    'kart15': {
        text: `Serkan\'ın alibisi saati doğruluyor. Katil o olamaz. Ancak Serkan\'ın sorgudaki davranışları dikkatini çekiyor. Bu sırada laboratuvardan kahvenin raporu geliyor: Kahvede uyku ilacı var!`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'LEYLA_CAGIR',
                img: 'assets/images/cards/card 15_choice a.webp',
                tooltip: '// SEÇENEK A<br>// KAHVE SERVİSİ YAPAN ASİSTAN LEYLA\'YI DERHAL ÇAĞIRIN.',
                analysis: '🚨 [SORGU KANITI: LEYLA ŞÜPHELİ DURUYOR] Rapordan sonra çağrılan Leyla, kahvede kesinlikle ilaç olmadığını, sadece kahve ikram ettiğini iddia ediyor. Ancak ifade verirken yaptığı davranışlar ondan şüphe duymana sebep oluyor.',
                log: '🚨 [SORGU KANITI: LEYLA ŞÜPHELİ DURUYOR] Rapor sonrası çağrılan Leyla şüphe uyandırıcı tavırlar sergiledi.',
                tag: '🚨 [SORGU KANITI: LEYLA ŞÜPHELİ DURUYOR]'
            },
            {
                id: 'choice-2',
                evidence: 'CEMIL_YAKALA',
                img: 'assets/images/cards/card 15_choice b.webp',
                tooltip: '// SEÇENEK B<br>// KİLİT UZMANI CEMİL K.\'YI YAKALAMAK ÜZERE HAREKETE GEÇİN.',
                analysis: 'Elinizde hiçbir resmi arama izni veya koruma desteği olmadan Cemil\'in evine düz bir yürüyüşle girdiniz. Cemil hakkınızda usulsüzlük davası açtı ve emniyet müdürü yetkilerinizi elinizden aldı. (HAYATINI KAYBETTİN // HARD RESET BAŞLIYOR)',
                log: 'Resmi arama izni olmadan Cemil\'in evine girerek görevden uzaklaştırıldınız.',
                death: true
            }
        ]
    },
    'kart21': {
        text: `Eczane odasındasınız. Raflar ilaç şişeleriyle dolu. Diazepam şişesini buldunuz; yan tarafta ise maktulün özel deri kaplı günlüğü duruyor.`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'GUNLUK_OKU',
                img: 'assets/images/cards/card 21_choice a.webp',
                tooltip: '// SEÇENEK A<br>// AGAH BEY\'İN DERİ GÜNLÜĞÜNÜN SAYFALARINI İNCELEYİN.',
                analysis: '🚨 [SORGU KANITI: MAKTULÜN GÜNLÜĞÜ] Günlükte Agah Bey\'in "Cemil K. elmas cep saatinin dedesine ait olduğunu söyleyerek beni tehdit ediyor" notu bulundu.',
                log: '🚨 [SORGU KANITI: MAKTULÜN GÜNLÜĞÜ] Günlükte Agah Bey\'in Cemil K. tarafından elmas cep saati sebebiyle tehdit edildiği yazıyordu.',
                tag: '🚨 [SORGU KANITI: MAKTULÜN GÜNLÜĞÜ]'
            },
            {
                id: 'choice-2',
                evidence: 'KIRMIZI_TUP',
                img: 'assets/images/cards/card 21_choice b.webp',
                tooltip: '// SEÇENEK B<br>// RAFLARDA DURAN ŞÜPHELİ KIRMIZI SIVIYI ANALİZE YOLLAYIN.',
                analysis: 'Eczanedeki kırmızı tüpü analize yolladınız. Yanıltıcı bir iz sürme aşaması başladı.',
                log: 'Eczanedeki şüpheli kırmızı tüpü analize göndererek zaman kaybettiniz.'
            }
        ]
    },
    'kart31': {
        text: `Kırmızı cam tüpün raporu geldi: "Bu tüpteki sıvı maktulün kronik kalp rahatsızlığı için kullandığı zararsız bir bitki özüdür, cinayetle bağı yoktur." Zaman kaybettiniz.`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'GUNLUK_DON',
                img: 'assets/images/cards/card 31_choice a.webp',
                tooltip: '// SEÇENEK A<br>// HATA YAPTIĞINIZI ANLAYIP DERİ GÜNLÜĞÜ İNCELEMEYE DÖNÜN.',
                analysis: 'Yanıltıcı ipucu elendi. Eczanedeki maktul günlüğüne geri dönüldü.',
                log: 'Kırmızı tüp ipucunun asılsız olduğunu anlayıp maktulün deri günlüğüne geri döndünüz.'
            },
            {
                id: 'choice-2',
                evidence: 'CEMIL_ATOLYE',
                img: 'assets/images/cards/card 31_choice b.webp',
                tooltip: '// SEÇENEK B<br>// ZAMAN KAYBINI KAPATMAK İÇİN CEMİL K.\'NIN DÜKKANINA ŞOK BASKIN YAPIN.',
                analysis: 'Günlüğü okumadan, kırmızı tüpün yarattığı kafa karışıklığıyla aceleyle Cemil\'in dükkanına yöneldiniz.',
                log: 'Kırmızı tüpün yarattığı kafa karışıklığıyla aceleyle Cemil\'in dükkanına baskın yapmaya karar verdiniz.'
            }
        ]
    },
    'kart22': {
        text: `Günlük sayesinde Cemil K.\'nın motifi kesinleşti. Bu sırada kâhya panikle geliyor: "Dedektif, Cemil K. arka kapıdan sızmaya çalışırken yakalandı!" Cemil: "Saatleri tamir etmeye geldim" diyor.`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'CEMIL_UST_ARAMA',
                img: 'assets/images/cards/card 22_choice a.webp',
                tooltip: '// SEÇENEK A<br>// CEMİL\'İN ÜZERİNİ ARAYARAK PROSEDÜRÜ İŞLETİN.',
                analysis: '🚨 [SORGU KANITI: CEMİL\'İN MİSİNASI] Cemil K.\'nın cebinden şeffaf bir misina (olta ipi) makarası çıktı! Cemil bunu sadece antika restorasyon eldivenleri ve aletleri olarak taşıdığını iddia ediyor.',
                log: '🚨 [SORGU KANITI: CEMİL\'İN MİSİNASI] Cemil K.\'nın cebinden şeffaf bir misina (olta ipi) makarası çıktı!',
                tag: '🚨 [SORGU KANITI: CEMİL\'İN MİSİNASI]'
            },
            {
                id: 'choice-2',
                evidence: 'CEMIL_CESET',
                img: 'assets/images/cards/card 22_choice b.webp',
                censor: true,
                tooltip: '// SEÇENEK B<br>// CEMİL\'İ ODASINA GÖTÜRÜP CESETLE ANİDEN YÜZLEŞTİRİN.',
                analysis: 'Cemil maktulün cesedini görünce şoka giriyor ancak yaptığınız bu işlemi duyan emniyet müdürü size sinirlenip görevden uzaklaştırıyor. (HAYATINI KAYBETTİN // HARD RESET BAŞLIYOR)',
                log: 'Cemil\'i cesetle usulsüz yüzleştirdiğiniz için görevden uzaklaştırıldınız.',
                death: true
            }
        ]
    },
    'kart23': {
        text: `Cemil\'in cebinden misina çıktı! Ancak çelik kasanın şifresini kimin bildiğini netleştirmelisiniz. Leyla\'yı sorgulama zamanı.`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'KASA_SORU',
                img: 'assets/images/cards/card 23_choice a.webp',
                tooltip: '// SEÇENEK A<br>// ASİSTAN LEYLA\'YA KASANIN YERİNİ KİMLERİN BİLDİĞİNİ SORUN.',
                analysis: '🚨 [SORGU KANITI: KASA BİLGİSİ] Leyla kasanın "Satürn" tablosunun arkasında olduğunu sadece Agah Bey ve Cemil K.\'nın bildiğini açıkladı.',
                log: '🚨 [SORGU KANITI: KASA BİLGİSİ] Leyla kasanın "Satürn" tablosunun arkasında olduğunu sadece Agah Bey ve Cemil K.\'nın bildiğini açıkladı.',
                tag: '🚨 [SORGU KANITI: KASA BİLGİSİ]'
            },
            {
                id: 'choice-2',
                evidence: 'CEMIL_SEVK',
                img: 'assets/images/cards/card 23_choice b.webp',
                tooltip: '// SEÇENEK B<br>// CEMİL\'İ ELDEKİ BU TEKNİK DELİLLERLE HEMEN RESMİ OLARAK EMNİYETE SEVK EDİN.',
                analysis: 'Cemil K.\'yı elinizde yeterli teknik kanıt olmadan, sadece üzerindeki misina makarasıyla sorgulamaya çalışıp doğrudan resmi olarak sevk ettiniz. Mahkemede Cemil K.\'nın avukatları delil zincirinin usulsüz olduğunu savunarak davayı düşürdü. Cemil K. tazminat davası açtı ve itibarınızı tamamen kaybettiniz.',
                log: 'Tek delille Cemil emniyete sevk edildi ve iftira davasıyla karşılaştınız.',
                death: true
            }
        ]
    },
    'kart16': {
        text: `Kilit uzmanı Cemil K.\'nın dükkanına girdiniz. İçerisi karanlık, saat sesleri geliyor. Arkanızdan bir gölge yaklaşıyor.`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'GOLGE_REFLEKS',
                img: 'assets/images/cards/card 16_choice a.webp',
                tooltip: '// SEÇENEK A<br>// SİZE YAKLAŞAN GÖLGEYE PROFESYONELCE YAKLAŞIN.',
                analysis: 'Atölyedeki pusudan profesyonelce kaçtın ama seni öldürmek isteyen adamın yüzünü göremeden adam elinden kaçtı ve sen de odadaki eksik delilleri aramaya döndün.',
                log: 'Atölyedeki pusudan sıyrıldınız fakat saldırganı kaçırdınız. Delil aramaya geri dönüyorsunuz.'
            },
            {
                id: 'choice-2',
                evidence: 'FENER_DONDUR',
                img: 'assets/images/cards/card 16_choice b.webp',
                tooltip: '// SEÇENEK B<br>// HIZLA ARKANIZI DÖNÜP FENERİNİZİ GÖLGEYE DOĞRULTUN.',
                analysis: 'Sadece arkanı dönüp feneri doğrulttun. Ancak sana yaklaşan adam karanlığın avantajını kullanarak hızlı davrandı ve ağır bir metal çekiçle darbeyi indirdi. Öldün! (HAYATINI KAYBETTİN // HARD RESET BAŞLIYOR)',
                log: 'Karanlıkta fener doğrultmaya çalışırken ağır bir metal çekiçle darbe alıp can verdiniz.',
                death: true
            }
        ]
    },
    'kart6': {
        text: `Odaya döndünüz ve 'Satürn' tablosuna yönelerek arkasındaki gizli kasayı incelediniz ancak içi boştu. Köşedeki antika ayaklı saatin kapağı ise aralık. Kanıt toplama safhasının sonuna geliyorsunuz.`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'SARKAÇ_INCELE',
                img: 'assets/images/cards/card 6_choice a.webp',
                censor: true,
                tooltip: '// SEÇENEK A<br>// SAATİN SARKAÇ MEKANİZMASINI SÖKÜP İNCELEYİN.',
                analysis: '🚨 [SORGU KANITI: KAYIP KURŞUN SİLİNDİR] Saatteki iki ağır ağırlıktan biri kayıp. Ahşap tabanda maktulün kanıyla eşleşen taze bir damla var. Cinayet aleti tespit edildi.',
                log: '🚨 [SORGU KANITI: KAYIP KURŞUN SİLİNDİR] Ayaklı saatin kayıp kurşun sarkacını ve tabandaki taze kan damlasını buldunuz.',
                tag: '🚨 [SORGU KANITI: KAYIP KURŞUN SİLİNDİR]'
            },
            {
                id: 'choice-2',
                evidence: 'ARSIV_ODASI',
                img: 'assets/images/cards/card 6_choice b.webp',
                tooltip: '// SEÇENEK B<br>// ALT KATINDAKİ ESKİ ARŞİV ODASINA İNİP ŞİFRE ARAYIN.',
                analysis: 'Odadaki saat incelemesini geçip alt kattaki karanlık arşiv odasına indiniz.',
                log: 'Kasanın yedek şifresini aramak üzere alt arşiv odasına geçiş yaptınız.'
            }
        ]
    },
    'kart24': {
        text: `Karanlık Arşiv Odası\'ndasınız. Eski tozlu raflar arasında gezinirken bir tıkırtı duyuyorsunuz. Ne yapacaksınız?`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'FENER_SONDUR_GIZLEN',
                img: 'assets/images/cards/card 24_choice a.webp',
                tooltip: '// SEÇENEK A<br>// FENERİ SÖNDÜRÜN VE RAFLARIN ARASINDA GİZLENİN.',
                analysis: 'Arşiv odasındaki gölgeden gizlenerek kurtuldunuz. Yerde katilin düşürdüğü saat makine yağlı bezi buldunuz.',
                log: 'Feneri söndürüp gizlendiniz, katilin düşürdüğü restorasyon yağlı bezini buldunuz.'
            },
            {
                id: 'choice-2',
                evidence: 'DEMIR_KUTU',
                img: 'assets/images/cards/card 24_choice b.webp',
                tooltip: '// SEÇENEK B<br>// MASADAKİ ESKİ Paslı KUTUYU AÇIP ŞEMALARI İNCELEYİN.',
                analysis: 'Arşivdeki eski kilit şemalarını incelemeye daldınız. Yanıltıcı ve oyalayıcı bir yol.',
                log: 'Demir kutudaki 50 yıllık eski kilit şemalarını inceleyerek vakit kaybettiniz.'
            }
        ]
    },
    'kart32': {
        text: `Şemaları incelediniz ancak bunların 50 yıl öncesine ait eski tasarımlar olduğunu gördünüz. Boşuna vakit kaybettiniz, odadaki tıkırtı yaklaşıyor!`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'TUP_DON',
                img: 'assets/images/cards/card 32_choice a.webp',
                tooltip: '// SEÇENEK A<br>// FENERİ SÖNDÜRÜN VE RAFLARIN ARASINA GİZLENİN.',
                analysis: 'Yanıltıcı evrak elendi. Fener söndürüldü ve gölgeden gizlenerek kurtulundu.',
                log: 'Eski şemaları bırakıp feneri söndürerek karanlıkta gizlenmeyi başardınız.'
            },
            {
                id: 'choice-2',
                evidence: 'ARSIV_UYARI',
                img: 'assets/images/cards/card 32_choice b.webp',
                tooltip: '// SEÇENEK B<br>// FENERİ SABİTLEYİP UYARI YAPIN.',
                analysis: 'Karanlık arşivde seslenerek yerinizi belli ettiniz. Gölgede duran kişi panikleyerek köşedeki devasa demir arşivi üzerinize devirdi. Tonlarca evrak altında ezilerek can verdiniz! (HAYATINI KAYBETTİN // HARD RESET BAŞLIYOR)',
                log: 'Seslenerek yerinizi belli ettiğiniz için devasa rafların altında ezilerek öldünüz.',
                death: true
            }
        ]
    },
    'kart25': {
        text: `Gölge karanlıkta kaçtı. Yerdeki bez parçasında sadece saat restorasyonunda kullanılan özel bir yağ kokusu var. Çalışma odasına dönüyorsunuz.`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'HALI_TARAMA',
                img: 'assets/images/cards/card 25_choice a.webp',
                tooltip: '// SEÇENEK A<br>// AYAKLI SAAT\'İ VE HALIYI MİKROSKOBİK TARAMAYA ALIN.',
                analysis: '🚨 [SORGU KANITI: MİSİNA KALINTISI VE PARMAK İZİ] Halıda kesik misina ipi ve anahtarda Cemil\'in çıplak başparmak izi bulundu.',
                log: '🚨 [SORGU KANITI: MİSİNA KALINTISI VE PARMAK İZİ] Halıda kesik misina ipi ve anahtarda Cemil\'in çıplak başparmak izini buldunuz.',
                tag: '🚨 [SORGU KANITI: MİSİNA KALINTISI VE PARMAK İZİ]'
            },
            {
                id: 'choice-2',
                evidence: 'SAVCILIK_YAZ',
                img: 'assets/images/cards/card 25_choice b.webp',
                tooltip: '// SEÇENEK B<br>// ELDEKİ SAVCILIK ARAMA İZNİ YAZIŞMALARINI BAŞLATIN.',
                analysis: 'Eldeki kanıtlara güvenip savcılık izni almakla oyalandınız. Bu süre içinde katil zaman kazanıp tüm delilleri yok etti ve yurt dışına kaçtı. Siz ise davayı çözemediğiniz için görevden alınırsınız.',
                log: 'Bürokrasi işlemlerini beklerken katilin kaçmasına sebep oldunuz.',
                death: true
            }
        ]
    },
    'kart7': {
        text: `Cinayet aletinin saatteki ağır kurşun metal olduğunu anladınız. Ancak kapının içeriden nasıl kilitlendiği hala meçhul.`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'CEMIL_SEVK_EKSIK',
                img: 'assets/images/cards/card 7_choice a.webp',
                tooltip: '// SEÇENEK A<br>// CEMİL K.\'YI BU CİNAYET ALETİ BULGUSUYLA HEMEN EMNİYETE SEVK EDİN.',
                analysis: 'Yetersiz delille sorgu odasına geçiliyor.',
                log: 'Cemil K.\'yı eksik delillerle emniyete sevk edip sorgu odasına geçtiniz.'
            },
            {
                id: 'choice-2',
                evidence: 'HALI_KILIT_TARA',
                img: 'assets/images/cards/card 7_choice b.webp',
                tooltip: '// SEÇENEK B<br>// ARAMAYA DEVAM EDİP HALIYI VE KAPI KİLİDİNİ TARAYIN.',
                analysis: '🚨 [SORGU KANITI: MİSİNA KALINTISI VE PARMAK İZİ] Halıda kesik olta ipi ve anahtarda Cemil\'in çıplak başparmak izi bulundu!',
                log: '🚨 [SORGU KANITI: MİSİNA KALINTISI VE PARMAK İZİ] Halıda kesik olta ipi ve anahtarda Cemil\'in çıplak başparmak izini buldunuz.',
                tag: '🚨 [SORGU KANITI: MİSİNA KALINTISI VE PARMAK İZİ]'
            }
        ]
    },
    'kart8': {
        text: `Kusursuz plan deşifre oldu! Cemil K. kapıyı dışarıdan misina düzeneğiyle kilitlemiş ama acele ederken iz bırakmış. Tüm şüphelileri topladınız.`,
        choices: [
            {
                id: 'choice-1',
                evidence: 'RESMI_SORGU',
                img: 'assets/images/cards/card 8_choice a.webp',
                tooltip: '// SEÇENEK A<br>// EMNİYETE GEÇİP ŞÜPHELİLERİ ÇAPRAZ SORGUYA ALIN.',
                analysis: 'Toplanan tüm teknik delillerle resmi sorgu odasına geçiş yapılıyor!',
                log: 'Tüm teknik delilleri toplayarak resmi çapraz sorgu odasına geçtiniz.'
            },
            {
                id: 'choice-2',
                evidence: 'RAPOR_KAPAT',
                img: 'assets/images/cards/card 8_choice b.webp',
                tooltip: '// SEÇENEK B<br>// LEYLA\'YI TEK ŞÜPHELİ GÖSTEREN DOSYAYI İMZALAYIP KAPATIN.',
                analysis: 'Asistan Leyla’yı tek fail gösteren raporu imzalayarak dosyayı kapattınız. Ancak olaydan kısa süre sonra arandığını fark eden katil yurt dışına kaçar, siz ise davayı çözemediğiniz için görevden alınırsınız.',
                log: 'Dosyayı hatalı şekilde kapatarak Leyla\'yı suçlu gösteren raporu imzaladınız.',
                death: true
            }
        ]
    }
};

const storyFlow = {
    'KAPI_KIR': 'kart2',
    'KAHYA_IFADE': 'kart11',
    'MAKTUL_UST': 'kart3',
    'MASA_EVRAK': 'kart12',
    'ERKEN_SORGU': 'DEATH_PROSEDUR',
    'EMNIYET_GIRIS': 'kart20',
    'ANAHTAR_TEYIT': 'kart13',
    'KAHVE_MUHAFAZA': 'kart5',
    'KAHYA_SORU': 'kart13',
    'SAAT_ARAMA': 'kart14',
    'DARBE_IZI': 'kart3',
    'TEHDIT_KAHYA': 'kart13',
    'DOLAP_AC': 'DEATH_KAZA',
    'DOLAP_VAZGEÇ': 'kart13',
    'KAHVE_ANALIZ': 'kart5',
    'SERKAN_IFADE': 'kart15',
    'LEYLA_SORGU': 'kart6',
    'ECZANE_ODASI': 'kart21',
    'LEYLA_CAGIR': 'kart6',
    'CEMIL_YAKALA': 'DEATH_PUSU',
    'GUNLUK_OKU': 'kart22',
    'KIRMIZI_TUP': 'kart31',
    'GUNLUK_DON': 'kart22',
    'CEMIL_ATOLYE': 'kart16',
    'CEMIL_UST_ARAMA': 'kart23',
    'CEMIL_CESET': 'DEATH_MANIPULE',
    'KASA_SORU': 'kart6',
    'CEMIL_SEVK': 'FINAL_IFTIRA',
    'GOLGE_REFLEKS': 'kart6',
    'FENER_DONDUR': 'DEATH_BALTA',
    'SARKAÇ_INCELE': 'kart7',
    'ARSIV_ODASI': 'kart24',
    'FENER_SONDUR_GIZLEN': 'kart25',
    'DEMIR_KUTU': 'kart32',
    'TUP_DON': 'kart25',
    'ARSIV_UYARI': 'DEATH_ARSIV',
    'HALI_TARAMA': 'kart8',
    'SAVCILIK_YAZ': 'FINAL_ZAMANA_YENILMEK',
    'CEMIL_SEVK_EKSIK': 'INTERROGATION_ROOM',
    'HALI_KILIT_TARA': 'kart8',
    'RESMI_SORGU': 'INTERROGATION_ROOM',
    'RAPOR_KAPAT': 'FINAL_YANLIS'
};

// Persistent Zihin Haritası Düğümleri
let persistentVisitedNodes = [];
try {
    const saved = localStorage.getItem('persistentVisitedNodes');
    if (saved) persistentVisitedNodes = JSON.parse(saved);
} catch (e) {
    console.warn("Could not load persistentVisitedNodes:", e);
}

const mindMapNodes = {
    'kart1': { label: 'KART 1: Giriş Kararı', x: 80, y: 350, type: 'start' },
    'kart2': { label: 'KART 2: Olay Yeri', x: 220, y: 200, type: 'choice' },
    'kart11': { label: 'KART 11: Prosedür', x: 220, y: 500, type: 'choice' },
    'kart20': { label: 'KART 20: İsimlerle Giriş', x: 380, y: 500, type: 'choice' },
    'kart3': { label: 'KART 3: Cisimlerin Dili', x: 380, y: 200, type: 'choice' },
    'kart12': { label: 'KART 12: İsimsiz Tehdit', x: 380, y: 320, type: 'choice' },
    'DEATH_PROSEDUR': { label: 'ÖLÜM: Usulsüzlük', x: 380, y: 620, type: 'death' },
    'kart13': { label: 'KART 13: Şüpheliler', x: 540, y: 350, type: 'nexus' },
    'kart14': { label: 'KART 14: Mobilyalar', x: 540, y: 200, type: 'choice' },
    'kart5': { label: 'KART 5: Kimya Raporu', x: 540, y: 500, type: 'choice' },
    'DEATH_KAZA': { label: 'ÖLÜM: Zehirli Ok', x: 540, y: 80, type: 'death' },
    'kart15': { label: 'KART 15: Erken Alarım', x: 700, y: 250, type: 'choice' },
    'kart21': { label: 'KART 21: Eczane Odası', x: 700, y: 500, type: 'choice' },
    'kart6': { label: 'KART 6: Odaya Dönüş', x: 860, y: 350, type: 'nexus' },
    'DEATH_PUSU': { label: 'ÖLÜM: Usulsüzlük Pusu', x: 860, y: 150, type: 'death' },
    'kart22': { label: 'KART 22: Cemil Sızma', x: 860, y: 500, type: 'choice' },
    'kart31': { label: 'KART 31: Kırmızı Tüp', x: 860, y: 620, type: 'choice' },
    'kart7': { label: 'KART 7: Yarım Kanıt', x: 1020, y: 250, type: 'choice' },
    'kart24': { label: 'KART 24: Arşiv Odası', x: 1020, y: 350, type: 'choice' },
    'kart23': { label: 'KART 23: Erken Sevk', x: 1020, y: 500, type: 'choice' },
    'DEATH_MANIPULE': { label: 'ÖLÜM: Cesetle Yüzleştirme', x: 1020, y: 620, type: 'death' },
    'kart16': { label: 'KART 16: Karanlık Atölye', x: 1020, y: 720, type: 'choice' },
    'kart8': { label: 'KART 8: Kemalleşme', x: 1180, y: 200, type: 'choice' },
    'kart25': { label: 'KART 25: Yağlı Bez', x: 1180, y: 350, type: 'choice' },
    'kart32': { label: 'KART 32: Eski Şemalar', x: 1180, y: 470, type: 'choice' },
    'FINAL_IFTIRA': { label: 'FİNAL: Aceleci İftira', x: 1180, y: 580, type: 'death' },
    'DEATH_BALTA': { label: 'ÖLÜM: Çekiç Darbesi', x: 1180, y: 720, type: 'death' },
    'INTERROGATION_ROOM': { label: 'Sorgu Odası', x: 1320, y: 220, type: 'nexus' },
    'FINAL_MUKEMMEL': { label: '🏆 MÜKEMMEL ADALET', x: 1470, y: 140, type: 'ending' },
    'FINAL_EKSIK': { label: '😐 EKSİK ADALET', x: 1470, y: 220, type: 'death' },
    'FINAL_SORGU_REZALET': { label: '❌ SORGU REZALETİ', x: 1470, y: 300, type: 'death' },
    'FINAL_YANLIS': { label: 'FİNAL: Yanlış Suçlama', x: 1320, y: 120, type: 'death' },
    'FINAL_ZAMANA_YENILMEK': { label: 'FİNAL: Katil Kaçtı', x: 1320, y: 350, type: 'death' },
    'DEATH_ARSIV': { label: 'ÖLÜM: Raflar Altında Ezilme', x: 1320, y: 470, type: 'death' }
};

const mindMapConnections = [
    { from: 'kart1', to: 'kart2' },
    { from: 'kart1', to: 'kart11' },
    { from: 'kart11', to: 'DEATH_PROSEDUR' },
    { from: 'kart11', to: 'kart20' },
    { from: 'kart2', to: 'kart3' },
    { from: 'kart2', to: 'kart12' },
    { from: 'kart20', to: 'kart13' },
    { from: 'kart20', to: 'kart5' },
    { from: 'kart3', to: 'kart13' },
    { from: 'kart3', to: 'kart14' },
    { from: 'kart12', to: 'kart3' },
    { from: 'kart12', to: 'kart13' },
    { from: 'kart14', to: 'DEATH_KAZA' },
    { from: 'kart14', to: 'kart13' },
    { from: 'kart13', to: 'kart5' },
    { from: 'kart13', to: 'kart15' },
    { from: 'kart5', to: 'kart6' },
    { from: 'kart5', to: 'kart21' },
    { from: 'kart15', to: 'kart6' },
    { from: 'kart15', to: 'DEATH_PUSU' },
    { from: 'kart21', to: 'kart22' },
    { from: 'kart21', to: 'kart31' },
    { from: 'kart31', to: 'kart22' },
    { from: 'kart31', to: 'kart16' },
    { from: 'kart22', to: 'kart23' },
    { from: 'kart22', to: 'DEATH_MANIPULE' },
    { from: 'kart23', to: 'kart6' },
    { from: 'kart23', to: 'FINAL_IFTIRA' },
    { from: 'kart16', to: 'kart6' },
    { from: 'kart16', to: 'DEATH_BALTA' },
    { from: 'kart6', to: 'kart7' },
    { from: 'kart6', to: 'kart24' },
    { from: 'kart24', to: 'kart25' },
    { from: 'kart24', to: 'kart32' },
    { from: 'kart32', to: 'kart25' },
    { from: 'kart32', to: 'DEATH_ARSIV' },
    { from: 'kart25', to: 'kart8' },
    { from: 'kart25', to: 'FINAL_ZAMANA_YENILMEK' },
    { from: 'kart7', to: 'INTERROGATION_ROOM' },
    { from: 'kart7', to: 'kart8' },
    { from: 'kart8', to: 'INTERROGATION_ROOM' },
    { from: 'kart8', to: 'FINAL_YANLIS' },
    { from: 'INTERROGATION_ROOM', to: 'FINAL_MUKEMMEL' },
    { from: 'INTERROGATION_ROOM', to: 'FINAL_EKSIK' },
    { from: 'INTERROGATION_ROOM', to: 'FINAL_SORGU_REZALET' }
];

function drawMindMap(svgId = 'mindmap-svg') {
    const svg = document.getElementById(svgId);
    if (!svg) return;
    svg.innerHTML = ''; // Clear SVG

    // Create marker for arrows
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const marker = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
    const markerId = `${svgId}-arrow`;
    marker.setAttribute('id', markerId);
    marker.setAttribute('viewBox', '0 0 10 10');
    marker.setAttribute('refX', '8');
    marker.setAttribute('refY', '5');
    marker.setAttribute('markerWidth', '5');
    marker.setAttribute('markerHeight', '5');
    marker.setAttribute('orient', 'auto-start-reverse');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M 0 1.5 L 10 5 L 0 8.5 z');
    path.setAttribute('fill', '#00cccc');
    marker.appendChild(path);
    defs.appendChild(marker);
    svg.appendChild(defs);

    // Draw Connections
    mindMapConnections.forEach(conn => {
        const fromNode = mindMapNodes[conn.from];
        const toNode = mindMapNodes[conn.to];
        if (!fromNode || !toNode) return;

        const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const dx = toNode.x - fromNode.x;
        const x1 = fromNode.x + 65; 
        const y1 = fromNode.y;
        const x2 = toNode.x - 65;  
        const y2 = toNode.y;

        const d = `M ${x1} ${y1} C ${x1 + dx/3} ${y1}, ${x2 - dx/3} ${y2}, ${x2} ${y2}`;
        line.setAttribute('d', d);
        line.setAttribute('class', 'mindmap-link');
        line.setAttribute('marker-end', `url(#${markerId})`);

        const isFromVisited = persistentVisitedNodes.includes(conn.from);
        const isToVisited = persistentVisitedNodes.includes(conn.to);
        const isFromActive = (svgId === 'mindmap-svg' && isGameActive) && (currentStageKey === conn.from);
        const isToActive = (svgId === 'mindmap-svg' && isGameActive) && (currentStageKey === conn.to);

        if (isFromVisited && isToVisited) {
            line.classList.add('visited');
        }
        if ((isFromActive || isFromVisited) && isToActive) {
            line.classList.add('active');
        }

        svg.appendChild(line);
    });

    // Draw Nodes
    Object.keys(mindMapNodes).forEach(key => {
        const node = mindMapNodes[key];
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', `mindmap-node ${node.type}`);
        g.setAttribute('transform', `translate(${node.x}, ${node.y})`);

        const isVisited = persistentVisitedNodes.includes(key);
        const isActive = (svgId === 'mindmap-svg' && isGameActive) && (currentStageKey === key);

        if (isVisited) g.classList.add('visited');
        if (isActive) g.classList.add('active');

        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', '-65');
        rect.setAttribute('y', '-18');
        rect.setAttribute('width', '130');
        rect.setAttribute('height', '36');
        rect.setAttribute('rx', '4');
        rect.setAttribute('ry', '4');
        g.appendChild(rect);

        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('y', '3');
        text.textContent = (isVisited || isActive) ? node.label : '???';
        g.appendChild(text);

        svg.appendChild(g);
    });
}

function updateCaseArchive() {
    const totalNodes = Object.keys(mindMapNodes).length;
    const visitedNodes = Object.keys(mindMapNodes).filter(key => persistentVisitedNodes.includes(key)).length;
    const progressPerc = totalNodes > 0 ? Math.round((visitedNodes / totalNodes) * 100) : 0;
    
    // Set progression text
    const completionVal = document.getElementById('archive-completion-val');
    if (completionVal) completionVal.innerText = `${progressPerc}%`;

    // Filter endings to check how many are unlocked
    const endingsConfig = [
        {
            key: 'FINAL_MUKEMMEL',
            title: '🏆 MÜKEMMEL ADALET',
            desc: "Tebrikler Dedektif! Davayı kusursuz bir şekilde aydınlattınız. Kahvedeki Diazepam zehrini Asistan Leyla'nın attığını, kapının ise Cemil K. tarafından kurulan misina düzeneğiyle dışarıdan kilitlendiğini kanıtladınız.",
            hint: "İpucu: Tüm delilleri toplayıp sorgu odasında şüphelileri kusursuz bir şekilde çapraz sorgulayın.",
            isPerfect: true
        },
        {
            key: 'FINAL_EKSIK',
            title: '😐 EKSİK ADALET',
            desc: "Cemil K.'yı mahkum ettiniz ancak kapının dışarıdan nasıl kilitlendiğini kanıtlayacak misina düzeneği delillerini sunamadınız. Cemil cinayet suçlamasından beraat etti.",
            hint: "İpucu: Kart 7'yi incelemeden ve kapıdaki misina düzeneğini bulmadan doğrudan sorguya gidin."
        },
        {
            key: 'FINAL_YANLIS',
            title: '❌ YANLIŞ SUÇLAMA',
            desc: "Asistan Leyla’yı tek fail gösteren raporu imzalayarak dosyayı kapattınız. Ancak olaydan kısa süre sonra arandığını fark eden katil yurt dışına kaçar, siz ise görevden alınırsınız.",
            hint: "İpucu: Kart 8'de Leyla'nın tek suçlu olduğunu iddia eden raporu imzalayın."
        },
        {
            key: 'FINAL_IFTIRA',
            title: '❌ ACELECİ İFTİRA',
            desc: "Cemil K.'yı elinizde yeterli teknik kanıt olmadan, sadece üzerindeki misina makarasıyla sorgulamaya çalışıp doğrudan sevk ettiniz. Avukatlar davayı düşürdü, itibarınızı kaybettiniz.",
            hint: "İpucu: Kart 23'te Cemil K.'yı en erken aşamada delilsiz sevk edin."
        },
        {
            key: 'FINAL_ZAMANA_YENILMEK',
            title: '❌ KATİL KAÇTI',
            desc: "Eldeki kanıtlara güvenip savcılık izni almakla oyalandınız. Bu süre içinde katil zaman kazanıp tüm delilleri yok etti ve yurt dışına kaçtı.",
            hint: "İpucu: Kart 25'te bezdeki yağ izini incelemek yerine savcılık izni beklemeyi seçin."
        },
        {
            key: 'FINAL_SORGU_REZALET',
            title: '❌ SORGU FİYASKOSU',
            desc: "Sorgu odasında şüphelilerin karşısında alakasız deliller sundunuz. Yalanları çürütemediğiniz gibi dedektif odak (itibar) hakkınızı tamamen tükettiniz ve arşiv odasına sürgün edildiniz.",
            hint: "İpucu: Sorguda dedektif odak (itibar) hakkınızı tamamen tüketin."
        }
    ];

    const unlockedEndings = endingsConfig.filter(e => persistentVisitedNodes.includes(e.key)).length;
    const endingsVal = document.getElementById('archive-endings-val');
    if (endingsVal) endingsVal.innerText = `${unlockedEndings} / 6`;

    // Populate endings list
    const listContainer = document.getElementById('archive-endings-list');
    if (listContainer) {
        listContainer.innerHTML = '';
        endingsConfig.forEach(ending => {
            const isUnlocked = persistentVisitedNodes.includes(ending.key);
            const card = document.createElement('div');
            card.className = `archive-ending-card ${isUnlocked ? 'unlocked' : 'locked'} ${ending.isPerfect && isUnlocked ? 'perfect' : ''}`;
            
            const header = document.createElement('div');
            header.className = 'ending-card-header';
            
            const title = document.createElement('span');
            title.className = 'ending-card-title';
            title.innerText = isUnlocked ? ending.title : '???';
            
            const status = document.createElement('span');
            status.className = 'ending-card-status';
            status.innerText = isUnlocked ? 'ÇÖZÜLDÜ' : 'KİLİTLİ';
            
            header.appendChild(title);
            header.appendChild(status);
            card.appendChild(header);
            
            const desc = document.createElement('div');
            desc.className = 'ending-card-desc';
            desc.innerText = isUnlocked ? ending.desc : ending.hint;
            card.appendChild(desc);
            
            listContainer.appendChild(card);
        });
    }
}

function renderNotebook() {
    const container = document.getElementById('notebook-entries');
    if (!container) return;
    container.innerHTML = '';
    
    notebookLog.forEach(entry => {
        const div = document.createElement('div');
        div.className = 'notebook-entry';
        if (entry.isTag) div.classList.add('evidence-tag');
        if (entry.isDeath) div.classList.add('death-entry');
        div.innerText = entry.text;
        container.appendChild(div);
    });
    container.scrollTop = container.scrollHeight;
    updateInventoryStatus();
}

function updateInventoryStatus() {
    const status = document.getElementById('inventory-status');
    if (!status) return;
    const criticalEvidenceCount = notebookLog.filter(e => e.isTag).length;
    status.innerText = criticalEvidenceCount === 0 ? "BEKLENİYOR..." : `${criticalEvidenceCount} ADLİ KANIT BULUNDU`;
}

function updateStage(stageKey, saveToHistory = true) {
    const stage = gameStages[stageKey];
    if (!stage) return;

    // Auto-append Kriminal Tahlil Raporu when entering chemistry stages
    if (stageKey === 'kart5' || stageKey === 'kart15') {
        const hasTahlilTag = notebookLog.some(e => e.text.includes('KRİMİNAL TAHLİL RAPORU'));
        if (!hasTahlilTag) {
            notebookLog.push({ text: '🚨 [SORGU KANITI: KRİMİNAL TAHLİL RAPORU]', isTag: true });
            renderNotebook();
        }
    }
    
    // Add to persistent visited nodes
    if (!persistentVisitedNodes.includes(stageKey)) {
        persistentVisitedNodes.push(stageKey);
        localStorage.setItem('persistentVisitedNodes', JSON.stringify(persistentVisitedNodes));
    }

    if (saveToHistory && currentStageKey) {
        stageHistory.push({ stageKey: currentStageKey, notebookLog: [...notebookLog] });
    }
    currentStageKey = stageKey;

    const backBtn = document.getElementById('btn-back-stage');
    // Hide back button in interrogation room or during endings
    const isInterrogationOrEnding = stageKey.startsWith('sorgu') || stageKey.startsWith('FINAL');
    if (backBtn) backBtn.classList.toggle('hidden', stageHistory.length === 0 || isInterrogationOrEnding);

    const caseText = document.getElementById('case-text');
    caseText.innerHTML = stage.text;

    // Special background change for interrogation
    if (stageKey === 'sorgu1') {
        startSorguRoom();
    }

    stage.choices.forEach((c, index) => {
        const el = document.getElementById(`choice-${index + 1}`);
        if (el) {
            const imgEl = el.querySelector('img');
            imgEl.src = c.img;
            imgEl.style.filter = ''; // Reset filters
            if (c.censor) {
                imgEl.classList.add('censor-required');
            } else {
                imgEl.classList.remove('censor-required');
            }
            el.setAttribute('data-evidence', c.evidence);
            el.querySelector('.tooltip').innerHTML = c.tooltip;
            el.className = 'choice-card';
            const analysisEl = el.querySelector('.analysis-text');
            if (analysisEl) analysisEl.innerText = '';
        }
    });



    selectedChoice = null;
    const proceedContainer = document.getElementById('proceed-container');
    if (proceedContainer) {
        proceedContainer.classList.remove('visible');
        proceedContainer.classList.add('hidden');
    }
    
    // Reset cards selection/desaturation in UI
    document.querySelectorAll('.choice-card').forEach(c => {
        c.classList.remove('selected', 'unselected');
    });

    refreshCensorship();
}

function startGameplay() {
    stageHistory = [];
    currentStageKey = '';
    notebookLog = [];
    selectedChoice = null;
    isGameActive = true;
    isPaused = false;
    currentEnding = '';

    // Reset background to gameplay desk
    const bgLayer = document.querySelector('.bg-layer');
    if (bgLayer) {
        bgLayer.style.backgroundImage = "url('https://r.resimlink.com/MyuQN.webp')";
        bgLayer.style.filter = 'blur(0px) brightness(0.8)';
    }

    const caseCard = document.getElementById('case-card');
    if (caseCard) {
        caseCard.classList.remove('hidden');
        caseCard.style.display = 'block';
    }
    const choiceContainer = document.getElementById('choice-container');
    if (choiceContainer) {
        choiceContainer.classList.remove('hidden');
        choiceContainer.style.display = 'flex';
    }

    document.getElementById('case-text')?.classList.remove('glitch');
    document.getElementById('case-card')?.classList.remove('hidden');
    document.getElementById('choice-container')?.classList.remove('hidden');
    document.querySelector('.inventory-panel')?.classList.remove('hidden');
    renderNotebook();
    updateStage('kart1', false);
}

const btnBackStage = document.getElementById('btn-back-stage');
if (btnBackStage) {
    btnBackStage.addEventListener('click', () => {
        if (stageHistory.length > 0) {
            playClickSound();
            const lastState = stageHistory.pop();
            notebookLog = lastState.notebookLog;
            selectedChoice = null;
            updateStage(lastState.stageKey, false);
            renderNotebook();
        }
    });
}

const choiceCards = document.querySelectorAll('.choice-card');
choiceCards.forEach(card => {
    card.addEventListener('click', () => {
        if (selectedChoice) return;
        if (card.classList.contains('locked-choice-sorgu')) return;
        playClickSound();
        const choice = gameStages[currentStageKey].choices.find(c => c.evidence === card.getAttribute('data-evidence'));
        selectedChoice = choice;
        card.classList.add('selected');
        document.querySelectorAll('.choice-card').forEach(c => { if(c !== card) c.classList.add('unselected'); });
        const analysisEl = card.querySelector('.analysis-text');
        if (analysisEl) analysisEl.innerText = choice.analysis;
        const proceedContainer = document.getElementById('proceed-container');
        proceedContainer.classList.remove('hidden');
        proceedContainer.classList.add('visible');
        const btnProceed = document.getElementById('btn-proceed');
        
        if (choice.death || (choice.ending && choice.ending !== 'FINAL_MUKEMMEL')) {
            card.classList.add('death');
        }

        if (choice.death) {
            btnProceed.innerText = 'YENİDEN BAŞLA [ ENTER ]';
        } else if (choice.ending) {
            btnProceed.innerText = 'VAKAYI BİTİR [ ENTER ]';
        } else {
            btnProceed.innerText = 'DEVAM ET [ ENTER ]';
        }
    });
});

let currentEnding = '';

document.getElementById('btn-proceed').addEventListener('click', () => {
    if (!isGameActive && currentEnding) {
        // Return to main menu from any ending screen
        document.getElementById('btn-return-main').click();
        currentEnding = '';
        return;
    }
    if (!selectedChoice) return;
    playClickSound();
    
    if (selectedChoice.death) {
        const deathStage = storyFlow[selectedChoice.evidence];
        if (deathStage && !persistentVisitedNodes.includes(deathStage)) {
            persistentVisitedNodes.push(deathStage);
            localStorage.setItem('persistentVisitedNodes', JSON.stringify(persistentVisitedNodes));
        }
        triggerHardReset();
    } else if (selectedChoice.ending) {
        notebookLog.push({ text: selectedChoice.log, isTag: !!selectedChoice.tag });
        renderNotebook();
        triggerEndingPhase(selectedChoice.ending);
    } else {
        const nextStage = storyFlow[selectedChoice.evidence];
        notebookLog.push({ text: selectedChoice.log, isTag: !!selectedChoice.tag });
        renderNotebook();
        if (nextStage === 'INTERROGATION_ROOM') {
            triggerInterrogationPhase();
        } else {
            updateStage(nextStage);
        }
    }
});

function startSorguRoom() {
    const bgLayer = document.querySelector('.bg-layer');
    if (bgLayer) {
        bgLayer.style.backgroundImage = "var(--sorgu-bg)";
        bgLayer.style.backgroundSize = "cover";
        bgLayer.style.backgroundPosition = "center";
        bgLayer.style.backgroundRepeat = "no-repeat";
        bgLayer.style.filter = 'blur(0px) brightness(0.6)';
    }
}

function triggerInterrogationPhase() {
    isGameActive = false;
    
    const proceedContainer = document.getElementById('proceed-container');
    if (proceedContainer) {
        proceedContainer.classList.remove('visible');
        proceedContainer.classList.add('hidden');
    }
    
    // Play sorgu door sound
    if (sorguDoorSound) {
        const sfxVol = document.getElementById('sfx-vol');
        if (sfxVol) sorguDoorSound.volume = sfxVol.value / 100;
        sorguDoorSound.play().catch(e => console.warn("Sorgu door sound failed:", e));
    }

    // Toggle screen visibility for transition panel
    const transPanel = document.getElementById('interrogation-transition');
    const msg = document.getElementById('interrogation-msg');
    const goBtn = document.getElementById('btn-go-interrogation');
    
    if (transPanel) {
        transPanel.classList.remove('hidden');
        transPanel.classList.add('visible');
    }
    if (msg) {
        msg.innerText = "TÜM TEKNİK DELİLLER TOPLANDI.\nSORGU ODASINA GEÇİLİYOR...";
    }
    if (goBtn) {
        goBtn.classList.remove('hidden');
        // Let it fade in
        setTimeout(() => {
            goBtn.style.opacity = '1';
        }, 100);
    }
}

const btnGoInterrogation = document.getElementById('btn-go-interrogation');
if (btnGoInterrogation) {
    btnGoInterrogation.addEventListener('click', () => {
        playClickSound();
        
        // Hide transition panel
        const transPanel = document.getElementById('interrogation-transition');
        if (transPanel) {
            transPanel.classList.remove('visible');
            transPanel.classList.add('hidden');
        }
        
        // Change background
        startSorguRoom();
        
        // Save to persistentVisitedNodes
        if (!persistentVisitedNodes.includes('INTERROGATION_ROOM')) {
            persistentVisitedNodes.push('INTERROGATION_ROOM');
            localStorage.setItem('persistentVisitedNodes', JSON.stringify(persistentVisitedNodes));
        }

        // Initialize Standalone Interrogation Module
        initInterrogation();
    });
}

function triggerHardReset() {
    playClickSound();
    notebookLog = [];
    stageHistory = [];
    selectedChoice = null;
    currentStageKey = '';
    isGameActive = true;
    currentEnding = '';
    renderNotebook();

    // Hide transition overlay if open
    const transPanel = document.getElementById('interrogation-transition');
    if (transPanel) {
        transPanel.classList.remove('visible');
        transPanel.classList.add('hidden');
    }

    // Hide Interrogation container if open
    const intContainer = document.getElementById('interrogation-container');
    if (intContainer) {
        intContainer.classList.add('hidden');
        intContainer.style.display = 'none';
    }

    // Hide fallback button
    document.getElementById('btn-no-evidence')?.classList.add('hidden');

    // Restore case card terminal
    const caseCard = document.getElementById('case-card');
    if (caseCard) {
        caseCard.classList.remove('hidden');
        caseCard.style.display = 'block';
    }

    // Restore choice container and styling
    const choiceContainer = document.getElementById('choice-container');
    if (choiceContainer) {
        choiceContainer.classList.remove('hidden');
        choiceContainer.style.display = 'flex';
    }
    document.getElementById('case-text')?.classList.remove('glitch');
    
    const bgLayer = document.querySelector('.bg-layer');
    if (bgLayer) {
        bgLayer.style.backgroundImage = "url('https://r.resimlink.com/MyuQN.webp')";
        bgLayer.style.filter = 'blur(0px) brightness(0.8)';
    }

    // Reset choices and proceed button
    document.querySelectorAll('.choice-card').forEach(c => {
        c.classList.remove('selected', 'unselected', 'death', 'locked-choice-sorgu');
        c.querySelector('img').style.filter = '';
    });
    
    const proceedContainer = document.getElementById('proceed-container');
    if (proceedContainer) {
        proceedContainer.classList.remove('visible');
        proceedContainer.classList.add('hidden');
    }
    
    // Stop menu music and play game music on reset
    menuMusic.pause();
    menuMusic.currentTime = 0;
    bgMusic.play().catch(e => console.warn("Game music failed on reset:", e));
    
    updateStage('kart1', false);
}

function triggerEndingPhase(endingType) {
    currentEnding = endingType;
    isGameActive = false; // Disable general gameplay keys

    if (!persistentVisitedNodes.includes(endingType)) {
        persistentVisitedNodes.push(endingType);
        localStorage.setItem('persistentVisitedNodes', JSON.stringify(persistentVisitedNodes));
    }
    updateArchiveButtonLockState();

    // Hide choice container
    document.getElementById('choice-container')?.classList.add('hidden');
    if (document.getElementById('choice-container')) {
        document.getElementById('choice-container').style.display = 'none';
    }

    // Hide back button
    document.getElementById('btn-back-stage')?.classList.add('hidden');

    // Restore case card terminal
    const caseCard = document.getElementById('case-card');
    if (caseCard) {
        caseCard.classList.remove('hidden');
        caseCard.style.display = 'block';
    }

    // Hide Interrogation container
    const intContainer = document.getElementById('interrogation-container');
    if (intContainer) {
        intContainer.classList.add('hidden');
        intContainer.style.display = 'none';
    }

    // Hide fallback button
    document.getElementById('btn-no-evidence')?.classList.add('hidden');

    let endingText = '';
    if (endingType === 'FINAL_MUKEMMEL') {
        endingText = `FİNAL: MÜKEMMEL ÇÖZÜM //\n\nTebrikler Dedektif! Davayı kusursuz bir şekilde aydınlattınız. Kahvedeki Diazepam zehrini Asistan Leyla'nın attığını, kapının ise Cemil K. tarafından kurulan misina düzeneğiyle dışarıdan kilitlendiğini kanıtladınız. Parmak izi ve fiziksel deliller sayesinde katiller adalet önüne çıkarıldı. Emniyet Genel Müdürü başarılarınızdan dolayı sizi madalyayla ödüllendirdi!\n\n(OYUNU BAŞARIYLA TAMAMLADINIZ)`;
    } else if (endingType === 'FINAL_EKSIK') {
        endingText = `FİNAL: EKSİK KANIT //\n\nCemil K.'yı cinayet aleti olan saat ağırlığıyla köşeye sıkıştırdınız ancak kapının dışarıdan nasıl kilitlendiğini kanıtlayacak misina ve parmak izi delillerini (KART 7'de aramayı atladığınız için) sunamadınız. Cemil K. cinayeti kendisinin işlediğini reddederek, odaya sadece kilit uzmanı olarak hırsızlık amacıyla girdiğini iddia etti. İllüzyon kilit mekanizmasını ispatlayamadığınız için katil delil yetersizliğinden cinayet suçlamasından beraat etti ve sadece nitelikli hırsızlıktan ceza aldı. Dava yarım kalmış bir şekilde kapandı.`;
    } else if (endingType === 'FINAL_YANLIS') {
        endingText = `Asistan Leyla’yı tek fail gösteren raporu imzalayarak dosyayı kapattınız. Ancak olaydan kısa süre sonra arandığını fark eden katil yurt dışına kaçar, siz ise davayı çözemediğiniz için görevden alınırsınız.`;
    } else if (endingType === 'FINAL_IFTIRA') {
        endingText = `FİNAL: ACELECİ İFTİRA //\n\nCemil K.'yı elinizde yeterli teknik kanıt olmadan, sadece üzerindeki misina makarasıyla sorgulamaya çalışıp doğrudan resmi olarak sevk ettiniz. Mahkemede Cemil K.'nın avukatları delil zincirinin usulsüz olduğunu savunarak davayı düşürdü. Cemil K. tazminat davası açtı ve itibarınızı tamamen kaybettiniz.`;
    } else if (endingType === 'FINAL_ZAMANA_YENILMEK') {
        endingText = `Eldeki kanıtlara güvenip savcılık izni almakla oyalandınız. Bu süre içinde katil zaman kazanıp tüm delilleri yok etti ve yurt dışına kaçtı. Siz ise davayı çözemediğiniz için görevden alınırsınız.`;
    } else if (endingType === 'FINAL_SORGU_REZALET') {
        endingText = `FİNAL: SORGU FİYASKOSU //\n\nSorgu odasında şüphelilerin karşısında alakasız deliller sundunuz. Yalanları çürütemediğiniz gibi şüphelilerin avukatları sorgulama yöntemleriniz yüzünden soruşturmanın iptali davası açtı. Müdür yetkilerinizi alarak sizi arşiv odasına sürgün etti.`;
    }

    const caseText = document.getElementById('case-text');
    if (caseText) {
        caseText.innerHTML = endingText;
        caseText.classList.add('glitch');
    }

    const proceedContainer = document.getElementById('proceed-container');
    if (proceedContainer) {
        proceedContainer.classList.remove('hidden');
        proceedContainer.classList.add('visible');
    }
    const btnProceed = document.getElementById('btn-proceed');
    if (btnProceed) {
        btnProceed.innerText = 'ANA MENÜYE DÖN [ ENTER ]';
    }
}

// Keydown Logic for Pause, Overlays, and Skipping
document.addEventListener('keydown', (e) => {
    // Escape key handling (closes overlays or toggles pause)
    if (e.key === 'Escape') {
        const mindmapOverlay = document.getElementById('mindmap-overlay');
        if (mindmapOverlay && mindmapOverlay.classList.contains('visible')) {
            playClickSound();
            mindmapOverlay.classList.remove('visible');
            mindmapOverlay.classList.add('hidden');
            return;
        }

        const archiveOverlay = document.getElementById('archive-overlay');
        if (archiveOverlay && archiveOverlay.classList.contains('visible')) {
            playClickSound();
            archiveOverlay.classList.remove('visible');
            archiveOverlay.classList.add('hidden');
            return;
        }

        const resetConfirmModal = document.getElementById('reset-confirm-modal');
        if (resetConfirmModal && resetConfirmModal.classList.contains('visible')) {
            playClickSound();
            resetConfirmModal.classList.remove('visible');
            resetConfirmModal.classList.add('hidden');
            return;
        }

        const zoomOverlay = document.getElementById('card-zoom-overlay');
        if (zoomOverlay && !zoomOverlay.classList.contains('hidden')) {
            playClickSound();
            zoomOverlay.classList.add('hidden');
        }

        // Toggle pause if the game UI viewport is visible (meaning they are in desk or interrogation)
        const gameUI = document.getElementById('game-ui');
        if (gameUI && !gameUI.classList.contains('hidden')) {
            e.preventDefault();
            togglePause();
        }
        return;
    }

    if (!isGameActive) {
        if (currentEnding && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            document.getElementById('btn-proceed').click();
        }
        return;
    }

    // Skip typing effect in gameplay (Keep keyboard optional support, though user asked for UI button)
    if (!isPaused && (e.key === ' ' || e.key === 'Enter') && isCaseTyping) {
        e.preventDefault();
        clearInterval(caseTypeInterval);
        document.getElementById('case-text').innerHTML = currentCaseContent;
        isCaseTyping = false;
        document.getElementById('btn-skip-text').classList.add('hidden');
        playClickSound();
    }

    // Keyboard support for Enter/Space to proceed
    if (!isPaused && !isCaseTyping && selectedChoice && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        document.getElementById('btn-proceed').click();
    }
});

function togglePause() {
    isPaused = !isPaused;
    playClickSound();

    const monitor = document.getElementById('monitor');
    const gameUI = document.getElementById('game-ui');
    const header = document.getElementById('main-header');
    const bgLayer = document.querySelector('.bg-layer');

    if (isPaused) {
        gameUI.classList.add('paused-blur');
        bgLayer.style.filter = 'blur(10px) brightness(0.4)';
        bgLayer.style.transition = 'filter 0.5s';

        // Setup Pause UI Layout
        header.innerHTML = 'COPBOARD<br><span style="font-size:0.4em; letter-spacing:0.2rem;">(PAUSE)</span>';
        document.getElementById('box-start').style.display = 'none';
        document.getElementById('box-case-archive').style.display = 'block';
        document.getElementById('box-reset-progress').style.display = 'block';
        updateArchiveButtonLockState();
        document.getElementById('box-return-main').style.display = 'block';
        document.getElementById('box-resume').style.display = 'block';

        monitor.classList.remove('glitch-out');
        monitor.style.display = 'flex';
    } else {
        gameUI.classList.remove('paused-blur');
        bgLayer.style.filter = 'blur(0px) brightness(0.8)';
        monitor.style.display = 'none';
        document.getElementById('box-resume').style.display = 'none';

        // Ensure tutorial is forcefully closed when exiting pause
        const tutOverlay = document.getElementById('tutorial-overlay');
        if (tutOverlay && !tutOverlay.classList.contains('hidden')) {
            tutOverlay.classList.add('hidden');
            if (typeof tutorialTypeInterval !== 'undefined') clearInterval(tutorialTypeInterval);
            if (typeof isTutorialTyping !== 'undefined') isTutorialTyping = false;
            const btnSkipTutorial = document.getElementById('btn-skip-tutorial');
            if (btnSkipTutorial) btnSkipTutorial.classList.add('hidden');
        }
    }

    // Credits button should only be visible in Main Menu (not paused)
    if (btnCredits) {
        if (isPaused || isGameActive) {
            btnCredits.style.display = 'none';
        } else {
            btnCredits.style.display = 'flex';
        }
    }
}

const btnResume = document.getElementById('btn-resume');
if (btnResume) {
    btnResume.addEventListener('click', togglePause);
}

document.getElementById('btn-return-main').addEventListener('click', () => {
    playClickSound();
    isGameActive = false;
    isPaused = false;
    currentEnding = '';

    // Hide transition overlay if open
    const transPanel = document.getElementById('interrogation-transition');
    if (transPanel) {
        transPanel.classList.remove('visible');
        transPanel.classList.add('hidden');
    }

    // Hide Interrogation container if open
    const intContainer = document.getElementById('interrogation-container');
    if (intContainer) {
        intContainer.classList.add('hidden');
        intContainer.style.display = 'none';
    }

    // Hide fallback button
    document.getElementById('btn-no-evidence')?.classList.add('hidden');

    // Stop game music and return to menu music
    bgMusic.pause();
    bgMusic.currentTime = 0;
    menuMusic.play().catch(e => console.warn("Menu music resume failed:", e));

    // Reset background and hide game
    const bgLayer = document.querySelector('.bg-layer');
    bgLayer.style.backgroundImage = "url('https://r.resimlink.com/ikZEpMUfdDG.webp')";
    bgLayer.style.filter = 'blur(4px) brightness(0.3)';

    document.getElementById('game-ui').classList.add('hidden');
    document.getElementById('game-ui').classList.remove('paused-blur');

    // Reset monitor UI to Main Menu
    const monitor = document.getElementById('monitor');
    const header = document.getElementById('main-header');

    if (monitor) {
        monitor.style.display = 'flex';
        monitor.classList.remove('glitch-out');
    }

    header.innerHTML = 'COPBOARD';
    document.getElementById('box-start').style.display = 'block';
    document.getElementById('btn-readme').style.display = 'flex';
    document.getElementById('box-case-archive').style.display = 'block';
    document.getElementById('box-reset-progress').style.display = 'block';
    document.getElementById('box-exit').style.display = 'block';
    document.getElementById('box-return-main').style.display = 'none';
    document.getElementById('box-resume').style.display = 'none';

    // Show credits button in main menu
    if (btnCredits) btnCredits.style.display = 'flex';

    // Reset gameplay state for next time
    notebookLog = [];
    selectedChoice = null;
    stageHistory = [];
    renderNotebook();
    document.getElementById('inventory-status').innerText = 'BEKLENİYOR...';
    document.getElementById('choice-container').style.display = 'flex';
    document.getElementById('choice-container').style.animation = 'none';

    // Clear case text glitch
    document.getElementById('case-text').classList.remove('glitch');
});

// Toggles Logic
const btnExit = document.getElementById('btn-exit');
btnExit.addEventListener('click', () => {
    playClickSound();
    document.body.classList.add('power-down-body');

    // Stop background music
    bgMusic.pause();

    // Play power down sound
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(10, audioCtx.currentTime + 0.5);
    gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
    osc.connect(gainNode);
    gainNode.connect(masterSfxGain);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.5);

    // Close window after the white flash animation finishes
    setTimeout(() => {
        window.open('', '_self', '');
        window.close();
    }, 500);
});

// Tutorial Logic (Cloned from Credits)
const btnReadme = document.getElementById('btn-readme');
const tutorialOverlay = document.getElementById('tutorial-overlay');
const btnCloseTutorial = document.getElementById('btn-close-tutorial');
const btnSkipTutorial = document.getElementById('btn-skip-tutorial');
const tutorialText = document.getElementById('tutorial-text');

const tutorialContent = `<h3 style="color: #00bcff; font-weight: bold; margin-top: 15px;">🎴 [01] KART SEÇİM SİSTEMİ</h3>
<p style="line-height: 1.6; font-size: 14px; color: #ffffff;">Oyundaki her aşama iki farklı karara ayrılır. Dedektiflik sezgilerinizle hareket edin. Çünkü yapacağınız her bir seçim sizi ya bir sonraki odaya götürür ya da operasyonun başarısızlıkla sonuçlanmasına (Game Over) neden olur.
<br>• Sol Tık: Seçim onayı ve hikaye ilerlemesi için.
<br>• Sağ Tık: Kartların/delillerin tam ekran görsel incelemesi için.</p>

<h3 style="color: #00bcff; font-weight: bold; margin-top: 15px;">📜 [02] DEDEKTİF NOT DEFTERİ</h3>
<p style="line-height: 1.6; font-size: 14px; color: #ffffff;">Soruşturma boyunca etraftan topladığınız kritik maddi deliller ve şüphelilerin ifadelerindeki tutarsızlıklar, sağ taraftaki Not Defteri'ne otomatik olarak işlenir ve size dava boyunca bilgi vererek kritik detayları hatırlatır.</p>

<h3 style="color: #00bcff; font-weight: bold; margin-top: 15px;">🛑 [03] SEÇİM İÇİN SONLAR</h3>
<p style="line-height: 1.6; font-size: 14px; color: #ffffff;">Yanlış usul uygulamak, elinizde kanıt olmadan hamle yapmak veya tuzaklara karşı dikkatsiz davranmak görevden alınmanıza veya dedektifin zarar görmesine yol açar. Hata yaparsanız, oyun en başa döner.</p>

<h3 style="color: #00bcff; font-weight: bold; margin-top: 15px;">📊 [04] ZİHİN HARİTASI (FLOWCHART)</h3>
<p style="line-height: 1.6; font-size: 14px; color: #ffffff;">Entegre Zihin Haritası paneli sayesinde, oyun boyunca hangi dönüm noktalarından geçtiğinizi, hangi kararları aldığınızı ve hangi yolların henüz kilitli olduğunu şematik olarak takip edebilirsiniz. Ayrıca aynı hikayeyi baştan oynamak için bu bilgileri sıfırlayabilirsiniz bunun için İlerlemeyi Sıfırla tuşuna basabilirsiniz.</p>

<h3 style="color: #00bcff; font-weight: bold; margin-top: 15px;">🚔 [05] ÇAPRAZ SORGU ODASI</h3>
<p style="line-height: 1.6; font-size: 14px; color: #ffffff;">Seçim aşamalarını başarıyla tamamladığınızda, final modülü olan Sorgu Odası açılır. Bu aşamada, topladığınız doğru delilleri doğru zamanda kullanarak gerçeğe ulaşmaya çalışırsınız. Şüphelinin yalanlarını çökertmek için, Not Defteri'ndeki doğru maddi delili seçip tam zamanında yalanının üzerine fırlatmalısınız. Bu oda bir satranç tahtasıdır; yanlış hamle yaparsanız katil elini kolunu sallayarak gider.<br>Delili sunsanız bile şüpheli size karşı atakta bulunacaktır; bu atağı doğru savuşturmazsanız (parry) şüpheli elinizden kaçabilir. Parry kısmı geldiğinde şüphelinin üstünde mavi bir halka çıkar. O halka sarı olduğunda 'Space' tuşuna basarsanız parry yapmış olursunuz.</p>

<h3 style="color: #00bcff; font-weight: bold; margin-top: 15px;">🎭 [06] ÇOKLU FİNALLER</h3>
<p style="line-height: 1.6; font-size: 14px; color: #ffffff;">Aldığınız kararların kalitesine ve sorgu odasındaki başarınıza göre şekillenen, birbirinden farklı 6 benzersiz final senaryosu bulunmaktadır. Altta bazı örnekleri görebilirsiniz:<br><strong style="color: #f97316;">[MÜKEMMEL ADALET]</strong>: Katilin tüm illüzyonunu deşifre edip parmaklıklar arkasına attığınız mutlak zafer.<br><strong style="color: #f97316;">[EKSİK ADALET]</strong>: Katilin cinayetten yırtıp elinizden kaçtığı gri son.<br><strong style="color: #f97316;">[İFTİRA VE KAÇIŞ]</strong>: Suçun üzerinize yıkıldığı veya katilin sahte pasaportla ülkeden kaçtığı fiyasko finalleri.</p>`;

let tutorialTypeInterval;
let isTutorialTyping = false;

function skipOrCloseTutorial() {
    if (isTutorialTyping) {
        clearInterval(tutorialTypeInterval);
        tutorialText.innerHTML = tutorialContent;
        isTutorialTyping = false;
        if (btnSkipTutorial) btnSkipTutorial.classList.add('hidden');
        tutorialText.scrollTop = tutorialText.scrollHeight; // Scroll to bottom on skip
        playClickSound();
    } else {
        tutorialOverlay.classList.add('hidden');
        clearInterval(tutorialTypeInterval);
        playClickSound();
    }
}

if (btnReadme) {
    btnReadme.addEventListener('click', () => {
        playClickSound();
        tutorialOverlay.classList.remove('hidden');
        tutorialText.innerHTML = '';
        isTutorialTyping = true;
        if (btnSkipTutorial) btnSkipTutorial.classList.remove('hidden');

        let i = 0;
        clearInterval(tutorialTypeInterval);
        tutorialTypeInterval = setInterval(() => {
            if (i < tutorialContent.length) {
                // If it encounters an HTML tag, append the entire tag block at once
                if (tutorialContent.charAt(i) === '<') {
                    let tagEnd = tutorialContent.indexOf('>', i);
                    if (tagEnd !== -1) {
                        tutorialText.innerHTML += tutorialContent.substring(i, tagEnd + 1);
                        i = tagEnd + 1;
                        return;
                    }
                }
                tutorialText.innerHTML += tutorialContent.charAt(i);
                if (i % 3 === 0) playTypewriterSound();
                i++;
                // Auto-scroll to bottom as text types
                tutorialText.scrollTop = tutorialText.scrollHeight;
            } else {
                isTutorialTyping = false;
                if (btnSkipTutorial) btnSkipTutorial.classList.add('hidden');
                clearInterval(tutorialTypeInterval);
            }
        }, 20);
    });
}

if (btnSkipTutorial) {
    btnSkipTutorial.addEventListener('click', (e) => {
        e.stopPropagation();
        skipOrCloseTutorial();
    });
}

if (btnCloseTutorial) {
    btnCloseTutorial.addEventListener('click', (e) => {
        e.stopPropagation();
        skipOrCloseTutorial();
    });
}

tutorialOverlay.addEventListener('click', () => {
    skipOrCloseTutorial();
});

// Allow enter to skip or close overlays
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        const tutOverlay = document.getElementById('tutorial-overlay');
        const credOverlay = document.getElementById('credits-overlay');
        if (tutOverlay && !tutOverlay.classList.contains('hidden')) {
            e.preventDefault();
            skipOrCloseTutorial();
        } else if (credOverlay && !credOverlay.classList.contains('hidden')) {
            e.preventDefault();
            skipOrCloseCredits();
        }
    }
});

// Credits Logic
const btnCredits = document.getElementById('btn-credits');
const creditsOverlay = document.getElementById('credits-overlay');
const btnCloseCredits = document.getElementById('btn-close-credits');
const btnSkipCredits = document.getElementById('btn-skip-credits');
const creditsText = document.getElementById('credits-text');
const creditsContent = `DEDEKTİFLİK OYUNU PROJESİ GÖREV DAĞILIMI //
BARIŞ AYÇİÇEK (ÖĞRENCİ NO: 220401006)
-------------------------------------
> YÖNETMEN: PROJENİN GENEL İŞLEYİŞİNİN KOORDİNE EDİLMESİ, KARAR SÜREÇLERİNİN YÖNETİLMESİ VE PROJENİN VİZYONUNUN KORUNMASI.
> OYUN YAPISINI HAZIRLAMA (ORTAK): OYUNUN TEKNİK AKIŞININ, MANTIKSAL DALLANMALARININ, SAHNE GEÇİŞLERİNEN VE TEMEL SİSTEMATİĞİNİN EMİRHAN İLE HAZIRLANMASI.
> HİKAYE (ORTAK): VAKA KURGUSUNUN, KARAKTERLERİN, DİYALOGLARIN VE OLAY ÖRGÜSÜNÜN EMİRHAN İLE BİRLİKTE GELİŞTİRİLMESİ.
EMİRHAN ARICI (ÖĞRENCİ NO: 220401036)
-------------------------------------
> TASARIM VE GÖRSELLER: OYUNUN GÖRSEL KİMLİĞİNİN OLUŞTURULMASI, KULLANICI ARAYÜZÜ (UI) TASARIMI VE SAHNE/KARAKTER GRAFİKLERİNİN HAZIRLANMASI.
> OYUN YAPISINI HAZIRLAMA (ORTAK): OYUNUN TEKNİK AKIŞININ, MANTIKSAL DALLANMALARININ, SAHNE GEÇİŞLERİNEN VE TEMEL SİSTEMATİĞİNİN EMİRHAN İLE HAZIRLANMASI.
> HİKAYE (ORTAK): VAKA KURGUSUNUN, KARAKTERLERİN, DİYALOGLARIN VE OLAY ÖRGÜSÜNÜN BARIŞ İLE BİRLİKTE GELİŞTİRİLMESİ.
ÖZEL TEŞEKKÜRLER
-------------------------------------
> GAME TESTERLAR: OYUNUMUZU OYNAYARAK TEST EDİP ELEŞTİRİLERDE BULUNAN ARKADAŞLARIMIZ TUĞRA ÖZER, MUHAMMED TALHA ŞAHİN VE MUHAMMED KATILMIŞ TEŞEKKÜR EDERİZ.`;

let creditsTypeInterval;
let isCreditsTyping = false;

function skipOrCloseCredits() {
    if (isCreditsTyping) {
        clearInterval(creditsTypeInterval);
        creditsText.innerHTML = creditsContent;
        isCreditsTyping = false;
        if (btnSkipCredits) btnSkipCredits.classList.add('hidden');
        creditsText.scrollTop = creditsText.scrollHeight; // Scroll to bottom on skip
        playClickSound();
    } else {
        creditsOverlay.classList.add('hidden');
        clearInterval(creditsTypeInterval);
        playClickSound();
    }
}

if (btnCredits) {
    btnCredits.addEventListener('click', () => {
        playClickSound();
        creditsOverlay.classList.remove('hidden');
        creditsText.innerHTML = '';
        isCreditsTyping = true;
        if (btnSkipCredits) btnSkipCredits.classList.remove('hidden');

        let i = 0;
        clearInterval(creditsTypeInterval);
        creditsTypeInterval = setInterval(() => {
            if (i < creditsContent.length) {
                creditsText.innerHTML += creditsContent.charAt(i);
                if (i % 3 === 0) playTypewriterSound();
                i++;
                // Auto-scroll to bottom as text types
                creditsText.scrollTop = creditsText.scrollHeight;
            } else {
                isCreditsTyping = false;
                if (btnSkipCredits) btnSkipCredits.classList.add('hidden');
                clearInterval(creditsTypeInterval);
            }
        }, 20);
    });
}

if (btnSkipCredits) {
    btnSkipCredits.addEventListener('click', (e) => {
        e.stopPropagation();
        skipOrCloseCredits();
    });
}

if (btnCloseCredits) {
    btnCloseCredits.addEventListener('click', (e) => {
        e.stopPropagation();
        skipOrCloseCredits();
    });
}

creditsOverlay.addEventListener('click', () => {
    skipOrCloseCredits();
});

// --- INTRO SEQUENCE LOGIC ---
let playerName = '';

function startIntroSequence() {
    const introScreen = document.getElementById('intro-screen');
    const text2 = document.getElementById('intro-text-2');
    const inputContainer = document.getElementById('intro-input-container');
    const nameInput = document.getElementById('player-name-input');
    const enterBtn = document.getElementById('btn-enter-server');

    // Explicitly hide background image layer
    const bgLayer = document.querySelector('.bg-layer');
    if (bgLayer) bgLayer.style.display = 'none';

    const skipBtn = document.getElementById('btn-skip-intro');

    introScreen.classList.remove('hidden');

    const lineContent = 'Kullanıcı adınızı girin:';

    let i = 0;
    let typeInt;

    typeInt = setInterval(() => {
        if (i < lineContent.length) {
            text2.innerHTML += lineContent.charAt(i);
            if (i % 2 === 0) playTypewriterSound();
            i++;
        } else {
            clearInterval(typeInt);
            // Reveal input field
            inputContainer.classList.add('visible');
            inputContainer.classList.remove('hidden');
            nameInput.focus();
        }
    }, 50);

    skipBtn.addEventListener('click', () => {
        clearInterval(typeInt);

        // Show full text immediately
        text2.innerHTML = lineContent;

        // Show input field immediately
        inputContainer.classList.add('visible');
        inputContainer.classList.remove('hidden');
        nameInput.focus();

        // Hide skip button as it is no longer needed
        skipBtn.style.display = 'none';
    });

    enterBtn.addEventListener('click', () => finishIntro());
    nameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') finishIntro();
    });

    function finishIntro() {
        playerName = nameInput.value.trim();
        if (playerName === '') {
            playerName = 'MEMUR';
        }

        playClickSound();

        // Glitch out the intro screen
        introScreen.style.animation = 'glitch-anim 0.5s forwards';

        setTimeout(() => {
            introScreen.classList.add('hidden');

            // Restore background layer
            if (bgLayer) bgLayer.style.display = 'block';

            // Update agent name display
            const agentDisplay = document.getElementById('agent-display');
            const agentNameSpan = document.getElementById('agent-name');
            if (agentNameSpan) agentNameSpan.innerText = playerName.toUpperCase();
            if (agentDisplay) agentDisplay.style.display = 'block';

            updateOfficerName(); // Update story posters

            // Show main menu (monitor)
            const monitor = document.getElementById('monitor');
            monitor.style.display = 'flex';
            monitor.classList.remove('glitch-out');

            // Start menu music
            menuMusic.play().catch(e => console.warn('Menu music failed:', e));

            // Setup name edit button once (if not already done)
            setupNameEdit();
        }, 500);
    }
}

function setupNameEdit() {
    const editBtn = document.getElementById('btn-edit-name');
    const modal = document.getElementById('name-edit-modal');
    const input = document.getElementById('edit-name-input');
    const saveBtn = document.getElementById('btn-save-name');
    const cancelBtn = document.getElementById('btn-cancel-name');

    if (editBtn && !editBtn.dataset.listenerSet) {
        editBtn.addEventListener('click', () => {
            playClickSound();
            input.value = playerName; // Current name
            modal.classList.add('visible');
            modal.classList.remove('hidden');
            setTimeout(() => input.focus(), 100);
        });

        saveBtn.addEventListener('click', () => {
            const newName = input.value.trim();
            if (newName !== '') {
                playerName = newName;
                const agentNameSpan = document.getElementById('agent-name');
                if (agentNameSpan) agentNameSpan.innerText = playerName.toUpperCase();
                updateOfficerName();
                playClickSound();
                modal.classList.remove('visible');
                modal.classList.add('hidden');
            }
        });

        cancelBtn.addEventListener('click', () => {
            playClickSound();
            modal.classList.remove('visible');
            modal.classList.add('hidden');
        });

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && saveBtn) saveBtn.click();
            if (e.key === 'Escape' && cancelBtn) cancelBtn.click();
        });

        editBtn.dataset.listenerSet = 'true';
    }
}

function updateOfficerName() {
    const storyOfficerNames = document.querySelectorAll('.story-officer-name');
    storyOfficerNames.forEach(el => {
        el.innerText = playerName.toUpperCase();
    });
}

// Sound effect for locked menu click
function playLockSound() {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(100, audioCtx.currentTime);
    
    const sfxVol = document.getElementById('sfx-vol')?.value || 5;
    gainNode.gain.setValueAtTime((sfxVol / 100) * 0.4, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
    
    osc.connect(gainNode);
    gainNode.connect(masterSfxGain);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 0.25);
}

function isGameFinished() {
    const endingKeys = ['FINAL_MUKEMMEL', 'FINAL_EKSIK', 'FINAL_YANLIS', 'FINAL_IFTIRA', 'FINAL_ZAMANA_YENILMEK', 'FINAL_SORGU_REZALET'];
    return endingKeys.some(key => persistentVisitedNodes.includes(key));
}

function updateArchiveButtonLockState() {
    const isFinished = isGameFinished();
    const box = document.getElementById('box-case-archive');
    const badge = document.querySelector('#box-case-archive .row-right');
    
    if (box && badge) {
        if (isFinished) {
            box.classList.remove('locked-menu-box');
            badge.innerText = '[DAVA ARŞİVİ]';
            badge.classList.remove('highlight-red');
            badge.classList.add('highlight-orange');
        } else {
            box.classList.add('locked-menu-box');
            badge.innerText = '[KİLİTLİ]';
            badge.classList.remove('highlight-orange');
            badge.classList.add('highlight-red');
        }
    }
}

// Case Archive button setup
const btnCaseArchive = document.getElementById('btn-case-archive');
const archiveOverlay = document.getElementById('archive-overlay');
const btnCloseArchive = document.getElementById('btn-close-archive');

if (btnCaseArchive) {
    btnCaseArchive.addEventListener('click', () => {
        if (!isGameFinished()) {
            playLockSound();
            return;
        }
        playClickSound();
        updateCaseArchive();
        drawMindMap('archive-svg');
        archiveOverlay.classList.remove('hidden');
        archiveOverlay.classList.add('visible');
    });
}

if (btnCloseArchive) {
    btnCloseArchive.addEventListener('click', () => {
        playClickSound();
        archiveOverlay.classList.remove('visible');
        archiveOverlay.classList.add('hidden');
    });
}

if (archiveOverlay) {
    archiveOverlay.addEventListener('click', (e) => {
        if (e.target === archiveOverlay) {
            playClickSound();
            archiveOverlay.classList.remove('visible');
            archiveOverlay.classList.add('hidden');
        }
    });
}

// Reset progress sound effect
function playResetGameSound() {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(400, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, audioCtx.currentTime + 0.8);
    
    const sfxVol = document.getElementById('sfx-vol')?.value || 5;
    gainNode.gain.setValueAtTime((sfxVol / 100) * 0.6, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);
    
    osc.connect(gainNode);
    gainNode.connect(masterSfxGain);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 0.8);
}

// Reset Progress button and modal setup
const btnResetProgress = document.getElementById('btn-reset-progress');
const resetConfirmModal = document.getElementById('reset-confirm-modal');
const btnResetConfirmYes = document.getElementById('btn-reset-confirm-yes');
const btnResetConfirmNo = document.getElementById('btn-reset-confirm-no');

if (btnResetProgress) {
    btnResetProgress.addEventListener('click', () => {
        playClickSound();
        if (resetConfirmModal) {
            resetConfirmModal.classList.remove('hidden');
            resetConfirmModal.classList.add('visible');
        }
    });
}

if (btnResetConfirmNo) {
    btnResetConfirmNo.addEventListener('click', () => {
        playClickSound();
        if (resetConfirmModal) {
            resetConfirmModal.classList.remove('visible');
            resetConfirmModal.classList.add('hidden');
        }
    });
}

if (resetConfirmModal) {
    resetConfirmModal.addEventListener('click', (e) => {
        if (e.target === resetConfirmModal) {
            playClickSound();
            resetConfirmModal.classList.remove('visible');
            resetConfirmModal.classList.add('hidden');
        }
    });
}

if (btnResetConfirmYes) {
    btnResetConfirmYes.addEventListener('click', () => {
        // Clear all progress
        localStorage.removeItem('persistentVisitedNodes');
        persistentVisitedNodes = [];
        updateArchiveButtonLockState();

        // Play the cool power-down reset sound
        playResetGameSound();

        // Close the modal
        if (resetConfirmModal) {
            resetConfirmModal.classList.remove('visible');
            resetConfirmModal.classList.add('hidden');
        }

        // Return to main menu if active or paused
        if (isGameActive || isPaused) {
            const btnReturnMain = document.getElementById('btn-return-main');
            if (btnReturnMain) btnReturnMain.click();
        }
    });
}

// --- STANDALONE INTERROGATION STATE & ENCOUNTERS ---
let interrogationFocus = 100;
let suspectStance = 100;
let currentEncounterIndex = 0;
let interrogationPhase = 'intro'; // 'intro', 'attack', 'counter', 'clash', 'victory', 'defeat'
let selectedEvidenceTags = [];
let parryActive = false;
let parryAnimFrame = null;
let comboParrySuccessfulHits = 0;
let activeParryRings = []; // array of { id, startTime, duration, hit: false, missed: false }
let interrogationEntryStage = '';
let cemilPhase2Step = 1;

function handleSpacebarParry(e) {
    if (e.code === 'Space') {
        if (interrogationPhase === 'clash') {
            e.preventDefault();
            handleParryAttempt();
        }
    }
}

function handleMouseParry(e) {
    if (interrogationPhase === 'clash') {
        handleParryAttempt();
    }
}

const interrogationEncounters = [
    {
        name: "SERKAN",
        portrait: "assets/images/cards/serkan_yegen_portrait.webp",
        introText: "Şüpheli 1: Serkan (Maktulün Yeğeni) sorgu masasına alındı. Oldukça gergin görünüyor ama agresif tavrını sürdürüyor.",
        attackText: "“Amcamla sadece borç meselesini sakince konuştuk, aramızda bir sorun yoktu. Ayrıca ben saat 22:30'da kumarhanedeydim, işte resmî makbuzum!”",
        requiredEvidence: ["🚨 [SORGU KANITI: SERKAN'IN YALANI]"],
        wrongEvidenceMsg: "“Bu sunduğunuz şeyin benimle ne alakası var dedektif? Boşuna vakit kaybetmeyin.”",
        defensiveCounter: "“Kâhya yaşlı bir bunak, ne duyduğunu bilmiyor! Kavga etsek bile bu beni katil yapmaz, saat 00:30'da orada olduğumu kanıtlayamazsınız!”",
        parryTriggerWord: "bilmiyor!",
        parryDelay: 0,
        parryDuration: 1200,
        isCombo: false,
        perfectParryResponse: "“Seni cinayetle suçlamıyorum; şantaj yapmak ve odaya zorla girmekle suçluyorum. Yan kapıyı senin için kim kilitsiz bıraktı?”\n\nSerkan çöker:\n“Tamam! Leyla bıraktı! Amcamdan alacağımı almam için anahtarı çalmamı o söyledi. Ama cinayetle ilgim yok!”",
        failResponse: "“Gördünüz mü? Elinizde hiçbir şey yok! Avukatımı istiyorum!”"
    },
    {
        name: "ASİSTAN LEYLA",
        portrait: "assets/images/cards/leyla_asistan_portrait.webp",
        introText: "Şüpheli 2: Asistan Leyla sorgu masasında. Ağlamaktan gözleri şişmiş durumda, sürekli titriyor.",
        attackText: "“Ben Agah Bey'e o gece sadece sade bir Türk kahvesi ikram ettim. Afiyetle içti, ben odadan çıktığımda gayet sağlıklıydı, kahveye ilaç falan koymadım!”",
        requiredEvidence: ["🚨 [SORGU KANITI: KRİMİNAL TAHLİL RAPORU]"],
        wrongEvidenceMsg: "“Bunun benimle hiçbir ilgisi yok... Lütfen beni rahat bırakın.”",
        defensiveCounter: "“Tahlil raporu sahte olabilir! Ya da benden sonra odaya giren biri o ilacı kahveye attıysa? Beni günah keçisi yapamazsınız, ilaca dokunduğuma dair bir kanıtınız var mı?!”",
        parryTriggerWord: "kanıtınız var mı?!",
        parryDelay: 0,
        parryDuration: 900,
        isCombo: false,
        perfectParryResponse: "“Özel ecza dolabındaki Diazepam şişesindeki parmak izleri silinmişti, ama o tepsiyi servis eden tek kişi sendin. Hırsızlık yapmak için onu ilaçla uyuttun, ama panikleyip kapıyı aralık bıraktın, değil mi?”\n\nLeyla ağlayarak itiraf eder:\n“Evet... Kasadan elmas saati çalmak istedim ama o ölmemişti! Çıkarken odada tıkırtı duydum, içeri Cemil K.'nın girdiğini gördüm!”",
        failResponse: "“Bana iftira atıyorsunuz! Kanıtınız yok!”"
    },
    {
        name: "KİLİT UZMANI CEMİL K. - FAZ 1",
        portrait: "assets/images/cards/cemil_portrait.webp",
        introText: "Şüpheli 3: Kilit Uzmanı Cemil K. sorgu odasında. Oldukça sakin ve özgüvenli oturuyor.",
        attackText: "“Evet, kapıyı aralık görünce içeri sızdım. Satürn tablosunun arkasındaki çelik kasayı açıp elmas saati aldım çünkü o saat dedemin hakkıydı! Ama odaya girdiğimde Agah Bey zaten masasında ölmüştü, ben kimseyi öldürmedim!”",
        requiredEvidence: ["🚨 [SORGU KANITI: MİSİNA KALINTISI VE PARMAK İZİ]"],
        wrongEvidenceMsg: "“Dedektif, bu çocuk oyuncağı delillerle beni korkutamazsınız.”",
        defensiveCounter: "“Tehdit etmek cinayet demek değildir dedektif! Parmak izim kasanın üstünde olabilir, ama cinayet aletinde parmak izim var mı? Yok!”",
        parryTriggerWord: "Yok!",
        parryDelay: 0,
        parryDuration: 600,
        isCombo: false,
        perfectParryResponse: "Cemil K.'nın yüzü seğirir, soğukkanlılığını kaybetmeye başlar. Sıra son savunmasına gelir...",
        failResponse: "“Tehdit mektupları hiçbir şeyi kanıtlamaz dedektif!”"
    },
    {
        name: "KİLİT UZMANI CEMİL K. - FAZ 2",
        portrait: "assets/images/cards/cemil_portrait.webp",
        introText: "Cemil K. köşeye sıkıştıkça agresifleşiyor. Kilitli oda gizeminin arkasına sığınıyor.",
        attackText: "“Ayrıca, kapı içeriden kilitliydi ve anahtar deliğin içindeydi! Ben odadan çıkarken kapıyı içeriden nasıl kilitleyebilirim? Bu imkansız bir suç, ben suçsuzum!”",
        requiredEvidence: ["🚨 [SORGU KANITI: KAYIP KURŞUN SİLİNDİR]"],
        wrongEvidenceMsg: "“Bu deliller kilitli kapı gizemini açıklamıyor dedektif. Boş iddialar.”",
        defensiveCounter: "“O misina saat restorasyonu içinti! Kilitteki iz tesadüf! Kurşun ağırlığa asla dokunmadım! Kanıtlarınız tamamen varsayımdan ibaret!”",
        parryTriggerWord: "varsayımdan ibaret!",
        parryDelay: 0,
        parryDuration: 1000, // Triple hit combo parry
        isCombo: true,
        perfectParryResponse: "“Maktulü antika saatin kurşun sarkacıyla arkadan kafasına vurarak öldürdün. Sonra kapıyı dışarıdan misina düzeneği kurarak içerideki anahtarı çevirerek kilitledin ve misinayı kapı altından çekip aldın! Ama misina koptu, halıda kalıntı bıraktı ve acele ederken anahtarın üzerinde başparmak izini bıraktın! Yolun sonu Cemil K.”\n\nDava başarıyla çözüldü! Katil suçunu itiraf etti.",
        failResponse: "Cemil K.'nın avukatı araya girer:\n“Tüm bunlar dolaylı iddialardan ibaret dedektif! Somut cinayet deliliniz yok!”"
    }
];

function playParrySuccessSound() {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1600, audioCtx.currentTime + 0.15);
    
    const sfxVol = document.getElementById('sfx-vol')?.value || 5;
    gainNode.gain.setValueAtTime((sfxVol / 100) * 0.4, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
    
    osc.connect(gainNode);
    gainNode.connect(masterSfxGain);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 0.15);
}

function playParryFailSound() {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, audioCtx.currentTime);
    osc.frequency.linearRampToValueAtTime(50, audioCtx.currentTime + 0.35);
    
    const sfxVol = document.getElementById('sfx-vol')?.value || 5;
    gainNode.gain.setValueAtTime((sfxVol / 100) * 0.5, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
    
    osc.connect(gainNode);
    gainNode.connect(masterSfxGain);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 0.35);
}

function playVictorySound() {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    const notes = [523.25, 659.25, 783.99, 1046.50];
    const sfxVol = document.getElementById('sfx-vol')?.value || 5;
    
    notes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime + i * 0.08);
        
        gainNode.gain.setValueAtTime(0, audioCtx.currentTime + i * 0.08);
        gainNode.gain.linearRampToValueAtTime((sfxVol / 100) * 0.25, audioCtx.currentTime + i * 0.08 + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + i * 0.08 + 0.4);
        
        osc.connect(gainNode);
        gainNode.connect(masterSfxGain);
        
        osc.start(audioCtx.currentTime + i * 0.08);
        osc.stop(audioCtx.currentTime + i * 0.08 + 0.4);
    });
}

function initInterrogation() {
    isGameActive = false;
    interrogationFocus = 100;
    currentEncounterIndex = 0;
    selectedEvidenceTags = [];
    parryActive = false;
    interrogationEntryStage = currentStageKey;

    // Play menu music instead of game music in the Interrogation Room
    bgMusic.pause();
    bgMusic.currentTime = 0;
    menuMusic.play().catch(e => console.warn("Menu music play failed in interrogation:", e));

    // Auto-append tahlil report if they visited chemistry stages
    const hasVisitedChemistry = stageHistory.some(s => s.stageKey === 'kart5' || s.stageKey === 'kart15') || currentStageKey === 'kart5' || currentStageKey === 'kart15';
    const hasTahlilTag = notebookLog.some(e => e.text.includes('KRİMİNAL TAHLİL RAPORU'));
    if (hasVisitedChemistry && !hasTahlilTag) {
        notebookLog.push({ text: '🚨 [SORGU KANITI: KRİMİNAL TAHLİL RAPORU]', isTag: true });
        renderNotebook();
    }

    // Hide original choice UI & case card
    document.getElementById('case-card')?.classList.add('hidden');
    if (document.getElementById('case-card')) {
        document.getElementById('case-card').style.display = 'none';
    }
    document.getElementById('choice-container')?.classList.add('hidden');
    if (document.getElementById('choice-container')) {
        document.getElementById('choice-container').style.display = 'none';
    }
    document.getElementById('btn-back-stage')?.classList.add('hidden');
    
    const proceedContainer = document.getElementById('proceed-container');
    if (proceedContainer) {
        proceedContainer.classList.remove('visible');
        proceedContainer.classList.add('hidden');
    }

    // Show Interrogation container
    const container = document.getElementById('interrogation-container');
    if (container) {
        container.classList.remove('hidden');
        container.style.display = 'flex';
    }

    // Show "No Evidence Available" fallback button
    document.getElementById('btn-no-evidence')?.classList.remove('hidden');

    loadEncounter(currentEncounterIndex);
}

function loadEncounter(index) {
    currentEncounterIndex = index;
    suspectStance = 100;
    selectedEvidenceTags = [];
    interrogationPhase = 'intro';
    parryActive = false;
    cemilPhase2Step = 1;
    
    if (parryAnimFrame) {
        cancelAnimationFrame(parryAnimFrame);
    }

    const canvas = document.getElementById('parry-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    const encounter = interrogationEncounters[index];

    // Set UI elements
    const portrait = document.getElementById('suspect-portrait');
    if (portrait) {
        portrait.src = encounter.portrait;
        portrait.className = ''; // reset classes
        if (encounter.name === "ASİSTAN LEYLA") {
            portrait.classList.add('crying');
        }
    }
    
    document.getElementById('suspect-name').innerText = encounter.name;
    document.getElementById('interrogation-commentary').innerText = "";
    document.getElementById('btn-combo-submit')?.classList.add('hidden');

    updateInterrogationStatusBars();
    
    typewriteInterrogationText(encounter.introText, () => {
        setTimeout(() => {
            triggerSuspectAttack();
        }, 1200);
    });
}

function triggerSuspectAttack() {
    interrogationPhase = 'attack';
    const encounter = interrogationEncounters[currentEncounterIndex];
    
    typewriteInterrogationText(encounter.attackText, () => {
        setTimeout(() => {
            startCounterPhase();
        }, 800);
    });
}

function startCounterPhase() {
    interrogationPhase = 'counter';
    selectedEvidenceTags = [];
    
    const encounter = interrogationEncounters[currentEncounterIndex];
    if (currentEncounterIndex === 2) {
        document.getElementById('interrogation-commentary').innerText = 
            "DEDEKTİF HİSSİ: Şüphelinin yalanını çürütecek delili sağ taraftaki Not Defteri'nden seçin.";
        document.getElementById('btn-combo-submit')?.classList.add('hidden');
    } else if (currentEncounterIndex === 3) {
        document.getElementById('interrogation-commentary').innerText = 
            "DEDEKTİF HİSSİ: Şüphelinin yalanını çürütecek delili sağ taraftaki Not Defteri'nden seçin.";
        document.getElementById('btn-combo-submit')?.classList.add('hidden');
    } else {
        document.getElementById('interrogation-commentary').innerText = encounter.isCombo ? 
            "DEDEKTİF HİSSİ: Kilitli oda sırrını çözmek için iki farklı delili birleştirmelisiniz. Not defterinden kanıtları seçin ve 'Kanıtları Sun' butonuna basın." : 
            "DEDEKTİF HİSSİ: Şüphelinin yalanını çürütecek delili sağ taraftaki Not Defteri'nden seçin.";
        
        if (encounter.isCombo) {
            document.getElementById('btn-combo-submit')?.classList.remove('hidden');
        } else {
            document.getElementById('btn-combo-submit')?.classList.add('hidden');
        }
    }
    enableNotebookInteractivity(true);
}

function enableNotebookInteractivity(enable) {
    const entries = document.querySelectorAll('.notebook-entry.evidence-tag');
    entries.forEach(entry => {
        if (enable) {
            entry.classList.add('interactive-select');
            entry.classList.remove('selected-tag');
            
            const newEntry = entry.cloneNode(true);
            entry.parentNode.replaceChild(newEntry, entry);
            
            newEntry.addEventListener('click', () => {
                if (interrogationPhase !== 'counter') return;
                playClickSound();
                
                const encounter = interrogationEncounters[currentEncounterIndex];
                const cleanText = getCleanTagText(newEntry.innerText);

                if (encounter.isCombo && currentEncounterIndex !== 3) {
                    const idx = selectedEvidenceTags.indexOf(cleanText);
                    if (idx > -1) {
                        selectedEvidenceTags.splice(idx, 1);
                        newEntry.classList.remove('selected-tag');
                    } else {
                        selectedEvidenceTags.push(cleanText);
                        newEntry.classList.add('selected-tag');
                    }
                } else {
                    selectedEvidenceTags = [cleanText];
                    newEntry.classList.add('selected-tag');
                    enableNotebookInteractivity(false);
                    submitEvidence();
                }
            });
        } else {
            entry.classList.remove('interactive-select');
            entry.classList.remove('selected-tag');
        }
    });
}

function getCleanTagText(text) {
    let clean = text;
    const start = clean.indexOf('[');
    const end = clean.indexOf(']');
    if (start > -1 && end > -1) {
        clean = clean.substring(start, end + 1);
    }
    return clean.trim().replace(/\s+/g, ' ');
}

function normalizeTag(str) {
    if (!str) return '';
    let clean = str;
    if (clean.includes(']')) {
        clean = clean.split(']')[0] + ']';
    }
    let normalized = clean.toUpperCase();
    
    const map = {
        'İ': 'I', 'I': 'I', 'ı': 'i', 'Ş': 'S', 'ş': 's',
        'Ğ': 'G', 'ğ': 'g', 'Ü': 'U', 'ü': 'u', 'Ö': 'O', 'ö': 'o',
        'Ç': 'C', 'ç': 'c'
    };
    for (let char in map) {
        normalized = normalized.split(char).join(map[char]);
    }
    
    normalized = normalized.replace(/[^A-Z0-9]/g, '');
    normalized = normalized.replace('SORGUKANITI', '');
    return normalized;
}

function submitEvidence() {
    const encounter = interrogationEncounters[currentEncounterIndex];
    
    // Explicit bypass check for Encounter 2: Asistan Leyla with Kriminal Tahlil Raporu
    if (currentEncounterIndex === 1) {
        const hasTahlil = selectedEvidenceTags.some(t => {
            const raw = t.toLowerCase();
            const norm = normalizeTag(t);
            return raw.includes("kriminal") || raw.includes("tahlil") || raw.includes("rapor") || norm.includes("KRIMINALTAHLILRAPORU");
        });
        if (hasTahlil) {
            playClickSound();
            document.getElementById('btn-combo-submit')?.classList.add('hidden');
            enableNotebookInteractivity(false);
            triggerParryClash();
            return;
        }
    }

    // Explicit bypass check for Encounter 3 Phase 1: Cemil K. Phase 1 with Misina Kalıntısı ve Parmak İzi
    if (currentEncounterIndex === 2) {
        const hasMisina = selectedEvidenceTags.some(t => {
            const raw = t.toLowerCase();
            const norm = normalizeTag(t);
            return raw.includes("misina") || raw.includes("parmak") || norm.includes("MISINAKALINTISIVEPARMAKIZI");
        });
        if (hasMisina) {
            playClickSound();
            document.getElementById('btn-combo-submit')?.classList.add('hidden');
            enableNotebookInteractivity(false);
            triggerParryClash();
            return;
        }
    }

    // Explicit bypass check for Encounter 3 Phase 2: Cemil K. Phase 2 with Kayıp Kurşun Silindir
    if (currentEncounterIndex === 3) {
        const hasKursun = selectedEvidenceTags.some(t => {
            const raw = t.toLowerCase();
            const norm = normalizeTag(t);
            return raw.includes("kursun") || raw.includes("kurşun") || raw.includes("silindir") || norm.includes("KAYIPKURSUNSILINDIR");
        });
        if (hasKursun) {
            playClickSound();
            document.getElementById('btn-combo-submit')?.classList.add('hidden');
            enableNotebookInteractivity(false);
            triggerParryClash();
            return;
        }
    }
    
    const reqClean = encounter.requiredEvidence.map(t => normalizeTag(t));
    const selClean = selectedEvidenceTags.map(t => normalizeTag(t));

    reqClean.sort();
    selClean.sort();

    const isMatch = (reqClean.length === selClean.length) && reqClean.every((v, i) => v === selClean[i]);

    if (isMatch) {
        playClickSound();
        document.getElementById('btn-combo-submit')?.classList.add('hidden');
        enableNotebookInteractivity(false);
        triggerParryClash();
    } else {
        playParryFailSound();
        applyScreenFlash('screen-flash-red');
        
        interrogationFocus = Math.max(0, interrogationFocus - 20);
        updateInterrogationStatusBars();
        
        if (interrogationFocus === 0) {
            triggerInterrogationDefeat();
        } else {
            typewriteInterrogationText(encounter.wrongEvidenceMsg, () => {
                setTimeout(() => {
                    startCounterPhase();
                }, 1000);
            });
        }
    }
}

// Attach event listener to combo submit button
const btnCombo = document.getElementById('btn-combo-submit');
if (btnCombo) {
    btnCombo.addEventListener('click', () => {
        if (interrogationPhase !== 'counter') return;
        submitEvidence();
    });
}

function spawnParryParticles() {
    const wrapper = document.querySelector('.suspect-portrait-wrapper');
    if (!wrapper) return;
    
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'parry-particle';
        
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        const size = Math.random() * 6 + 2;
        
        particle.style.left = `${x}%`;
        particle.style.top = `${y}%`;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.backgroundColor = '#00f3ff';
        particle.style.boxShadow = '0 0 8px #00f3ff';
        
        const vx = (Math.random() - 0.5) * 100;
        const vy = (Math.random() - 0.5) * 100;
        
        particle.style.transition = 'transform 0.5s cubic-bezier(0.1, 0.8, 0.3, 1), opacity 0.5s ease-out';
        wrapper.appendChild(particle);
        
        setTimeout(() => {
            particle.style.transform = `translate(${vx}px, ${vy}px) scale(0)`;
            particle.style.opacity = '0';
        }, 10);
        
        setTimeout(() => {
            particle.remove();
        }, 600);
    }
}

function executeParryEngine(encounter) {
    interrogationPhase = 'clash';
    
    // Clear canvas
    const canvas = document.getElementById('parry-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    
    typewriteInterrogationText(encounter.defensiveCounter);

    const hitZone = document.getElementById('parry-hit-zone');
    if (hitZone) {
        hitZone.classList.remove('hidden');
    }

    activeParryRings = [];
    parryActive = true;

    // Dynamically bind event listeners for parry
    window.removeEventListener('keydown', handleSpacebarParry);
    window.addEventListener('keydown', handleSpacebarParry);

    const portraitWrapper = document.querySelector('.suspect-portrait-wrapper');
    if (portraitWrapper) {
        portraitWrapper.removeEventListener('click', handleMouseParry);
        portraitWrapper.addEventListener('click', handleMouseParry);
    }

    if (!encounter.parryTriggerWord) {
        if (encounter.isCombo) {
            comboParrySuccessfulHits = 0;
            setTimeout(() => { spawnParryRing(0, 1000); }, 0);
            setTimeout(() => { spawnParryRing(1, 1000); }, 1000);
            setTimeout(() => { spawnParryRing(2, 1000); }, 2000);
        } else {
            setTimeout(() => {
                spawnParryRing(0, encounter.parryDuration);
            }, encounter.parryDelay || 0);
        }
    }

    startParryAnimationLoop();
}

function triggerParryClash() {
    const encounter = interrogationEncounters[currentEncounterIndex];
    executeParryEngine(encounter);
}

function spawnParryRing(id, duration) {
    if (interrogationPhase !== 'clash') return;
    
    if (id === 0 && currentEncounterIndex === 0) {
        playClickSound(); // Serkan table slam audio cue
    }

    activeParryRings.push({
        id: id,
        startTime: performance.now(),
        duration: duration,
        hit: false,
        missed: false
    });
}

function startParryAnimationLoop() {
    const canvas = document.getElementById('parry-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    function update() {
        if (interrogationPhase !== 'clash') return;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const now = performance.now();
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const targetRadius = 30;

        activeParryRings.forEach(ring => {
            const elapsed = now - ring.startTime;
            const progress = elapsed / ring.duration;

            if (progress >= 1.0) {
                if (!ring.hit && !ring.missed) {
                    ring.missed = true;
                    // Clean up listeners on timeout
                    window.removeEventListener('keydown', handleSpacebarParry);
                    const wrapper = document.querySelector('.suspect-portrait-wrapper');
                    if (wrapper) wrapper.removeEventListener('click', handleMouseParry);
                    
                    handleParryInput(false); // Missed parry
                }
            }

            if (!ring.hit && !ring.missed) {
                const scale = 3.0 - (progress * 2.0);
                const currentRadius = targetRadius * scale;

                ctx.beginPath();
                ctx.arc(centerX, centerY, currentRadius, 0, 2 * Math.PI);
                
                const msRemaining = ring.duration - elapsed;
                if (msRemaining >= 0 && msRemaining <= 200) {
                    ctx.strokeStyle = '#ffb834'; // Perfect window yellow color
                    ctx.lineWidth = 4;
                } else {
                    ctx.strokeStyle = '#00f3ff'; // Default cyan ring
                    ctx.lineWidth = 2.5;
                }
                ctx.stroke();
            }
        });

        parryAnimFrame = requestAnimationFrame(update);
    }
    
    parryAnimFrame = requestAnimationFrame(update);
}

function handleParryAttempt() {
    if (interrogationPhase !== 'clash') return;
    
    const now = performance.now();
    const activeRing = activeParryRings.find(r => !r.hit && !r.missed);
    if (!activeRing) return;

    const elapsed = now - activeRing.startTime;
    const msRemaining = activeRing.duration - elapsed;

    if (msRemaining >= 0 && msRemaining <= 200) {
        // PERFECT_PARRY: exclusively trigger stance/diligence damage and sequence progression
        activeRing.hit = true;
        playParrySuccessSound();
        applyScreenFlash('screen-flash-cyan');
        spawnParryParticles();
        
        const wrapper = document.querySelector('.suspect-portrait-wrapper');
        if (wrapper) {
            wrapper.classList.remove('shake', 'perfect-flash');
            void wrapper.offsetWidth;
            wrapper.classList.add('shake', 'perfect-flash');
        }

        const encounter = interrogationEncounters[currentEncounterIndex];
        if (encounter.isCombo) {
            comboParrySuccessfulHits++;
            document.getElementById('interrogation-commentary').innerText = `SAVUŞTURMA BİRLEŞİMİ: ${comboParrySuccessfulHits}/3 BASIM BAŞARILI!`;
            
            if (comboParrySuccessfulHits === 3) {
                suspectStance = 0;
                updateInterrogationStatusBars();
                
                // Clean up listeners when combo succeeds
                window.removeEventListener('keydown', handleSpacebarParry);
                const wrapper = document.querySelector('.suspect-portrait-wrapper');
                if (wrapper) wrapper.removeEventListener('click', handleMouseParry);
                
                triggerInterrogationVictory();
            }
        } else {
            suspectStance = 0;
            updateInterrogationStatusBars();
            
            // Clean up listeners when single parry succeeds
            window.removeEventListener('keydown', handleSpacebarParry);
            const wrapper = document.querySelector('.suspect-portrait-wrapper');
            if (wrapper) wrapper.removeEventListener('click', handleMouseParry);

            if (currentEncounterIndex === 2) {
                playVictorySound();
                typewriteInterrogationText(encounter.perfectParryResponse, () => {
                    setTimeout(() => {
                        loadEncounter(3);
                    }, 2000);
                });
            } else {
                triggerInterrogationVictory();
            }
        }
    } else if (msRemaining < 0 || msRemaining <= 400) {
        // MISSED_PARRY: premature or late miss within threshold window
        activeRing.missed = true;
        
        // Clean up listeners when parry fails
        window.removeEventListener('keydown', handleSpacebarParry);
        const wrapper = document.querySelector('.suspect-portrait-wrapper');
        if (wrapper) wrapper.removeEventListener('click', handleMouseParry);

        handleParryInput(false);
    }
    // If msRemaining > 400, ignore it to prevent key repeat/chatter or previous hit release false penalties
}

function handleParryInput(success) {
    if (!success) {
        playParryFailSound();
        applyScreenFlash('screen-flash-red');
        
        interrogationFocus = Math.max(0, interrogationFocus - 20);
        updateInterrogationStatusBars();
        
        interrogationPhase = 'result';
        parryActive = false;
        if (parryAnimFrame) cancelAnimationFrame(parryAnimFrame);
        document.getElementById('parry-hit-zone')?.classList.add('hidden');

        // Always clean up listeners on failure
        window.removeEventListener('keydown', handleSpacebarParry);
        const wrapper = document.querySelector('.suspect-portrait-wrapper');
        if (wrapper) wrapper.removeEventListener('click', handleMouseParry);

        // Check if we are on Cemil K. Phase 2 (index 3)
        if (currentEncounterIndex === 3) {
            setTimeout(() => {
                const container = document.getElementById('interrogation-container');
                if (container) {
                    container.classList.add('hidden');
                    container.style.display = 'none';
                }
                triggerEndingPhase('FINAL_EKSIK');
            }, 1000);
            return;
        }

        // Burn the current evidence
        const encounter = interrogationEncounters[currentEncounterIndex];
        const reqNorm = encounter.requiredEvidence.map(t => normalizeTag(t));
        notebookLog = notebookLog.filter(entry => {
            const normEntry = normalizeTag(entry.text);
            return !reqNorm.includes(normEntry);
        });
        renderNotebook();

        if (interrogationFocus === 0) {
            triggerInterrogationDefeat();
        } else {
            typewriteInterrogationText(encounter.failResponse, () => {
                setTimeout(() => {
                    // Check if next suspect exists in the interrogation queue
                    if (currentEncounterIndex < 3) {
                        loadEncounter(currentEncounterIndex + 1);
                    } else {
                        // Fallback, should not be reached due to index 3 check above
                        triggerEndingPhase('FINAL_EKSIK');
                    }
                }, 1500);
            });
        }
    }
}

function applyScreenFlash(className) {
    const main = document.querySelector('.monitor');
    if (main) {
        main.classList.remove('screen-flash-red', 'screen-flash-cyan');
        void main.offsetWidth;
        main.classList.add(className);
    }
}

function updateInterrogationStatusBars() {
    const focusBlocksDiv = document.getElementById('focus-blocks');
    if (focusBlocksDiv) {
        focusBlocksDiv.innerHTML = '';
        const blocksCount = Math.ceil(interrogationFocus / 20);
        for (let i = 0; i < 5; i++) {
            const block = document.createElement('div');
            block.className = 'focus-block';
            if (i < blocksCount) {
                block.classList.add('filled');
            }
            focusBlocksDiv.appendChild(block);
        }
    }

    const bar = document.getElementById('diligence-bar');
    const val = document.getElementById('diligence-val');
    if (bar) bar.style.width = `${suspectStance}%`;
    if (val) val.innerText = `${suspectStance}/100`;
}

function typewriteInterrogationText(text, callback) {
    const textEl = document.getElementById('interrogation-dialogue');
    if (!textEl) return;
    
    textEl.innerHTML = '';
    let index = 0;
    
    if (caseTypeInterval) clearInterval(caseTypeInterval);
    
    caseTypeInterval = setInterval(() => {
        if (index < text.length) {
            textEl.innerHTML += text.charAt(index);
            playTypewriterSound();
            index++;
            
            // Intercept for parry trigger words in clash phase
            if (interrogationPhase === 'clash') {
                const encounter = interrogationEncounters[currentEncounterIndex];
                if (encounter && encounter.parryTriggerWord) {
                    const cleanTyped = textEl.innerHTML.replace(/[“”"']/g, '');
                    const cleanTrigger = encounter.parryTriggerWord.replace(/[“”"']/g, '');
                    if (cleanTyped.endsWith(cleanTrigger) && activeParryRings.length === 0) {
                        if (encounter.isCombo) {
                            comboParrySuccessfulHits = 0;
                            setTimeout(() => { spawnParryRing(0, 1000); }, 0);
                            setTimeout(() => { spawnParryRing(1, 1000); }, 1000);
                            setTimeout(() => { spawnParryRing(2, 1000); }, 2000);
                        } else {
                            spawnParryRing(0, encounter.parryDuration);
                        }
                    }
                }
            }
        } else {
            clearInterval(caseTypeInterval);
            if (callback) callback();
        }
    }, 20);
}

function triggerInterrogationVictory() {
    interrogationPhase = 'victory';
    
    document.getElementById('parry-hit-zone')?.classList.add('hidden');
    if (parryAnimFrame) cancelAnimationFrame(parryAnimFrame);

    // Unbind listeners on victory
    window.removeEventListener('keydown', handleSpacebarParry);
    const wrapper = document.querySelector('.suspect-portrait-wrapper');
    if (wrapper) wrapper.removeEventListener('click', handleMouseParry);

    const encounter = interrogationEncounters[currentEncounterIndex];
    playVictorySound();

    typewriteInterrogationText(encounter.perfectParryResponse, () => {
        const actions = document.getElementById('interrogation-actions');
        if (actions) {
            actions.innerHTML = '';
            const nextBtn = document.createElement('button');
            nextBtn.className = 'skip-btn';
            nextBtn.style.position = 'static';
            
            if (currentEncounterIndex < interrogationEncounters.length - 1) {
                nextBtn.innerText = "DEVAM ET [ ENTER ]";
                nextBtn.addEventListener('click', () => {
                    playClickSound();
                    actions.innerHTML = '<button class="skip-btn hidden" id="btn-combo-submit" style="position: static; margin: 10px auto;">KANITLARI SUN</button>';
                    document.getElementById('btn-combo-submit')?.addEventListener('click', () => {
                        if (interrogationPhase === 'counter') submitEvidence();
                    });
                    loadEncounter(currentEncounterIndex + 1);
                });
            } else {
                nextBtn.innerText = "DAVAYI KAPAT [ ENTER ]";
                nextBtn.addEventListener('click', () => {
                    playClickSound();
                    actions.innerHTML = '<button class="skip-btn hidden" id="btn-combo-submit" style="position: static; margin: 10px auto;">KANITLARI SUN</button>';
                    triggerEndingPhase('FINAL_MUKEMMEL');
                });
            }
            actions.appendChild(nextBtn);
        }
    });
}

function triggerInterrogationDefeat() {
    interrogationPhase = 'defeat';
    playParryFailSound();
    
    setTimeout(() => {
        document.getElementById('interrogation-container')?.classList.add('hidden');
        if (document.getElementById('interrogation-container')) {
            document.getElementById('interrogation-container').style.display = 'none';
        }
        
        triggerEndingPhase('FINAL_SORGU_REZALET');
    }, 1500);
}

window.addEventListener('keydown', (e) => {
    if (e.code === 'Enter') {
        const actions = document.getElementById('interrogation-actions');
        if (actions) {
            const visibleBtn = actions.querySelector('button:not(.hidden)');
            if (visibleBtn) {
                e.preventDefault();
                visibleBtn.click();
            }
        }
    }
});

// Bind click listener for "Elimde bu durum için bir kanıt yok" fallback button
const btnNoEvidence = document.getElementById('btn-no-evidence');
if (btnNoEvidence) {
    btnNoEvidence.addEventListener('click', () => {
        if (interrogationPhase !== 'counter') return;
        playClickSound();
        
        // Hide the button and disable selections
        btnNoEvidence.classList.add('hidden');
        enableNotebookInteractivity(false);
        
        interrogationPhase = 'escape';
        
        const encounter = interrogationEncounters[currentEncounterIndex];
        
        // Apply Focus Penalty: 2 bars = 40 Focus points
        interrogationFocus = Math.max(0, interrogationFocus - 40);
        updateInterrogationStatusBars();
        
        const escapeMsg = `[${encounter.name}] elinizde somut bir kanıt olmadığını fark ederek sorgu odasını terk etti. Davayı çözemediniz!`;
        
        typewriteInterrogationText(escapeMsg, () => {
            if (interrogationFocus === 0) {
                // Instantly trigger terminal game over after short delay
                setTimeout(() => {
                    document.getElementById('interrogation-container')?.classList.add('hidden');
                    if (document.getElementById('interrogation-container')) {
                        document.getElementById('interrogation-container').style.display = 'none';
                    }
                    triggerEndingPhase('FINAL_SORGU_REZALET');
                }, 1500);
            } else {
                // Interrogation failed, suspect escaped. Show restart option
                const actions = document.getElementById('interrogation-actions');
                if (actions) {
                    actions.innerHTML = '';
                    const restartBtn = document.createElement('button');
                    restartBtn.className = 'skip-btn';
                    restartBtn.style.position = 'static';
                    restartBtn.innerText = 'YENİDEN BAŞLA [ ENTER ]';
                    restartBtn.addEventListener('click', () => {
                        actions.innerHTML = '<button class="skip-btn hidden" id="btn-combo-submit" style="position: static; margin: 10px auto;">KANITLARI SUN</button>';
                        // Rebind combo click listener
                        document.getElementById('btn-combo-submit')?.addEventListener('click', () => {
                            if (interrogationPhase === 'counter') submitEvidence();
                        });
                        triggerHardReset();
                    });
                    actions.appendChild(restartBtn);
                }
            }
        });
    });
}

// Card Right-Click Zoom Overlay Logic
const zoomOverlay = document.getElementById('card-zoom-overlay');
const zoomedImg = document.getElementById('zoomed-card-img');

if (zoomOverlay && zoomedImg) {
    const choiceCards = document.querySelectorAll('.choice-card');
    choiceCards.forEach(card => {
        card.addEventListener('contextmenu', (e) => {
            // Check if in Interrogation Room
            const intContainer = document.getElementById('interrogation-container');
            const isInterrogationVisible = intContainer && !intContainer.classList.contains('hidden') && intContainer.style.display !== 'none';
            
            if (isInterrogationVisible) {
                return; // Do nothing inside interrogation room
            }
            
            e.preventDefault();
            const imgEl = card.querySelector('img');
            if (imgEl && imgEl.src) {
                playClickSound();
                zoomedImg.src = imgEl.src;
                zoomOverlay.classList.remove('hidden');
            }
        });
    });

    // Close zoom on click
    zoomOverlay.addEventListener('click', () => {
        playClickSound();
        zoomOverlay.classList.add('hidden');
    });

    // Close zoom on right-click inside overlay
    zoomOverlay.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        playClickSound();
        zoomOverlay.classList.add('hidden');
    });
}
