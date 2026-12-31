const multer = require('multer');
const PDFParser = require('pdf2json');
const { extractTextByLines } = require('./extractText.js');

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
    const pdf = await genPDFWithPuppeteer(delta);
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

async function genPDFWithPuppeteer(delta) {
    const { default: puppeteer } = await import('puppeteer-core');
    const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium' });
    try {
    const page = await browser.newPage();
    await page.setJavaScriptEnabled(false);
    await page.setRequestInterception(true);
    page.on('request', request => request.url().startsWith('data:') ? request.continue() : request.abort());
    await page.setContent(delta);
    await page.addStyleTag({content: 'body { font-family: Arial, sans-serif; font-size: 10px; }'});
    const pdf = await page.pdf({format: 'A4'});
    const base64Pdf = Buffer.from(pdf).toString('base64');
    return base64Pdf;
    } finally { await browser.close(); }
}