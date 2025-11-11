import express from 'express';
import helmet from 'helmet';
import bodyParser from 'body-parser';
import pkg from 'pg';
import dotenv from 'dotenv';

dotenv.config();
const { Pool } = pkg;

const app = express();
app.use(helmet());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

app.get('/', (req, res) => {
  res.sendFile(process.cwd() + '/form.html');
});

app.post('/submit', async (req, res) => {
  const { nombre, correo } = req.body;
  if (!nombre || !correo) return res.status(400).send('Faltan datos.');

  try {
    await pool.query(
      'INSERT INTO contactos (nombre, correo, fecha) VALUES ($1, $2, NOW())',
      [nombre, correo]
    );
    res.send('✅ Datos guardados correctamente.');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al guardar.');
  }
});

app.listen(process.env.PORT || 10000, () => {
  console.log('Servidor ejecutándose...');
});
