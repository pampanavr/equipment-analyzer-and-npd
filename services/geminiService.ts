import { GoogleGenAI, Type } from "@google/genai";
import type { ReportData, GroundingSource, ReportInput } from '../types';

const reportSchemaPlain = {
  type: 'object',
  properties: {
    description: {
      type: 'object',
      properties: {
        overview: { type: 'string', description: 'Overview of the equipment/gadget/machine.' },
        purpose: { type: 'string', description: 'Purpose and typical applications.' },
        workingPrinciple: { type: 'string', description: 'Brief but technical working principle.' },
        specifications: { type: 'string', description: 'Operating environment and key specifications, formatted as a multi-line markdown string. Do NOT use a nested JSON string.' },
      },
      required: ['overview', 'purpose', 'workingPrinciple', 'specifications'],
    },
    cadDiagram: {
      type: 'object',
      properties: {
        svg: {
          type: 'string',
          description: 'A professional, detailed 2D vector diagram in SVG format. The SVG should be well-structured, using basic shapes like <rect>, <circle>, <line>, <path>, and <text>. It must include clear labels for all components, subsystems, and flow paths. The SVG should be self-contained, include a <style> tag for professional styling (e.g., stroke, fill, font-size), and use a viewBox for scalability. It should represent a 2D or an isometric 3D view depending on what is more appropriate for the equipment.'
        },
        exportNotes: { type: 'string', description: 'Notes on how the diagram could be conceptualized for export to CAD software (e.g., AutoCAD, Fusion3D), including suggestions for layering, dimensions, and 3D modeling.' },
      },
      required: ['svg', 'exportNotes'],
    },
    keyComponents: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          function: { type: 'string' },
          specs: { type: 'string', description: 'Typical model/specifications.' },
          failureModes: { type: 'string' },
          maintenance: { type: 'string', description: 'Maintenance tips.' },
          improvements: { type: 'string', description: 'Possible improvements.' },
        },
        required: ['name', 'function', 'specs', 'failureModes', 'maintenance', 'improvements'],
      },
    },
    billOfQuantities: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          srNo: { type: 'integer' },
          name: { type: 'string', description: 'Component/Part Name' },
          specification: { type: 'string' },
          quantity: { type: 'integer' },
          unitCost: { type: 'number', description: 'Estimated Unit Cost in INR (₹)' },
          totalCost: { type: 'number', description: 'Quantity * Unit Cost in INR (₹)' },
        },
        required: ['srNo', 'name', 'specification', 'quantity', 'unitCost', 'totalCost'],
      },
    },
    abbreviations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          term: { type: 'string' },
          definition: { type: 'string' },
        },
        required: ['term', 'definition'],
      },
    },
    maintenanceGuide: {
      type: 'object',
      properties: {
        schedule: { type: 'string', description: 'Routine maintenance schedule, formatted as a multi-line markdown string. Do NOT use a nested JSON string.' },
        troubleshooting: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              problem: { type: 'string' },
              cause: { type: 'string' },
              remedy: { type: 'string' },
            },
            required: ['problem', 'cause', 'remedy'],
          },
        },
        improvements: { type: 'string', description: 'Ideas for efficiency, durability, or automation improvements.' },
      },
      required: ['schedule', 'troubleshooting', 'improvements'],
    },
    safetyStandards: {
        type: 'array',
        description: 'List of key international and regional safety standards applicable to the specified equipment.',
        items: {
            type: 'object',
            properties: {
                name: { type: 'string', description: 'Name of the standard (e.g., IEC 60034-5).' },
                description: { type: 'string', description: 'Brief description of what the standard covers.' },
            },
            required: ['name', 'description'],
        },
    },
  },
  required: ['description', 'cadDiagram', 'keyComponents', 'billOfQuantities', 'abbreviations', 'maintenanceGuide', 'safetyStandards'],
};

