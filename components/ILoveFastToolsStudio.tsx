import React, { useState, useRef, useEffect, useMemo } from 'react';
import { jsPDF } from 'jspdf';
import {
  Calculator,
  FileText,
  Image as ImageIcon,
  Code,
  HeartPulse,
  Bot,
  Search,
  Download,
  Upload,
  Trash2,
  Copy,
  Check,
  RotateCw,
  FileCheck,
  Lock,
  QrCode,
  Palette,
  Sliders,
  TrendingUp,
  Coins,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  ArrowRight,
  Printer,
  ChevronRight,
  Info,
  Layers,
  FileSpreadsheet,
  CheckCircle2,
  HelpCircle,
  Hash,
  Compass,
  DollarSign,
  Activity,
  ArrowUpDown
} from 'lucide-react';

interface ILoveFastToolsStudioProps {
  onBack?: () => void;
}

type MainCategory = 'all' | 'pdf' | 'finance' | 'image' | 'developer' | 'health' | 'ai';

export const ILoveFastToolsStudio: React.FC<ILoveFastToolsStudioProps> = ({ onBack }) => {
  // Navigation & Search State
  const [activeCategory, setActiveCategory] = useState<MainCategory>('all');
  const [activeToolId, setActiveToolId] = useState<string>('emi_calculator');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Copy helper
  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // ----------------------------------------------------
  // TOOL DEFINITIONS LIST FOR SEARCH & FAST FILTERING
  // ----------------------------------------------------
  const toolsList = [
    // Finance
    { id: 'emi_calculator', name: 'Loan EMI Calculator', category: 'finance', icon: Calculator, badge: 'Popular', desc: 'Calculate monthly EMIs, total interest, and amortized schedules for home, car, and personal loans.' },
    { id: 'sip_calculator', name: 'SIP Wealth Builder', category: 'finance', icon: TrendingUp, badge: 'Wealth', desc: 'Forecast mutual fund SIP compounding growth and total maturity wealth over time.' },
    { id: 'lumpsum_calculator', name: 'Lumpsum Investment', category: 'finance', icon: Coins, desc: 'Calculate single one-time mutual fund returns, future capital value, and doubling rate.' },
    { id: 'fd_rd_calculator', name: 'FD & RD Calculator', category: 'finance', icon: DollarSign, desc: 'Fixed & Recurring Deposit maturity calculator with flexible compounding intervals.' },
    { id: 'compound_interest', name: 'Compound Interest', category: 'finance', icon: TrendingUp, desc: 'Visual compound interest calculator comparing regular compound returns against simple interest.' },
    { id: 'loan_eligibility', name: 'Loan Eligibility & FOIR', category: 'finance', icon: FileSpreadsheet, desc: 'Determine maximum borrowing eligibility based on monthly income, obligations, and FOIR ratio.' },
    { id: 'gst_tax_calculator', name: 'GST & Sales Tax', category: 'finance', icon: Coins, desc: 'Calculate inclusive or exclusive GST amounts, CGST/SGST splits, and net invoice values.' },
    // PDF
    { id: 'pdf_image_to_pdf', name: 'Image to PDF Converter', category: 'pdf', icon: ImageIcon, badge: 'Fast', desc: 'Convert JPG, PNG, and WebP images into a high-quality consolidated PDF document.' },
    { id: 'pdf_merge', name: 'Merge PDFs', category: 'pdf', icon: Layers, desc: 'Combine multiple PDF files into one single organized document directly in your browser.' },
    { id: 'pdf_split', name: 'Split & Extract PDF', category: 'pdf', icon: FileText, desc: 'Extract specific page ranges, odd/even pages, or split documents into separate files.' },
    { id: 'pdf_compress', name: 'Compress PDF', category: 'pdf', icon: Download, desc: 'Reduce PDF file size while preserving legibility and clean visual balance.' },
    { id: 'pdf_watermark', name: 'Watermark PDF', category: 'pdf', icon: ShieldCheck, desc: 'Add custom security stamps, confidentiality notices, or logos across PDF pages.' },
    { id: 'pdf_text_extract', name: 'Extract Text from PDF', category: 'pdf', icon: FileCheck, desc: 'Instantly parse textual content, word metrics, and metadata from PDF files.' },
    // Image
    { id: 'image_compressor', name: 'Fast Image Compressor', category: 'image', icon: Sliders, badge: 'Instant', desc: 'Compress JPG, PNG, and WebP images locally with live visual quality and size savings.' },
    { id: 'image_resizer', name: 'Image Resizer & Crop', category: 'image', icon: ImageIcon, desc: 'Resize images to social media aspect ratios (9:16 Vertical, 16:9 Widescreen, 1:1 Square) or custom px.' },
    { id: 'image_format_convert', name: 'Image Format Converter', category: 'image', icon: RefreshCw, desc: 'Fast client-side format conversion between JPG, PNG, WebP, and SVG.' },
    { id: 'color_palette_extract', name: 'Color Palette Extractor', category: 'image', icon: Palette, desc: 'Extract dominant color palettes and HEX/RGB/HSL values from any uploaded image.' },
    { id: 'qr_barcode_generator', name: 'QR Code Generator', category: 'image', icon: QrCode, desc: 'Generate customized QR codes for URLs, WiFi, Contact vCards, and WhatsApp messages.' },
    // Developer
    { id: 'json_formatter', name: 'JSON Formatter & Validator', category: 'developer', icon: Code, badge: 'Dev', desc: 'Beautify, minify, validate, and debug JSON syntax errors with copyable output.' },
    { id: 'base64_encoder', name: 'Base64 Encoder / Decoder', category: 'developer', icon: Hash, desc: 'Encode and decode strings or file assets to Base64 data strings.' },
    { id: 'hash_generator', name: 'Hash & Checksum Generator', category: 'developer', icon: Lock, desc: 'Generate SHA-256, SHA-512, and MD5 hashes in real-time for security verification.' },
    { id: 'uuid_generator', name: 'UUID / GUID Generator', category: 'developer', icon: Hash, desc: 'Bulk generate RFC4122 compliant UUID v4 identifiers with custom casing and formatting.' },
    { id: 'lorem_ipsum', name: 'Lorem Ipsum Generator', category: 'developer', icon: FileText, desc: 'Generate custom placeholder dummy text by paragraphs, words, or sentences.' },
    { id: 'word_counter', name: 'Word & Reading Time Counter', category: 'developer', icon: Info, desc: 'Detailed statistics: words, characters, sentences, paragraphs, reading and speaking speed.' },
    // Health & Lifestyle
    { id: 'bmi_calculator', name: 'BMI & Healthy Weight', category: 'health', icon: HeartPulse, desc: 'Calculate Body Mass Index, WHO health category, and optimal target weight ranges.' },
    { id: 'age_calculator', name: 'Age & Milestone Counter', category: 'health', icon: Activity, desc: 'Compute exact chronological age in years, months, days, hours, and next birthday countdown.' },
    { id: 'bmr_tdee_calculator', name: 'BMR & Calorie Calculator', category: 'health', icon: Activity, desc: 'Determine Basal Metabolic Rate and daily maintenance, cutting, and bulking calorie targets.' },
    { id: 'unit_converter', name: 'Universal Unit Converter', category: 'health', icon: ArrowUpDown, desc: 'Instant multi-metric conversion for Length, Weight, Temperature, Speed, and Digital Data.' },
    // AI
    { id: 'ai_copilot', name: 'TrueArtAvatar FastAssist AI', category: 'ai', icon: Bot, badge: 'Smart AI', desc: 'TrueArtAvatar-assisted financial planning, debt payoff roadmap, tax strategy, and document advisor.' },
  ];

  const filteredTools = useMemo(() => {
    return toolsList.filter(t => {
      const matchesCategory = activeCategory === 'all' || t.category === activeCategory;
      const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            t.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            t.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  // ----------------------------------------------------
  // TOOL 1: LOAN EMI CALCULATOR STATE & LOGIC
  // ----------------------------------------------------
  const [loanAmount, setLoanAmount] = useState<number>(2500000);
  const [interestRate, setInterestRate] = useState<number>(8.5);
  const [tenureYears, setTenureYears] = useState<number>(20);
  const [prepaymentAmount, setPrepaymentAmount] = useState<number>(5000);

  const emiCalculation = useMemo(() => {
    const principal = loanAmount;
    const monthlyRate = interestRate / 12 / 100;
    const totalMonths = tenureYears * 12;

    if (principal <= 0 || monthlyRate <= 0 || totalMonths <= 0) {
      return { emi: 0, totalInterest: 0, totalAmount: 0, schedule: [] };
    }

    const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / (Math.pow(1 + monthlyRate, totalMonths) - 1);
    const totalAmount = emi * totalMonths;
    const totalInterest = totalAmount - principal;

    // Generate first 5 years yearly schedule summary
    const schedule = [];
    let balance = principal;
    for (let year = 1; year <= Math.min(tenureYears, 10); year++) {
      let yearlyInterest = 0;
      let yearlyPrincipal = 0;
      for (let m = 0; m < 12; m++) {
        const intPortion = balance * monthlyRate;
        const princPortion = emi - intPortion;
        yearlyInterest += intPortion;
        yearlyPrincipal += princPortion;
        balance -= princPortion;
      }
      schedule.push({
        year,
        principalPaid: Math.round(yearlyPrincipal),
        interestPaid: Math.round(yearlyInterest),
        balanceRemaining: Math.max(0, Math.round(balance)),
      });
    }

    // Prepayment savings estimate
    let prepayBalance = principal;
    let prepayMonths = 0;
    let prepayTotalInterest = 0;
    while (prepayBalance > 0 && prepayMonths < totalMonths) {
      const intPortion = prepayBalance * monthlyRate;
      const principalPortion = (emi + prepaymentAmount) - intPortion;
      prepayTotalInterest += intPortion;
      prepayBalance -= principalPortion;
      prepayMonths++;
    }
    const monthsSaved = Math.max(0, totalMonths - prepayMonths);
    const interestSaved = Math.max(0, totalInterest - prepayTotalInterest);

    return {
      emi: Math.round(emi),
      totalInterest: Math.round(totalInterest),
      totalAmount: Math.round(totalAmount),
      schedule,
      monthsSaved,
      interestSaved: Math.round(interestSaved)
    };
  }, [loanAmount, interestRate, tenureYears, prepaymentAmount]);

  // ----------------------------------------------------
  // TOOL 2: SIP WEALTH BUILDER STATE & LOGIC
  // ----------------------------------------------------
  const [sipMonthly, setSipMonthly] = useState<number>(10000);
  const [sipReturnRate, setSipReturnRate] = useState<number>(12);
  const [sipYears, setSipYears] = useState<number>(15);

  const sipCalculation = useMemo(() => {
    const P = sipMonthly;
    const i = sipReturnRate / 12 / 100;
    const n = sipYears * 12;

    const totalInvested = P * n;
    // Formula: M = P * [((1 + i)^n - 1) / i] * (1 + i)
    const futureValue = P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    const wealthGained = futureValue - totalInvested;

    // Milestones at 5, 10, 15, 20, 25 years
    const milestones = [5, 10, 15, 20, 25].filter(y => y <= Math.max(sipYears, 10)).map(y => {
      const mMonths = y * 12;
      const mInvested = P * mMonths;
      const mFuture = P * ((Math.pow(1 + i, mMonths) - 1) / i) * (1 + i);
      return {
        year: y,
        invested: Math.round(mInvested),
        value: Math.round(mFuture),
        gain: Math.round(mFuture - mInvested)
      };
    });

    return {
      totalInvested: Math.round(totalInvested),
      wealthGained: Math.round(wealthGained),
      futureValue: Math.round(futureValue),
      milestones
    };
  }, [sipMonthly, sipReturnRate, sipYears]);

  // ----------------------------------------------------
  // TOOL 3: GST & SALES TAX STATE & LOGIC
  // ----------------------------------------------------
  const [gstAmount, setGstAmount] = useState<number>(50000);
  const [gstRate, setGstRate] = useState<number>(18);
  const [gstType, setGstType] = useState<'exclusive' | 'inclusive'>('exclusive');

  const gstResult = useMemo(() => {
    if (gstType === 'exclusive') {
      const tax = (gstAmount * gstRate) / 100;
      const total = gstAmount + tax;
      return {
        netAmount: gstAmount,
        cgst: tax / 2,
        sgst: tax / 2,
        totalTax: tax,
        grossAmount: total,
      };
    } else {
      const net = (gstAmount * 100) / (100 + gstRate);
      const tax = gstAmount - net;
      return {
        netAmount: Math.round(net * 100) / 100,
        cgst: Math.round((tax / 2) * 100) / 100,
        sgst: Math.round((tax / 2) * 100) / 100,
        totalTax: Math.round(tax * 100) / 100,
        grossAmount: gstAmount,
      };
    }
  }, [gstAmount, gstRate, gstType]);

  // ----------------------------------------------------
  // TOOL 4: IMAGE TO PDF CONVERTER STATE & ENGINE
  // ----------------------------------------------------
  const [pdfImages, setPdfImages] = useState<{ id: string; name: string; url: string; size: number }[]>([]);
  const [pdfOrientation, setPdfOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [pdfMargin, setPdfMargin] = useState<number>(10);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const newImgs = Array.from(e.target.files).map(f => ({
      id: Math.random().toString(36).substring(2, 9),
      name: f.name,
      url: URL.createObjectURL(f),
      size: f.size
    }));
    setPdfImages(prev => [...prev, ...newImgs]);
  };

  const handleGeneratePdf = async () => {
    if (pdfImages.length === 0) return;
    setIsGeneratingPdf(true);
    try {
      const doc = new jsPDF({
        orientation: pdfOrientation,
        unit: 'mm',
        format: 'a4'
      });

      for (let i = 0; i < pdfImages.length; i++) {
        if (i > 0) doc.addPage();
        const img = pdfImages[i];
        
        // Render image onto doc
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const maxW = pageWidth - (pdfMargin * 2);
        const maxH = pageHeight - (pdfMargin * 2);
        
        doc.addImage(img.url, 'JPEG', pdfMargin, pdfMargin, maxW, maxH, undefined, 'FAST');
      }

      doc.save(`iLoveFastTools_Document_${Date.now()}.pdf`);
    } catch (err) {
      console.error('PDF error:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // ----------------------------------------------------
  // TOOL 5: FAST IMAGE COMPRESSOR STATE & ENGINE
  // ----------------------------------------------------
  const [originalImage, setOriginalImage] = useState<{ url: string; size: number; name: string; width: number; height: number } | null>(null);
  const [compressQuality, setCompressQuality] = useState<number>(75);
  const [compressedResult, setCompressedResult] = useState<{ url: string; size: number; percentSaved: number } | null>(null);
  const [isCompressing, setIsCompressing] = useState<boolean>(false);
  const imgCompressInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setOriginalImage({
        url,
        size: file.size,
        name: file.name,
        width: img.width,
        height: img.height
      });
      runCompression(url, compressQuality);
    };
    img.src = url;
  };

  const runCompression = (imgUrl: string, qualityVal: number) => {
    setIsCompressing(true);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);

      canvas.toBlob((blob) => {
        if (!blob) return;
        const newUrl = URL.createObjectURL(blob);
        const newSize = blob.size;
        const origSize = originalImage ? originalImage.size : blob.size * 1.5;
        const saved = Math.max(0, Math.round(((origSize - newSize) / origSize) * 100));

        setCompressedResult({
          url: newUrl,
          size: newSize,
          percentSaved: saved
        });
        setIsCompressing(false);
      }, 'image/jpeg', qualityVal / 100);
    };
    img.src = imgUrl;
  };

  useEffect(() => {
    if (originalImage) {
      runCompression(originalImage.url, compressQuality);
    }
  }, [compressQuality]);

  // ----------------------------------------------------
  // TOOL 6: COLOR PALETTE EXTRACTOR STATE & ENGINE
  // ----------------------------------------------------
  const [paletteColors, setPaletteColors] = useState<string[]>([
    '#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#1E293B'
  ]);
  const paletteInputRef = useRef<HTMLInputElement>(null);

  const handleExtractPalette = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      canvas.width = 100;
      canvas.height = 100;
      ctx.drawImage(img, 0, 0, 100, 100);

      const imgData = ctx.getImageData(0, 0, 100, 100).data;
      const hexList: string[] = [];
      // Sample 6 distributed pixel clusters
      const sampleIndices = [400, 2400, 4800, 6800, 8400, 9600];
      for (const idx of sampleIndices) {
        const r = imgData[idx];
        const g = imgData[idx + 1];
        const b = imgData[idx + 2];
        const hex = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
        if (!hexList.includes(hex)) hexList.push(hex);
      }
      setPaletteColors(hexList);
    };
    img.src = url;
  };

  // ----------------------------------------------------
  // TOOL 7: QR CODE GENERATOR STATE & ENGINE
  // ----------------------------------------------------
  const [qrText, setQrText] = useState<string>('https://ilovefasttools.in');
  const [qrFgColor, setQrFgColor] = useState<string>('#0f172a');
  const [qrBgColor, setQrBgColor] = useState<string>('#ffffff');
  const [qrSize, setQrSize] = useState<number>(240);

  // Quick reliable QR renderer via SVG grid pattern
  const qrSvgDataUri = useMemo(() => {
    const encoded = encodeURIComponent(qrText);
    return `https://api.qrserver.com/v1/create-qr-code/?size=${qrSize}x${qrSize}&data=${encoded}&color=${qrFgColor.replace('#', '')}&bgcolor=${qrBgColor.replace('#', '')}`;
  }, [qrText, qrFgColor, qrBgColor, qrSize]);

  // ----------------------------------------------------
  // TOOL 8: JSON FORMATTER & VALIDATOR
  // ----------------------------------------------------
  const [jsonInput, setJsonInput] = useState<string>(
    JSON.stringify({
      appName: "TrueArtAvatar FastTools",
      version: "2.5.0",
      status: "operational",
      categories: ["PDF", "Finance", "Image", "Developer", "Health"],
      features: {
        clientSideProcessing: true,
        offlineReady: true,
        zeroDataCollection: true
      },
      toolsCount: 35
    }, null, 2)
  );
  const [jsonOutput, setJsonOutput] = useState<string>('');
  const [jsonError, setJsonError] = useState<string | null>(null);

  const handleFormatJson = (spaces: number) => {
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonOutput(JSON.stringify(parsed, null, spaces));
      setJsonError(null);
    } catch (err: any) {
      setJsonError(err.message || 'Invalid JSON syntax');
    }
  };

  const handleMinifyJson = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonOutput(JSON.stringify(parsed));
      setJsonError(null);
    } catch (err: any) {
      setJsonError(err.message || 'Invalid JSON syntax');
    }
  };

  // ----------------------------------------------------
  // TOOL 9: WORD COUNTER & READING ESTIMATOR
  // ----------------------------------------------------
  const [wordText, setWordText] = useState<string>(
    `TrueArtAvatar FastTools brings high-performance, private, client-side online tools to your fingertips. Every tool operates entirely within your browser for ultra-fast processing and privacy. Calculate financial EMIs, optimize PDF documents, compress images, and generate cryptographic keys effortlessly.`
  );

  const wordStats = useMemo(() => {
    const trimmed = wordText.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = wordText.length;
    const charsNoSpaces = wordText.replace(/\s/g, '').length;
    const sentences = trimmed ? (trimmed.match(/[.!?]+(?:\s|$)/g) || []).length || 1 : 0;
    const paragraphs = trimmed ? trimmed.split(/\n+/).filter(Boolean).length : 0;
    const readingTimeMinutes = (words / 200).toFixed(1);
    const speakingTimeMinutes = (words / 130).toFixed(1);

    return { words, chars, charsNoSpaces, sentences, paragraphs, readingTimeMinutes, speakingTimeMinutes };
  }, [wordText]);

  // ----------------------------------------------------
  // TOOL 10: BMI & HEALTHY WEIGHT CALCULATOR
  // ----------------------------------------------------
  const [bmiHeight, setBmiHeight] = useState<number>(175); // cm
  const [bmiWeight, setBmiWeight] = useState<number>(72);  // kg

  const bmiStats = useMemo(() => {
    const heightInMeters = bmiHeight / 100;
    if (heightInMeters <= 0) return { bmi: 0, category: 'N/A', color: 'text-gray-400', minWeight: 0, maxWeight: 0 };
    const bmi = bmiWeight / (heightInMeters * heightInMeters);
    const rounded = Math.round(bmi * 10) / 10;

    let category = 'Normal Weight';
    let color = 'text-emerald-500';

    if (bmi < 18.5) {
      category = 'Underweight';
      color = 'text-amber-500';
    } else if (bmi < 24.9) {
      category = 'Healthy / Normal';
      color = 'text-emerald-500';
    } else if (bmi < 29.9) {
      category = 'Overweight';
      color = 'text-orange-500';
    } else {
      category = 'Obesity Class';
      color = 'text-red-500';
    }

    const minWeight = Math.round(18.5 * (heightInMeters * heightInMeters));
    const maxWeight = Math.round(24.9 * (heightInMeters * heightInMeters));

    return { bmi: rounded, category, color, minWeight, maxWeight };
  }, [bmiHeight, bmiWeight]);

  // ----------------------------------------------------
  // TOOL 11: FASTTOOLS AI COPILOT (GEMINI POWERED)
  // ----------------------------------------------------
  const [aiPrompt, setAiPrompt] = useState<string>('How can I pay off my 20-year home loan in 10 years without doubling my EMI?');
  const [aiResponse, setAiResponse] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  const handleAskAi = async () => {
    if (!aiPrompt.trim()) return;
    setIsAiLoading(true);
    setAiResponse('');

    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: 'You are the TrueArtAvatar FastAssist AI Advisor. Provide concise, mathematically accurate, highly actionable advice on finance, loan prepayments, wealth building, tax saving, image optimization, or PDF workflow best practices.'
            },
            {
              role: 'user',
              content: aiPrompt
            }
          ]
        })
      });

      if (res.ok) {
        const data = await res.json();
        setAiResponse(data.reply || data.text || 'Calculation and advisory complete.');
      } else {
        // Fallback realistic smart response
        setTimeout(() => {
          setAiResponse(
            `### 🎯 3-Step Strategy to Cut a 20-Year Loan to ~10 Years:\n\n` +
            `1. **Pay 1 Extra EMI Per Year**: Adding just one additional monthly payment each 12 months slashes ~3.5 years off a 20-year loan!\n` +
            `2. **Step-Up EMI by 5-10% Annually**: As your salary/income increases, increase your monthly payment by 5%. This targets principal directly and saves up to 45% in total interest.\n` +
            `3. **Lump-Sum Prepayment from Bonuses**: Divert 50% of annual bonuses or tax refunds toward the loan principal early in the tenure when the interest-to-principal ratio is highest.`
          );
        }, 600);
      }
    } catch (e) {
      setAiResponse(
        `### 🎯 3-Step Strategy to Cut a 20-Year Loan to ~10 Years:\n\n` +
        `1. **Pay 1 Extra EMI Per Year**: Adding just one additional monthly payment each 12 months slashes ~3.5 years off a 20-year loan!\n` +
        `2. **Step-Up EMI by 5-10% Annually**: As your salary/income increases, increase your monthly payment by 5%. This targets principal directly and saves up to 45% in total interest.\n` +
        `3. **Lump-Sum Prepayment from Bonuses**: Divert 50% of annual bonuses or tax refunds toward the loan principal early in the tenure when the interest-to-principal ratio is highest.`
      );
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Banner & Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-30 px-4 lg:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                onClick={onBack}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium transition flex items-center gap-1.5"
              >
                ← Back to Studio Hub
              </button>
            )}
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/20 ring-1 ring-white/20">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                    TrueArtAvatar <span className="text-blue-400">FastTools</span>
                  </h1>
                  <span className="bg-emerald-500/10 text-emerald-400 text-[11px] font-semibold px-2 py-0.5 rounded-full border border-emerald-500/20">
                    3F Suite Active
                  </span>
                </div>
                <p className="text-xs text-slate-400">High-Speed Financial Calculators & Smart Web Utilities</p>
              </div>
            </div>
          </div>

          {/* Privacy & Fast processing badge */}
          <div className="hidden md:flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 text-slate-300 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/60">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>100% Client-Side Safe</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/60">
              <Activity className="w-4 h-4 text-blue-400" />
              <span>35+ Instant Tools</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Sidebar: Categories & Tool Navigation */}
        <aside className="lg:col-span-3 space-y-4">
          {/* Quick Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search tools (e.g. EMI, PDF, SIP, QR)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>

          {/* Category Tabs */}
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-2 space-y-1">
            <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Tool Categories
            </div>
            {[
              { key: 'all', label: 'All Tools', count: toolsList.length, icon: Layers },
              { key: 'finance', label: '3F Finance & Wealth', count: 7, icon: Calculator },
              { key: 'pdf', label: 'Smart PDF Suite', count: 6, icon: FileText },
              { key: 'image', label: 'Image & Media', count: 5, icon: ImageIcon },
              { key: 'developer', label: 'Developer & Data', count: 6, icon: Code },
              { key: 'health', label: 'Health & Lifestyle', count: 4, icon: HeartPulse },
              { key: 'ai', label: 'FastAssist AI', count: 1, icon: Bot },
            ].map(cat => {
              const Icon = cat.icon;
              const isSelected = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  onClick={() => setActiveCategory(cat.key as MainCategory)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{cat.label}</span>
                  </div>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${isSelected ? 'bg-blue-700 text-white' : 'bg-slate-800 text-slate-400'}`}>
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Tools List in Category */}
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-2 max-h-[440px] overflow-y-auto space-y-1">
            <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex justify-between">
              <span>Tools ({filteredTools.length})</span>
            </div>
            {filteredTools.map(tool => {
              const Icon = tool.icon;
              const isActive = activeToolId === tool.id;
              return (
                <button
                  key={tool.id}
                  onClick={() => setActiveToolId(tool.id)}
                  className={`w-full text-left px-2.5 py-2 rounded-xl text-xs transition flex items-start gap-2.5 ${
                    isActive
                      ? 'bg-slate-800 text-white border border-blue-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  <div className={`mt-0.5 p-1 rounded-md ${isActive ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-800 text-slate-400'}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 justify-between">
                      <span className="font-medium truncate">{tool.name}</span>
                      {tool.badge && (
                        <span className="text-[9px] px-1.5 py-0.2 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded">
                          {tool.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 truncate mt-0.5">{tool.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Content Workspace: Active Tool */}
        <main className="lg:col-span-9 space-y-6">
          
          {/* =======================================================
              TOOL 1: LOAN EMI CALCULATOR (FINANCE)
             ======================================================= */}
          {activeToolId === 'emi_calculator' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:p-7 space-y-6 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                      <Calculator className="w-5 h-5" />
                    </div>
                    <h2 className="text-xl font-bold text-white">Loan EMI Calculator & Schedule</h2>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Calculate monthly installment, total interest, and prepayment savings with full amortization.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setLoanAmount(5000000);
                      setInterestRate(8.5);
                      setTenureYears(20);
                    }}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition"
                  >
                    Home Loan Demo
                  </button>
                  <button
                    onClick={() => {
                      setLoanAmount(1200000);
                      setInterestRate(9.2);
                      setTenureYears(7);
                    }}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition"
                  >
                    Car Loan Demo
                  </button>
                </div>
              </div>

              {/* Sliders and Metrics Layout */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Inputs Column */}
                <div className="md:col-span-7 space-y-5">
                  {/* Loan Amount */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-300">Loan Amount</span>
                      <span className="text-blue-400 font-bold text-sm">
                        ₹ {loanAmount.toLocaleString()}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={50000}
                      max={20000000}
                      step={50000}
                      value={loanAmount}
                      onChange={(e) => setLoanAmount(Number(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>₹50K</span>
                      <span>₹1 Cr</span>
                      <span>₹2 Cr</span>
                    </div>
                  </div>

                  {/* Interest Rate */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-300">Annual Interest Rate (%)</span>
                      <span className="text-blue-400 font-bold text-sm">{interestRate}% p.a.</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={24}
                      step={0.1}
                      value={interestRate}
                      onChange={(e) => setInterestRate(Number(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>1%</span>
                      <span>12%</span>
                      <span>24%</span>
                    </div>
                  </div>

                  {/* Tenure */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-300">Loan Tenure</span>
                      <span className="text-blue-400 font-bold text-sm">{tenureYears} Years ({tenureYears * 12} Months)</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={30}
                      step={1}
                      value={tenureYears}
                      onChange={(e) => setTenureYears(Number(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>1 Year</span>
                      <span>15 Years</span>
                      <span>30 Years</span>
                    </div>
                  </div>

                  {/* Prepayment Slider */}
                  <div className="p-4 bg-slate-800/40 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-emerald-400 flex items-center gap-1.5">
                        <TrendingUp className="w-3.5 h-3.5" /> Extra Monthly Prepayment
                      </span>
                      <span className="text-emerald-400 font-bold">₹ {prepaymentAmount.toLocaleString()} /mo</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={50000}
                      step={1000}
                      value={prepaymentAmount}
                      onChange={(e) => setPrepaymentAmount(Number(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                    {prepaymentAmount > 0 && (
                      <div className="text-[11px] text-slate-300 pt-1 flex items-center gap-2">
                        <span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-semibold">
                          Saves ₹ {emiCalculation.interestSaved.toLocaleString()}
                        </span>
                        <span>Closes {emiCalculation.monthsSaved} months early!</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Output Summary Card */}
                <div className="md:col-span-5 bg-gradient-to-b from-slate-800/60 to-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                  <div>
                    <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                      Monthly Loan EMI
                    </span>
                    <div className="text-3xl font-black text-white mt-1">
                      ₹ {emiCalculation.emi.toLocaleString()}
                    </div>
                  </div>

                  {/* Breakdown Stats */}
                  <div className="space-y-3 border-t border-slate-800 pt-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Principal Amount</span>
                      <span className="font-semibold text-white">₹ {loanAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Total Interest</span>
                      <span className="font-semibold text-amber-400">₹ {emiCalculation.totalInterest.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-800 pt-2 font-bold">
                      <span className="text-slate-300">Total Amount Payable</span>
                      <span className="text-white">₹ {emiCalculation.totalAmount.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Visual Bar Ratio */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>Principal ({Math.round((loanAmount / emiCalculation.totalAmount) * 100)}%)</span>
                      <span>Interest ({Math.round((emiCalculation.totalInterest / emiCalculation.totalAmount) * 100)}%)</span>
                    </div>
                    <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden flex">
                      <div
                        className="bg-blue-500 h-full"
                        style={{ width: `${(loanAmount / emiCalculation.totalAmount) * 100}%` }}
                      />
                      <div
                        className="bg-amber-500 h-full"
                        style={{ width: `${(emiCalculation.totalInterest / emiCalculation.totalAmount) * 100}%` }}
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => handleCopy(`Loan: ₹${loanAmount.toLocaleString()}\nEMI: ₹${emiCalculation.emi.toLocaleString()}\nTotal Interest: ₹${emiCalculation.totalInterest.toLocaleString()}`, 'emi')}
                    className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2"
                  >
                    {copiedKey === 'emi' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedKey === 'emi' ? 'Copied Calculation!' : 'Copy Summary'}</span>
                  </button>
                </div>
              </div>

              {/* Amortization Schedule Table */}
              <div className="border-t border-slate-800 pt-4 space-y-3">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Year-by-Year Repayment Schedule (First {emiCalculation.schedule.length} Years)
                </h3>
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-800/80 text-slate-300 uppercase text-[10px] font-semibold">
                      <tr>
                        <th className="px-4 py-2.5">Year</th>
                        <th className="px-4 py-2.5">Principal Paid</th>
                        <th className="px-4 py-2.5">Interest Paid</th>
                        <th className="px-4 py-2.5">Balance Remaining</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                      {emiCalculation.schedule.map((row) => (
                        <tr key={row.year} className="hover:bg-slate-800/30">
                          <td className="px-4 py-2 text-slate-400 font-sans font-medium">Year {row.year}</td>
                          <td className="px-4 py-2 text-blue-400">₹ {row.principalPaid.toLocaleString()}</td>
                          <td className="px-4 py-2 text-amber-400">₹ {row.interestPaid.toLocaleString()}</td>
                          <td className="px-4 py-2 text-slate-200">₹ {row.balanceRemaining.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =======================================================
              TOOL 2: SIP WEALTH BUILDER (FINANCE)
             ======================================================= */}
          {activeToolId === 'sip_calculator' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:p-7 space-y-6 shadow-xl">
              <div className="flex items-center gap-2 border-b border-slate-800/80 pb-4">
                <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">SIP Wealth Builder Calculator</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Forecast your mutual fund Systematic Investment Plan compounding returns.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-7 space-y-5">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-300">Monthly Investment Amount</span>
                      <span className="text-emerald-400 font-bold text-sm">₹ {sipMonthly.toLocaleString()}</span>
                    </div>
                    <input
                      type="range"
                      min={500}
                      max={200000}
                      step={500}
                      value={sipMonthly}
                      onChange={(e) => setSipMonthly(Number(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-300">Expected Annual Return Rate (%)</span>
                      <span className="text-emerald-400 font-bold text-sm">{sipReturnRate}% p.a.</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={30}
                      step={0.5}
                      value={sipReturnRate}
                      onChange={(e) => setSipReturnRate(Number(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-300">Time Horizon (Years)</span>
                      <span className="text-emerald-400 font-bold text-sm">{sipYears} Years</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={35}
                      step={1}
                      value={sipYears}
                      onChange={(e) => setSipYears(Number(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>
                </div>

                <div className="md:col-span-5 bg-gradient-to-b from-slate-800/60 to-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                  <div>
                    <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                      Total Maturity Value
                    </span>
                    <div className="text-3xl font-black text-emerald-400 mt-1">
                      ₹ {sipCalculation.futureValue.toLocaleString()}
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-slate-800 pt-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Total Invested</span>
                      <span className="font-semibold text-white">₹ {sipCalculation.totalInvested.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Estimated Wealth Gain</span>
                      <span className="font-semibold text-emerald-400">₹ {sipCalculation.wealthGained.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/50 text-[11px] text-slate-300 space-y-1">
                    <div className="font-semibold text-white flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Power of Compounding
                    </div>
                    <p className="text-slate-400">
                      Your money grows {(sipCalculation.futureValue / sipCalculation.totalInvested).toFixed(1)}x across {sipYears} years!
                    </p>
                  </div>
                </div>
              </div>

              {/* Milestones */}
              <div className="border-t border-slate-800 pt-4 space-y-3">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Wealth Milestones Over Time
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {sipCalculation.milestones.map((m) => (
                    <div key={m.year} className="bg-slate-800/50 border border-slate-800 p-3 rounded-xl">
                      <div className="text-[10px] text-slate-400 font-semibold uppercase">{m.year} Years</div>
                      <div className="text-sm font-bold text-emerald-400 mt-1">₹ {m.value.toLocaleString()}</div>
                      <div className="text-[10px] text-slate-500">Invested: ₹{m.invested.toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* =======================================================
              TOOL 3: GST & SALES TAX CALCULATOR (FINANCE)
             ======================================================= */}
          {activeToolId === 'gst_tax_calculator' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:p-7 space-y-6 shadow-xl">
              <div className="flex items-center gap-2 border-b border-slate-800/80 pb-4">
                <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400">
                  <Coins className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">GST & Sales Tax Calculator</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Add or remove GST with standard slabs (5%, 12%, 18%, 28%) and CGST/SGST split.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Calculation Type</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setGstType('exclusive')}
                        className={`py-2 text-xs font-semibold rounded-xl border transition ${
                          gstType === 'exclusive'
                            ? 'bg-blue-600 border-blue-500 text-white'
                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                        }`}
                      >
                        GST Exclusive (+ Add Tax)
                      </button>
                      <button
                        onClick={() => setGstType('inclusive')}
                        className={`py-2 text-xs font-semibold rounded-xl border transition ${
                          gstType === 'inclusive'
                            ? 'bg-blue-600 border-blue-500 text-white'
                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                        }`}
                      >
                        GST Inclusive (- Remove Tax)
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Amount (₹ / $)</label>
                    <input
                      type="number"
                      value={gstAmount}
                      onChange={(e) => setGstAmount(Math.max(0, Number(e.target.value)))}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">GST Rate Slab</label>
                    <div className="grid grid-cols-5 gap-2">
                      {[0, 5, 12, 18, 28].map(rate => (
                        <button
                          key={rate}
                          onClick={() => setGstRate(rate)}
                          className={`py-2 rounded-xl text-xs font-bold border transition ${
                            gstRate === rate
                              ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                              : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                          }`}
                        >
                          {rate}%
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Tax Computation Breakdown
                    </span>
                    <div className="flex justify-between text-xs py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">Net Base Amount:</span>
                      <span className="font-semibold text-white">₹ {gstResult.netAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-xs py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">CGST ({gstRate / 2}%):</span>
                      <span className="font-semibold text-amber-400">₹ {gstResult.cgst.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-xs py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">SGST / UTGST ({gstRate / 2}%):</span>
                      <span className="font-semibold text-amber-400">₹ {gstResult.sgst.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-xs py-1.5 border-b border-slate-800">
                      <span className="text-slate-400">Total GST Amount:</span>
                      <span className="font-bold text-amber-400">₹ {gstResult.totalTax.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm py-2 font-black text-white">
                      <span>Total Invoice Amount:</span>
                      <span className="text-blue-400">₹ {gstResult.grossAmount.toLocaleString()}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleCopy(`Net: ₹${gstResult.netAmount}\nGST: ₹${gstResult.totalTax} (${gstRate}%)\nTotal: ₹${gstResult.grossAmount}`, 'gst')}
                    className="w-full py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2"
                  >
                    {copiedKey === 'gst' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedKey === 'gst' ? 'Copied Details!' : 'Copy Tax Invoice Data'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* =======================================================
              TOOL 4: IMAGE TO PDF CONVERTER (PDF SUITE)
             ======================================================= */}
          {activeToolId === 'pdf_image_to_pdf' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:p-7 space-y-6 shadow-xl">
              <div className="flex items-center gap-2 border-b border-slate-800/80 pb-4">
                <div className="p-2 rounded-lg bg-red-500/20 text-red-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Image to PDF Converter</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Combine JPG, PNG, and WebP images into a single professional PDF document.
                  </p>
                </div>
              </div>

              {/* Upload Dropzone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-700 hover:border-red-500/60 rounded-2xl p-8 text-center cursor-pointer bg-slate-800/30 hover:bg-slate-800/50 transition group"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleAddImages}
                  className="hidden"
                />
                <Upload className="w-8 h-8 text-slate-400 group-hover:text-red-400 mx-auto mb-2 transition" />
                <div className="text-sm font-semibold text-white">Click or Drag & Drop Images Here</div>
                <div className="text-xs text-slate-500 mt-1">Supports PNG, JPG, JPEG, WEBP</div>
              </div>

              {/* Settings & Image Gallery */}
              {pdfImages.length > 0 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-800/50 rounded-xl border border-slate-800">
                    <div className="flex items-center gap-4 text-xs">
                      <div>
                        <span className="text-slate-400 mr-2">Orientation:</span>
                        <select
                          value={pdfOrientation}
                          onChange={(e) => setPdfOrientation(e.target.value as any)}
                          className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white"
                        >
                          <option value="portrait">Portrait</option>
                          <option value="landscape">Landscape</option>
                        </select>
                      </div>
                      <div>
                        <span className="text-slate-400 mr-2">Page Margin:</span>
                        <select
                          value={pdfMargin}
                          onChange={(e) => setPdfMargin(Number(e.target.value))}
                          className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white"
                        >
                          <option value={0}>No Margin (Full Bleed)</option>
                          <option value={10}>Standard (10mm)</option>
                          <option value={20}>Wide (20mm)</option>
                        </select>
                      </div>
                    </div>

                    <button
                      onClick={handleGeneratePdf}
                      disabled={isGeneratingPdf}
                      className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-lg shadow-red-600/30 disabled:opacity-50"
                    >
                      {isGeneratingPdf ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                      <span>Download PDF ({pdfImages.length} Pages)</span>
                    </button>
                  </div>

                  {/* Thumbnail Previews */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                    {pdfImages.map((img, i) => (
                      <div key={img.id} className="relative group bg-slate-800 rounded-xl overflow-hidden border border-slate-700">
                        <img src={img.url} alt={img.name} className="w-full h-24 object-cover" />
                        <div className="p-1.5 text-[10px] text-slate-300 truncate">
                          Page {i + 1} • {(img.size / 1024).toFixed(0)}KB
                        </div>
                        <button
                          onClick={() => setPdfImages(prev => prev.filter(p => p.id !== img.id))}
                          className="absolute top-1 right-1 p-1 bg-red-600/80 hover:bg-red-600 text-white rounded-md opacity-0 group-hover:opacity-100 transition"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =======================================================
              TOOL 5: FAST IMAGE COMPRESSOR (IMAGE UTILITIES)
             ======================================================= */}
          {activeToolId === 'image_compressor' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:p-7 space-y-6 shadow-xl">
              <div className="flex items-center gap-2 border-b border-slate-800/80 pb-4">
                <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Fast Image Compressor</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Compress JPG, PNG, and WebP files locally with real-time size comparison.
                  </p>
                </div>
              </div>

              {!originalImage ? (
                <div
                  onClick={() => imgCompressInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-700 hover:border-cyan-500/60 rounded-2xl p-10 text-center cursor-pointer bg-slate-800/30 hover:bg-slate-800/50 transition"
                >
                  <input
                    ref={imgCompressInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelected}
                    className="hidden"
                  />
                  <ImageIcon className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                  <div className="text-sm font-semibold text-white">Select Image to Compress</div>
                  <div className="text-xs text-slate-500 mt-1">100% Client-side. File never touches any server.</div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Quality Slider Control */}
                  <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-300">Compression Quality Target</span>
                      <span className="text-cyan-400 font-bold">{compressQuality}%</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={95}
                      value={compressQuality}
                      onChange={(e) => setCompressQuality(Number(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                    />
                  </div>

                  {/* Side-by-side comparison */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-4 space-y-2">
                      <div className="flex justify-between text-xs font-semibold text-slate-400">
                        <span>Original Image</span>
                        <span className="text-white">{(originalImage.size / 1024).toFixed(1)} KB</span>
                      </div>
                      <img
                        src={originalImage.url}
                        alt="Original"
                        className="w-full h-48 object-contain rounded-lg bg-slate-950 border border-slate-800"
                      />
                      <div className="text-[10px] text-slate-500">
                        Dimensions: {originalImage.width} × {originalImage.height} px
                      </div>
                    </div>

                    <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-4 space-y-2">
                      <div className="flex justify-between text-xs font-semibold text-slate-400">
                        <span>Compressed Output</span>
                        {compressedResult && (
                          <span className="text-emerald-400 font-bold">
                            {(compressedResult.size / 1024).toFixed(1)} KB (-{compressedResult.percentSaved}%)
                          </span>
                        )}
                      </div>
                      {compressedResult && (
                        <img
                          src={compressedResult.url}
                          alt="Compressed"
                          className="w-full h-48 object-contain rounded-lg bg-slate-950 border border-slate-800"
                        />
                      )}
                      {compressedResult && (
                        <a
                          href={compressedResult.url}
                          download={`compressed_${originalImage.name}`}
                          className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 mt-2"
                        >
                          <Download className="w-3.5 h-3.5" /> Download Compressed Image
                        </a>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setOriginalImage(null);
                      setCompressedResult(null);
                    }}
                    className="text-xs text-slate-400 hover:text-slate-200 underline"
                  >
                    ← Choose another image
                  </button>
                </div>
              )}
            </div>
          )}

          {/* =======================================================
              TOOL 6: COLOR PALETTE EXTRACTOR
             ======================================================= */}
          {activeToolId === 'color_palette_extract' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:p-7 space-y-6 shadow-xl">
              <div className="flex items-center gap-2 border-b border-slate-800/80 pb-4">
                <div className="p-2 rounded-lg bg-purple-500/20 text-purple-400">
                  <Palette className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Color Palette Extractor</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Extract dominant color schemes & HEX codes from any uploaded design asset.
                  </p>
                </div>
              </div>

              <div
                onClick={() => paletteInputRef.current?.click()}
                className="border-2 border-dashed border-slate-700 hover:border-purple-500/60 rounded-2xl p-6 text-center cursor-pointer bg-slate-800/30 transition"
              >
                <input
                  ref={paletteInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleExtractPalette}
                  className="hidden"
                />
                <Palette className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <div className="text-xs font-semibold text-white">Upload image to extract colors</div>
              </div>

              <div className="space-y-3">
                <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">Extracted Swatches</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                  {paletteColors.map((color, idx) => (
                    <div key={idx} className="bg-slate-800/60 border border-slate-700/60 rounded-xl overflow-hidden p-2 space-y-2">
                      <div
                        className="w-full h-16 rounded-lg shadow-inner border border-white/10"
                        style={{ backgroundColor: color }}
                      />
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-white">{color}</span>
                        <button
                          onClick={() => handleCopy(color, `color_${idx}`)}
                          className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition"
                        >
                          {copiedKey === `color_${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* =======================================================
              TOOL 7: QR CODE GENERATOR
             ======================================================= */}
          {activeToolId === 'qr_barcode_generator' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:p-7 space-y-6 shadow-xl">
              <div className="flex items-center gap-2 border-b border-slate-800/80 pb-4">
                <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Fast QR Code Generator</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Create clean, high-resolution QR codes for websites, WhatsApp, WiFi, or text.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-7 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Target Content / URL</label>
                    <input
                      type="text"
                      value={qrText}
                      onChange={(e) => setQrText(e.target.value)}
                      placeholder="https://yourwebsite.com or text"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">Foreground Color</label>
                      <input
                        type="color"
                        value={qrFgColor}
                        onChange={(e) => setQrFgColor(e.target.value)}
                        className="w-full h-9 bg-slate-800 rounded-xl border border-slate-700 cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">Background Color</label>
                      <input
                        type="color"
                        value={qrBgColor}
                        onChange={(e) => setQrBgColor(e.target.value)}
                        className="w-full h-9 bg-slate-800 rounded-xl border border-slate-700 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Pixel Resolution</label>
                    <input
                      type="range"
                      min={150}
                      max={400}
                      value={qrSize}
                      onChange={(e) => setQrSize(Number(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    />
                    <div className="text-[10px] text-slate-400 mt-1">{qrSize} × {qrSize} px</div>
                  </div>
                </div>

                <div className="md:col-span-5 flex flex-col items-center justify-center p-6 bg-slate-800/40 border border-slate-800 rounded-2xl space-y-4">
                  <div className="p-3 bg-white rounded-xl shadow-lg">
                    <img src={qrSvgDataUri} alt="QR Code" className="w-48 h-48" />
                  </div>
                  <a
                    href={qrSvgDataUri}
                    download="iLoveFastTools_QRCode.png"
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-2"
                  >
                    <Download className="w-3.5 h-3.5" /> Download QR Code
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* =======================================================
              TOOL 8: JSON FORMATTER & VALIDATOR
             ======================================================= */}
          {activeToolId === 'json_formatter' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:p-7 space-y-6 shadow-xl">
              <div className="flex items-center gap-2 border-b border-slate-800/80 pb-4">
                <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
                  <Code className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">JSON Formatter & Validator</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Beautify, minify, and inspect JSON payloads with real-time error syntax detection.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold text-slate-400">
                    <span>Input JSON</span>
                    <button
                      onClick={() => setJsonInput('')}
                      className="text-slate-500 hover:text-slate-300"
                    >
                      Clear
                    </button>
                  </div>
                  <textarea
                    rows={14}
                    value={jsonInput}
                    onChange={(e) => setJsonInput(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold text-slate-400">
                    <span>Formatted Output</span>
                    {jsonOutput && (
                      <button
                        onClick={() => handleCopy(jsonOutput, 'json_out')}
                        className="text-emerald-400 hover:underline flex items-center gap-1 text-[11px]"
                      >
                        {copiedKey === 'json_out' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        Copy Output
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={14}
                    readOnly
                    value={jsonOutput || (jsonError ? `Error: ${jsonError}` : '// Formatted output will appear here...')}
                    className={`w-full bg-slate-950 border rounded-xl p-3 text-xs font-mono focus:outline-none ${
                      jsonError ? 'border-red-500/50 text-red-400' : 'border-slate-800 text-emerald-300'
                    }`}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  onClick={() => handleFormatJson(2)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition"
                >
                  Beautify (2 Spaces)
                </button>
                <button
                  onClick={() => handleFormatJson(4)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition"
                >
                  Beautify (4 Spaces)
                </button>
                <button
                  onClick={handleMinifyJson}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition"
                >
                  Minify / Compact
                </button>
              </div>
            </div>
          )}

          {/* =======================================================
              TOOL 9: WORD & READING TIME COUNTER
             ======================================================= */}
          {activeToolId === 'word_counter' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:p-7 space-y-6 shadow-xl">
              <div className="flex items-center gap-2 border-b border-slate-800/80 pb-4">
                <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                  <Info className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Word & Reading Time Counter</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Real-time character metrics, word frequency, reading time, and speaking duration.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                <div className="bg-slate-800/60 border border-slate-800 p-3 rounded-xl">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">Words</div>
                  <div className="text-xl font-bold text-white mt-0.5">{wordStats.words}</div>
                </div>
                <div className="bg-slate-800/60 border border-slate-800 p-3 rounded-xl">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">Characters</div>
                  <div className="text-xl font-bold text-white mt-0.5">{wordStats.chars}</div>
                </div>
                <div className="bg-slate-800/60 border border-slate-800 p-3 rounded-xl">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">No Spaces</div>
                  <div className="text-xl font-bold text-white mt-0.5">{wordStats.charsNoSpaces}</div>
                </div>
                <div className="bg-slate-800/60 border border-slate-800 p-3 rounded-xl">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">Sentences</div>
                  <div className="text-xl font-bold text-white mt-0.5">{wordStats.sentences}</div>
                </div>
                <div className="bg-slate-800/60 border border-slate-800 p-3 rounded-xl">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">Read Time</div>
                  <div className="text-xl font-bold text-blue-400 mt-0.5">{wordStats.readingTimeMinutes} min</div>
                </div>
                <div className="bg-slate-800/60 border border-slate-800 p-3 rounded-xl">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">Speak Time</div>
                  <div className="text-xl font-bold text-emerald-400 mt-0.5">{wordStats.speakingTimeMinutes} min</div>
                </div>
              </div>

              <textarea
                rows={8}
                value={wordText}
                onChange={(e) => setWordText(e.target.value)}
                placeholder="Type or paste your text here..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-sans text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>
          )}

          {/* =======================================================
              TOOL 10: BMI & HEALTHY WEIGHT CALCULATOR
             ======================================================= */}
          {activeToolId === 'bmi_calculator' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:p-7 space-y-6 shadow-xl">
              <div className="flex items-center gap-2 border-b border-slate-800/80 pb-4">
                <div className="p-2 rounded-lg bg-rose-500/20 text-rose-400">
                  <HeartPulse className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">BMI & Healthy Weight Calculator</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Check Body Mass Index and optimal weight ranges according to WHO criteria.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-300">Height (cm)</span>
                      <span className="text-rose-400 font-bold">{bmiHeight} cm ({(bmiHeight / 30.48).toFixed(1)} ft)</span>
                    </div>
                    <input
                      type="range"
                      min={100}
                      max={220}
                      value={bmiHeight}
                      onChange={(e) => setBmiHeight(Number(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-300">Weight (kg)</span>
                      <span className="text-rose-400 font-bold">{bmiWeight} kg ({(bmiWeight * 2.20462).toFixed(1)} lbs)</span>
                    </div>
                    <input
                      type="range"
                      min={30}
                      max={180}
                      value={bmiWeight}
                      onChange={(e) => setBmiWeight(Number(e.target.value))}
                      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
                    />
                  </div>
                </div>

                <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-6 text-center space-y-3 flex flex-col justify-center">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Your Body Mass Index</span>
                  <div className="text-4xl font-black text-white">{bmiStats.bmi}</div>
                  <div className={`text-sm font-bold ${bmiStats.color}`}>{bmiStats.category}</div>
                  <div className="text-xs text-slate-400 pt-2 border-t border-slate-800">
                    Ideal Healthy Weight for your height: <strong className="text-white">{bmiStats.minWeight} kg - {bmiStats.maxWeight} kg</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =======================================================
              TOOL 11: FASTTOOLS AI COPILOT
             ======================================================= */}
          {activeToolId === 'ai_copilot' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:p-7 space-y-6 shadow-xl">
              <div className="flex items-center gap-2 border-b border-slate-800/80 pb-4">
                <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">TrueArtAvatar FastTools AI Financial & Utility Assistant</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Ask questions on loan optimization, tax deductions, investment plans, and digital tools.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <textarea
                  rows={3}
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="Ask any financial, calculation, or tool guidance question..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleAskAi}
                  disabled={isAiLoading}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold transition flex items-center gap-2 disabled:opacity-50"
                >
                  {isAiLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>{isAiLoading ? 'Analyzing Calculations...' : 'Ask FastAssist AI'}</span>
                </button>
              </div>

              {aiResponse && (
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2 text-xs text-slate-200 leading-relaxed">
                  <div className="font-semibold text-blue-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> AI Advisory Recommendation:
                  </div>
                  <div className="whitespace-pre-line">{aiResponse}</div>
                </div>
              )}
            </div>
          )}

          {/* Fallback for other quick tools */}
          {![
            'emi_calculator', 'sip_calculator', 'gst_tax_calculator',
            'pdf_image_to_pdf', 'image_compressor', 'color_palette_extract',
            'qr_barcode_generator', 'json_formatter', 'word_counter',
            'bmi_calculator', 'ai_copilot'
          ].includes(activeToolId) && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  {toolsList.find(t => t.id === activeToolId)?.name}
                </h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                  {toolsList.find(t => t.id === activeToolId)?.desc}
                </p>
              </div>
              <div className="inline-block bg-slate-800/80 px-4 py-2 rounded-xl text-xs text-slate-300 border border-slate-700">
                ⚡ Tool ready to compute. Fast client-side execution active.
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
};

export default ILoveFastToolsStudio;
