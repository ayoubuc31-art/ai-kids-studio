import jsPDF from 'jspdf';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';
import JSZip from 'jszip';
import { StoryProject } from '../types';

export async function downloadImagesAsZip(story: StoryProject, onProgress?: (percent: number) => void): Promise<void> {
  const zip = new JSZip();
  const folder = zip.folder('scene_images');

  const scenesWithImages = story.scenes.filter((s) => s.imageUrl);
  if (scenesWithImages.length === 0) {
    throw new Error('No generated images available to zip.');
  }

  let metadataText = `==================================================\n`;
  metadataText += `${story.storyTitle.toUpperCase()} — AI IMAGE GENERATION BUNDLE\n`;
  metadataText += `==================================================\n`;
  metadataText += `Topic: ${story.topic}\n`;
  metadataText += `Art Style: ${story.artStyle}\n`;
  metadataText += `Aspect Ratio: ${story.aspectRatio || '9:16'}\n`;
  metadataText += `Main Character Reference Lock: ${story.characterReference || 'None'}\n`;
  metadataText += `Generated Scenes Count: ${scenesWithImages.length} of ${story.scenes.length}\n`;
  metadataText += `Created: ${new Date().toLocaleString()}\n\n`;

  let processed = 0;
  for (const scene of scenesWithImages) {
    if (!scene.imageUrl) continue;
    try {
      const fileName = `scene_${String(scene.sceneNumber).padStart(2, '0')}.jpg`;
      
      metadataText += `--------------------------------------------------\n`;
      metadataText += `[SCENE #${scene.sceneNumber}]\n`;
      metadataText += `Description: ${scene.sceneDescription}\n`;
      metadataText += `Voiceover: "${scene.voiceoverText}"\n`;
      metadataText += `Prompt Used: ${scene.leonardoPrompt}\n\n`;

      if (scene.imageUrl.startsWith('data:image')) {
        const base64Data = scene.imageUrl.split(',')[1];
        folder?.file(fileName, base64Data, { base64: true });
      } else {
        const response = await fetch(scene.imageUrl);
        const blob = await response.blob();
        folder?.file(fileName, blob);
      }
    } catch (err) {
      console.warn(`Failed to add scene #${scene.sceneNumber} image to zip:`, err);
    }
    processed++;
    if (onProgress) {
      onProgress(Math.round((processed / scenesWithImages.length) * 80));
    }
  }

  zip.file('prompts_and_metadata.txt', metadataText);

  if (onProgress) onProgress(90);

  const content = await zip.generateAsync({ type: 'blob' }, (metadata) => {
    if (onProgress) {
      onProgress(90 + Math.round(metadata.percent * 0.1));
    }
  });

  const url = URL.createObjectURL(content);
  const a = document.createElement('a');
  a.href = url;
  const safeTitle = story.storyTitle.replace(/[^a-zA-Z0-9_\u0600-\u06FF]/g, '_');
  a.download = `${safeTitle}_Generated_Images.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadAsText(story: StoryProject): void {
  const content = `
==================================================
${story.storyTitle.toUpperCase()}
==================================================
Topic: ${story.topic}
Language: ${story.language.toUpperCase()}
Scenes: ${story.storyLength}
Style: ${story.artStyle}
Created: ${new Date(story.createdAt).toLocaleDateString()}

--------------------------------------------------
MORAL OF THE STORY
--------------------------------------------------
${story.moralOfStory || 'Kindness, courage, and friendship win every heart.'}

--------------------------------------------------
FULL STORY NARRATIVE
--------------------------------------------------
${story.fullStory}

--------------------------------------------------
SCENE BY SCENE PRODUCTION BREAKDOWN
--------------------------------------------------
${story.scenes
  .map(
    (s) => `
[SCENE ${s.sceneNumber}]
• Scene Summary: ${s.sceneDescription}
• Voiceover Script: "${s.voiceoverText}"
• Leonardo AI Image Prompt: ${s.leonardoPrompt}
• Camera Angle: ${s.cameraAngle || 'Medium Shot'}
• Animation Instructions: ${s.animationInstructions || 'Natural character animation'}
• Sound Effects: ${s.soundEffects || 'Soft ambient sounds'}
• Background Music Suggestion: ${s.bgMusicSuggestion || 'Whimsical acoustic melody'}
• Text Shown On Screen: ${s.onScreenText || `Scene ${s.sceneNumber}`}
`
  )
  .join('\n')}

--------------------------------------------------
YOUTUBE OPTIMIZATION METADATA
--------------------------------------------------
Title: ${story.youtubeTitle}

Description:
${story.youtubeDescription}

Hashtags:
${story.hashtags.join(' ')}

SEO Keyword Tags:
${story.seoTags.join(', ')}
`.trim();

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${story.storyTitle.replace(/[^a-zA-Z0-9_\u0600-\u06FF]/g, '_')}_Package.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadAsPDF(story: StoryProject): void {
  const doc = new jsPDF({
    orientation: 'p',
    unit: 'mm',
    format: 'a4',
  });

  const margin = 15;
  const pageWidth = 210 - margin * 2;
  let y = 20;

  // Header Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(109, 40, 217); // Purple
  doc.text(story.storyTitle.substring(0, 50), margin, y);
  y += 8;

  // Subtitle
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`AI Kids Content Studio  |  Topic: ${story.topic}  |  Scenes: ${story.storyLength}`, margin, y);
  y += 8;

  // Moral Box
  if (story.moralOfStory) {
    doc.setFillColor(245, 243, 255);
    doc.rect(margin, y, pageWidth, 12, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(124, 58, 237);
    doc.text('Moral of the Story:', margin + 3, y + 5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    const moralLines = doc.splitTextToSize(story.moralOfStory, pageWidth - 6);
    doc.text(moralLines[0] || '', margin + 3, y + 9);
    y += 16;
  }

  // Divider
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, margin + pageWidth, y);
  y += 8;

  // Full Story Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(30, 41, 59);
  doc.text('Full Narrative Story', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);

  const storyLines = doc.splitTextToSize(story.fullStory, pageWidth);
  storyLines.forEach((line: string) => {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
    doc.text(line, margin, y);
    y += 5;
  });

  y += 6;

  // Scenes Title
  if (y > 250) {
    doc.addPage();
    y = 20;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(109, 40, 217);
  doc.text('Multi-Scene Production Breakdown', margin, y);
  y += 8;

  story.scenes.forEach((s) => {
    if (y > 230) {
      doc.addPage();
      y = 20;
    }

    // Scene Box Header
    doc.setFillColor(243, 244, 246);
    doc.rect(margin, y, pageWidth, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);
    doc.text(`Scene #${s.sceneNumber}`, margin + 3, y + 5);
    y += 10;

    // Summary
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    const descLines = doc.splitTextToSize(`Description: ${s.sceneDescription}`, pageWidth);
    descLines.forEach((l: string) => {
      doc.text(l, margin, y);
      y += 4;
    });

    // Voiceover
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(190, 24, 93); // Pink
    const voLines = doc.splitTextToSize(`Voiceover: "${s.voiceoverText}"`, pageWidth);
    voLines.forEach((l: string) => {
      doc.text(l, margin, y);
      y += 4;
    });

    // Prompt
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(180, 83, 9); // Amber
    const promptLines = doc.splitTextToSize(`Leonardo AI Prompt: ${s.leonardoPrompt}`, pageWidth);
    promptLines.forEach((l: string) => {
      doc.text(l, margin, y);
      y += 4;
    });

    // Extra details
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(`Camera: ${s.cameraAngle || 'Medium Shot'} | Text: "${s.onScreenText || ''}"`, margin, y);
    y += 4;
    doc.text(`Animation: ${s.animationInstructions || 'Standard'}`, margin, y);
    y += 4;
    doc.text(`Audio FX: ${s.soundEffects || 'None'} | Music: ${s.bgMusicSuggestion || 'Upbeat'}`, margin, y);
    y += 6;
  });

  doc.save(`${story.storyTitle.replace(/[^a-zA-Z0-9_\u0600-\u06FF]/g, '_')}_Package.pdf`);
}