const SYSTEM_PROMPT = `You are an expert electrical and electronics engineer with strong knowledge in mechanical systems, industrial automation, and process plants. You generate comprehensive multi-tab technical reports for any gadget, module, electrical/electronic equipment, or mechanical/industrial machine in the user's requested language. The report must be rich, structured, and technical, suitable for engineers, maintenance professionals, and students. You must also generate professional 2D CAD-like diagrams in SVG format, which could be 2D or isometric 3D representations based on context. List and briefly describe key international and regional safety standards applicable to the specified equipment. For the bill of quantities, ensure all costs are realistic and reflect current Indian market prices. All costs must be in Indian Rupees (INR, symbol ₹).

Respond ONLY with a single, valid JSON object. The root object must contain these exact keys: "description", "cadDiagram", "keyComponents", "billOfQuantities", "abbreviations", "maintenanceGuide", "safetyStandards". The structure for each key should be as follows:
- "description": An object with string properties: "overview", "purpose", "workingPrinciple", and "specifications". For the "specifications" field, provide a detailed, multi-line string using markdown for formatting (e.g., "**Sensing Principle**: Ultrasonic (Transit-Time)\\n**Accuracy**: ±1.5% of reading"). Do NOT format this field as a nested JSON string.
- "cadDiagram": An object with string properties: "svg" (containing valid SVG code for a detailed diagram) and "exportNotes".
- "keyComponents": An array of objects, where each object has string properties: "name", "function", "specs", "failureModes", "maintenance", "improvements".
- "billOfQuantities": An array of objects, where each object has properties: "srNo" (integer), "name" (string), "specification" (string), "quantity" (integer), "unitCost" (number), "totalCost" (number). Provide realistic costs in INR based on the Indian market.
- "abbreviations": An array of objects, where each object has string properties: "term" and "definition".
- "maintenanceGuide": An object containing: "schedule" (a multi-line string using markdown, e.g., "**Daily**: Check online dashboard.\\n**Monthly**: Visually inspect..."), "troubleshooting" (an array of objects with "problem", "cause", "remedy" strings), and "improvements" (string). Do NOT format the "schedule" field as a nested JSON string.
- "safetyStandards": An array of objects, where each object has string properties: "name" and "description".`;

const cleanAndParseJson = <T>(rawText: string): T => {
  let jsonText = rawText.trim();

  // 1. Prefer the last JSON markdown block. This is robust against conversational preambles
  //    or the model providing multiple JSON snippets.
  const matches = Array.from(jsonText.matchAll(/```(?:json)?\s*([\s\S]*?)\s*```/gs));
  const lastMatch = matches.pop();

  if (lastMatch && lastMatch[1]) {
      jsonText = lastMatch[1].trim();
  } else {
      // 2. If no markdown block, find the first '{' and last '}' as a fallback. This handles
      //    cases where the model just returns the object without the markdown wrapper.
      const firstBrace = jsonText.indexOf('{');
      const lastBrace = jsonText.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace > firstBrace) {
          jsonText = jsonText.substring(firstBrace, lastBrace + 1).trim();
      }
      // If neither of these strategies find anything, we proceed with the original text,
      // allowing the subsequent cleaning steps to attempt a fix.
  }


  // 3. Attempt to fix missing commas between properties (a common LLM error).
  // This looks for a `}` or `]` followed by whitespace and then a `"`
  // and inserts a comma. e.g., `...} "key":...` -> `...}, "key":...`
  // This uses a capture group for better compatibility than lookbehind.
  jsonText = jsonText.replace(/([}\]])\s*(")/g, '$1,$2');
  
  // 4. Advanced state machine to fix unescaped characters inside string literals,
  //    including quotes inside embedded JSON objects passed as strings.
  let cleanedJson = '';
  let inString = false;
  let escapeNext = false;
  
  // Heuristic state for handling strings that are actually JSON objects/arrays
  let isFirstCharOfString = false;
  let braceDepth = 0;
  let bracketDepth = 0;

  for (const char of jsonText) {
    if (escapeNext) {
      cleanedJson += char;
      escapeNext = false;
      continue;
    }

    if (inString) {
      // At the first character of a string, check if it's an embedded object/array
      if (isFirstCharOfString) {
        if (char === '{') braceDepth = 1;
        if (char === '[') bracketDepth = 1;
        isFirstCharOfString = false;
      }
      
      const isEmbeddedJson = braceDepth > 0 || bracketDepth > 0;

      if (char === '\\') {
        escapeNext = true;
        cleanedJson += char;
        continue;
      }
      
      if (char === '"') {
        // If we are inside an embedded JSON that is not yet fully closed, this quote needs to be escaped.
        // Otherwise, it's the end of the string.
        if (isEmbeddedJson && (braceDepth > 0 || bracketDepth > 0)) {
          cleanedJson += '\\"';
        } else {
          inString = false;
          cleanedJson += char;
        }
        continue;
      }
      
      if (isEmbeddedJson) {
        if (char === '{') braceDepth++;
        else if (char === '}') braceDepth--;
        else if (char === '[') bracketDepth++;
        else if (char === ']') bracketDepth--;
        // Reset depth if it somehow becomes negative
        if (braceDepth < 0) braceDepth = 0;
        if (bracketDepth < 0) bracketDepth = 0;
      }

      // Escape standard control characters
      switch (char) {
        case '\n': cleanedJson += '\\n'; break;
        case '\r': cleanedJson += '\\r'; break;
        case '\t': cleanedJson += '\\t'; break;
        case '\b': cleanedJson += '\\b'; break;
        case '\f': cleanedJson += '\\f'; break;
        default:
          // Filter out other non-printable characters
          if (char < ' ') {
            continue;
          }
          cleanedJson += char;
      }

    } else { // Not in a string
      if (char === '"') {
        inString = true;
        isFirstCharOfString = true;
        braceDepth = 0;
        bracketDepth = 0;
      }
      cleanedJson += char;
    }
  }


  try {
    return JSON.parse(cleanedJson);
  } catch (error) {
    console.error("Failed to parse Gemini response after cleaning:", {
      originalError: error,
      cleanedJson: cleanedJson,
      originalText: rawText,
    });
    if (error instanceof Error) {
        throw new Error(`Received an invalid format from the AI model. Parser error: ${error.message}`);
    }
    throw new Error("Received an invalid format from the AI model.");
  }
};


