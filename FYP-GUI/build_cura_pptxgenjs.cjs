const pptxgen = require('pptxgenjs');
const path = require('path');
const fs = require('fs');

async function buildPresentation() {
  const pptx = new pptxgen();
  
  // Configure 16:9 widescreen canvas (13.333" x 7.5")
  pptx.defineLayout({ name: 'WIDE_16_9', width: 13.333, height: 7.5 });
  pptx.layout = 'WIDE_16_9';

  // =========================================================================
  // DESIGN TOKENS & UNIFIED DARK PALETTE
  // =========================================================================
  const THEME = {
    bg: '080E17',           // Deepest Obsidian Navy
    cardBg: '111D2E',       // Refined Dark Slate
    cardBorder: '1E354D',   // Crisp Slate Border
    pillBg: '0D2330',       // Dark Teal Pill Fill
    
    // Text Colors
    textTitle: 'FFFFFF',    // Pure White
    textSubtitle: '94A3B8', // Slate 400
    textLead: 'F8FAFC',     // Crisp Off-White for Bold Leads
    textBody: 'CBD5E1',     // High-Contrast Slate 300
    textMuted: '64748B',    // Slate 500

    // Accents
    teal: '14B8A6',         // Glowing Cyan-Teal (#14B8A6)
    cyan: '2DD4BF',         // Bright Mint Cyan (#2DD4BF)
    emerald: '10B981',      // Medical Emerald (#10B981)
    emeraldLight: '6EE7B7', // Mint Accent (#6EE7B7)
    blue: '0EA5E9',         // Vibrant Sky Blue (#0EA5E9)
    rose: 'F43F5E',         // Warning Rose (#F43F5E)
    amber: 'F59E0B',        // Warning Amber (#F59E0B)

    font: 'Segoe UI'
  };

  // Resolve assets path
  const assetDir = path.resolve(__dirname, '../presentation_assets');

  // =========================================================================
  // HELPER FUNCTIONS
  // =========================================================================

  function addSlideHeader(slide, category, title, subtitle) {
    // 1. Category Pill
    slide.addShape(pptx.ShapeType.roundRect, {
      x: 0.8, y: 0.42, w: 3.4, h: 0.34,
      fill: { color: THEME.pillBg },
      line: { color: THEME.teal, width: 1.2 },
      rectRadius: 0.1
    });

    slide.addText(category.toUpperCase(), {
      x: 0.8, y: 0.42, w: 3.4, h: 0.34,
      fontFace: THEME.font, fontSize: 10, bold: true,
      color: THEME.cyan, align: 'center', valign: 'middle'
    });

    // 2. Slide Main Title
    slide.addText(title, {
      x: 0.8, y: 0.82, w: 11.733, h: 0.40,
      fontFace: THEME.font, fontSize: 23, bold: true,
      color: THEME.textTitle, valign: 'top'
    });

    // 3. Slide Subtitle
    slide.addText(subtitle, {
      x: 0.8, y: 1.22, w: 11.733, h: 0.30,
      fontFace: THEME.font, fontSize: 12,
      color: THEME.textSubtitle, valign: 'top'
    });
  }

  function addSlideFooter(slide, currentSlide, totalSlides = 16) {
    slide.addText([
      { text: 'CURA  |  AI Dermatological Triage & Skincare Management System     •     COMSATS University Islamabad, Vehari Campus', options: { color: THEME.textMuted, fontSize: 9.5 } },
      { text: `                                      Slide ${currentSlide} of ${totalSlides}`, options: { color: THEME.emerald, fontSize: 9.5, bold: true } }
    ], {
      x: 0.8, y: 7.0, w: 11.733, h: 0.32,
      fontFace: THEME.font, valign: 'bottom'
    });
  }

  function createCard(slide, { x, y, w, h, title, subtitle, borderColor, titleColor, items = [], padding = 0.22 }) {
    // Background card shape with sleek border
    slide.addShape(pptx.ShapeType.roundRect, {
      x, y, w, h,
      fill: { color: THEME.cardBg },
      line: { color: borderColor || THEME.cardBorder, width: 1.5 },
      rectRadius: 0.08
    });

    let currentY = y + padding;

    // Card Title
    if (title) {
      slide.addText(title, {
        x: x + padding, y: currentY, w: w - (padding * 2), h: 0.32,
        fontFace: THEME.font, fontSize: 15, bold: true,
        color: titleColor || (borderColor === THEME.teal ? THEME.cyan : THEME.textTitle),
        valign: 'top'
      });
      currentY += 0.30;
    }

    // Card Subtitle
    if (subtitle) {
      slide.addText(subtitle, {
        x: x + padding, y: currentY, w: w - (padding * 2), h: 0.24,
        fontFace: THEME.font, fontSize: 11,
        color: borderColor === THEME.blue ? THEME.blue : THEME.textSubtitle,
        valign: 'top'
      });
      currentY += 0.28;
    }

    // Content Items (Bullets)
    if (items.length > 0) {
      const textRuns = [];
      items.forEach((item, idx) => {
        textRuns.push({
          text: (item.symbol || '• ') + item.lead,
          options: {
            fontFace: THEME.font,
            bold: true,
            fontSize: 12,
            color: item.leadColor || THEME.textLead,
            breakLine: idx > 0
          }
        });
        textRuns.push({
          text: (item.lead.endsWith(': ') || item.lead.endsWith(' ') ? '' : ' ') + item.body + '\n',
          options: {
            fontFace: THEME.font,
            bold: false,
            fontSize: 11.5,
            color: item.bodyColor || THEME.textBody
          }
        });
      });

      slide.addText(textRuns, {
        x: x + padding, y: currentY, w: w - (padding * 2), h: h - (currentY - y) - padding,
        fontFace: THEME.font, valign: 'top', margin: 0, lineSpacingMultiple: 1.15
      });
    }
  }

  // =========================================================================
  // SLIDE 1: TITLE SLIDE & DEFENSE CREDENTIALS
  // =========================================================================
  const s1 = pptx.addSlide();
  s1.background = { color: THEME.bg };

  const badgePath = path.join(assetDir, 'cura_brand_badge.png');
  if (fs.existsSync(badgePath)) {
    s1.addImage({ path: badgePath, x: 0.8, y: 0.85, w: 3.6, h: 1.08 });
  }

  s1.addText('CURA: AI-Powered Dermatological Triage & Skincare Management System', {
    x: 0.8, y: 2.15, w: 11.733, h: 0.65,
    fontFace: THEME.font, fontSize: 27, bold: true, color: THEME.textTitle
  });

  s1.addText('A Web Application for Acne Classification and Prescription Suggestion using Image Data-Driven Deep Learning', {
    x: 0.8, y: 2.82, w: 11.733, h: 0.38,
    fontFace: THEME.font, fontSize: 14.5, color: THEME.cyan
  });

  s1.addText('Bachelor of Science in Computer Science (BSCS) Final Year Project Defense  •  Session: Spring 2023–2027', {
    x: 0.8, y: 3.25, w: 11.733, h: 0.30,
    fontFace: THEME.font, fontSize: 12, color: THEME.textSubtitle
  });

  // 3 Credential Cards
  const cW1 = 3.75, cH1 = 2.25, cY1 = 4.45;
  createCard(s1, {
    x: 0.8, y: cY1, w: cW1, h: cH1,
    title: 'Project Authors', subtitle: 'Final Year BSCS Candidates', borderColor: THEME.teal,
    items: [
      { lead: 'Ahtasham Shabbir', body: '(Reg: SP23-BCS-068)', leadColor: THEME.textTitle, bodyColor: THEME.cyan },
      { lead: 'Mohammad Hamdan Jamil', body: '(Reg: SP23-BCS-081)', leadColor: THEME.textTitle, bodyColor: THEME.cyan }
    ]
  });

  createCard(s1, {
    x: 4.79, y: cY1, w: cW1, h: cH1,
    title: 'Project Supervision', subtitle: 'Academic Guidance & Direction', borderColor: THEME.emerald,
    items: [
      { lead: 'Engr. Najeeb Ullah Khan', body: '— Project Supervisor', leadColor: THEME.textTitle, bodyColor: THEME.emeraldLight },
      { lead: 'Department of Computer Science', body: '— Vehari Campus', leadColor: THEME.textTitle, bodyColor: THEME.textBody }
    ]
  });

  createCard(s1, {
    x: 8.78, y: cY1, w: cW1, h: cH1,
    title: 'Institution & Evaluation', subtitle: 'COMSATS University Islamabad', borderColor: THEME.blue,
    items: [
      { lead: 'COMSATS University Islamabad', body: '(Vehari Campus, Punjab)', leadColor: THEME.textTitle, bodyColor: THEME.textBody },
      { lead: 'Evaluation Status: ', body: 'Final Project Defense (FYP-II)', leadColor: THEME.textTitle, bodyColor: THEME.cyan }
    ]
  });

  addSlideFooter(s1, 1);

  // =========================================================================
  // SLIDE 2: THE PROBLEM & MOTIVATION
  // =========================================================================
  const s2 = pptx.addSlide();
  s2.background = { color: THEME.bg };
  addSlideHeader(s2, 'Clinical Problem Domain', 'The Dermatological Healthcare Crisis', 'Critical bottlenecks in specialist access, high self-care misdiagnosis, and antibiotic misuse.');

  const cardW2 = 5.7, cardH2 = 2.55;
  const yRow1 = 1.65, yRow2 = 4.35;
  const xCol1 = 0.8, xCol2 = 6.83;

  createCard(s2, {
    x: xCol1, y: yRow1, w: cardW2, h: cardH2,
    title: '1. Severe Specialist Scarcity', subtitle: 'Critical lack of certified clinical dermatologists', borderColor: THEME.rose,
    items: [
      { lead: 'Disproportionate Ratio: ', body: 'Fewer than 1 certified dermatologist per 100,000 citizens in rural and developing regions.' },
      { lead: 'Extended Wait Times: ', body: 'Patients wait 4 to 8 weeks for standard outpatient skin consultations.' },
      { lead: 'Geographic Barriers: ', body: 'Rural populations face high travel costs and lack local specialist access.' }
    ]
  });

  createCard(s2, {
    x: xCol2, y: yRow1, w: cardW2, h: cardH2,
    title: '2. High Misdiagnosis Rate in Self-Care', subtitle: 'Self-treatment causes severe barrier damage', borderColor: THEME.amber,
    items: [
      { lead: 'Pathology Confusion: ', body: 'Patients easily confuse Cystic Acne, Rosacea, and Hidradenitis with common blemishes.' },
      { lead: 'Counterproductive Actives: ', body: 'Applying harsh drying acids to Rosacea or dermatitis triggers severe skin compromise.' },
      { lead: 'Trial-and-Error Purchases: ', body: 'Absence of triage tools leads to harmful commercial cosmetic purchases.' }
    ]
  });

  createCard(s2, {
    x: xCol1, y: yRow2, w: cardW2, h: cardH2,
    title: '3. Psychosocial & Economic Burden', subtitle: 'Substantial mental health and financial impact', borderColor: THEME.blue,
    items: [
      { lead: 'Mental Health Toll: ', body: 'Chronic facial conditions directly trigger adolescent anxiety, depression, and withdrawal.' },
      { lead: 'Permanent Dermal Scarring: ', body: 'Delayed or improper intervention transforms mild lesions into irreversible atrophic scars.' },
      { lead: 'Cosmetic Wastage: ', body: 'Significant financial spending on unverified cosmetics without clinical efficacy.' }
    ]
  });

  createCard(s2, {
    x: xCol2, y: yRow2, w: cardW2, h: cardH2,
    title: '4. Prescription Drug Misuse & Risks', subtitle: 'Unregulated pharmaceuticals cause long-term harm', borderColor: THEME.rose,
    items: [
      { lead: 'Steroid-Induced Rosacea: ', body: 'Unmonitored use of topical corticosteroids triggers severe epidermal thinning.' },
      { lead: 'Antimicrobial Resistance: ', body: 'Frequent improper use of antibiotic creams renders common skin bacteria resistant.' },
      { lead: 'Need for Safe Boundaries: ', body: 'Urgent necessity for a system enforcing non-prescription OTC boundaries.' }
    ]
  });

  addSlideFooter(s2, 2);

  // =========================================================================
  // SLIDE 3: THE CURA SOLUTION
  // =========================================================================
  const s3 = pptx.addSlide();
  s3.background = { color: THEME.bg };
  addSlideHeader(s3, 'The Cura Solution', 'Cura: Intelligent AI Dermatological Triage', 'An accessible, AI-powered system providing instant image triage and structured OTC guidance.');

  const pW3 = 2.78, pH3 = 4.1, pY3 = 1.65;
  const xs3 = [0.8, 3.78, 6.76, 9.74];

  createCard(s3, {
    x: xs3[0], y: pY3, w: pW3, h: pH3,
    title: '1. Zero-Friction Capture', subtitle: 'Instant Web Access', borderColor: THEME.teal,
    items: [
      { lead: 'Native Browser Access: ', body: 'Runs seamlessly on any smartphone or desktop via HTML5 WebRTC.' },
      { lead: 'Flexible Inputs: ', body: 'Supports drag-and-drop file upload or real-time front/rear camera capture.' },
      { lead: 'Zero Install Overhead: ', body: 'No proprietary app downloads or hardware sensors required.' }
    ]
  });

  createCard(s3, {
    x: xs3[1], y: pY3, w: pW3, h: pH3,
    title: '2. Smart Localization', subtitle: 'Client-Side Cropping', borderColor: THEME.blue,
    items: [
      { lead: 'Interactive 1:1 Canvas: ', body: 'HTML5 Canvas tool allows patients to pan and zoom on lesions directly.' },
      { lead: '85% Data Reduction: ', body: 'Transmits only the cropped region of interest, cutting payload sizes.' },
      { lead: 'Privacy Preservation: ', body: 'Eliminates uploading full facial portraits, enhancing patient privacy.' }
    ]
  });

  createCard(s3, {
    x: xs3[2], y: pY3, w: pW3, h: pH3,
    title: '3. Deep Classification', subtitle: '8-Class CNN Model', borderColor: THEME.emerald,
    items: [
      { lead: 'Fine-Tuned MobileNetV2: ', body: 'Leverages Depthwise Separable Convolutions for fast, accurate inference.' },
      { lead: '8 Distinct Classes: ', body: 'Distinguishes Comedones, Cystic, Pustular, Rosacea, Hidradenitis, and more.' },
      { lead: '94.2% Accuracy: ', body: 'Trained and validated on clinical dermatological datasets.' }
    ]
  });

  createCard(s3, {
    x: xs3[3], y: pY3, w: pW3, h: pH3,
    title: '4. Evidence-Based OTC', subtitle: 'Relational Care Engine', borderColor: THEME.amber,
    items: [
      { lead: 'Dynamic SQL Plans: ', body: 'Treatment protocols fetched dynamically from MS SQL Server database.' },
      { lead: 'Sequenced Daily Regimen: ', body: 'Transforms treatment text into actionable AM/PM checklists.' },
      { lead: 'Safety Guardrails: ', body: 'Explicitly flags severe cystic conditions for certified physician referral.' }
    ]
  });

  // Bottom Callout Box
  s3.addShape(pptx.ShapeType.roundRect, {
    x: 0.8, y: 5.95, w: 11.72, h: 0.85,
    fill: { color: THEME.pillBg }, line: { color: THEME.teal, width: 1.2 }, rectRadius: 0.08
  });

  s3.addText([
    { text: 'Key Clinical Role: ', options: { bold: true, fontSize: 12, color: THEME.cyan } },
    { text: 'Cura functions strictly as an educational triage assistant. It empowers users with non-prescription self-care and daily habits while establishing rigid boundaries against unauthorized pharmaceutical prescribing.', options: { fontSize: 11.5, color: THEME.textBody } }
  ], {
    x: 1.0, y: 6.05, w: 11.32, h: 0.65, fontFace: THEME.font, valign: 'middle'
  });

  addSlideFooter(s3, 3);

  // =========================================================================
  // SLIDE 4: CORE OBJECTIVES & SCOPE BOUNDARIES
  // =========================================================================
  const s4 = pptx.addSlide();
  s4.background = { color: THEME.bg };
  addSlideHeader(s4, 'Project Specification', 'Core Project Objectives & Scope Boundaries', 'Targeted engineering deliverables balanced with clear ethical and clinical boundaries.');

  const colW4 = 5.7, colH4 = 5.15;
  createCard(s4, {
    x: 0.8, y: 1.65, w: colW4, h: colH4,
    title: 'Measurable Engineering Objectives', subtitle: 'Technical deliverables validated across the system', borderColor: THEME.teal,
    items: [
      { symbol: '✔ ', lead: 'High-Precision ML Classification: ', body: 'Train and fine-tune MobileNetV2 to achieve >90% diagnostic accuracy across 8 facial dermatological conditions.', leadColor: THEME.cyan },
      { symbol: '✔ ', lead: 'Sub-Second Latency SLA: ', body: 'Engineer an end-to-end triage pipeline operating at <1000 ms total roundtrip execution time on consumer hardware.', leadColor: THEME.cyan },
      { symbol: '✔ ', lead: 'Zero-Downtime Dynamic Protocols: ', body: 'Store clinical OTC protocols in relational MS SQL Server (dbo.Treatment_Plans) enabling updates without code redeployment.', leadColor: THEME.cyan },
      { symbol: '✔ ', lead: 'Psychologically Reassuring UX: ', body: 'Design an accessible, medical-grade interface eliminating confidence-score doubt and technical jargon.', leadColor: THEME.cyan },
      { symbol: '✔ ', lead: 'Administrative Telemetry & Control: ', body: 'Deliver an administrative suite featuring 30-day analytics, user auditing, treatment protocol CRUD, and instant JSON backups.', leadColor: THEME.cyan }
    ]
  });

  createCard(s4, {
    x: 6.83, y: 1.65, w: colW4, h: colH4,
    title: 'Defined Scope & Clinical Boundaries', subtitle: 'Ethical guardrails and system limitations', borderColor: THEME.blue,
    items: [
      { symbol: 'ℹ ', lead: 'In-Scope Capabilities: ', body: 'Classification of 8 common facial conditions (Comedones, Pustules, Cystic, Rosacea, Hidradenitis, Perioral Dermatitis, PIH).', leadColor: THEME.blue },
      { symbol: 'ℹ ', lead: 'Non-Prescription OTC Regimens: ', body: 'Guidance limited to cleansers, oil-free moisturizers, broad-spectrum sunscreen, and proven OTC actives.', leadColor: THEME.blue },
      { symbol: 'ℹ ', lead: 'Strict Prescription Exclusion: ', body: 'System never prescribes restricted pharmaceuticals such as oral Isotretinoin, systemic antibiotics, or retinoids.', leadColor: THEME.blue },
      { symbol: 'ℹ ', lead: 'Emergency Clinical Safety Net: ', body: 'Severe, cystic, or non-responding lesions trigger automated safety banners advising immediate in-person evaluation.', leadColor: THEME.blue },
      { symbol: 'ℹ ', lead: 'Facial Region Specialization: ', body: 'Designed specifically for facial skin lesions; bodily melanoma, oncological screenings, and invasive procedures remain out of scope.', leadColor: THEME.blue }
    ]
  });

  addSlideFooter(s4, 4);

  // =========================================================================
  // SLIDE 5: THREE-TIER CLIENT-SERVER ARCHITECTURE
  // =========================================================================
  const s5 = pptx.addSlide();
  s5.background = { color: THEME.bg };
  addSlideHeader(s5, 'System Architecture', 'Three-Tier Client-Server Architecture', 'A decoupled, high-performance pipeline linking React, Flask, MS SQL, and TensorFlow.');

  const tW5 = 3.75, tH5 = 3.4, tY5 = 1.65;
  createCard(s5, {
    x: 0.8, y: tY5, w: tW5, h: tH5,
    title: 'Tier 1: Presentation Tier', subtitle: 'React 18 + Vite (Port 5173)', borderColor: THEME.cyan,
    items: [
      { lead: 'Single-Page Architecture: ', body: 'React 18.3 with Vite for sub-second HMR and optimized production bundling.' },
      { lead: 'Strict Type-Safety: ', body: 'TypeScript interface contracts eliminate runtime type errors across all API interfaces.' },
      { lead: 'Client-Side Canvas Cropping: ', body: 'react-easy-crop and HTML5 Canvas extract 1:1 image Blobs before upload.' },
      { lead: 'Responsive Design System: ', body: 'Tailwind CSS with Radix UI primitives and persistent dark mode support.' },
      { lead: 'Server-State Sync: ', body: 'TanStack Query v5 manages caching, deduplication, and loading HUD states.' }
    ]
  });

  createCard(s5, {
    x: 4.79, y: tY5, w: tW5, h: tH5,
    title: 'Tier 2: Application API Tier', subtitle: 'Python Flask Microservice (Port 5000)', borderColor: THEME.emerald,
    items: [
      { lead: 'RESTful Endpoint Suite: ', body: 'Exposes modular routes for authentication, scans, and administrative analytics.' },
      { lead: 'Stateless JWT Security: ', body: 'Flask-JWT-Extended verifies HMAC-SHA256 tokens and enforces role-based access.' },
      { lead: 'Image Transformation: ', body: 'Pillow converts uploads to RGB, enforces 224x224 dimensions, and normalizes arrays.' },
      { lead: 'Secure File Storage: ', body: 'secure_filename() sanitizes uploads, capped at a 5MB payload limit.' },
      { lead: 'Protocol Splitting Engine: ', body: 'Parses database treatment text into structured, numbered JSON checklists.' }
    ]
  });

  createCard(s5, {
    x: 8.78, y: tY5, w: tW5, h: tH5,
    title: 'Tier 3: Persistence & ML Core', subtitle: 'MS SQL Server & TensorFlow Keras', borderColor: THEME.blue,
    items: [
      { lead: 'Microsoft SQL Server 2019: ', body: 'Relational database engine connected via ODBC Driver 17 Windows Authentication.' },
      { lead: 'SQLAlchemy ORM: ', body: 'Safeguards against SQL injection via parameterized entity mapping (Users, ScanHistory).' },
      { lead: 'TensorFlow / Keras Engine: ', body: 'Executes acne_classifier_ultimate.h5 neural graph inference in ~185ms.' },
      { lead: 'Relational Treatment Catalog: ', body: 'dbo.Treatment_Plans dynamically informs care steps based on predicted label.' },
      { lead: 'System Audit Trails: ', body: 'Persists model confidence scores and timestamps for administrative telemetry.' }
    ]
  });

  // Flow Diagram Box
  s5.addShape(pptx.ShapeType.roundRect, {
    x: 0.8, y: 5.2, w: 11.733, h: 1.55,
    fill: { color: THEME.cardBg }, line: { color: THEME.cardBorder, width: 1.5 }, rectRadius: 0.08
  });

  s5.addText('END-TO-END DATA EXECUTION PIPELINE', {
    x: 1.0, y: 5.3, w: 11.333, h: 0.28,
    fontFace: THEME.font, fontSize: 12, bold: true, color: THEME.cyan
  });

  const pipeSteps = [
    { n: 'Step 1: Capture', t: 'User captures/crops 1:1 square locally' },
    { n: 'Step 2: Dispatch', t: 'Multi-part POST /api/scans with JWT token' },
    { n: 'Step 3: Normalize', t: 'Server resizes 224x224 RGB to [-1.0, 1.0]' },
    { n: 'Step 4: Inference', t: 'MobileNetV2 outputs 8-class softmax vector' },
    { n: 'Step 5: Protocol', t: 'Queries MS SQL Server; splits text into OTC routine' }
  ];

  const pipeRuns = [];
  pipeSteps.forEach((st, idx) => {
    pipeRuns.push({ text: `[${st.n}] `, options: { bold: true, fontSize: 10.5, color: THEME.emerald } });
    pipeRuns.push({ text: `${st.t}${idx < pipeSteps.length - 1 ? '  ➔  ' : ''}`, options: { fontSize: 10, color: THEME.textBody } });
  });

  s5.addText(pipeRuns, {
    x: 1.0, y: 5.65, w: 11.333, h: 0.95,
    fontFace: THEME.font, valign: 'top', lineSpacingMultiple: 1.15
  });

  addSlideFooter(s5, 5);

  // =========================================================================
  // SLIDE 6: DEEP LEARNING PIPELINE
  // =========================================================================
  const s6 = pptx.addSlide();
  s6.background = { color: THEME.bg };
  addSlideHeader(s6, 'Deep Learning Pipeline', 'MobileNetV2 Transfer Learning Architecture', 'Dermatological feature extraction using Depthwise Separable Convolutions for edge efficiency.');

  createCard(s6, {
    x: 0.8, y: 1.65, w: 6.0, h: 5.15,
    title: 'Architecture & Model Strategy', subtitle: 'Transfer Learning on Dermatological Data', borderColor: THEME.teal,
    items: [
      { lead: 'Why MobileNetV2 over Baselines? ', body: 'Traditional ML (Random Forest/SVM) relies on manual SIFT/color features that fail across diverse skin tones. Heavy CNNs (VGG-16, ResNet-50) require 40M–138M parameters, causing high latency.' },
      { lead: 'Depthwise Separable Convolutions: ', body: 'Splits standard convolution into depthwise spatial filtering and pointwise 1x1 channel pooling, reducing computational cost by 8–9x while preserving accuracy.' },
      { lead: 'Transfer Learning Mechanism: ', body: 'Base model initialized with pre-trained ImageNet weights (general edge and texture detectors). Unfrozen top inverted residual blocks fine-tuned for dermatological pathology.' },
      { lead: 'Specialized Classification Head: ', body: 'Custom layers added on top: GlobalAveragePooling2D ➔ Dense(256, ReLU, L2 kernel regularization) ➔ Dropout(0.3) ➔ Dense(8, Softmax).' },
      { lead: 'Input & Output Dimensions: ', body: 'Input: (1, 224, 224, 3) normalized RGB array in range [-1.0, 1.0]. Output: 8-dimensional probability vector mapped via argmax to clinical condition labels.' }
    ]
  });

  const sizeChartPath = path.join(assetDir, 'model_size_comparison_dark.png');
  if (fs.existsSync(sizeChartPath)) {
    s6.addImage({ path: sizeChartPath, x: 7.05, y: 1.65, w: 5.48, h: 2.7 });
  }

  createCard(s6, {
    x: 7.05, y: 4.5, w: 5.48, h: 2.3,
    title: 'Training Specifications & Efficiency', subtitle: 'Optimized on NVIDIA Tesla T4 GPU', borderColor: THEME.emerald,
    items: [
      { lead: 'Dataset: ', body: '~720 balanced clinical images across 8 dermatological classes.' },
      { lead: 'Dataset Split: ', body: '70% Training (~504), 15% Validation (~108), 15% Testing (~108).' },
      { lead: 'Data Augmentation: ', body: 'Random rotation (±15°), horizontal flip, zoom, brightness shifts.' },
      { lead: 'Optimization: ', body: 'Adam Optimizer (lr=1e-4), Categorical Cross-Entropy, 35 epochs.' },
      { lead: 'Footprint: ', body: 'Model file: acne_classifier_ultimate.h5 is only 28.1 MB in size.' }
    ]
  });

  addSlideFooter(s6, 6);

  // =========================================================================
  // SLIDE 7: 8 DETECTABLE CLASSES
  // =========================================================================
  const s7 = pptx.addSlide();
  s7.background = { color: THEME.bg };
  addSlideHeader(s7, 'Dermatological Taxonomy', 'The 8 Detectable Dermatological Classes', 'Comprehensive classification spanning mild comedones to severe inflammatory dermatoses.');

  const cW7 = 2.78, cH7 = 2.45;
  const row1Y = 1.65, row2Y = 4.35;
  const classesData = [
    { title: '0. Closed-Comedo', sev: 'Mild', col: THEME.emerald, desc: 'Whiteheads trapped under thin epidermal layer.', rx: '0.5%–2% Salicylic Acid BHA exfoliation & oil-free hydration.' },
    { title: '1. Acne Cystic', sev: 'Severe', col: THEME.rose, desc: 'Deep, painful, inflammatory dermal nodules with high scarring risk.', rx: 'URGENT CLINICAL REFERRAL FLAG. Soothing barrier care only.' },
    { title: '2. Open-Comedo', sev: 'Mild', col: THEME.emerald, desc: 'Blackheads with oxidized melanin and sebum plugs.', rx: 'BHA exfoliating cleansers and zinc/clay clarifying masks.' },
    { title: '3. Acne Pustular', sev: 'Moderate', col: THEME.amber, desc: 'Inflammatory lesions filled with visible purulent exudate.', rx: 'Topical Benzoyl Peroxide (2.5%–5%) & non-abrasive wash.' },
    { title: '4. Hidradenitis Supp.', sev: 'Severe', col: THEME.rose, desc: 'Chronic follicular occlusive disease forming deep sinus tracts.', rx: 'FORMAL DERMATOLOGICAL EVALUATION & clinical staging required.' },
    { title: '5. Perioral Derm.', sev: 'Moderate', col: THEME.amber, desc: 'Erythematous papules clustered around the mouth and nasolabial folds.', rx: 'Barrier repair; strict avoidance of fluoridated toothpaste & steroids.' },
    { title: '6. Pigmentation', sev: 'Mild-Mod', col: THEME.blue, desc: 'Post-Inflammatory Hyperpigmentation (PIH) from excess melanin.', rx: 'Broad-spectrum SPF 50+, Vitamin C, Niacinamide & Azelaic Acid.' },
    { title: '7. Rosacea', sev: 'Moderate', col: THEME.amber, desc: 'Facial vascular flushing, redness, and prominent telangiectasia.', rx: 'Gentle ceramide moisturizers; avoid harsh scrubs, spicy food, & heat.' }
  ];

  classesData.forEach((cd, idx) => {
    const rx = idx % 4;
    const ry = idx < 4 ? row1Y : row2Y;
    createCard(s7, {
      x: xs3[rx], y: ry, w: cW7, h: cH7,
      title: cd.title, subtitle: `Severity: ${cd.sev}`, borderColor: cd.col,
      items: [
        { lead: 'Manifestation: ', body: cd.desc, leadColor: THEME.textTitle, bodyColor: THEME.textBody },
        { lead: 'OTC Protocol: ', body: cd.rx, leadColor: cd.col, bodyColor: THEME.textBody }
      ]
    });
  });

  addSlideFooter(s7, 7);

  // =========================================================================
  // SLIDE 8: MODEL EVALUATION & BENCHMARKS
  // =========================================================================
  const s8 = pptx.addSlide();
  s8.background = { color: THEME.bg };
  addSlideHeader(s8, 'Model Evaluation & Benchmarks', 'Empirical Classification Performance', 'Rigorous evaluation demonstrates 94.2% accuracy and strong generalization across all 8 classes.');

  const cmDarkPath = path.join(assetDir, 'confusion_matrix_dark.png');
  if (fs.existsSync(cmDarkPath)) {
    s8.addImage({ path: cmDarkPath, x: 0.8, y: 1.65, w: 5.6, h: 4.55 });
  }

  const modelCompPath = path.join(assetDir, 'model_comparison_dark.png');
  if (fs.existsSync(modelCompPath)) {
    s8.addImage({ path: modelCompPath, x: 6.6, y: 1.65, w: 5.93, h: 3.0 });
  }

  // 4 Stat Cards
  const mW8 = 1.36, mH8 = 1.65, mY8 = 4.8;
  const mXs8 = [6.6, 8.12, 9.64, 11.16];
  const metricsData = [
    { val: '94.2%', lbl: 'Accuracy', sub: 'Overall accuracy across 8 classes', c: THEME.emerald },
    { val: '92.4%', lbl: 'Precision', sub: 'Low false-positive rate across conditions', c: THEME.cyan },
    { val: '93.1%', lbl: 'Recall', sub: 'High sensitivity (100% on cystic)', c: THEME.blue },
    { val: '92.7%', lbl: 'F1-Score', sub: 'Balanced harmonic mean score', c: THEME.amber }
  ];

  metricsData.forEach((m, idx) => {
    s8.addShape(pptx.ShapeType.roundRect, {
      x: mXs8[idx], y: mY8, w: mW8, h: mH8,
      fill: { color: THEME.cardBg }, line: { color: m.c, width: 1.5 }, rectRadius: 0.08
    });

    s8.addText(m.val, {
      x: mXs8[idx], y: mY8 + 0.12, w: mW8, h: 0.45,
      fontFace: THEME.font, fontSize: 19, bold: true, color: m.c, align: 'center'
    });

    s8.addText(m.lbl, {
      x: mXs8[idx], y: mY8 + 0.58, w: mW8, h: 0.28,
      fontFace: THEME.font, fontSize: 10.5, bold: true, color: THEME.textTitle, align: 'center'
    });

    s8.addText(m.sub, {
      x: mXs8[idx] + 0.06, y: mY8 + 0.88, w: mW8 - 0.12, h: 0.65,
      fontFace: THEME.font, fontSize: 8.5, color: THEME.textSubtitle, align: 'center'
    });
  });

  s8.addText('Key Clinical Validation: 100% recall achieved on Acne Cystic (14/14) and Hidradenitis Suppurativa (14/14), eliminating dangerous false negatives for severe conditions.', {
    x: 0.8, y: 6.35, w: 11.733, h: 0.35,
    fontFace: THEME.font, fontSize: 10.5, bold: true, color: THEME.emeraldLight
  });

  addSlideFooter(s8, 8);

  // =========================================================================
  // SLIDE 9: PATIENT USER EXPERIENCE & DESIGN PHILOSOPHY
  // =========================================================================
  const s9 = pptx.addSlide();
  s9.background = { color: THEME.bg };
  addSlideHeader(s9, 'UI/UX Engineering', 'Modern Patient Experience & Design Philosophy', 'Anxiety-free, accessible design tailored specifically for patient mental well-being.');

  const colW9 = 3.75, colH9 = 5.15, yPos9 = 1.65;
  createCard(s9, {
    x: 0.8, y: yPos9, w: colW9, h: colH9,
    title: '1. Visual Design System', subtitle: 'Medical-Grade Aesthetic', borderColor: THEME.teal,
    items: [
      { lead: 'Plus Jakarta Sans: ', body: 'Crisp, modern geometric typography offering excellent legibility across mobile and desktop displays.' },
      { lead: 'Clinical Palette: ', body: 'Deep Clinical Teal and Fresh Emerald inspire medical authority, calm, and healing.' },
      { lead: 'Glassmorphic Navigation: ', body: 'Frosted top navigation bar (cura-glass-nav) creates visual depth and intuitive wayfinding.' },
      { lead: 'Dark & Light Mode: ', body: 'Persistent theme toggle stored in localStorage, enabling comfortable viewing during evening skincare checks.' },
      { lead: 'Accessible WCAG AA: ', body: 'High contrast color ratios and accessible keyboard focus outlines across all Radix components.' }
    ]
  });

  createCard(s9, {
    x: 4.79, y: yPos9, w: colW9, h: colH9,
    title: '2. Patient Psychology Decisions', subtitle: 'Eliminating Patient Anxiety', borderColor: THEME.amber,
    items: [
      { lead: 'Removing Confidence Scores: ', body: 'User testing revealed displaying percentages (e.g., 78%) caused acute patient doubt and confusion. Probabilities are strictly restricted to admin audit logs.' },
      { lead: 'Everyday Language: ', body: 'Replaced intimidating clinical jargon like "Dossier" with accessible, everyday terminology ("Skin Health Report").' },
      { lead: 'Zero Technical Leakage: ', body: 'Completely removed ML terms like MobileNetV2, Tensor, and 224x224 from patient-facing surfaces.' },
      { lead: 'Calibrated Lesion Viewer: ', body: 'Includes 1.5x zoom toggle and bounding box highlight to visually confirm the inspected dermal region.' }
    ]
  });

  createCard(s9, {
    x: 8.78, y: yPos9, w: colW9, h: colH9,
    title: '3. Interactive Features', subtitle: 'Smooth, Engaging Workflow', borderColor: THEME.blue,
    items: [
      { lead: 'Client-Side Cropping Modal: ', body: 'Interactive pan-and-zoom modal powered by react-easy-crop isolates lesions in a clean 1:1 square.' },
      { lead: 'Biometric Scanning HUD: ', body: 'Laser scanner animation (/processing) visually reassures users while the backend executes neural inference.' },
      { lead: 'Dynamic Regimen Checklist: ', body: 'Interactive completion checkmarks allow patients to track daily skincare step progress in real time.' },
      { lead: 'One-Click Report Printing: ', body: 'Native window.print() CSS styles format the report cleanly for standard physical A4 paper.' }
    ]
  });

  addSlideFooter(s9, 9);

  // =========================================================================
  // SLIDE 10: DYNAMIC TREATMENT REGIMENS
  // =========================================================================
  const s10 = pptx.addSlide();
  s10.background = { color: THEME.bg };
  addSlideHeader(s10, 'Clinical Protocols', 'Dynamic Treatment Regimens & Safety Guardrails', 'Relational database-driven OTC care plans backed by strict clinical governance.');

  createCard(s10, {
    x: 0.8, y: 1.65, w: colW4, h: colH4,
    title: 'Dynamic Database-Driven Protocols', subtitle: 'Stored in MS SQL Server (dbo.Treatment_Plans)', borderColor: THEME.teal,
    items: [
      { lead: 'Zero-Downtime Updates: ', body: 'Treatment protocols are stored as relational records in MS SQL Server, completely eliminating hardcoded Python dictionaries.', leadColor: THEME.cyan },
      { lead: 'Instant Catalog Maintenance: ', body: 'Clinical staff and administrators can update OTC steps via the Admin Portal without rebuilding or restarting the backend server.', leadColor: THEME.cyan },
      { lead: 'Automated Step Parsing: ', body: 'Raw period-delimited treatment descriptions are dynamically split into structured, numbered JSON arrays (Step 1, Step 2, Step 3).', leadColor: THEME.cyan },
      { lead: 'Safe Fallback Architecture: ', body: 'If an unrecognized condition is encountered, the system automatically falls back to a certified gentle barrier-repair routine.', leadColor: THEME.cyan },
      { lead: 'Interactive Patient Tracking: ', body: 'Patients can mark daily steps as completed, fostering habit adherence and accountability.', leadColor: THEME.cyan }
    ]
  });

  createCard(s10, {
    x: 6.83, y: 1.65, w: colW4, h: colH4,
    title: 'Clinical Safety & Governance Guardrails', subtitle: 'Protection against self-medication harm', borderColor: THEME.rose,
    items: [
      { lead: 'Triage, Not Primary Diagnosis: ', body: 'Cura is explicitly engineered as an educational triage tool. It never claims the legal status of an in-person clinical diagnosis.', leadColor: THEME.rose },
      { lead: 'Prohibition of Prescription Drugs: ', body: 'Strict adherence to non-prescription OTC items only. System never suggests oral antibiotics, oral retinoids, or steroids.', leadColor: THEME.rose },
      { lead: 'Mandatory Dermatologist Flags: ', body: 'Cases classified as Acne Cystic or Hidradenitis Suppurativa display prominent red clinical referral banners.', leadColor: THEME.rose },
      { lead: '4–6 Week Escalation Protocol: ', body: 'Reports clearly state that lesions failing to improve after 4–6 weeks of OTC care require certified clinical evaluation.', leadColor: THEME.rose },
      { lead: 'Behavioral Contraindications: ', body: 'Reports explicitly caution patients against dangerous habits (picking, popping, harsh abrasive scrubs).', leadColor: THEME.rose }
    ]
  });

  addSlideFooter(s10, 10);

  // =========================================================================
  // SLIDE 11: ADMINISTRATIVE GOVERNANCE
  // =========================================================================
  const s11 = pptx.addSlide();
  s11.background = { color: THEME.bg };
  addSlideHeader(s11, 'System Governance', 'Administrative Telemetry & Management Suite', 'Comprehensive control suite for clinical auditing, user registry, and system safety.');

  createCard(s11, {
    x: xCol1, y: yRow1, w: cardW2, h: cardH2,
    title: '1. Live System Telemetry', subtitle: 'Real-Time Operational Monitoring', borderColor: THEME.teal,
    items: [
      { lead: 'Patient Registry Counter: ', body: 'Tracks total registered accounts dynamically from MS SQL Server.' },
      { lead: 'Daily Triage Throughput: ', body: 'Real-time count of scans processed today starting from 00:00 UTC.' },
      { lead: 'Low-Confidence Review Flag: ', body: 'Automatically flags scans falling below the 75% confidence threshold for manual audit.' },
      { lead: 'Model Health Status: ', body: 'Monitors live TensorFlow memory binding (Active vs. Degraded status).' }
    ]
  });

  createCard(s11, {
    x: xCol2, y: yRow1, w: cardW2, h: cardH2,
    title: '2. 30-Day Condition Analytics', subtitle: 'Epidemiological Prevalence Tracking', borderColor: THEME.blue,
    items: [
      { lead: 'Prevalence Distribution: ', body: 'Visual bar and breakdown charts tracking scan frequencies across all 8 classes.' },
      { lead: 'Temporal Windowing: ', body: 'Supports dynamic querying over 7, 30, or 90 days via SQL aggregation.' },
      { lead: 'Outbreak Detection: ', body: 'Identifies unusual surges in inflammatory conditions within user cohorts.' },
      { lead: 'Data Exportability: ', body: 'Enables exporting aggregated statistics for academic research and auditing.' }
    ]
  });

  createCard(s11, {
    x: xCol1, y: yRow2, w: cardW2, h: cardH2,
    title: '3. User Registry & Access Control', subtitle: 'Role-Based Security (@admin_required)', borderColor: THEME.emerald,
    items: [
      { lead: 'Role-Based Route Guards: ', body: 'All administrative endpoints protected by cryptographic JWT identity verification.' },
      { lead: 'Patient Activity Audit: ', body: 'Audits user registration dates, scan frequencies, and historical activity.' },
      { lead: 'Self-Deletion Protection: ', body: 'Prevents administrators from accidentally deleting their own credentials.' },
      { lead: 'Account Management: ', body: 'Administrative ability to remove inactive or abusive user profiles safely.' }
    ]
  });

  createCard(s11, {
    x: xCol2, y: yRow2, w: cardW2, h: cardH2,
    title: '4. Protocol Catalog CRUD & Backups', subtitle: 'Zero-Downtime Clinical Maintenance', borderColor: THEME.amber,
    items: [
      { lead: 'Full Treatment CRUD: ', body: 'Interactive UI to Create, Read, Update, and Delete records in dbo.Treatment_Plans.' },
      { lead: 'Severity Calibration: ', body: 'Allows clinicians to reclassify severity indicators (Mild, Moderate, Severe).' },
      { lead: 'One-Click JSON Backups: ', body: 'Automated endpoint (/api/admin/backup) exports entire database tables to timestamped JSON.' },
      { lead: 'System Configuration: ', body: 'Toggle user registrations on/off and calibrate global confidence thresholds in real time.' }
    ]
  });

  addSlideFooter(s11, 11);

  // =========================================================================
  // SLIDE 12: TECH STACK DEEP DIVE
  // =========================================================================
  const s12 = pptx.addSlide();
  s12.background = { color: THEME.bg };
  addSlideHeader(s12, 'Implementation Specification', 'Technology Stack & Architecture Matrix', 'Production-grade open source technologies selected for robustness, speed, and maintainability.');

  const stW12 = 11.733, stH12 = 1.18;
  const stYs12 = [1.65, 2.95, 4.25, 5.55];
  const stacks12 = [
    { title: 'Frontend Presentation Tier', tech: 'React 18.3.1  •  TypeScript 5.5  •  Vite 5.4  •  Tailwind CSS 3.4  •  Radix UI  •  TanStack Query v5', col: THEME.teal, desc: 'Client-side SPA architecture utilizing Vite for fast bundling, strict TypeScript interface contracts, HTML5 Canvas image cropping, and accessible Radix UI primitives.' },
    { title: 'Backend Application Tier', tech: 'Python 3.10+  •  Flask 3.0  •  Flask-JWT-Extended  •  Flask-CORS  •  Werkzeug  •  Pillow  •  NumPy', col: THEME.blue, desc: 'REST microservices handling multipart uploads, stateless JWT authentication, Pillow 224x224 RGB image normalization, and dynamic clinical protocol text parsing.' },
    { title: 'Database Persistence Tier', tech: 'Microsoft SQL Server 2019 / Express  •  SQLAlchemy ORM  •  pyodbc  •  ODBC Driver 17', col: THEME.emerald, desc: 'Enterprise relational database (acne_fyp_db on HAMDAN-VICTUS\\SQLEXPRESS) with Windows Authentication, fully parameterized queries preventing SQL injection.' },
    { title: 'Machine Learning & Hardware', tech: 'TensorFlow / Keras 2.15  •  MobileNetV2 (acne_classifier_ultimate.h5)  •  NVIDIA Tesla T4  •  RTX 3050', col: THEME.amber, desc: 'Fine-tuned MobileNetV2 with Depthwise Separable Convolutions trained on Google Colab Tesla T4 GPU; local inference running in ~185ms with a 28.1MB footprint.' }
  ];

  stacks12.forEach((st, idx) => {
    createCard(s12, {
      x: 0.8, y: stYs12[idx], w: stW12, h: stH12,
      title: st.title, subtitle: st.tech, borderColor: st.col,
      items: [{ lead: 'Architecture Role: ', body: st.desc, leadColor: THEME.cyan, bodyColor: THEME.textBody }]
    });
  });

  addSlideFooter(s12, 12);

  // =========================================================================
  // SLIDE 13: QUALITY ASSURANCE & TESTING
  // =========================================================================
  const s13 = pptx.addSlide();
  s13.background = { color: THEME.bg };
  addSlideHeader(s13, 'Quality Assurance', 'System Verification & Performance Benchmark', '100% test pass rate across 32 test cases and sub-300ms roundtrip response time SLA.');

  const latDarkPath = path.join(assetDir, 'latency_breakdown_dark.png');
  if (fs.existsSync(latDarkPath)) {
    s13.addImage({ path: latDarkPath, x: 0.8, y: 1.65, w: 5.6, h: 4.55 });
  }

  createCard(s13, {
    x: 6.6, y: 1.65, w: 5.93, h: 4.55,
    title: 'Testing Methodology & Verification', subtitle: 'Full Coverage Across Architecture', borderColor: THEME.teal,
    items: [
      { symbol: '✔ ', lead: 'Unit Testing (UT-01 to UT-09): ', body: '100% Pass rate validating user registration, password hashing, JWT creation, canvas Blob generation, Pillow normalization, and treatment fallbacks.', leadColor: THEME.cyan },
      { symbol: '✔ ', lead: 'Integration Testing (IT-01 to IT-04): ', body: 'Validated end-to-end multi-part form submissions between React and Flask, SQLAlchemy relational queries to MS SQL Server, and admin CRUD updates.', leadColor: THEME.cyan },
      { symbol: '✔ ', lead: 'System & End-to-End Testing: ', body: 'Full user journeys verified: Registration ➔ Camera capture ➔ 1:1 Lesion crop ➔ Neural triage ➔ Printable report ➔ Journal persistence.', leadColor: THEME.cyan },
      { symbol: '✔ ', lead: 'Performance Benchmark (~274 ms SLA): ', body: 'Average roundtrip response time of 274 ms (Canvas: 14ms, Upload: 45ms, ML Inference: 185ms, DB Query: 18ms, Render: 12ms), well below the 1000ms SLA.', leadColor: THEME.cyan },
      { symbol: '✔ ', lead: 'Security & Vulnerability Testing: ', body: 'Parameterized queries eliminate SQL injection vectors. Salted one-way password hashing protects credentials. 5MB upload cap prevents DoS.', leadColor: THEME.cyan }
    ]
  });

  s13.addText('Total Test Suite: 32 Formal Test Cases Executed  |  Passed: 32 (100%)  |  Zero Open Defects  |  Production Readiness Confirmed', {
    x: 0.8, y: 6.35, w: 11.733, h: 0.35,
    fontFace: THEME.font, fontSize: 11, bold: true, color: THEME.emeraldLight
  });

  addSlideFooter(s13, 13);

  // =========================================================================
  // SLIDE 14: CLINICAL IMPACT & GOVERNANCE
  // =========================================================================
  const s14 = pptx.addSlide();
  s14.background = { color: THEME.bg };
  addSlideHeader(s14, 'Clinical Governance', 'Clinical Impact, Ethics & Academic Readiness', 'Delivering accessible first-line triage while adhering to strict ethical AI standards.');

  createCard(s14, {
    x: 0.8, y: yPos9, w: colW9, h: colH9,
    title: '1. Clinical & Social Impact', subtitle: 'Real-World Healthcare Value', borderColor: THEME.teal,
    items: [
      { lead: 'Bridging Specialist Gaps: ', body: 'Provides instant, zero-cost triage access to underserved populations facing multi-week specialist wait times.' },
      { lead: 'Early Scarring Prevention: ', body: 'Immediate detection of cystic lesions prevents patients from delaying care until atrophic scarring occurs.' },
      { lead: 'Structured Self-Care: ', body: 'Educates users on proven non-prescription routines, eliminating harmful trial-and-error cosmetic spending.' },
      { lead: 'Reducing Clinic Bottlenecks: ', body: 'Empowers patients with mild comedonal acne to self-manage, freeing up dermatologists for complex cases.' }
    ]
  });

  createCard(s14, {
    x: 4.79, y: yPos9, w: colW9, h: colH9,
    title: '2. Ethical AI & Data Privacy', subtitle: 'Demographic Inclusivity & Privacy', borderColor: THEME.emerald,
    items: [
      { lead: 'Fitzpatrick Phototype Inclusivity: ', body: 'Model trained and validated across diverse skin complexions to prevent diagnostic disparity on darker skin tones.' },
      { lead: 'Client-Side Privacy Preservation: ', body: 'Only cropped lesion squares are uploaded. Full facial biometrics are never retained on the server.' },
      { lead: 'Data Encryption & Vaulting: ', body: 'User credentials securely hashed; scan records strictly isolated by cryptographic JWT user ID tokens.' },
      { lead: 'Algorithmic Transparency: ', body: 'Comprehensive audit trails log predictions and confidence metrics for clinical governance.' }
    ]
  });

  createCard(s14, {
    x: 8.78, y: yPos9, w: colW9, h: colH9,
    title: '3. Academic Defense Readiness', subtitle: 'COMSATS BSCS Guidelines Compliance', borderColor: THEME.blue,
    items: [
      { lead: 'Full Documentation Alignment: ', body: 'Complete population of Chapter 1 (Implementation) and Chapter 2 (Testing & Evaluation) following official rubrics.' },
      { lead: 'Robust Production Codebase: ', body: 'Fully functional React 18, Flask, and MS SQL Server implementation on Git branch HamdanGUI with 0 build errors.' },
      { lead: 'Empirical Rigor: ', body: 'Backed by confusion matrices, latency benchmarks, comparative baselines, and formal UAT feedback.' },
      { lead: 'Turnitin Compliance: ', body: 'Verified original academic documentation compliant with institutional HEC similarity guidelines.' }
    ]
  });

  addSlideFooter(s14, 14);

  // =========================================================================
  // SLIDE 15: FUTURE ROADMAP & SCALING
  // =========================================================================
  const s15 = pptx.addSlide();
  s15.background = { color: THEME.bg };
  addSlideHeader(s15, 'Future Work', 'Future Roadmap & Strategic Scaling Horizons', 'Advancing from an intelligent triage assistant to a comprehensive digital dermatology ecosystem.');

  const rW15 = 2.78, rH15 = 4.8, rY15 = 1.65;
  const roadmapData = [
    { title: 'Phase 1: Segmentation', sub: 'Pixel-Level Multi-Lesion AI', col: THEME.teal, items: [
      { lead: 'YOLOv8-Seg / U-Net: ', body: 'Upgrade from single-crop classification to pixel-level semantic segmentation masks.' },
      { lead: 'Multi-Condition Detection: ', body: 'Simultaneously identify and count comedones, pustules, and pigmentation on a single face.' },
      { lead: 'Lesion Density Heatmaps: ', body: 'Generate graphical severity heatmaps showing lesion distribution across facial zones.' }
    ]},
    { title: 'Phase 2: Tele-Dermatology', sub: 'Direct Referral Pathways', col: THEME.blue, items: [
      { lead: 'Certified Clinician Connect: ', body: 'One-click telehealth consultation booking for cases flagged as cystic or severe.' },
      { lead: 'Automated Clinical PDF Export: ', body: 'Securely compiles longitudinal scan records into standardized physician intake summaries.' },
      { lead: 'Dermatologist Feedback Loop: ', body: 'Enables verified dermatologists to validate or correct AI classifications in real time.' }
    ]},
    { title: 'Phase 3: Native Mobile App', sub: 'Offline Edge Inference', col: THEME.emerald, items: [
      { lead: 'React Native / Flutter Client: ', body: 'Native mobile experience with zero web browser latency.' },
      { lead: 'TensorFlow Lite & CoreML: ', body: 'Quantize MobileNetV2 into TFLite / CoreML for 100% offline on-device inference.' },
      { lead: 'Zero Cloud Dependency: ', body: 'Ensures full functionality in remote areas without cellular data connectivity.' }
    ]},
    { title: 'Phase 4: Pharmacy Catalog', sub: 'Smart Product Compatibility', col: THEME.amber, items: [
      { lead: 'Regional Pharmacy APIs: ', body: 'Connect with regional pharmacies to recommend affordable, locally stocked OTC brands.' },
      { lead: 'Ingredient Compatibility: ', body: 'Barcode scanner feature enabling patients to scan cosmetics and check for pore-clogging comedogenicity.' },
      { lead: 'Personalized Barrier Scoring: ', body: 'Track epidermal recovery over time to suggest gradual active ingredient introduction.' }
    ]}
  ];

  roadmapData.forEach((r, idx) => {
    createCard(s15, {
      x: xs3[idx], y: rY15, w: rW15, h: rH15,
      title: r.title, subtitle: r.sub, borderColor: r.col,
      items: r.items
    });
  });

  addSlideFooter(s15, 15);

  // =========================================================================
  // SLIDE 16: CONCLUSION & DEFENSE Q&A
  // =========================================================================
  const s16 = pptx.addSlide();
  s16.background = { color: THEME.bg };
  addSlideHeader(s16, 'Project Defense', 'CURA: Transforming Dermatological Care', 'A fully functional, production-ready AI healthcare system ready for deployment and evaluation.');

  createCard(s16, {
    x: 0.8, y: yPos9, w: colW9, h: colH9,
    title: 'Key Technical Achievements', subtitle: 'Verified Engineering Milestones', borderColor: THEME.cyan,
    items: [
      { symbol: '✔ ', lead: 'High-Accuracy Deep CNN: ', body: '94.2% diagnostic accuracy achieved across 8 skin classes via fine-tuned MobileNetV2 with 100% recall on severe cystic acne.', leadColor: THEME.cyan },
      { symbol: '✔ ', lead: 'Decoupled Full-Stack Architecture: ', body: 'Seamless three-tier architecture uniting React 18, TypeScript, Flask, and MS SQL Server.', leadColor: THEME.cyan },
      { symbol: '✔ ', lead: 'Sub-300ms End-to-End SLA: ', body: '274ms roundtrip execution enabled by client-side Canvas cropping and lightweight 28.1MB neural model.', leadColor: THEME.cyan },
      { symbol: '✔ ', lead: 'Patient-Centric Psychology: ', body: 'Anxiety-free user experience eliminating confidence-score doubt and intimidating jargon.', leadColor: THEME.cyan },
      { symbol: '✔ ', lead: 'Comprehensive Governance: ', body: 'Live telemetry, 30-day analytics, user auditing, and automated database backups.', leadColor: THEME.cyan }
    ]
  });

  // Card 2: Acknowledgments (manual text styling)
  s16.addShape(pptx.ShapeType.roundRect, {
    x: 4.79, y: yPos9, w: colW9, h: colH9,
    fill: { color: THEME.cardBg }, line: { color: THEME.emerald, width: 1.5 }, rectRadius: 0.08
  });

  s16.addText('Acknowledgments & Gratitude', {
    x: 5.01, y: yPos9 + 0.18, w: colW9 - 0.44, h: 0.32,
    fontFace: THEME.font, fontSize: 15, bold: true, color: THEME.textTitle
  });

  s16.addText('Mentorship & Academic Guidance', {
    x: 5.01, y: yPos9 + 0.48, w: colW9 - 0.44, h: 0.24,
    fontFace: THEME.font, fontSize: 11, color: THEME.textSubtitle
  });

  s16.addText([
    { text: 'Sincere Gratitude to Our Project Supervisor:\n', options: { bold: true, fontSize: 11.5, color: THEME.textTitle } },
    { text: 'Engr. Najeeb Ullah Khan\n', options: { bold: true, fontSize: 14, color: THEME.emeraldLight } },
    { text: 'For unwavering technical guidance, mentorship, and clinical architectural insights throughout the development of Cura.\n\n', options: { fontSize: 11, color: THEME.textBody } },
    { text: 'Institutional Acknowledgments:\n', options: { bold: true, fontSize: 11.5, color: THEME.textTitle } },
    { text: 'Department of Computer Science\nCOMSATS University Islamabad, Vehari Campus\n', options: { bold: true, fontSize: 12, color: THEME.cyan } },
    { text: 'For providing the computing resources, lab environment, and academic framework making this project possible.', options: { fontSize: 11, color: THEME.textBody } }
  ], {
    x: 5.01, y: yPos9 + 0.78, w: colW9 - 0.44, h: colH9 - 0.95,
    fontFace: THEME.font, valign: 'top', lineSpacingMultiple: 1.15
  });

  // Card 3: Live Demonstration & Q&A
  s16.addShape(pptx.ShapeType.roundRect, {
    x: 8.78, y: yPos9, w: colW9, h: colH9,
    fill: { color: THEME.cardBg }, line: { color: THEME.blue, width: 1.5 }, rectRadius: 0.08
  });

  s16.addText('Live Demonstration & Q&A', {
    x: 9.0, y: yPos9 + 0.18, w: colW9 - 0.44, h: 0.32,
    fontFace: THEME.font, fontSize: 15, bold: true, color: THEME.textTitle
  });

  s16.addText('Evaluation Committee Discussion', {
    x: 9.0, y: yPos9 + 0.48, w: colW9 - 0.44, h: 0.24,
    fontFace: THEME.font, fontSize: 11, color: THEME.blue
  });

  s16.addText([
    { text: 'The Cura system is fully deployed, operational, and prepared for live evaluation.\n\n', options: { bold: true, fontSize: 11.5, color: THEME.textTitle } },
    { text: 'Live Walkthrough Scope:\n', options: { bold: true, fontSize: 11.5, color: THEME.cyan } },
    { text: '1. Real-time patient image capture & 1:1 canvas crop\n', options: { fontSize: 11, color: THEME.textBody } },
    { text: '2. Biometric laser HUD & neural inference execution\n', options: { fontSize: 11, color: THEME.textBody } },
    { text: '3. Skin Health Report with dynamic SQL OTC regimen\n', options: { fontSize: 11, color: THEME.textBody } },
    { text: '4. Administrative telemetry, 30-day analytics, & backup\n\n', options: { fontSize: 11, color: THEME.textBody } },
    { text: 'THANK YOU!\nWe welcome questions from the evaluation committee.', options: { bold: true, fontSize: 13, color: THEME.emeraldLight, align: 'center' } }
  ], {
    x: 9.0, y: yPos9 + 0.78, w: colW9 - 0.44, h: colH9 - 0.95,
    fontFace: THEME.font, valign: 'top', lineSpacingMultiple: 1.15
  });

  addSlideFooter(s16, 16);

  // =========================================================================
  // WRITE FILE
  // =========================================================================
  const outputPath = path.resolve(__dirname, '../CURA_FYP_PptxGenJS_Presentation.pptx');
  await pptx.writeFile({ fileName: outputPath });
  console.log(`PptxGenJS Presentation built successfully at: ${outputPath}`);
}

buildPresentation().catch(err => {
  console.error('Error generating presentation with PptxGenJS:', err);
  process.exit(1);
});
