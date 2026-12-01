module.exports = (req, res) => res.status(404).json({ status: 'error', code: 'NOT_FOUND', message: 'Endpoint tidak ditemukan.' });