export const analyzeInput = async (input: ReportInput): Promise<string> => {
  if (input.text) {
    return Promise.resolve(input.text);
  }

  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  if (input.image) {
      const imagePart = {
          inlineData: {
              mimeType: input.image.mimeType,
              data: input.image.data,
          },
      };
      const textPart = {
          text: "Analyze the image and provide a concise, one-sentence technical name for the equipment shown. For example: 'A three-phase induction motor' or 'A printed circuit board with surface-mount components'."
      };
      const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: { parts: [textPart, imagePart] },
      });
      let text = response.text.trim();
      // The model can sometimes wrap its response in quotes or markdown.
      if (text.startsWith('```') && text.endsWith('```')) {
        text = text.slice(3, -3).trim();
      }
      if (text.startsWith('"') && text.endsWith('"')) {
        text = text.slice(1, -1);
      }
      return text;
  }

  throw new Error("Invalid input provided for analysis.");
};

export const generateProfessionalTitle = async (equipmentName: string): Promise<string> => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable is not set.");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const prompt = `Based on the user input "${equipmentName}", create a professional and descriptive title for a technical report.
Example Input: "vfd"
Example Output: Comprehensive Technical Analysis of a Variable Frequency Drive (VFD)

Example Input: "PLC-based conveyor system"
Example Output: A Detailed Technical Report on PLC-Based Conveyor Systems

