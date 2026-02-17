import Tesseract from 'tesseract.js';

interface OCRResult {
  extracted_data: any;
  confidence: number;
  fields_detected: string[];
}

export class OCRService {
  async extractPANData(imageBuffer: Buffer): Promise<OCRResult> {
    const { data: { text, confidence } } = await Tesseract.recognize(imageBuffer, 'eng+hin');
    
    const extracted_data: any = {};
    const fields_detected: string[] = [];
    
    // Extract PAN number (5 letters + 4 digits + 1 letter)
    const panPattern = /[A-Z]{5}[0-9]{4}[A-Z]/g;
    const panMatch = text.match(panPattern);
    if (panMatch && panMatch.length > 0) {
      extracted_data.pan_number = panMatch[0];
      fields_detected.push('pan_number');
    }
    
    // Extract name (look for "Name" keyword)
    const namePattern = /(?:Name|NAME)[:\s]*([A-Z][A-Z\s]+)/i;
    const nameMatch = text.match(namePattern);
    if (nameMatch && nameMatch[1]) {
      extracted_data.name = nameMatch[1].trim();
      fields_detected.push('name');
    }
    
    // Extract DOB
    const dobPattern = /(\d{2}[/-]\d{2}[/-]\d{4})/;
    const dobMatch = text.match(dobPattern);
    if (dobMatch && dobMatch[1]) {
      extracted_data.dob = dobMatch[1];
      fields_detected.push('dob');
    }
    
    // Calculate confidence based on fields detected
    let finalConfidence = 0;
    if (extracted_data.pan_number) finalConfidence += 40;
    if (extracted_data.name) finalConfidence += 30;
    if (extracted_data.dob) finalConfidence += 30;
    
    return {
      extracted_data,
      confidence: finalConfidence,
      fields_detected,
    };
  }

  async extractAadhaarData(imageBuffer: Buffer): Promise<OCRResult> {
    const { data: { text, confidence } } = await Tesseract.recognize(imageBuffer, 'eng+hin');
    
    const extracted_data: any = {};
    const fields_detected: string[] = [];
    
    // Extract Aadhaar number (12 digits, may have spaces)
    const aadhaarPattern = /\d{4}\s?\d{4}\s?\d{4}/;
    const aadhaarMatch = text.match(aadhaarPattern);
    if (aadhaarMatch && aadhaarMatch[0]) {
      extracted_data.aadhaar_number = aadhaarMatch[0].replace(/\s/g, '');
      fields_detected.push('aadhaar_number');
    }
    
    // Extract name (multiple lines after certain keywords)
    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].match(/name/i) && i + 1 < lines.length) {
        extracted_data.name = lines[i + 1];
        fields_detected.push('name');
        break;
      }
    }
    
    // Extract DOB
    const dobPattern = /(\d{2}[/-]\d{2}[/-]\d{4})/;
    const dobMatch = text.match(dobPattern);
    if (dobMatch && dobMatch[1]) {
      extracted_data.dob = dobMatch[1];
      fields_detected.push('dob');
    }
    
    // Extract address (simplified - take lines after address keyword)
    const addressLines: string[] = [];
    let foundAddress = false;
    for (const line of lines) {
      if (line.match(/address/i)) {
        foundAddress = true;
        continue;
      }
      if (foundAddress && line.length > 10) {
        addressLines.push(line);
        if (addressLines.length >= 3) break;
      }
    }
    if (addressLines.length > 0) {
      extracted_data.address = addressLines.join(', ');
      fields_detected.push('address');
    }
    
    // Calculate confidence
    let finalConfidence = 0;
    if (extracted_data.aadhaar_number) finalConfidence += 30;
    if (extracted_data.name) finalConfidence += 25;
    if (extracted_data.dob) finalConfidence += 20;
    if (extracted_data.address) finalConfidence += 25;
    
    return {
      extracted_data,
      confidence: finalConfidence,
      fields_detected,
    };
  }
}
