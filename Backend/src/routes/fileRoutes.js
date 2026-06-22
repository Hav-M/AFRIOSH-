const { Router } = require('express');

const { downloadFile } = require('../controllers/fileController');

const router = Router();

// The signed token in the query string is the authorization — no header needed,
// so a browser link/anchor can open it.
router.get('/download', downloadFile);

module.exports = router;