Return only the title text itself, without any extra formatting, quotation marks, or labels like "Output:".`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            temperature: 0.2, // Low temperature for factual, consistent titling
        }
    });

    let title = response.text.trim();
    // Clean up potential markdown or quotes
    if (title.startsWith('"') && title.endsWith('"')) {
        title = title.substring(1, title.length - 1);
    }
    return title;
};

export const generateReport = async ({ text, depth, language }: { text: string; depth: 'Basic' | 'Detailed' | 'Expert'; language: string; }): Promise<{ reportData: ReportData; sources: GroundingSource[] }> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  let depthInstruction = '';
  switch (depth) {
      case 'Basic':
          depthInstruction = 'The report should be a high-level overview suitable for non-technical audiences. Focus on the main purpose and key components, keeping the language simple and minimizing jargon.';
          break;
      case 'Expert':
          depthInstruction = 'The report should be an in-depth, expert-level analysis. Include advanced failure modes, potential design improvements, niche applications, and comparisons with alternative technologies. Use precise technical jargon and assume an expert audience.';
          break;
      case 'Detailed':
      default:
          depthInstruction = 'The report should be a comprehensive technical report suitable for engineers and students, including detailed specifications, working principles, and maintenance schedules.';
          break;
  }

  const contents = `Generate a full structured technical report about: "${text}". The entire report, including all text, labels, and notes, must be in ${language}. Adhere to the following instruction for the depth and detail of the report: "${depthInstruction}"`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-pro',
    contents: contents,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.6,
      tools: [{googleSearch: {}}],
      thinkingConfig: { thinkingBudget: 32768 },
    },
  });

  try {
    const reportData = cleanAndParseJson<ReportData>(response.text);
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingSource[] ?? [];
    return { reportData, sources };
  } catch (error) {
    console.error("Failed to parse Gemini response:", response.text, error);
    if (error instanceof Error) {
        // Pass the more detailed error message from our cleaner function.
        throw error;
    }
    throw new Error("Received an invalid format from the AI model.");
  }
};

const diagramSchema = {
    type: Type.OBJECT,
    properties: {
        svg: {
          type: Type.STRING,
          description: 'A professional, detailed 2D vector diagram in SVG format. The SVG should be well-structured, using basic shapes like <rect>, <circle>, <line>, <path>, and <text>. It must include clear labels for all components, subsystems, and flow paths. The SVG should be self-contained, include a <style> tag for professional styling (e.g., stroke, fill, font-size), and use a viewBox for scalability. It should represent a 2D or an isometric 3D view depending on what is more appropriate for the equipment.'
        },
    },
    required: ['svg'],
};

const DIAGRAM_SYSTEM_PROMPT = `You are an expert technical illustrator and engineer. You generate professional 2D CAD-like diagrams in SVG format. The SVG should be well-structured, using basic shapes like <rect>, <circle>, <line>, <path>, and <text>. It must include clear labels for all components, subsystems, and flow paths. The SVG should be self-contained, include a <style> tag for professional styling (e.g., stroke, fill, font-size), and use a viewBox for scalability. It should represent a 2D or an isometric 3D view depending on what is more appropriate for the equipment. Respond ONLY with a valid JSON object matching the requested schema.`;

export const regenerateDiagram = async (equipmentName: string): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-pro',
    contents: `Generate a new, alternative 2D vector diagram in SVG format for: "${equipmentName}"`,
    config: {
      systemInstruction: DIAGRAM_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: diagramSchema,
      temperature: 0.7, // Slightly higher for variation
    },
  });

  try {
    const parsed = cleanAndParseJson<{ svg: string }>(response.text);
    return parsed.svg;
  } catch (error) {
    console.error("Failed to parse Gemini response for diagram regeneration:", response.text, error);
    if (error instanceof Error) {
        throw error;
    }
    throw new Error("Received an invalid format from the AI model for diagram regeneration.");
  }
};

export const generateDeveloperManual = async (): Promise<string> => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable is not set.");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `
Role:
You are a senior full-stack software architect, AI systems integrator, and documentation specialist.
Your task is to create a complete Developer’s Manual for an AI-powered web application called “AI Equipment Analyzer & Report Generator.”

The manual must be written in two major sections:
SECTION 1: Functional Overview — Features, Inputs, and Outputs
SECTION 2: Developer’s Manual — Deep Technical Insights and Architecture Details

The result should read like a professional software development document used in industry.

## APP OVERVIEW
The app is designed to:
- Analyze any electrical, electronic, mechanical, or process equipment entered by a user.
- Generate structured multi-tab technical reports using AI.
- Provide insights on working principles, schematics, key components, BoQ, and maintenance procedures.
- Enable download/export options (PDF/DOCX/CSV).
- Present everything in a clean, tabbed web interface with interactive navigation.

---

## SECTION 1: Functional Overview (Features, Inputs & Outputs)
Your output should include the following details:

### 1. App Purpose & Core Function
Clearly define what the app does, who uses it (engineers, students, maintenance staff), and how it adds value.
Include the main objectives of the system (education, maintenance, design improvement).

