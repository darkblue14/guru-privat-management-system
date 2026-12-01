exports.success = (res, data, message = 'Permintaan berhasil', status = 200, meta) => res.status(status).json({ status: 'success', message, data, ...(meta ? { meta } : {}) });
exports.failure = (res, status, code, message, errors) => res.status(status).json({ status: 'error', code, message, ...(errors ? { errors } : {}) });
