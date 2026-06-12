document.addEventListener("DOMContentLoaded", () => {
    // Trilhas Sonoras Automáticas
    const trackAdventure = document.getElementById("audio-adventure");
    const trackRomantic = document.getElementById("audio-romantic");
    let audioStarted = false;

    function initAudio() {
        if (!audioStarted) {
            trackAdventure.play().catch(() => console.log("Aguardando interação inicial"));
            audioStarted = true;
        }
    }

    // --- MÁQUINA DE TRANSIÇÃO ENTRE CENAS ---
    function switchScreen(hideId, showId) {
        document.getElementById(hideId).classList.add("hidden");
        document.getElementById(showId).classList.remove("hidden");
    }

    function triggerFlashEffect(duration, callback) {
        const flash = document.getElementById("cinema-flash");
        flash.classList.remove("hidden");
        flash.style.opacity = "1";
        setTimeout(() => {
            if (callback) callback();
            flash.style.opacity = "0";
            setTimeout(() => flash.classList.add("hidden"), duration / 2);
        }, duration / 2);
    }

    // --- INTRODUÇÃO DIGITADA ---
    const textIntro = "O Reino do Amor está em perigo.\nO terrível Capitão Saudade roubou as memórias mais preciosas de Rafael e Bárbara.\nSem essas memórias, toda a história construída juntos poderá desaparecer para sempre.\nApenas uma pessoa pode recuperá-las.\nEssa pessoa é você, Bárbara.";
    
    function runTypewriter(text, targetEl, speed, callback) {
        let idx = 0;
        targetEl.innerHTML = "";
        function appendChar() {
            if (idx < text.length) {
                let char = text.charAt(idx);
                if (char === '\n') {
                    targetEl.innerHTML += '<br><br>';
                    idx++;
                    setTimeout(appendChar, speed * 8);
                } else {
                    targetEl.innerHTML += char;
                    idx++;
                    setTimeout(appendChar, speed);
                }
                if (targetEl.parentElement.scrollHeight > targetEl.parentElement.clientHeight) {
                    targetEl.parentElement.scrollTop = targetEl.parentElement.scrollHeight;
                }
            } else if (callback) {
                callback();
            }
        }
        appendChar();
    }

    runTypewriter(textIntro, document.getElementById("intro-text"), 35, () => {
        document.getElementById("btn-start").classList.remove("hidden");
    });

    document.getElementById("btn-start").addEventListener("click", () => {
        initAudio();
        switchScreen("screen-intro", "screen-game");
        spawnNextStar();
    });

    // --- BANCO DE QUIZ ATUALIZADO 3.0 ---
    const quizData = [
        { q: "Em qual cidade saímos juntos pela primeira vez para jantar?", type: "input", correct: ["JUATUBA"], msg: "Perfeito! O ponto de partida da nossa história. ⭐" },
        { q: "Qual era o nome do restaurante?", type: "input", correct: ["NO FOGO"], msg: "Isso mesmo! O sabor daquele primeiro dia. ⭐" },
        { q: "Quem disse 'Eu te amo' primeiro?", type: "choice", opts: ["Rafael", "Bárbara"], correct: "Rafael", msg: "Exatamente! Ele não aguentou guardar esse sentimento. ⭐" },
        { q: "O que mais irrita a Bárbara no Rafael? (Seja sincera 😂)", type: "choice", opts: ["Rafael dormir muito tarde", "Rafael me apertar toda hora", "Rafael ser esquecido"], correct: "ANY", msg: "Você conhece perfeitamente os defeitos do Rafael! 😂 ⭐" },
        { q: "Como Rafael chama você carinhosamente?", type: "input", correct: ["TATA"], msg: "A nossa eterna Tata! ⭐" },
        { q: "Qual destas frases representa melhor nossa história?", type: "choice", opts: ["Nosso começo", "Nossa jornada", "Nosso para sempre"], correct: "Nosso para sempre", msg: "Com certeza! É o nosso para sempre. ⭐" },
        { q: "Qual foi nossa primeira viagem juntos?", type: "input", correct: ["TIRADENTES"], msg: "Inesquecível! A primeira de todas as rotas. ⭐" }
    ];

    let starScore = 0;
    let playerGamePos = 15;
    const playerMario = document.getElementById("player-mario");
    const worldStar = document.getElementById("target-star");
    const walkBtn = document.getElementById("btn-walk");

    function spawnNextStar() {
        if (starScore >= quizData.length) {
            walkBtn.innerText = "AVANÇAR AO CASTELO ▶";
            document.getElementById("horizon-castle").classList.remove("hidden");
            walkBtn.disabled = false;
            return;
        }
        worldStar.style.left = (40 + starScore * 8) + "vw";
        worldStar.classList.remove("hidden");
        walkBtn.disabled = false;
    }

    // OUvinte único e inteligente para o botão de caminhada
    walkBtn.addEventListener("click", () => {
        initAudio();

        // SE JÁ TIVER AS 7 ESTRELAS: Roda a aproximação cinemática do Castelo
        if (starScore >= quizData.length) {
            playerMario.classList.add("char-walking");
            const horizonCastle = document.getElementById("horizon-castle");
            horizonCastle.classList.add("castle-approach");
            
            walkBtn.disabled = true;

            setTimeout(() => {
                playerMario.classList.remove("char-walking");
                triggerFlashEffect(1800, () => {
                    switchScreen("screen-game", "screen-castle");
                    buildCastleGallery();
                });
            }, 2500);
            return; 
        }

        // SE NÃO: Continua a lógica normal de perguntas pelas estrelas
        playerMario.classList.add("char-walking");
        playerGamePos += 12;
        playerMario.style.left = playerGamePos + "vw";

        let targetStarLeft = parseFloat(worldStar.style.left);
        if (playerGamePos >= targetStarLeft - 5) {
            playerMario.classList.remove("char-walking");
            walkBtn.disabled = true;
            worldStar.classList.add("hidden");
            openQuizModal();
        }
    });

    function openQuizModal() {
        const overlay = document.getElementById("quiz-overlay");
        const qText = document.getElementById("quiz-question");
        const container = document.getElementById("quiz-answers-container");
        const feedback = document.getElementById("quiz-feedback");
        
        feedback.innerText = "";
        container.innerHTML = "";
        overlay.classList.remove("hidden");

        let currentQuiz = quizData[starScore];
        qText.innerText = currentQuiz.q;

        if (currentQuiz.type === "input") {
            let input = document.createElement("input");
            input.type = "text"; input.id = "quiz-text-input"; input.placeholder = "Digite aqui...";
            let confirmBtn = document.createElement("button");
            confirmBtn.className = "btn-retro"; confirmBtn.innerText = "CONFIRMAR";
            confirmBtn.style.padding = "8px 15px"; confirmBtn.style.marginTop = "10px";
            
            confirmBtn.onclick = () => {
                let val = input.value.toUpperCase().trim();
                let matched = currentQuiz.correct.some(ans => val.includes(ans));
                if (matched) processCorrectAnswer(feedback, overlay);
                else feedback.innerText = "Tente se lembrar com carinho... 🤔";
            };
            container.appendChild(input);
            container.appendChild(confirmBtn);
        } else {
            currentQuiz.opts.forEach(opt => {
                let optBtn = document.createElement("button");
                optBtn.className = "quiz-opt"; optBtn.innerText = opt;
                optBtn.onclick = () => {
                    if (currentQuiz.correct === "ANY" || opt === currentQuiz.correct) {
                        processCorrectAnswer(feedback, overlay);
                    } else {
                        feedback.innerText = "Humm, essa não é a resposta certa... 🌟";
                    }
                };
                container.appendChild(optBtn);
            });
        }
    }

    function processCorrectAnswer(feedback, overlay) {
        feedback.innerText = quizData[starScore].msg;
        starScore++;
        document.getElementById("star-count").innerText = starScore;
        setTimeout(() => {
            overlay.classList.add("hidden");
            spawnNextStar();
        }, 2200);
    }

    // --- INTERIOR DO CASTELO E PORTAIS ---
    function buildCastleGallery() {
        const scroller = document.getElementById("castle-gallery");
        scroller.classList.remove("hidden");
        scroller.innerHTML = "";
        document.getElementById("castle-exit-portal").classList.add("hidden");

        for (let i = 1; i <= 14; i++) {
            let numStr = i < 10 ? `0${i}` : i;
            let item = document.createElement("div");
            item.className = "frame-portal";
            item.style.backgroundImage = `url('fotos/${numStr}.jpg')`;
            
            item.onclick = () => {
                item.classList.add("zoomed-portal");
                triggerFlashEffect(2000, () => {
                    item.classList.remove("zoomed-portal");
                    if (i === 14) {
                        scroller.classList.add("hidden");
                        document.getElementById("castle-exit-portal").classList.remove("hidden");
                    }
                });
            };
            scroller.appendChild(item);
        }
    }

    document.getElementById("btn-enter-door").onclick = () => {
        switchScreen("screen-castle", "screen-pipe");
        setupPipeZone();
    };

    // --- O CANO DO MARIO ---
    let pipeWalked = 15;
    function setupPipeZone() {
        const pBtn = document.getElementById("btn-walk-pipe");
        const pChar = document.getElementById("player-pipe");
        pBtn.onclick = () => {
            pChar.classList.add("char-walking");
            pipeWalked += 25;
            pChar.style.left = pipeWalked + "vw";

            if (pipeWalked >= 65) {
                pBtn.disabled = true;
                pChar.style.transform = "translateY(50px)";
                pChar.style.opacity = "0";
                pChar.style.transition = "all 0.6s ease-in";
                
                setTimeout(() => {
                    triggerFlashEffect(1500, () => {
                        switchScreen("screen-pipe", "screen-beach");
                        setupBeachZone();
                    });
                }, 800);
            }
        };
    }

    // --- PRAIA CINEMATOGRÁFICA & O ANEL ---
    let beachWalked = 15;
    function setupBeachZone() {
        const bBtn = document.getElementById("btn-walk-beach");
        const bChar = document.getElementById("player-beach");
        
        bBtn.onclick = () => {
            bChar.classList.add("char-walking");
            beachWalked += 15;
            bChar.style.left = beachWalked + "vw";

            if (beachWalked >= 65) {
                bBtn.classList.add("hidden");
                bChar.classList.remove("char-walking");
                
                document.getElementById("magic-ring").style.transform = "scale(2.5)";
                trackAdventure.pause();
                trackRomantic.play().catch(() => console.log("Erro ao iniciar trilha romântica"));
                
                setTimeout(() => {
                    triggerFlashEffect(2500, () => {
                        switchScreen("screen-beach", "screen-boss");
                        setupBossZone();
                    });
                }, 2000);
            }
        };
    }

    // --- FASE FINAL: APARIÇÃO DO VILÃO ---
    let bossWalked = 15;
    function setupBossZone() {
        const boBtn = document.getElementById("btn-walk-boss");
        const boChar = document.getElementById("player-boss");
        const bubble = document.getElementById("boss-dialog");

        setTimeout(() => {
            bubble.innerText = "Você pode ter recuperado as lembranças... Mas Rafael continua preso para sempre!";
            bubble.classList.remove("hidden");
        }, 1000);

        boBtn.onclick = () => {
            boChar.classList.add("char-walking");
            bossWalked += 15;
            boChar.style.left = bossWalked + "vw";

            if (bossWalked >= 50) {
                boBtn.classList.add("hidden");
                boChar.classList.remove("char-walking");
                bubble.classList.add("hidden");
                
                document.getElementById("boss-villain").style.opacity = "0";
                document.getElementById("boss-villain").style.transition = "opacity 0.8s";
                document.getElementById("rafael-cage").style.border = "none";
                document.querySelector(".cage-bars").style.display = "none";

                generateExplosionParticles();

                setTimeout(() => {
                    triggerFlashEffect(3000, () => {
                        switchScreen("screen-boss", "screen-reveal");
                        runCinematicReveal();
                    });
                }, 2000);
            }
        };
    }

    function generateExplosionParticles() {
        for (let i = 0; i < 25; i++) {
            createVisualParticle("✨", Math.random() * 100, Math.random() * 100);
        }
    }

    // --- REVELAÇÃO FINAL CINEMATOGRÁFICA ---
    function runCinematicReveal() {
        const photo = document.getElementById("photo-climax");
        const caption = document.getElementById("caption-climax");

        setTimeout(() => {
            photo.classList.add("photo-active");
            setTimeout(() => {
                caption.classList.remove("hidden");
                setTimeout(() => {
                    triggerFlashEffect(2000, () => {
                        switchScreen("screen-reveal", "screen-letter");
                        runNarrativeFlow();
                    });
                }, 7000);
            }, 3000);
        }, 1000);
    }

    // --- CARTA DO ARQUIVO TXT ---
    const narrativeScript = "Naquele dia...\nEu não estava pensando apenas em tudo o que vivemos.\nEu estava pensando em todas as próximas fases que quero viver ao seu lado.\n\nE foi naquele momento que tive a certeza de que queria você comigo para sempre.";
    
    function runNarrativeFlow() {
        const preBox = document.getElementById("pre-letter-box");
        runTypewriter(narrativeScript, preBox, 45, () => {
            setTimeout(() => {
                preBox.classList.add("hidden");
                fetchFinalLetter();
            }, 3500);
        });
    }

    async function fetchFinalLetter() {
        const paper = document.getElementById("typed-letter-content");
        paper.classList.remove("hidden");
        let txtData = "";

        try {
            let res = await fetch("mensagem.txt");
            if (!res.ok) throw new Error();
            txtData = await res.text();
        } catch {
            txtData = "Bárbara, meu amor,\n\nNossa melhor fase não foi a que passou. Nossa melhor fase é a que estamos vivendo agora e tudo o que ainda vamos construir juntos.\n\nEu te amo para sempre!";
        }

        runTypewriter(txtData, paper, 35, () => {
            document.getElementById("chronometer-container").classList.remove("hidden");
            document.getElementById("btn-trigger-outro").classList.remove("hidden");
            initLiveTicker();
            runContinuousHearts();
        });
    }

    // --- CONTADOR VIVO ---
    function initLiveTicker() {
        const startPoint = new Date("2023-10-13T00:00:00");
        const display = document.getElementById("live-ticker");

        setInterval(() => {
            let current = new Date();
            let elapsed = current - startPoint;

            let yrs = current.getFullYear() - startPoint.getFullYear();
            let mths = current.getMonth() - startPoint.getMonth();
            let days = current.getDate() - startPoint.getDate();

            if (days < 0) {
                mths--;
                let lastDayPrev = new Date(current.getFullYear(), current.getMonth(), 0).getDate();
                days += lastDayPrev;
            }
            if (mths < 0) {
                yrs--; mths += 12;
            }

            let hrs = Math.floor((elapsed / (1000 * 60 * 60)) % 24);
            let mins = Math.floor((elapsed / (1000 * 60)) % 60);
            let secs = Math.floor((elapsed / 1000) % 60);

            display.innerHTML = `${yrs} Anos<br>${mths} Meses<br>${days} Dias<br>${hrs} Horas<br>${mins} Minutos<br>${secs} Segundos`;
        }, 1000);
    }

    function runContinuousHearts() {
        setInterval(() => {
            createVisualParticle(Math.random() > 0.4 ? "❤️" : "✨", Math.random() * 100, 105);
        }, 600);
    }

    function createVisualParticle(symbol, x, y) {
        const container = document.getElementById("particle-canvas");
        const p = document.createElement("div");
        p.className = "canvas-particle";
        p.innerText = symbol;
        p.style.left = x + "vw";
        p.style.top = y === 105 ? "105vh" : y + "vh";
        p.style.fontSize = (Math.random() * 14 + 12) + "px";
        p.style.animationDuration = (Math.random() * 3 + 3) + "s";
        container.appendChild(p);
        setTimeout(() => p.remove(), 6000);
    }

    // --- TELA RETRÔ FINAL EXECUTÁVEL ---
    document.getElementById("btn-trigger-outro").onclick = () => {
        switchScreen("screen-letter", "screen-outro");
        const fill = document.getElementById("progress-loading-fill");
        
        setTimeout(() => {
            fill.style.width = "100%";
            fill.style.transition = "width 3.5s linear";
            
            setTimeout(() => {
                document.getElementById("term-status").classList.remove("hidden");
                setTimeout(() => {
                    document.querySelector(".terminal-box").classList.add("hidden");
                    document.getElementById("stats-board").classList.remove("hidden");
                    
                    setTimeout(() => {
                        document.getElementById("stats-board").classList.add("hidden");
                        document.getElementById("final-credits").classList.remove("hidden");
                    }, 5000);
                }, 1500);
            }, 3600);
        }, 500);
    };
});