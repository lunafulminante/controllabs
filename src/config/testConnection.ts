import 'dotenv/config';
import pool from './database';

const testConnection = async () => {
  try {
    const result = await pool.query('SELECT NOW()');

    console.log('Conexión exitosa con PostgreSQL');
    console.log('Fecha del servidor:', result.rows[0].now);
  } catch (error) {
    console.error('Error al conectar con PostgreSQL:', error);
  } finally {
    await pool.end();
  }
};

testConnection();
