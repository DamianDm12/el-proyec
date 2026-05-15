const dias = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const listaCuentos = [
    "La abeja Bea busca miel en las flores rojas del jardín.",
    "El gato miau duerme al sol sobre la alfombra verde.",
    "Una estrella pequeña brilla mucho en el cielo oscuro.",
    "El pez azul nada rápido en el agua clara del río.",
    "La oruga verde camina lento por la hoja del árbol.",
    "Un conejo blanco salta feliz entre las zanahorias.",
    "El sol calienta la arena mientras las olas vienen.",
    "La mariposa de colores vuela alto sobre el bosque.",
    "Un pajarito canta una canción alegre desde su nido.",
    "La tortuga lleva su casa y camina por el camino."
];

const audioMap = {
    "bienvenida": "bienvenidos.mp3",
    "pide_nombre": "Escribe tu nombre.mp3",
    "Lunes": "si hoy es lunes que dia le sigue.mp3",
    "Martes": "si hoy es martes.mp3",
    "Miércoles": "miercoles.mp3",
    "Jueves": "jueve.mp3",
    "Viernes": "viernes.mp3",
    "Sábado": "si hoy es sabado.mp3",
    "Domingo": "si hoy es domingo.mp3",
    "que_numero_falta": "que numero falta.mp3",
    "que_numero_falta_cuadro": "que numero falta en el cuadro.mp3",
    "copia_cuento": "copia el cuento y saca la foto.mp3",
    "exito_general": "genial.mp3",
    "error_general": "intentalo otra vez.mp3",
    "cuentos": [
        "la abeja.mp3", "el gato.mp3", "una extrella.mp3", "el pez azul.mp3", 
        "la oruga.mp3", "un conejito.mp3", "el sol.mp3", "la mariposa.mp3", 
        "un pajarito.mp3", "la tortuga.mp3"
    ]
};

let paso = 0;
let vidas = 5;
let juegoActual = "dias"; 
let numerosFaltantes = [];
let indiceFaltanteActual = 0;
let bienvenidaSonada = false;
let cuentosCompletados = 0;

// --- CONFIGURACIÓN DE VOZ ---
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = SpeechRecognition ? new SpeechRecognition() : null;

if (recognition) {
    recognition.lang = 'es-ES';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;
}

function hablar(key, isCuento = false) {
    let nombreArchivo = isCuento ? audioMap.cuentos[key] : audioMap[key];
    if (nombreArchivo) {
        const rutaAudio = `audios/${nombreArchivo}`;
        const audio = new Audio(rutaAudio);
        audio.play().catch(e => console.log("Audio en espera de interacción..."));
        return audio;
    }
    return null;
}

function leerTexto(texto) {
    const mensaje = new SpeechSynthesisUtterance(texto);
    mensaje.lang = 'es-ES'; 
    mensaje.rate = 1.2; 
    window.speechSynthesis.speak(mensaje);
}

document.addEventListener('click', () => {
    if (!bienvenidaSonada) {
        bienvenidaSonada = true;
        hablar("bienvenida");
        setTimeout(() => hablar("pide_nombre"), 3000);
    }
}, { once: true });

