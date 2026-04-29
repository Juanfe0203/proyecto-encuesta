// 📦 Importación de dependencias necesarias
const express = require("express"); // Framework para crear el servidor web
const sqlite3 = require("sqlite3").verbose(); // Base de datos SQLite
const path = require("path"); // Manejo de rutas de archivos
const ExcelJS = require("exceljs"); // Librería para exportar a Excel (aunque aún no se usa aquí)

const app = express(); // Inicialización de la aplicación

// 🔥 MIDDLEWARES (funciones que se ejecutan antes de las rutas)
app.use(express.json()); // Permite recibir datos en formato JSON
app.use(express.urlencoded({ extended: true })); // Permite recibir datos de formularios HTML
app.use(express.static("public")); // Sirve archivos estáticos (HTML, CSS, JS del frontend)

// 🗄️ CONEXIÓN A BASE DE DATOS
const db = new sqlite3.Database(path.join(__dirname, "database.db"));

// 📌 Creación de la tabla si no existe
db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS respuestas (
            id INTEGER PRIMARY KEY AUTOINCREMENT, -- Identificador único
            bebida TEXT,      -- Tipo de bebida
            frecuencia TEXT,  -- Frecuencia de consumo
            momento TEXT,     -- Momento en el que consume
            edad TEXT,        -- Edad del encuestado
            gasto TEXT,       -- Cuánto gasta
            motivo TEXT,      -- Motivo de consumo
            area TEXT         -- Zona o área del encuestado
        )
    `);
});

// 🔐 VARIABLES DE LOGIN (usuario fijo para acceso)
const USER = "admin";
const PASS = "1234";

// 🔑 RUTA DE LOGIN
app.post("/login", (req, res) => {
    const { username, password } = req.body; // Se reciben los datos del formulario

    // ✔️ Validación de credenciales
    if (username?.trim() === USER && password?.trim() === PASS) {
        res.redirect("/resultados.html"); // Si son correctos, redirige a resultados
    } else {
        // ❌ Si son incorrectos, muestra mensaje de error
        res.send(`
            <h2 style="font-family:Arial;text-align:center;">
            ❌ Usuario o contraseña incorrectos
            </h2>
            <div style="text-align:center;">
            <a href="/login.html">Volver</a>
            </div>
        `);
    }
});

// 💾 RUTA PARA GUARDAR RESPUESTAS DEL FORMULARIO
app.post("/guardar", (req, res) => {
    const { bebida, frecuencia, momento, edad, gasto, motivo, area } = req.body;

    // 🚨 Validación de campos obligatorios
    if (!bebida || !frecuencia || !momento || !edad || !gasto || !motivo || !area) {
        return res.status(400).send("Datos incompletos");
    }

    // 📥 Inserción de datos en la base de datos
    db.run(
        `INSERT INTO respuestas (bebida, frecuencia, momento, edad, gasto, motivo, area)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [bebida, frecuencia, momento, edad, gasto, motivo, area],
        (err) => {
            if (err) {
                console.log(err); // Error en consola
                return res.status(500).send("Error al guardar");
            }
            res.send("OK"); // Respuesta exitosa
        }
    );
});

// 📊 RUTA PARA OBTENER TODAS LAS RESPUESTAS
app.get("/respuestas", (req, res) => {
    db.all("SELECT * FROM respuestas", [], (err, rows) => {
        if (err) {
            console.log(err);
            return res.status(500).send("Error");
        }
        res.json(rows); // Devuelve los datos en formato JSON
    });
});

// 🚀 INICIO DEL SERVIDOR
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});