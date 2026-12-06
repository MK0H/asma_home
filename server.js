require('dotenv').config();
const path = require('path');
const express = require('express');
const app = require('./api/index');
const { ensureDbReady } = require('./lib/db');

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

ensureDbReady()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🏡 Asma Home running at http://localhost:${PORT}`);
      console.log(`👤 الحساب الأساسي جاهز: الاسم Asma | كلمة السر 20262027`);
    });
  })
  .catch(err => {
    console.error('❌ فشل تهيئة قاعدة البيانات:', err);
    process.exit(1);
  });
