import { SerialPort } from 'serialport';
import { ReadlineParser } from '@serialport/parser-readline';

// Altere para a porta correta onde seu Arduino está conectado
const ARDUINO_PORT = 'COM4'; 
const BAUDRATE = 9600;

let port;
let parser;
let ultimaResposta = null;

export function conectarArduino() {
    try {
        port = new SerialPort({ path: ARDUINO_PORT, baudRate: BAUDRATE });
        parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

        port.on('open', () => {
            console.log(`🔌 Conectado ao Arduino na porta ${ARDUINO_PORT}`);
        });

        parser.on('data', (dados) => {
            const texto = dados.toString().trim();
            if (!texto) return;

            console.log('🤖 Arduino diz:', texto);

            // Filtra para salvar apenas quando for uma resposta do aluno
            if (texto.startsWith('RESPOSTA:')) {
                ultimaResposta = texto;
            }
        });

        port.on('error', (err) => {
            console.error('❌ Erro na porta serial:', err.message);
        });

    } catch (error) {
        console.error('❌ Falha ao iniciar comunicação com Arduino:', error.message);
    }
}

export function enviarParaArduino(texto) {
    return new Promise((resolve, reject) => {
        if (!port || !port.isOpen) {
            console.error('Aviso: Arduino não está conectado no momento.');
            // resolve() mesmo sem conectar para não quebrar o backend caso você teste sem o Arduino
            return resolve(); 
        }

        port.write(`${texto}\n`, (err) => {
            if (err) {
                return reject(err);
            }
            console.log(`📤 Enviado para Arduino: ${texto}`);
            resolve();
        });
    });
}

export function enviarPerguntaParaArduino(pergunta) {
    // Monta a string no formato: QUIZ;AltA;AltB;AltC;AltD
    const partes = [
        'QUIZ',
        pergunta.alternativas[0] || ' ',
        pergunta.alternativas[1] || ' ',
        pergunta.alternativas[2] || ' ',
        pergunta.alternativas[3] || ' '
    ];

    const mensagem = partes.join(';');
    return enviarParaArduino(mensagem);
}

export function getUltimaResposta() {
    return ultimaResposta;
}

export function limparUltimaResposta() {
    ultimaResposta = null;
}