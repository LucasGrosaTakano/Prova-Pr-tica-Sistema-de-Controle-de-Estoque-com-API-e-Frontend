// -------------------- IMPORTAÇÕES --------------------
const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
const PORT = 3001;

// -------------------- CONFIGURAÇÕES --------------------
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "../frontend"))); // serve os arquivos HTML/CSS

app.use(session({
  secret: "SEGREDO_SUPER_SEGURO",
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } // HTTPS => true, local => false
}));

// -------------------- USUÁRIOS CADASTRADOS (simulação) --------------------
const usuarios = [
  { id: 1, usuario: "admin", senha: "123", nome: "Administrador" },
  { id: 2, usuario: "ronaldo", senha: "123", nome: "CRISTIANO RONALDO DE BICICLETA MINHA NOSSAAA!!" }
];

// -------------------- LOGIN --------------------
app.post("/login", (req, res) => {
  const { usuario, senha } = req.body;

  if (!usuario || !senha) {
    return res.status(400).json({ message: "Usuário e senha são obrigatórios!" });
  }

  const user = usuarios.find(u => u.usuario === usuario && u.senha === senha);

  if (!user) {
    return res.status(401).json({ message: "Usuário ou senha incorretos!" });
  }

  req.session.usuario = { id: user.id, nome: user.nome, usuario: user.usuario };
  return res.json({ ok: true });
});

// -------------------- LOGOUT --------------------
app.post("/logout", (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: "Erro ao encerrar sessão" });
    res.clearCookie("connect.sid");
    res.json({ ok: true });
  });
});

// -------------------- ROTA DE LOGIN (página HTML) --------------------
app.get("/login", (req, res) => {
  // se já estiver logado, vai pro index
  if (req.session.usuario) {
    return res.redirect("/");
  }
  res.sendFile(path.join(__dirname, "../frontend/login.html"));
});

// -------------------- ROTA PRINCIPAL (index.html) --------------------
app.get("/", (req, res) => {
  if (!req.session.usuario) {
    return res.redirect("/login");
  }
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// -------------------- PRODUTOS EM MEMÓRIA --------------------
let produtos = [];

// -------------------- CADASTRAR PRODUTO --------------------
app.post("/produtos", (req, res) => {
  // exige login
  if (!req.session.usuario) {
    return res.status(401).json({ error: "usuário não logado >:(" });
  }

  const {
    nome, marca, composicaoQuimica, fragrancia,
    volume, tipoEmbalagem, aplicacao,
    lote, validade, estoqueInicial, estoqueMinimo
  } = req.body;

  // validações básicas
  if (!nome || !marca || !estoqueInicial || !estoqueMinimo) {
    return res.status(400).json({ error: "Campos obrigatórios faltando!" });
  }

  const produto = {
    id: produtos.length + 1,
    nome,
    marca,
    composicaoQuimica: composicaoQuimica || "",
    fragrancia: fragrancia || "",
    volume: volume || "",
    tipoEmbalagem: tipoEmbalagem || "",
    aplicacao: aplicacao || "",
    lote: lote || "",
    validade: validade || "",
    estoqueAtual: Number(estoqueInicial),
    estoqueMinimo: Number(estoqueMinimo),
    criadoPor: req.session.usuario.nome
  };

  produtos.push(produto);
  res.status(201).json({ ok: true, produto });
});


// -------------------- SERVIDOR --------------------
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
