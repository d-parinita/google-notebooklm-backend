const pdfParse = require('pdf-parse');

async function extractTextFromPdf(filePath) {
    const dataBuffer = require('fs').readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
}

module.exports = { extractTextFromPdf };
