const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const app = express();
const port = 3000;

app.use(express.json());

// Conectar a la base de datos SQLite
let db = new sqlite3.Database("./tasks.db", (err) => {
  if (err) {
    console.error(err.message);
  }
  console.log("Conectado a la base de datos de tareas.");
});

// Crear la tabla de tareas si no existe
db.serialize(() => {
  db.run(
    `
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            completed BOOLEAN NOT NULL CHECK (completed IN (0, 1))
        )
    `,
    (err) => {
      if (err) {
        console.error("Error al crear la tabla:", err.message);
      } else {
        console.log("Tabla de tareas creada o ya existe.");
      }
    }
  );
});

// Rutas de la API (CRUD)

// 1. Obtener todas las tareas
app.get("/tasks", (req, res) => {
  db.all("SELECT * FROM tasks", [], (err, rows) => {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.json({
      message: "success",
      data: rows,
    });
  });
});

// 2. Crear una nueva tarea
app.post("/tasks", (req, res) => {
  const { title } = req.body;
  if (!title) {
    res.status(400).json({ error: "El título es requerido." });
    return;
  }
  const sql = "INSERT INTO tasks (title, completed) VALUES (?, ?)";
  const params = [title, false];
  db.run(sql, params, function (err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.json({
      message: "success",
      data: { id: this.lastID, title, completed: false },
    });
  });
});

// 3. Actualizar una tarea por ID
app.put("/tasks/:id", (req, res) => {
  const { id } = req.params;
  const { title, completed } = req.body;
  if (!title && completed === undefined) {
    res
      .status(400)
      .json({
        error: "Se requiere un título o estado completado para actualizar.",
      });
    return;
  }

  const updates = [];
  const params = [];
  if (title !== undefined) {
    updates.push("title = ?");
    params.push(title);
  }
  if (completed !== undefined) {
    updates.push("completed = ?");
    params.push(completed);
  }
  params.push(id);

  const sql = `UPDATE tasks SET ${updates.join(", ")} WHERE id = ?`;

  db.run(sql, params, function (err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: "Tarea no encontrada." });
      return;
    }
    res.json({
      message: "success",
      changes: this.changes,
    });
  });
});

// 4. Eliminar una tarea por ID
app.delete("/tasks/:id", (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM tasks WHERE id = ?", id, function (err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: "Tarea no encontrada." });
      return;
    }
    res.json({
      message: "success",
      changes: this.changes,
    });
  });
});

// Iniciar el servidor
app.listen(port, () => {
  console.log(`Servidor de la API escuchando en http://localhost:${port}`);
});
