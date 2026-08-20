const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3001;
const OUTPUT_FILE = path.join(__dirname, 'saved-texts.txt');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/save', (req, res) => {
  const { text } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Text is required' });
  }

  fs.appendFile(OUTPUT_FILE, text + '\n', (err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to save text' });
    }
    res.json({ success: true });
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
