import { useState, useRef, useEffect } from 'react';
import { X, Globe, Loader2, Check, DownloadCloud, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useToast } from './ToastContext';
import { AnimatedActionButton } from './AnimatedActionButton';

interface WebsiteScraperModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ScrapedPage {
  id: string;
  title: string;
  url: string;
  selected: boolean;
}

const mockScrapedPages: Omit<ScrapedPage, 'selected'>[] = [
  { id: '1', title: 'Home', url: '/' },
  { id: '2', title: 'About Us', url: '/about' },
  { id: '3', title: 'Pricing', url: '/pricing' },
  { id: '4', title: 'Features', url: '/features' },
  { id: '5', title: 'Documentation', url: '/docs' },
  { id: '6', title: 'API Reference', url: '/docs/api' },
  { id: '7', title: 'Getting Started', url: '/docs/getting-started' },
  { id: '8', title: 'Blog', url: '/blog' },
  { id: '9', title: 'Contact', url: '/contact' },
  { id: '10', title: 'Privacy Policy', url: '/privacy' },
  { id: '11', title: 'Terms of Service', url: '/terms' },
  { id: '12', title: 'FAQ', url: '/faq' },
  { id: '13', title: 'Support', url: '/support' },
  { id: '14', title: 'Changelog', url: '/changelog' },
  { id: '15', title: 'Integrations', url: '/integrations' },
  { id: '16', title: 'Security', url: '/security' },
  { id: '17', title: 'Careers', url: '/careers' },
  { id: '18', title: 'Partners', url: '/partners' },
  { id: '19', title: 'Use Cases', url: '/use-cases' },
  { id: '20', title: 'Resources', url: '/resources' },
  { id: '21', title: 'Case Studies', url: '/case-studies' },
  { id: '22', title: 'Webinars', url: '/webinars' },
  { id: '23', title: 'Downloads', url: '/downloads' },
  { id: '24', title: 'Community', url: '/community' },
];

type Step = 'input' | 'scanning' | 'selection';

