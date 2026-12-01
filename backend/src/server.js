const app = require('./app');
const { port } = require('./config/env');
app.listen(port, () => console.log(`Guru Privat API berjalan di http://localhost:${port}`));
