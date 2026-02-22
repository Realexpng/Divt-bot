import express from 'express';
import { createServer as createViteServer } from 'vite';
import multer from 'multer';

const app = express();
const PORT = 3000;
const upload = multer({ storage: multer.memoryStorage() });

const TELEGRAM_TOKEN = '8458608349:AAH9D0nd8MZs8DXc4x69aDJukf00CxyA5dM';
const TELEGRAM_CHAT_ID = '-5113491134';

app.use(express.json());

// API Routes
app.post('/api/submit-form', upload.any(), async (req, res) => {
  try {
    const { formType, ...fields } = req.body;
    const files = req.files as Express.Multer.File[];

    // Construct message text
    let message = `*Нова заявка: ${formType}*\n\n`;
    Object.entries(fields).forEach(([key, value]) => {
      if (typeof value === 'string' || typeof value === 'number') {
        message += `*${key}:* ${value}\n`;
      }
    });

    // If we have files, we use sendDocument. Otherwise sendMessage.
    // Note: Telegram sendDocument allows a caption.
    // If multiple files, we might need sendMediaGroup, but for simplicity let's assume 1 file or just send the first one with caption.
    
    const targetUrl = (files && files.length > 0) 
      ? `https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendDocument`
      : `https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`;

    const formData = new FormData();
    formData.append('chat_id', TELEGRAM_CHAT_ID);
    
    if (files && files.length > 0) {
      const file = files[0];
      const blob = new Blob([file.buffer], { type: file.mimetype });
      formData.append('document', blob, file.originalname);
      formData.append('caption', message);
      formData.append('parse_mode', 'Markdown');
    } else {
      formData.append('text', message);
      formData.append('parse_mode', 'Markdown');
    }

    const response = await fetch(targetUrl, {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('Telegram API Error:', result);
      return res.status(500).json({ error: 'Failed to send to Telegram', details: result });
    }

    res.json({ success: true, result });

  } catch (error) {
    console.error('Server Error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Vite Middleware
if (process.env.NODE_ENV !== 'production') {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  // In production, serve static files from dist
  // This part assumes 'dist' exists after build
  app.use(express.static('dist'));
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
