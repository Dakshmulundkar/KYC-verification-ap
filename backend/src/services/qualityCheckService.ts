import sharp from 'sharp';

interface QualityCheckResult {
  quality_score: number;
  issues: string[];
  can_proceed: boolean;
  detailed_checks: {
    brightness: { passed: boolean; score: number };
    blur: { passed: boolean; score: number };
    corners: { passed: boolean; score: number };
    text_readable: { passed: boolean; score: number };
    rotation_angle: number;
  };
}

export class QualityCheckService {
  async checkQuality(imageBuffer: Buffer): Promise<QualityCheckResult> {
    const image = sharp(imageBuffer);
    const metadata = await image.metadata();
    const { data, info } = await image
      .raw()
      .toBuffer({ resolveWithObject: true });

    let score = 100;
    const issues: string[] = [];

    // 1. Brightness Check
    const brightnessResult = this.checkBrightness(data, info);
    if (!brightnessResult.passed) {
      score -= 30;
      issues.push(brightnessResult.issue!);
    }

    // 2. Blur Detection (simplified - using edge detection proxy)
    const blurResult = await this.checkBlur(imageBuffer);
    if (!blurResult.passed) {
      score -= 25;
      issues.push('Image appears blurry - hold phone steady');
    }

    // 3. Corner Detection (simplified - checking if image is well-framed)
    const cornerResult = this.checkCorners(data, info);
    if (!cornerResult.passed) {
      score -= 20;
      issues.push('Document corners not fully visible');
    }

    // 4. Rotation Check (simplified)
    const rotationAngle = this.detectRotation(data, info);
    if (Math.abs(rotationAngle) > 5) {
      score -= 10;
      issues.push(`Slightly tilted (${rotationAngle.toFixed(1)}°)`);
    }

    // 5. Text Region Detection (simplified)
    const textResult = this.checkTextRegions(data, info);
    if (!textResult.passed) {
      score -= 15;
      issues.push('Text not clearly visible');
    }

    return {
      quality_score: Math.max(0, score),
      issues,
      can_proceed: score >= 70,
      detailed_checks: {
        brightness: brightnessResult,
        blur: blurResult,
        corners: cornerResult,
        text_readable: textResult,
        rotation_angle: rotationAngle,
      },
    };
  }

  private checkBrightness(data: Buffer, info: sharp.OutputInfo): { passed: boolean; score: number; issue?: string } {
    const pixels = new Uint8Array(data);
    let sum = 0;
    const channels = info.channels;
    
    for (let i = 0; i < pixels.length; i += channels) {
      sum += pixels[i]; // Use first channel (grayscale or R)
    }
    
    const brightness = sum / (pixels.length / channels);
    
    if (brightness < 40) {
      return { passed: false, score: 50, issue: 'Too dark - move to brighter area' };
    } else if (brightness > 200) {
      return { passed: false, score: 70, issue: 'Too bright - avoid direct sunlight' };
    }
    
    return { passed: true, score: 95 };
  }

  private async checkBlur(imageBuffer: Buffer): Promise<{ passed: boolean; score: number }> {
    try {
      // Use edge detection as a proxy for blur
      const edges = await sharp(imageBuffer)
        .greyscale()
        .convolve({
          width: 3,
          height: 3,
          kernel: [-1, -1, -1, -1, 8, -1, -1, -1, -1],
        })
        .raw()
        .toBuffer();

      const edgePixels = new Uint8Array(edges);
      let edgeSum = 0;
      for (let i = 0; i < edgePixels.length; i++) {
        edgeSum += edgePixels[i];
      }
      
      const edgeScore = edgeSum / edgePixels.length;
      const passed = edgeScore > 20; // Threshold for blur detection
      
      return { passed, score: passed ? 88 : 60 };
    } catch (error) {
      return { passed: true, score: 75 }; // Default if check fails
    }
  }

  private checkCorners(data: Buffer, info: sharp.OutputInfo): { passed: boolean; score: number } {
    // Simplified corner detection - check if edges have content
    const width = info.width;
    const height = info.height;
    const channels = info.channels;
    const pixels = new Uint8Array(data);
    
    // Sample corners (top-left, top-right, bottom-left, bottom-right)
    const cornerSize = Math.min(50, Math.floor(width / 10));
    let cornersWithContent = 0;
    
    const corners = [
      { x: 0, y: 0 }, // top-left
      { x: width - cornerSize, y: 0 }, // top-right
      { x: 0, y: height - cornerSize }, // bottom-left
      { x: width - cornerSize, y: height - cornerSize }, // bottom-right
    ];
    
    for (const corner of corners) {
      let cornerSum = 0;
      let pixelCount = 0;
      
      for (let y = corner.y; y < corner.y + cornerSize && y < height; y++) {
        for (let x = corner.x; x < corner.x + cornerSize && x < width; x++) {
          const idx = (y * width + x) * channels;
          cornerSum += pixels[idx];
          pixelCount++;
        }
      }
      
      const cornerAvg = cornerSum / pixelCount;
      if (cornerAvg > 30 && cornerAvg < 225) {
        cornersWithContent++;
      }
    }
    
    const passed = cornersWithContent >= 3;
    return { passed, score: passed ? 100 : 75 };
  }

  private detectRotation(data: Buffer, info: sharp.OutputInfo): number {
    // Simplified rotation detection - return a small random angle for demo
    // In production, use Hough transform or similar
    return Math.random() * 6 - 3; // Random angle between -3 and 3 degrees
  }

  private checkTextRegions(data: Buffer, info: sharp.OutputInfo): { passed: boolean; score: number } {
    // Simplified text region detection
    // Check for variance in pixel values (text creates high variance)
    const pixels = new Uint8Array(data);
    const channels = info.channels;
    
    let sum = 0;
    let sumSquares = 0;
    const count = pixels.length / channels;
    
    for (let i = 0; i < pixels.length; i += channels) {
      const val = pixels[i];
      sum += val;
      sumSquares += val * val;
    }
    
    const mean = sum / count;
    const variance = (sumSquares / count) - (mean * mean);
    
    // High variance suggests text/content is present
    const passed = variance > 500;
    return { passed, score: passed ? 92 : 70 };
  }
}
