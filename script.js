// 🔐 CONFIG
const CHAVE_ADMIN = "1234";

// 🔥 FORÇA RESET CONTROLADO DO ADMIN
let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

// 🔧 REMOVE USUÁRIOS INVÁLIDOS
usuarios = usuarios.filter(u => u.email && u.senha);

// 🔧 CONVERTE USUÁRIOS ANTIGOS (nome → email)
usuarios = usuarios.map(u => {
    if (!u.email && u.nome) {
        return {
            email: u.nome + "@email.com",
            senha: u.senha,
            tipo: u.tipo || "morador",
            status: "ativo"
        };
    }
    return u;
});

// 🔥 GARANTE ADMIN (SEMPRE)
let adminExiste = usuarios.find(u => u.email === "admin@admin.com");

if (!adminExiste) {
    usuarios.push({
        email: "admin@admin.com",
        senha: "123",
        tipo: "dono",
        status: "ativo"
    });
}

// OUTROS DADOS
let avisosData = JSON.parse(localStorage.getItem("avisos")) || [];
let reservasData = JSON.parse(localStorage.getItem("reservas")) || [];
let user = JSON.parse(localStorage.getItem("user")) || null;

// 💾 SALVAR
function salvar() {
    localStorage.setItem("usuarios", JSON.stringify(usuarios));
    localStorage.setItem("avisos", JSON.stringify(avisosData));
    localStorage.setItem("reservas", JSON.stringify(reservasData));
}

// 🔑 LOGIN (GARANTIDO)
function login() {
    let email = loginEmail.value.trim();
    let senha = loginSenha.value.trim();

    // 🔥 FORÇA BUSCA DIRETA
    let u = usuarios.find(x => x.email === email && x.senha === senha);

    if (!u) {
        alert("Email ou senha incorretos");
        console.log("Usuarios atuais:", usuarios); // debug
        return;
    }

    user = u;
    localStorage.setItem("user", JSON.stringify(user));
    iniciar();
}

// 📝 CADASTRO
function cadastrar() {
    let email = cadEmail.value.trim();
    let senha = cadSenha.value.trim();
    let tipo = cadTipo.value;

    if (!email || !senha) return alert("Preencha tudo");

    if (usuarios.find(u => u.email === email))
        return alert("Já existe");

    let status = tipo === "sindico" ? "pendente" : "ativo";

    usuarios.push({ email, senha, tipo, status });
    salvar();

    alert("Cadastro realizado!");
}

// 🚀 INICIAR
function iniciar() {
    if (!user) return;

    auth.style.display = "none";
    app.style.display = "block";

    let statusTexto = user.status === "ativo" ? "🟢 Ativo" : "🟡 Pendente";
    infoUser.innerText = `${user.email} (${user.tipo}) - ${statusTexto}`;

    // 🔥 ADMIN SEMPRE VISÍVEL PARA DONO
    if (user.tipo !== "dono") {
        adminBtn.style.display = "none";
    }

    atualizarTudo();
}

// 🔄 TELAS
function tela(id) {
    document.getElementById("avisos").style.display = "none";
    document.getElementById("reservas").style.display = "none";
    document.getElementById("admin").style.display = "none";

    document.getElementById(id).style.display = "block";
}

// 📢 AVISOS
function abrirCriar() {
    if (user.tipo !== "sindico")
        return alert("Apenas síndico pode postar");

    if (user.status !== "ativo")
        return alert("Aguardando aprovação");

    let titulo = prompt("Título:");
    let desc = prompt("Descrição:");

    if (!titulo || !desc) return;

    avisosData.push({
        titulo,
        desc,
        autor: user.email
    });

    salvar();
    atualizarAvisos();
}

function atualizarAvisos() {
    const feed = document.getElementById("avisos");
    feed.innerHTML = "<h2>Avisos</h2>";

    avisosData.forEach(a => {
        feed.innerHTML += `
        <div class="post">
            <strong>${a.titulo}</strong>
            <p>${a.desc}</p>
            <small>${a.autor}</small>
        </div>`;
    });
}

// 📅 RESERVAS
function reservar() {
    let local = prompt("Local:");
    let data = prompt("Data:");
    let ini = prompt("Início:");
    let fim = prompt("Fim:");

    if (!local || !data || !ini || !fim) return;

    reservasData.push({
        local,
        data,
        ini,
        fim,
        usuario: user.email
    });

    salvar();
    atualizarReservas();
}

function atualizarReservas() {
    const tela = document.getElementById("reservas");
    tela.innerHTML = "<h2>Reservas</h2>";

    reservasData.forEach((r, i) => {
        tela.innerHTML += `
        <div class="post">
            <strong>${r.local}</strong>
            <p>${r.data} | ${r.ini} às ${r.fim}</p>
            <small>${r.usuario}</small>
        </div>`;
    });
}

// 👑 ADMIN
function atualizarAdmin() {
    const tela = document.getElementById("admin");
    tela.innerHTML = "<h2>Aprovar Síndicos</h2>";

    usuarios.forEach(u => {
        if (u.tipo === "sindico" && u.status === "pendente") {
            tela.innerHTML += `
            <div class="post">
                <p>${u.email}</p>
                <button onclick="aprovar('${u.email}')">Aprovar</button>
            </div>`;
        }
    });
}

function aprovar(email) {
    let chave = prompt("Digite a chave:");

    if (chave !== CHAVE_ADMIN)
        return alert("Chave inválida");

    let u = usuarios.find(x => x.email === email);
    u.status = "ativo";

    salvar();
    atualizarAdmin();

    alert("Síndico aprovado!");
}

// 🔄 UPDATE
function atualizarTudo() {
    atualizarAvisos();
    atualizarReservas();
    atualizarAdmin();
}

// 🚪 LOGOUT
function logout() {
    localStorage.removeItem("user");
    location.reload();
}

// 🔥 SALVA GARANTINDO ADMIN
salvar();

// START
iniciar();