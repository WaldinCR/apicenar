const { port, env } = require('./src/config/env');
const connectDB = require('./src/config/db');
const app = require('./src/app');

const start = async () => {
  try {
    await connectDB();
    app.listen(port, () => console.log(`API (${env}) en http://localhost:${port}  |  Swagger: http://localhost:${port}/api/docs`));
  } catch (err) {
    console.error('No se pudo iniciar la API:', err.message);
    process.exit(1);
  }
};

start();