export function WebsiteScraperModal({ isOpen, onClose }: WebsiteScraperModalProps) {
  const toast = useToast();
  const urlInputRef = useRef<HTMLInputElement>(null);
  
  const [step, setStep] = useState<Step>('input');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [includeSubdomains, setIncludeSubdomains] = useState(false);
  const [pages, setPages] = useState<ScrapedPage[]>([]);
  const [scanningMessage, setScanningMessage] = useState('Crawling sitemap...');
  const [isProcessing, setIsProcessing] = useState(false);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setTimeout(() => {
        setStep('input');
        setWebsiteUrl('');
        setIncludeSubdomains(false);
        setPages([]);
        setScanningMessage('Crawling sitemap...');
      }, 300);
    }
  }, [isOpen]);

  // Auto-focus URL input when modal opens
  useEffect(() => {
    if (isOpen && step === 'input' && urlInputRef.current) {
      setTimeout(() => urlInputRef.current?.focus(), 100);
    }
  }, [isOpen, step]);

  // Scanning animation messages
  useEffect(() => {
    if (step === 'scanning') {
      const messages = [
        'Crawling sitemap...',
        `Found ${mockScrapedPages.length} pages...`,
        'Analyzing structure...'
      ];
      
      let currentIndex = 0;
      setScanningMessage(messages[0]);
      
      const interval = setInterval(() => {
        currentIndex++;
        if (currentIndex < messages.length) {
          setScanningMessage(messages[currentIndex]);
        }
      }, 800);

      // Transition to selection after 2 seconds
      const timeout = setTimeout(() => {
        const pagesWithSelection = mockScrapedPages.map(page => ({
          ...page,
          selected: true // All selected by default
        }));
        setPages(pagesWithSelection);
        setStep('selection');
      }, 2000);

      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
      };
    }
  }, [step]);

  const handleStartScan = () => {
    if (!websiteUrl.trim()) {
      toast.error('URL Required', 'Please enter a valid website URL.');
      return;
    }
    setStep('scanning');
  };

  const togglePage = (id: string) => {
    setPages(prev => prev.map(page => 
      page.id === id ? { ...page, selected: !page.selected } : page
    ));
  };

  const toggleSelectAll = () => {
    const allSelected = pages.every(page => page.selected);
    setPages(prev => prev.map(page => ({ ...page, selected: !allSelected })));
  };

  const handleAddSources = async () => {
    const selectedPages = pages.filter(page => page.selected);
    
    if (selectedPages.length === 0) {
      toast.error('No Pages Selected', 'Please select at least one page to add.');
      return;
    }

    setIsProcessing(true);

    try {
      // Show loading state for better UX (minimum 800ms)
      const [result] = await Promise.all([
        new Promise(resolve => setTimeout(resolve, 1200)),
        // Your actual API call would go here
        // await importPages(selectedPages)
      ]);
      
      toast.success(
        'Website Sources Added',
        `${selectedPages.length} page${selectedPages.length > 1 ? 's' : ''} from ${websiteUrl} added to knowledge base.`
      );
      
      // Small delay before closing to show success state
      await new Promise(resolve => setTimeout(resolve, 300));
      onClose();
    } catch (error) {
      toast.error('Failed to Add Sources', 'Please try again or contact support.');
    } finally {
      setIsProcessing(false);
    }
  };

  const selectedCount = pages.filter(page => page.selected).length;
  const allSelected = pages.length > 0 && pages.every(page => page.selected);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Glass Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-[2px] z-[200] flex items-center justify-center p-4"
            onClick={onClose}
          >
            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="bg-white w-[600px] max-h-[90vh] rounded-xl shadow-2xl overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <AnimatePresence mode="wait">
                {/* PHASE 1: INPUT URL */}
                {step === 'input' && (
                  <motion.div
                    key="input"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col"
                  >
                    {/* Header */}
                    <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-slate-50">
                          <Globe className="w-5 h-5 text-emerald-600" strokeWidth={2} />
                        </div>
                        <h2
                          className="text-slate-900"
                          style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1rem', fontWeight: 700 }}
                        >
                          Add Website Source
                        </h2>
                      </div>
                      <button
                        onClick={onClose}
                        className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                        aria-label="Close modal"
                      >
                        <X className="w-4 h-4" strokeWidth={2} />
                      </button>
                    </div>

                    {/* Content */}
                    <div className="p-6 space-y-6">
                      {/* URL Input */}
                      <div>
                        <label
                          className="block text-slate-700 mb-3"
                          style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.875rem', fontWeight: 600 }}
                        >
                          Website URL
                        </label>
                        <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
                          <Globe className="w-5 h-5 text-slate-400" strokeWidth={2} />
                          <input
                            ref={urlInputRef}
                            type="url"
                            value={websiteUrl}
                            onChange={(e) => setWebsiteUrl(e.target.value)}
                            placeholder="https://example.com"
                            className="flex-1 text-lg outline-none placeholder:text-slate-300"
                            style={{ fontFamily: 'Inter, sans-serif' }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                handleStartScan();
                              }
                            }}
                          />
                        </div>
                      </div>

                      {/* Settings */}
                      <div className="space-y-3">
                        <label
                          className="block text-slate-700"
                          style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.875rem', fontWeight: 600 }}
                        >
                          Crawl Options
                        </label>
                        
                        {/* Include Subdomains Checkbox */}
                        <label className="flex items-center gap-3 cursor-pointer group">
                          <div className="relative">
                            <input
                              type="checkbox"
                              checked={includeSubdomains}
                              onChange={(e) => setIncludeSubdomains(e.target.checked)}
                              className="peer sr-only"
                            />
                            <div className="w-4 h-4 border-2 border-slate-300 rounded peer-checked:bg-slate-900 peer-checked:border-slate-900 transition-all duration-200 flex items-center justify-center">
                              <svg
                                className={`w-3 h-3 text-white transition-transform duration-200 ${
                                  includeSubdomains ? 'scale-100' : 'scale-0'
                                }`}
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={3}
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          </div>
                          <span
                            className="text-slate-700 group-hover:text-slate-900 transition-colors"
                            style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.875rem' }}
                          >
                            Include subdomains (e.g., blog.example.com)
                          </span>
                        </label>
                      </div>

                      {/* Info Box */}
                      <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg">
                        <p
                          className="text-blue-900"
                          style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.75rem', lineHeight: '1.5' }}
                        >
                          We'll crawl your website and discover all linked pages. You can then select which pages to include in your knowledge base.
                        </p>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-end">
                      <motion.button
                        onClick={handleStartScan}
                        disabled={!websiteUrl.trim()}
                        whileHover={websiteUrl.trim() ? { scale: 1.02 } : {}}
                        whileTap={websiteUrl.trim() ? { scale: 0.98 } : {}}
                        className={`
                          px-6 py-2 rounded-lg font-semibold transition-all flex items-center gap-2
                          ${websiteUrl.trim()
                            ? 'bg-slate-900 hover:bg-black text-white shadow-sm'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          }
                        `}
                        style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.875rem' }}
                      >
                        Start Scan
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {/* PHASE 2: SCANNING STATE */}
                {step === 'scanning' && (
                  <motion.div
                    key="scanning"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col items-center justify-center py-24 px-6"
                  >
                    <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-4" strokeWidth={2.5} />
                    <AnimatePresence mode="wait">
                      <motion.p
                        key={scanningMessage}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                        className="text-slate-600"
                        style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.875rem', fontWeight: 500 }}
                      >
                        {scanningMessage}
                      </motion.p>
                    </AnimatePresence>
                  </motion.div>
                )}

                {/* PHASE 3: PAGE SELECTION */}
                {step === 'selection' && (
                  <motion.div
                    key="selection"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="h-[600px] flex flex-col"
                  >
                    {/* SECTION 1: FIXED HEADER */}
                    <div className="flex-none px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                      <div>
                        <h2
                          className="text-slate-900"
                          style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.125rem', fontWeight: 700 }}
                        >
                          Found {pages.length} Pages
                        </h2>
                        <p
                          className="text-slate-500 mt-0.5"
                          style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.6875rem' }}
                        >
                          {websiteUrl}
                        </p>
                      </div>
                      <button
                        onClick={onClose}
                        className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                        aria-label="Close modal"
                      >
                        <X className="w-4 h-4" strokeWidth={2} />
                      </button>
                    </div>

                    {/* Select All Bar */}
                    <div className="flex-none px-6 py-3 border-b border-slate-100 bg-slate-50">
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <div className="relative">
                          <input
                            type="checkbox"
                            checked={allSelected}
                            onChange={toggleSelectAll}
                            className="peer sr-only"
                          />
                          <div className="w-4 h-4 border-2 border-slate-300 rounded peer-checked:bg-slate-900 peer-checked:border-slate-900 transition-all duration-200 flex items-center justify-center">
                            <svg
                              className={`w-3 h-3 text-white transition-transform duration-200 ${
                                allSelected ? 'scale-100' : 'scale-0'
                              }`}
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={3}
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                        </div>
                        <span
                          className="text-slate-600"
                          style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.875rem', fontWeight: 500 }}
                        >
                          Select All
                        </span>
                      </label>
                    </div>

                    {/* SECTION 2: SCROLLABLE BODY */}
                    <div className="flex-1 overflow-y-auto p-2">
                      {pages.map((page) => (
                        <label
                          key={page.id}
                          className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer group mb-1"
                        >
                          <div className="relative mt-1">
                            <input
                              type="checkbox"
                              checked={page.selected}
                              onChange={() => togglePage(page.id)}
                              className="peer sr-only"
                            />
                            <div className="w-4 h-4 border-2 border-slate-300 rounded peer-checked:bg-slate-900 peer-checked:border-slate-900 transition-all duration-200 flex items-center justify-center group-hover:border-slate-400">
                              <svg
                                className={`w-3 h-3 text-white transition-transform duration-200 ${
                                  page.selected ? 'scale-100' : 'scale-0'
                                }`}
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={3}
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p
                              className="text-slate-800 group-hover:text-blue-600 transition-colors"
                              style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.875rem', fontWeight: 600 }}
                            >
                              {page.title}
                            </p>
                            <p
                              className="text-slate-400 font-mono mt-0.5"
                              style={{ 
                                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                                fontSize: '0.6875rem' 
                              }}
                            >
                              {websiteUrl.replace(/^https?:\/\//, '')}{page.url}
                            </p>
                          </div>
                          <span
                            className="text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded ml-auto mt-1 flex-shrink-0"
                            style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.625rem', fontWeight: 700 }}
                          >
                            200 OK
                          </span>
                        </label>
                      ))}
                    </div>

                    {/* SECTION 3: FIXED FOOTER */}
                    <div className="flex-none px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                      <span
                        className="text-slate-500"
                        style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.75rem', fontWeight: 500 }}
                      >
                        {selectedCount} page{selectedCount !== 1 ? 's' : ''} selected
                      </span>
                      <AnimatedActionButton
                        idleText="Import Pages"
                        loadingText="Importing..."
                        idleIcon={DownloadCloud}
                        loadingIcon={Loader2}
                        isLoading={isProcessing}
                        disabled={selectedCount === 0}
                        onClick={handleAddSources}
                        variant="dark"
                        size="sm"
                        className="shadow-lg"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}