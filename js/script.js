
/* SISTEMA DE LOGIN - INTEGRA SAÚDE */

// Elementos da página
const loginButton = document.getElementById("loginButton");
const loginOverlay = document.getElementById("loginOverlay");
const closeLogin = document.getElementById("closeLogin");

const nameInput = document.getElementById("nameInput");

const verificationCode = document.getElementById("verificationCode");
const codeInput = document.getElementById("codeInput");

const confirmLogin = document.getElementById("confirmLogin");
const loginMessage = document.getElementById("loginMessage");

// Código de verificação atual
let currentCode = "";

// GERAR CÓDIGO ALEATÓRIO DE 5 DÍGITOS

function generateCode() {
    const randomNumber = Math.floor(Math.random() * 100000);

    currentCode = String(randomNumber).padStart(5, "0");

    verificationCode.textContent = currentCode;
}

// ABRIR JANELA DE LOGIN


loginButton.addEventListener("click", function() {
    loginOverlay.classList.add("active");

    nameInput.value = "";
    codeInput.value = "";

    loginMessage.textContent = "";
    loginMessage.className = "login-message";

    generateCode();

    nameInput.focus();
});

// FECHAR JANELA DE LOGIN

function closeLoginWindow() {
    loginOverlay.classList.remove("active");

    nameInput.value = "";
    codeInput.value = "";

    loginMessage.textContent = "";
}

closeLogin.addEventListener("click", closeLoginWindow);

// Fechar ao clicar fora da janela
loginOverlay.addEventListener("click", function(event) {
    if (event.target === loginOverlay) {
        closeLoginWindow();
    }
});

// Fechar usando a tecla ESC
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        closeLoginWindow();
    }
});

// VERIFICAR NOME E CÓDIGO


function checkCode() {

    const patientName = nameInput.value.trim();
    const typedCode = codeInput.value.trim();

    // Verificar se o nome foi preenchido
    if (patientName === "") {
        loginMessage.textContent = "Digite seu nome para continuar.";
        loginMessage.className = "login-message error";

        nameInput.focus();
        return;
    }

    // Verificar se o código foi preenchido corretamente
    if (typedCode.length !== 5 || !/^\d{5}$/.test(typedCode)) {
        loginMessage.textContent = "Digite os 5 números do código.";
        loginMessage.className = "login-message error";
        return;
    }

    // Verificar se o código está correto
    if (typedCode === currentCode) {

        loginMessage.textContent = "Acesso autorizado! Bem-vindo, " + patientName + ".";
        loginMessage.className = "login-message success";

        // Salvar nome do paciente durante a navegação
        sessionStorage.setItem("patientName", patientName);

        // Redirecionar para a página de exames
        setTimeout(function() {
            window.location.href = "exames.html";
        }, 700);

    } else {

        loginMessage.textContent = "Código incorreto! Tente novamente.";
        loginMessage.className = "login-message error";

        codeInput.value = "";

        generateCode();

        codeInput.focus();
    }
}

// BOTÃO ENTRAR


confirmLogin.addEventListener("click", checkCode);

// Permitir pressionar ENTER para confirmar
codeInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        checkCode();
    }
});

// Permitir somente números
codeInput.addEventListener("input", function() {
    codeInput.value = codeInput.value.replace(/\D/g, "");
});