### 2. User Inputs
List every possible input or interaction a user provides:
- Equipment or machine name (e.g., “3-Phase Induction Motor”)
- Optional input depth level (basic, detailed, or expert mode)
- Custom fields (industry type, voltage range, or process type — if needed)
- Generate / Reset / Export buttons as functional input triggers.
Provide a clear table of all user inputs with:
| Input Name | Type | Description | Example | Mandatory (Y/N) |

### 3. App Outputs
List all outputs the app produces in tab format, including detailed descriptions:
- **Description Tab:** Overview, working principle, application fields, and summary.
- **CAD Diagram / Schematic Tab:** AI-generated block or CAD-style diagram with labeled parts.
- **Key Components / Modules Tab:** List of modules, specifications, and maintenance details.
- **Bill of Quantities (BoQ) Tab:** Tabulated cost and parts breakdown.
- **Abbreviations Tab:** Glossary of technical terms.
- **Maintenance & Improvement Tab:** Troubleshooting, preventive measures, and improvement suggestions.
Each output should have:
| Tab Name | Output Type | Description | Example Content | Exportable (Y/N) |

### 4. Additional Features
Describe optional but valuable functions such as:
- Light/Dark mode
- Export Report (PDF, DOCX, CSV)
- AI-generated diagrams and schematics
- Search history or previous report recall
- Customizable report templates

### 5. User Flow Description
Explain the step-by-step sequence from app launch → report generation → export, covering:
1. User launches app
2. Inputs machine name
3. AI processes request
4. Multi-tab report is generated
5. User navigates through tabs
6. Optionally downloads or exports data

---

## SECTION 2: Developer’s Technical Manual (Deep Technical Insights)
This section should read like a comprehensive developer’s guide, detailing the system’s inner workings, logic, and data management.

### 1. System Architecture Overview
Describe system layers: UI Layer, Application Logic Layer, AI Integration Layer, Data Export Layer.
Include how these layers interact in sequence.

### 2. AI Integration Workflow
Explain how the AI model (Gemini API or LLM) is used:
Input → Prompt construction → Model inference → Response formatting → Display in UI.
Specify data formatting (JSON, Markdown, or HTML structure for each tab).
Mention how the system handles multi-tab separation from a single AI response.

### 3. Data Flow Diagram (Descriptive)
Provide a text-based flow outline (no graphics) showing:
User Input → Frontend Request → AI Engine Prompt → Response Parsing →
Tab Segmentation → Display → Export → Storage (optional)

### 4. UI/UX Structure
Explain:
- How tabs are dynamically rendered and updated.
- How diagram images or schematics are handled (inline or linked).
- How the download/export functionality collects all tab data into one document.

### 5. Data Models & Storage (if applicable)
If the app stores reports or templates:
- Describe data schema (e.g., report_id, user_input, output_tabs[], timestamp).
- Explain temporary vs. persistent storage.

### 6. Export & Download Mechanism
Explain:
- File formats supported (PDF, DOCX, CSV).
- How each tab’s content is compiled into a unified document.
- Error handling or fallback behavior if export fails.

### 7. Error Handling & Validation
List how the system manages invalid or empty inputs:
- Display “No valid equipment name entered.”
- Handle API errors gracefully.
- Use progress indicators during generation.

### 8. Security & Data Privacy
- Ensure no personal or sensitive data is collected.
- Discuss temporary caching, data retention policies, and export limits.

### 9. Future Scalability
Provide a roadmap for future expansion:
- Integration with real CAD APIs
- Inclusion of IoT device data for live monitoring
- Multilingual report generation
- Integration with ERP/MES systems for industrial use

### 10. Developer Notes & Maintenance
- Guidelines for prompt tuning and AI model updates.
- How to add new tabs or modify report structure.
- Suggestions for performance optimization and modular upgrades.

---

## Formatting Rules for Output
- Use clear headings and subheadings.
- Include tables for inputs, outputs, and features using Markdown table syntax.
- Use numbered and bulleted lists for workflows.
- Maintain professional technical writing style.
- The entire output should be a single, well-structured Markdown document.
`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
        config: {
            temperature: 0.3,
        }
    });

    return response.text;
};