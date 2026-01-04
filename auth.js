const SENHA = "X*TAhMoyABk#LkEZUfA5KiunFYXABHoG";

function entrar() {
  const valor = document.getElementById("senha").value;

  if (valor === SENHA) {
    document.getElementById("login").style.display = "none";
    document.getElementById("app").style.display = "block";
    sessionStorage.setItem("logado", "1");
  } else {
    document.getElementById("erro").innerText = "Senha incorreta";
  }
}

// mantém logado enquanto a aba estiver aberta
if (sessionStorage.getItem("logado") === "1") {
  document.getElementById("login").style.display = "none";
  document.getElementById("app").style.display = "block";
}