function startGame() {
    const name = document.getElementById('userName').value;
    if(!name) return alert("Escribe tu nombre para comenzar");
    document.getElementById('setup-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    updateGame();
}

function iniciarReconocimientoVoz() {
    if (!recognition) return alert("Navegador no compatible. Usa Chrome o Edge.");
    
    const micBtn = document.getElementById('mic-btn');
    
    try { recognition.stop(); } catch(e) {}

    micBtn.innerText = "🔴 Escuchando...";
    micBtn.style.background = "#ff7675";
    
    recognition.start();

    recognition.onerror = (event) => {
        console.error("Error de voz:", event.error);
        micBtn.innerText = "🎙️ Responder con Voz";
        micBtn.style.background = "#00b894";
        
        if(event.error === 'not-allowed') {
            alert("Bloqueo detectado: Revisa los permisos en el candado de la barra de direcciones y la privacidad de Windows.");
        }
    };

    recognition.onresult = (event) => {
        let transcripcion = event.results[0][0].transcript.toLowerCase().trim();
        console.log("Escuchado:", transcripcion);
        
        const numerosTexto = { "uno": "1", "dos": "2", "tres": "3", "cuatro": "4", "cinco": "5", "seis": "6", "siete": "7", "ocho": "8", "nueve": "9", "diez": "10", "once": "11", "doce": "12", "trece": "13", "catorce": "14", "quince": "15", "veinte": "20", "treinta": "30" };
        if(numerosTexto[transcripcion]) transcripcion = numerosTexto[transcripcion];

        const botones = document.querySelectorAll('#options button');
        botones.forEach(b => {
            let textoBoton = b.innerText.toLowerCase().trim();
            if (textoBoton === transcripcion || transcripcion.includes(textoBoton)) b.click();
        });
    };

    recognition.onend = () => {
        micBtn.innerText = "🎙️ Responder con Voz";
        micBtn.style.background = "#00b894";
    };
}

function updateGame() {
    const opt = document.getElementById('options');
    const q = document.getElementById('questionText');
    const seq = document.getElementById('number-sequence');
    const grid = document.getElementById('grid-level');
    const story = document.getElementById('story-level');

    [opt, seq, grid, story].forEach(el => el.classList.add('hidden'));
    opt.innerHTML = "";

    if (juegoActual === "dias") {
        opt.classList.remove('hidden');
        let hoy = dias[paso % 7];
        let mañana = dias[(paso + 1) % 7];
        q.innerText = `Si hoy es ${hoy}... ¿Qué día le sigue?`;
        hablar(hoy); 
        [...dias].sort(() => Math.random() - 0.5).forEach(d => {
            let b = document.createElement('button'); b.className = "btn-day"; b.innerText = d;
            b.onclick = () => checkAnswer(d === mañana, d, mañana); 
            opt.appendChild(b);
        });
    } 
    else if (juegoActual === "numeros") {
        seq.classList.remove('hidden'); opt.classList.remove('hidden');
        let n = (paso + 1) * 4; let correcto = n + 2;
        seq.innerText = `${n}, ${n+1}, ?`;
        q.innerText = "¿Qué número falta?";
        hablar("que_numero_falta");
        [correcto, correcto + 1, correcto - 1, correcto + 10].sort(() => Math.random() - 0.5).forEach(num => {
            let b = document.createElement('button'); b.className = "btn-day"; b.innerText = num;
            b.onclick = () => checkAnswer(num === correcto, num, correcto); 
            opt.appendChild(b);
        });
    }
    else if (juegoActual === "cuadro") {
        grid.classList.remove('hidden'); opt.classList.remove('hidden');
        if(numerosFaltantes.length === 0) {
            while(numerosFaltantes.length < 5) {
                let r = Math.floor(Math.random() * 30) + 1;
                if(!numerosFaltantes.includes(r)) numerosFaltantes.push(r);
            }
        }
        let correcto = numerosFaltantes[indiceFaltanteActual];
        const container = document.getElementById('number-grid');
        container.innerHTML = "";
        for(let i=1; i<=30; i++) {
            let d = document.createElement('div');
            d.className = "grid-item" + (i === correcto ? " current-missing" : "");
            d.innerText = i === correcto ? "?" : i;
            container.appendChild(d);
        }
        q.innerText = `(${indiceFaltanteActual + 1}/5) ¿Qué número falta?`;
        hablar("que_numero_falta_cuadro");
        [correcto, correcto + 1, correcto - 2, Math.floor(Math.random()*30)+1].sort(() => Math.random() - 0.5).forEach(n => {
            let b = document.createElement('button'); b.className = "btn-day"; b.innerText = n;
            b.onclick = () => checkAnswer(n === correcto, n, correcto); 
            opt.appendChild(b);
        });
    }
    else if (juegoActual === "cuento") {
        story.classList.remove('hidden');
        let indexCuento = Math.floor(Math.random() * listaCuentos.length);
        document.getElementById('story-text-display').innerText = listaCuentos[indexCuento];
        q.innerText = `Cuento ${cuentosCompletados + 1} de 2: ¡Copia y saca la foto!`;
        
        const btnFoto = story.querySelector('button');
        btnFoto.onclick = () => avanzarCuento();

        hablar("copia_cuento");
        setTimeout(() => hablar(indexCuento, true), 3000); 
    }

    if (juegoActual !== "cuento") {
        let btnMic = document.createElement('button');
        btnMic.id = "mic-btn"; btnMic.className = "btn-start-big"; 
        btnMic.style.gridColumn = "1 / -1"; btnMic.style.marginTop = "15px";
        btnMic.style.background = "#00b894"; btnMic.innerText = "🎙️ Responder con Voz";
        btnMic.onclick = iniciarReconocimientoVoz;
        opt.appendChild(btnMic);
    }
}

function checkAnswer(isCorrect, elegido, correcto) {
    const modal = document.getElementById('modal-feedback');
    const img = document.getElementById('modal-img');
    const txt = document.getElementById('modal-text');
    modal.classList.remove('hidden');

    if (isCorrect) {
        img.src = "gano.jpg"; 
        txt.innerText = "¡GENIAL!";
        hablar("exito_general");

        if(juegoActual === "cuadro") {
            indiceFaltanteActual++;
            if(indiceFaltanteActual >= 5) paso = 99;
        } else { paso++; }
    } else {
        vidas--;
        document.getElementById('lives-container').innerText = "❤️".repeat(vidas);
        img.src = "triste.png"; txt.innerText = "¡INTÉNTALO OTRA VEZ!";
        
        let audioTryAgain = hablar("error_general");
        if (audioTryAgain) {
            audioTryAgain.onended = () => leerTexto("La respuesta era " + correcto);
        }
    }
}

function avanzarCuento() {
    cuentosCompletados++;
    hablar("exito_general");
    if (cuentosCompletados < 2) {
        const modal = document.getElementById('modal-feedback');
        document.getElementById('modal-img').src = "gano.jpg";
        document.getElementById('modal-text').innerText = "¡MUY BIEN! AHORA OTRO MÁS";
        modal.classList.remove('hidden');
    } else {
        finishGame();
    }
}

function closeModal() {
    document.getElementById('modal-feedback').classList.add('hidden');
    if(vidas <= 0) return location.reload();
    
    setTimeout(() => {
        if (juegoActual === "dias" && paso >= 7) { juegoActual = "numeros"; paso = 0; }
        else if (juegoActual === "numeros" && paso >= 5) { juegoActual = "cuadro"; paso = 0; }
        else if (juegoActual === "cuadro" && paso >= 99) { juegoActual = "cuento"; paso = 0; }
        updateGame();
    }, 400);
}

function saltarNivel() {
    if (juegoActual === "dias") juegoActual = "numeros";
    else if (juegoActual === "numeros") juegoActual = "cuadro";
    else if (juegoActual === "cuadro") juegoActual = "cuento";
    else return finishGame();
    paso = 0; indiceFaltanteActual = 0; numerosFaltantes = [];
    updateGame();
}

function finishGame() {
    const modal = document.getElementById('modal-feedback');
    const video = document.getElementById('modal-video');
    const img = document.getElementById('modal-img');
    const btn = document.getElementById('btn-modal-continuar');
    img.classList.add('hidden'); video.classList.remove('hidden');
    document.getElementById('modal-text').innerText = "¡ERES UN CAMPEÓN!";
    btn.innerText = "Reiniciar Juego";
    btn.onclick = () => location.reload();
    modal.classList.remove('hidden');
    video.load(); video.play();
}
