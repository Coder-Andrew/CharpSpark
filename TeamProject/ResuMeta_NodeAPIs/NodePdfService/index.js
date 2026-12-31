const multer = require('multer');
const PDFParser = require('pdf2json');
const { extractTextByLines } = require('./extractText.js');

const { execFile } = require('node:child_process');
const express = require('express');

const app = express();
const PORT = process.env.PORT || 8081;

// Set up temp multipart form storage for file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 5242880, files: 1 } });

app.use(express.json());

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

app.post('/pdfgenerator', async (req, res, next) => {
  try {
    var httpContent = req.body;
    var jsonContent = httpContent.html;
    var html = JSON.parse(jsonContent);
    const delta = decodeURIComponent(html.htmlContent);
    const pdf = await renderPdf(delta);
    if (pdf) {
        res.json({pdf: pdf});
    }
    else {
        res.status(500).send('Error generating PDF');
    }
  } catch (error) { next(error); }
});

app.post('/importPdf', upload.single('pdfFile'), async (req, res) => {
    console.log("received file");
    if (!req.file) {
      return res.status(400).send('No file uploaded.');
    }
  
    const pdfParser = new PDFParser();
    pdfParser.on("pdfParser_dataError", () => res.status(400).send('Invalid PDF'));
    pdfParser.on("pdfParser_dataReady", pdfData => {
      const parsedData = extractTextByLines(pdfData);
  
      const response = {
          filename: req.file.originalname,
          content: parsedData
      }
      res.send(response);
    });
  
    // Load the PDF file from the uploaded buffer
    pdfParser.parseBuffer(req.file.buffer);
  });

function renderPdf(html) {
    return new Promise((resolve, reject) => {
        const child = execFile('python3', ['render.py'], {
            timeout: 15000, maxBuffer: 8 * 1024 * 1024, encoding: 'buffer'
        }, (error, pdf) => {
            if (error) return reject(new Error('PDF rendering failed'));
            resolve(pdf.toString('base64'));
        });
        child.stdin.on('error', reject);
        child.stdin.end(html);
    });
}