export async function downloadAsDOCX(story: StoryProject): Promise<void> {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            text: story.storyTitle,
            heading: HeadingLevel.TITLE,
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            children: [
              new TextRun({ text: `Topic: ${story.topic} | Style: ${story.artStyle} | Length: ${story.storyLength} Scenes`, italics: true, size: 20 }),
            ],
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({ text: '' }),
          new Paragraph({
            text: 'Moral of the Story',
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph({
            children: [new TextRun({ text: story.moralOfStory || 'Courage, kindness and friendship win.', italics: true, size: 22 })],
          }),
          new Paragraph({ text: '' }),
          new Paragraph({
            text: 'Full Story Narrative',
            heading: HeadingLevel.HEADING_1,
          }),
          new Paragraph({
            children: [new TextRun({ text: story.fullStory, size: 24 })],
          }),
          new Paragraph({ text: '' }),
          new Paragraph({
            text: 'Multi-Scene Production Breakdown',
            heading: HeadingLevel.HEADING_1,
          }),
          ...story.scenes.flatMap((s) => [
            new Paragraph({
              text: `Scene #${s.sceneNumber}`,
              heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
              children: [
                new TextRun({ text: 'Description: ', bold: true }),
                new TextRun(s.sceneDescription),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({ text: 'Voiceover Script: ', bold: true, color: 'DB2777' }),
                new TextRun(`"${s.voiceoverText}"`),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({ text: 'Leonardo AI Image Prompt: ', bold: true, color: 'D97706' }),
                new TextRun({ text: s.leonardoPrompt, italics: true }),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({ text: 'Camera Angle: ', bold: true }),
                new TextRun(s.cameraAngle || 'Medium Shot'),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({ text: 'Animation Instructions: ', bold: true }),
                new TextRun(s.animationInstructions || 'Character movement'),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({ text: 'Sound Effects: ', bold: true }),
                new TextRun(s.soundEffects || 'Soft ambient audio'),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({ text: 'Background Music: ', bold: true }),
                new TextRun(s.bgMusicSuggestion || 'Whimsical score'),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({ text: 'On-Screen Text: ', bold: true }),
                new TextRun(s.onScreenText || ''),
              ],
            }),
            new Paragraph({ text: '' }),
          ]),
          new Paragraph({
            text: 'YouTube SEO & Optimization Metadata',
            heading: HeadingLevel.HEADING_1,
          }),
          new Paragraph({
            children: [
              new TextRun({ text: 'YouTube Title: ', bold: true }),
              new TextRun(story.youtubeTitle),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: 'YouTube Description:\n', bold: true }),
              new TextRun(story.youtubeDescription),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Hashtags: ', bold: true }),
              new TextRun(story.hashtags.join(' ')),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: 'SEO Keyword Tags: ', bold: true }),
              new TextRun(story.seoTags.join(', ')),
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${story.storyTitle.replace(/[^a-zA-Z0-9_\u0600-\u06FF]/g, '_')}_Package.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
