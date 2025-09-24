// Constantes
const PASSWORD_OK = "adso3064975";
const url = "https://raw.githubusercontent.com/CesarMCuellarCha/apis/main/SENA-CTPI.matriculados.json";

// Elementos DOM
const loginSection = document.getElementById("loginSection");
const appSection = document.getElementById("appSection");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const userDisplay = document.getElementById("userDisplay");
const logoutBtn = document.getElementById("logoutBtn");

// Al cargar la página, si ya hay usuario guardado, mostrar app
document.addEventListener("DOMContentLoaded", () => {
  const usuario = localStorage.getItem("usuario");
  if (usuario) {
    userDisplay.textContent = usuario;
    showApp();
    cargarFichas();
    document.getElementById("selectFicha").addEventListener("change", mostrarFicha);
  } else {
    showLogin();
  }
});

// Manejo del login
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!username) {
    loginMessage.textContent = "Por favor ingrese su usuario";
    return;
  }
  if (password !== PASSWORD_OK) {
    loginMessage.textContent = "Contraseña incorrecta";
    return;
  }

  userDisplay.textContent = username;
  loginMessage.textContent = "";
  showApp();
  cargarFichas();
  document.getElementById("selectFicha").addEventListener("change", mostrarFicha);
  localStorage.setItem("usuario", username);
});

// Botón salir
logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("usuario");
  document.getElementById("tablaAprendices").innerHTML = "";
  document.getElementById("listaFichas").innerHTML = "";
  document.getElementById("selectFicha").value = "";
  document.getElementById("username").value = "";
  document.getElementById("password").value = "";
  showLogin();
});

// Mostrar secciones
function showApp() {
  loginSection.classList.remove("active");
  appSection.classList.add("active");
}
function showLogin() {
  appSection.classList.remove("active");
  loginSection.classList.add("active");
}

// ---------- CARGA DE FICHAS Y TABLA (tu código adaptado) ----------
async function cargarFichas() {
  const input = document.getElementById("selectFicha");
  const lista = document.getElementById("listaFichas");
  if (input) {
    input.value = "";
    input.placeholder = "Cargando fichas…";
    input.disabled = true;
  }
  try {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const raw = await response.json();
    const datos = Array.isArray(raw)
      ? raw.map((r) => ({
          codigoFicha: r.FICHA ?? r.ficha,
          nombrePrograma: r.PROGRAMA ?? r.programa,
          nivelFormacion: r.NIVEL_DE_FORMACION ?? r.nivel_formacion,
          estadoFicha: r.ESTADO_FICHA ?? r.estado_ficha,
          tipoDocumento: r.TIPO_DOCUMENTO ?? r.tipo_documento,
          numeroDocumento: r.NUMERO_DOCUMENTO ?? r.documento,
          nombre: r.NOMBRE ?? r.nombre,
          primerApellido: r.PRIMER_APELLIDO ?? r.primer_apellido,
          segundoApellido: r.SEGUNDO_APELLIDO ?? r.segundo_apellido,
          estadoAprendiz: r.ESTADO_APRENDIZ ?? r.estado_aprendiz,
        }))
      : [];
    const fichas = [...new Set(datos.map((a) => a.codigoFicha).filter(Boolean))];
    window.datos = datos;
    if (lista) {
      lista.innerHTML = "";
      fichas.forEach((f) => {
        const opt = document.createElement("option");
        opt.value = f;
        lista.appendChild(opt);
      });
    }
    if (input) {
      input.disabled = false;
      input.placeholder = fichas.length
        ? "Escribe o selecciona una ficha"
        : "No hay fichas disponibles";
    }
  } catch (err) {
    console.error("Error cargando fichas:", err);
    alert("No pudimos cargar las fichas. Revisa tu conexión e inténtalo nuevamente.");
    if (input) {
      input.disabled = false;
      input.placeholder = "Error al cargar fichas";
    }
  }
}

function mostrarFicha() {
  const inputEl = document.getElementById("selectFicha");
  const codigo = inputEl ? inputEl.value.trim() : "";
  if (!codigo) {
    alert("Por favor selecciona o escribe una ficha.");
    return;
  }
  const aprendices = Array.isArray(window.datos)
    ? window.datos.filter((a) => String(a.codigoFicha) === String(codigo))
    : [];
  const tabla = document.getElementById("tablaAprendices");
  const conteo = document.getElementById("conteoAprendices");
  if (conteo) conteo.textContent = aprendices.length;
  if (aprendices.length > 0) {
    localStorage.setItem("codigoFicha", codigo);
    localStorage.setItem("nombrePrograma", aprendices[0].nombrePrograma);
    localStorage.setItem("nivelFormacion", aprendices[0].nivelFormacion);
    localStorage.setItem("estadoFicha", aprendices[0].estadoFicha);
    document.getElementById("nombrePrograma").value = aprendices[0].nombrePrograma;
    tabla.innerHTML = `
      <thead class="table-dark">
        <tr>
          <th>Tipo de documento</th>
          <th>Número de documento</th>
          <th>Nombre</th>
          <th>Primer apellido</th>
          <th>Segundo apellido</th>
          <th>Estado del aprendiz</th>
        </tr>
      </thead>
      <tbody></tbody>
    `;
    const tbody = tabla.querySelector("tbody");
    const estadoClase = (estado) => {
      const key = String(estado || "").toLowerCase();
      if (key.includes("cancel")) return "estado estado-cancelado";
      if (key.includes("retiro")) return "estado estado-retiro";
      return "estado estado-formacion";
    };

    aprendices.forEach((a) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${a.tipoDocumento}</td>
        <td>${a.numeroDocumento}</td>
        <td>${a.nombre}</td>
        <td>${a.primerApellido}</td>
        <td>${a.segundoApellido}</td>
        <td><span class="${estadoClase(a.estadoAprendiz)}">${a.estadoAprendiz}</span></td>
      `;
      if (a.estadoAprendiz === "Retiro Voluntario") {
        row.classList.add("retiro");
      }
      tbody.appendChild(row);
    });
  } else {
    tabla.innerHTML = `
      <thead class="table-dark">
        <tr>
          <th>Tipo de documento</th>
          <th>Número de documento</th>
          <th>Nombre</th>
          <th>Primer apellido</th>
          <th>Segundo apellido</th>
          <th>Estado del aprendiz</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td colspan="6" class="text-center">No hay aprendices para esta ficha.</td>
        </tr>
      </tbody>
    `;
  }
}
