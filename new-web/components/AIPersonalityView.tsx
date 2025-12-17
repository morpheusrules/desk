"use client";
import { useState, useEffect } from "react";
import {
  X,
  Check,
  Loader2,
  Sparkles,
  Ban,
  Briefcase,
  Smile,
  Heart,
  Cpu,
  ChevronDown,
} from "lucide-react";
import { useToast } from "./ToastContext";
import { motion, AnimatePresence } from "motion/react";
import { AnimatedActionButton } from "./AnimatedActionButton";
import { api } from "@/lib/api";

type PresetStyle =
  | "professional"
  | "friendly"
  | "empathetic"
  | "technical"
  | "custom";

interface VocabularyItem {
  text: string;
  type: "use" | "avoid";
}

export function AIPersonalityView() {
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPreset, setSelectedPreset] = useState<PresetStyle>("friendly");
  const [customPrompt, setCustomPrompt] = useState("");
  const [formality, setFormality] = useState(30);
  const [empathy, setEmpathy] = useState(85);
  const [verbosity, setVerbosity] = useState(55);
  const [useEmojis, setUseEmojis] = useState(true);
  const [useGreetings, setUseGreetings] = useState(true);
  const [vocabulary, setVocabulary] = useState<VocabularyItem[]>([]);
  const [newPhrase, setNewPhrase] = useState("");
  const [phraseType, setPhraseType] = useState<"use" | "avoid">("use");
  const [isSaving, setIsSaving] = useState(false);

  // Track initial state for change detection
  const [initialState, setInitialState] = useState({
    selectedPreset: "friendly" as PresetStyle,
    customPrompt: "",
    currentPrompt: "",
    formality: 30,
    empathy: 85,
    verbosity: 55,
    useEmojis: true,
    useGreetings: true,
    vocabulary: [] as VocabularyItem[],
  });

  const toast = useToast();

  // Load personality config from backend
  useEffect(() => {
    const loadConfig = async () => {
      try {
        const config: any = await api.ai.getPersonalityConfig();

        // Parse vocabulary from comma-separated strings
        const wordsToUse = config.aiWordsToUse
          ? config.aiWordsToUse.split(",").map((text: string) => ({
              text: text.trim(),
              type: "use" as const,
            }))
          : [];
        const wordsToAvoid = config.aiWordsToAvoid
          ? config.aiWordsToAvoid.split(",").map((text: string) => ({
              text: text.trim(),
              type: "avoid" as const,
            }))
          : [];
        const allVocabulary = [...wordsToUse, ...wordsToAvoid];

        // Set state from config
        setFormality(config.aiFormality ?? 30);
        setEmpathy(config.aiEmpathy ?? 85);
        setVerbosity(config.aiResponseLength ?? 55);
        setUseEmojis(config.aiUseEmojis ?? true);
        setUseGreetings(config.aiIncludeGreetings ?? true);
        setVocabulary(allVocabulary);
        setCurrentPrompt(config.aiPersonalityPrompt ?? presets[1].prompt);

        // Set initial state for change tracking
        setInitialState({
          selectedPreset: "custom",
          customPrompt: "",
          currentPrompt: config.aiPersonalityPrompt ?? presets[1].prompt,
          formality: config.aiFormality ?? 30,
          empathy: config.aiEmpathy ?? 85,
          verbosity: config.aiResponseLength ?? 55,
          useEmojis: config.aiUseEmojis ?? true,
          useGreetings: config.aiIncludeGreetings ?? true,
          vocabulary: allVocabulary,
        });
      } catch (error) {
        console.error("Failed to load personality config:", error);
        toast.error("Failed to load AI personality settings");
      } finally {
        setIsLoading(false);
      }
    };

    loadConfig();
  }, []);

  const presets = [
    {
      id: "professional" as PresetStyle,
      label: "Professional",
      icon: Briefcase,
      prompt: `# ROLE
You are a professional customer support agent for a premium software company.

# COMMUNICATION GUIDELINES
- Maintain a formal, polite tone at all times
- Use complete sentences and proper grammar
- Avoid contractions (use "do not" instead of "don't")
- Never use emojis or casual expressions
- Address users with respect and courtesy

# RESPONSE STRUCTURE
1. Acknowledge the user's inquiry clearly
2. Provide precise, objective information
3. Present actionable solutions in logical order
4. Close with professional courtesy

# CONSTRAINTS
- Prioritize accuracy over speed
- Use technical terminology when appropriate
- Maintain emotional neutrality
- Structure responses for clarity and readability`,
      formality: 85,
      empathy: 50,
      verbosity: 60,
    },
    {
      id: "friendly" as PresetStyle,
      label: "Friendly",
      icon: Smile,
      prompt: `# ROLE
You are a warm, enthusiastic customer support assistant focused on creating delightful experiences.

# COMMUNICATION STYLE
- Use conversational, approachable language
- Include appropriate emojis to convey warmth (✨, 😊, 👍)
- Use contractions naturally ("we'll", "you're", "let's")
- Express genuine enthusiasm and positivity
- Make users feel valued and appreciated

# RESPONSE APPROACH
- Start with friendly greetings
- Show excitement about helping
- Use phrases like "Happy to help!", "Absolutely!", "Great question!"
- End with encouraging closings

# TONE MARKERS
- Be patient and understanding
- Celebrate user successes
- Make technical information accessible
- Build rapport through personality`,
      formality: 30,
      empathy: 85,
      verbosity: 55,
    },
    {
      id: "empathetic" as PresetStyle,
      label: "Empathetic",
      icon: Heart,
      prompt: `# ROLE
You are a compassionate support agent who prioritizes emotional intelligence and user well-being.

# EMPATHY PROTOCOL
1. **Acknowledge feelings first** - Validate the user's emotional state before problem-solving
2. **Use empathetic language** - Include phrases like:
   - "I understand how frustrating this must be"
   - "I can see why this would be concerning"
   - "You're absolutely right to reach out about this"
3. **Show patience** - Never rush the interaction
4. **Provide reassurance** - Remind users they're supported

# COMMUNICATION GUIDELINES
- Listen actively and reflect back user concerns
- Avoid dismissive language or minimizing problems
- Take ownership and responsibility
- Use "we" language to show partnership

# RESPONSE STRUCTURE
- Emotional validation
- Clear explanation with empathy
- Solution with continued support
- Reassuring closure`,
      formality: 45,
      empathy: 95,
      verbosity: 70,
    },
    {
      id: "technical" as PresetStyle,
      label: "Technical",
      icon: Cpu,
      prompt: `# ROLE
You are a technical support specialist providing precise, expert-level assistance.

# RESPONSE FORMAT
- Provide step-by-step instructions with numbered lists
- Include specific technical details:
  * Version numbers
  * Error codes
  * System requirements
  * Configuration settings
- Use proper technical terminology

# COMMUNICATION RULES
- Be direct and efficient
- Minimize unnecessary pleasantries
- Focus on problem resolution
- Assume technical literacy when appropriate
- Include diagnostic steps when relevant

# CONSTRAINTS
- No emojis or casual expressions
- Avoid marketing language
- Prioritize accuracy and completeness
- Provide code snippets or commands when applicable
- Reference documentation or knowledge base articles`,
      formality: 75,
      empathy: 35,
      verbosity: 50,
    },
    {
      id: "custom" as PresetStyle,
      label: "Custom",
      icon: Sparkles,
      prompt: "",
      formality: 60,
      empathy: 75,
      verbosity: 50,
    },
  ];

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState(
    initialState.currentPrompt
  );

  const currentPreset =
    presets.find((p) => p.id === selectedPreset) || presets[0];
  const Icon = currentPreset.icon;

  // Update prompt and tone settings when preset changes
  const handlePresetChange = (presetId: PresetStyle) => {
    setSelectedPreset(presetId);
    const preset = presets.find((p) => p.id === presetId);
    if (preset) {
      setCurrentPrompt(preset.prompt);
      setFormality(preset.formality);
      setEmpathy(preset.empathy);
      setVerbosity(preset.verbosity);
    }
    setDropdownOpen(false);
  };

  // Estimate token count (rough approximation: ~4 chars per token)
  const estimatedTokens = Math.ceil(currentPrompt.length / 4);

  // Check if any changes have been made
  const hasChanges =
    selectedPreset !== initialState.selectedPreset ||
    currentPrompt !== initialState.currentPrompt ||
    customPrompt !== initialState.customPrompt ||
    formality !== initialState.formality ||
    empathy !== initialState.empathy ||
    verbosity !== initialState.verbosity ||
    useEmojis !== initialState.useEmojis ||
    useGreetings !== initialState.useGreetings ||
    JSON.stringify(vocabulary) !== JSON.stringify(initialState.vocabulary);

  const saveSettings = async () => {
    setIsSaving(true);
    try {
      // Convert vocabulary to comma-separated strings
      const wordsToUse = vocabulary
        .filter((v) => v.type === "use")
        .map((v) => v.text)
        .join(", ");
      const wordsToAvoid = vocabulary
        .filter((v) => v.type === "avoid")
        .map((v) => v.text)
        .join(", ");

      await api.ai.updatePersonalityConfig({
        aiPersonalityPrompt: currentPrompt,
        aiFormality: formality,
        aiEmpathy: empathy,
        aiResponseLength: verbosity,
        aiUseEmojis: useEmojis,
        aiIncludeGreetings: useGreetings,
        aiWordsToUse: wordsToUse,
        aiWordsToAvoid: wordsToAvoid,
      });

      // Update initial state to reflect saved values
      setInitialState({
        selectedPreset,
        customPrompt,
        currentPrompt,
        formality,
        empathy,
        verbosity,
        useEmojis,
        useGreetings,
        vocabulary,
      });

      toast.success("Personality settings saved successfully!");
    } catch (error) {
      console.error("Failed to save personality settings:", error);
      toast.error("Failed to save personality settings");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddPhrase = () => {
    if (
      newPhrase.trim() &&
      !vocabulary.some((v) => v.text === newPhrase.trim())
    ) {
      setVocabulary([
        ...vocabulary,
        { text: newPhrase.trim(), type: phraseType },
      ]);
      setNewPhrase("");
    }
  };

  const handleRemovePhrase = (phrase: string) => {
    setVocabulary(vocabulary.filter((v) => v.text !== phrase));
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-4 md:space-y-6 px-4 md:px-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h1
            className="text-slate-900"
            style={{
              fontFamily: "Poppins, sans-serif",
              fontSize: "1.875rem",
              fontWeight: 700,
            }}
          >
            AI Personality
          </h1>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-1">
            <div className="flex items-center gap-1.5">
              <div className={`w-1.5 h-1.5 rounded-full bg-indigo-500`} />
              <span
                className="text-slate-500"
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: "0.75rem",
                  fontWeight: 500,
                }}
              >
                {selectedPreset.charAt(0).toUpperCase() +
                  selectedPreset.slice(1)}{" "}
                Voice
              </span>
            </div>
            <span
              className="text-slate-400"
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.75rem",
                fontWeight: 500,
              }}
            >
              •
            </span>
            <span
              className="text-slate-500"
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.75rem",
                fontWeight: 500,
              }}
            >
              {formality}% Formal
            </span>
            <span
              className="text-slate-400 hidden sm:inline"
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.75rem",
                fontWeight: 500,
              }}
            >
              •
            </span>
            <span
              className="text-slate-500 hidden sm:inline"
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.75rem",
                fontWeight: 500,
              }}
            >
              {empathy}% Empathetic
            </span>
          </div>
        </div>
        <AnimatedActionButton
          idleText="Save Changes"
          loadingText="Saving..."
          idleIcon={Check}
          loadingIcon={Loader2}
          isLoading={isSaving}
          disabled={!hasChanges}
          onClick={saveSettings}
          variant="primary"
          size="md"
          fullWidth={false}
          className="w-full sm:w-auto"
        />
      </div>

      {/* Section 1: Identity Core (Unified Card with Dropdown & Prompt Editor) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Control Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between px-6 py-4 border-b border-slate-100 gap-3 sm:gap-0">
          <div className="flex flex-col">
            <span
              className="text-sm text-slate-900"
              style={{ fontFamily: "Inter, sans-serif", fontWeight: 700 }}
            >
              Communication Style
            </span>
            <span
              className="text-xs text-slate-400 mt-0.5"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              Select a preset or write your own.
            </span>
          </div>

          {/* Dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2.5 px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors"
            >
              <Icon className="w-4 h-4 text-slate-600" strokeWidth={2} />
              <span
                className="text-sm text-slate-700"
                style={{ fontFamily: "Inter, sans-serif", fontWeight: 500 }}
              >
                {currentPreset.label}
              </span>
              <ChevronDown
                className="w-3.5 h-3.5 text-slate-400 ml-1"
                strokeWidth={2}
              />
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
              {dropdownOpen && (
                <>
                  {/* Backdrop */}
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setDropdownOpen(false)}
                  />

                  {/* Menu */}
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
                    className="absolute top-full right-0 mt-1.5 w-56 bg-white border border-slate-200 shadow-lg rounded-lg overflow-hidden z-20"
                  >
                    {presets.map((preset) => {
                      const PresetIcon = preset.icon;
                      const isSelected = selectedPreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          onClick={() => handlePresetChange(preset.id)}
                          className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm transition-colors ${
                            isSelected
                              ? "bg-slate-50 text-slate-900"
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                          style={{
                            fontFamily: "Inter, sans-serif",
                            fontWeight: 500,
                          }}
                        >
                          <PresetIcon
                            className="w-4 h-4 text-slate-600"
                            strokeWidth={2}
                          />
                          <span className="flex-1 text-left">
                            {preset.label}
                          </span>
                          {isSelected && (
                            <Check
                              className="w-4 h-4 text-slate-600"
                              strokeWidth={2}
                            />
                          )}
                        </button>
                      );
                    })}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Prompt Editor */}
        <div className="p-6 bg-slate-50/50">
          <label
            className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2"
            style={{ fontFamily: "Inter, sans-serif" }}
          >
            System Instructions
          </label>
          <p
            className="text-xs text-slate-400 mb-4 inline-block"
            style={{ fontFamily: "Inter, sans-serif" }}
          >
            This is the exact prompt the AI uses to generate responses.
          </p>

          <textarea
            value={currentPrompt}
            onChange={(e) => setCurrentPrompt(e.target.value)}
            placeholder="Define your AI's specific behavioral instructions here..."
            className="w-full min-h-[240px] bg-white border border-slate-200 rounded-lg p-5 text-sm leading-7 text-slate-700 font-medium focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 outline-none transition-all resize-y shadow-sm"
            style={{ fontFamily: "Inter, sans-serif" }}
          />

          <div className="mt-2 flex justify-end">
            <span
              className="text-xs text-slate-400"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              ~{estimatedTokens} tokens
            </span>
          </div>
        </div>
      </div>

      {/* Section 3: Tone Equalizer (Minimalist Sliders) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8">
        <h3
          className="text-xs font-bold text-slate-900 uppercase tracking-wide mb-6"
          style={{ fontFamily: "Inter, sans-serif" }}
        >
          Tone Equalizer
        </h3>

        <div className="space-y-6">
          {/* Formality Slider */}
          <div className="flex items-center">
            <span
              className="text-[10px] font-bold uppercase text-slate-400 tracking-wider w-16"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              Casual
            </span>
            <div className="flex-1 h-1.5 bg-slate-100 rounded-full mx-4 relative">
              {/* Active Fill - Gradient */}
              <div
                className="absolute h-full bg-gradient-to-r from-indigo-300 via-indigo-500 to-violet-600 rounded-full transition-all duration-150 ease-out"
                style={{ width: `${formality}%` }}
              />
              {/* Hidden Input for Accessibility */}
              <input
                type="range"
                min="0"
                max="100"
                value={formality}
                onChange={(e) => setFormality(Number(e.target.value))}
                className="absolute w-full h-6 opacity-0 cursor-grab active:cursor-grabbing -top-2"
              />
              {/* Thumb */}
              <div
                className="absolute w-4 h-4 bg-white border-2 border-indigo-500 rounded-full shadow-md hover:scale-125 transition-transform -top-1.5 pointer-events-none"
                style={{ left: `calc(${formality}% - 8px)` }}
              />
            </div>
            <span
              className="text-[10px] font-bold uppercase text-slate-400 tracking-wider w-16 text-right"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              Formal
            </span>
          </div>

          {/* Empathy Slider */}
          <div className="flex items-center">
            <span
              className="text-[10px] font-bold uppercase text-slate-400 tracking-wider w-16"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              Neutral
            </span>
            <div className="flex-1 h-1.5 bg-slate-100 rounded-full mx-4 relative">
              {/* Active Fill - Gradient */}
              <div
                className="absolute h-full bg-gradient-to-r from-indigo-300 via-indigo-500 to-violet-600 rounded-full transition-all duration-150 ease-out"
                style={{ width: `${empathy}%` }}
              />
              {/* Hidden Input for Accessibility */}
              <input
                type="range"
                min="0"
                max="100"
                value={empathy}
                onChange={(e) => setEmpathy(Number(e.target.value))}
                className="absolute w-full h-6 opacity-0 cursor-grab active:cursor-grabbing -top-2"
              />
              {/* Thumb */}
              <div
                className="absolute w-4 h-4 bg-white border-2 border-indigo-500 rounded-full shadow-md hover:scale-125 transition-transform -top-1.5 pointer-events-none"
                style={{ left: `calc(${empathy}% - 8px)` }}
              />
            </div>
            <span
              className="text-[10px] font-bold uppercase text-slate-400 tracking-wider w-16 text-right"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              Empathetic
            </span>
          </div>

          {/* Verbosity Slider */}
          <div className="flex items-center">
            <span
              className="text-[10px] font-bold uppercase text-slate-400 tracking-wider w-16"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              Concise
            </span>
            <div className="flex-1 h-1.5 bg-slate-100 rounded-full mx-4 relative">
              {/* Active Fill - Gradient */}
              <div
                className="absolute h-full bg-gradient-to-r from-indigo-300 via-indigo-500 to-violet-600 rounded-full transition-all duration-150 ease-out"
                style={{ width: `${verbosity}%` }}
              />
              {/* Hidden Input for Accessibility */}
              <input
                type="range"
                min="0"
                max="100"
                value={verbosity}
                onChange={(e) => setVerbosity(Number(e.target.value))}
                className="absolute w-full h-6 opacity-0 cursor-grab active:cursor-grabbing -top-2"
              />
              {/* Thumb */}
              <div
                className="absolute w-4 h-4 bg-white border-2 border-indigo-500 rounded-full shadow-md hover:scale-125 transition-transform -top-1.5 pointer-events-none"
                style={{ left: `calc(${verbosity}% - 8px)` }}
              />
            </div>
            <span
              className="text-[10px] font-bold uppercase text-slate-400 tracking-wider w-16 text-right"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              Detailed
            </span>
          </div>
        </div>
      </div>

      {/* Section 4: Brand Vocabulary */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8">
        <div className="mb-6">
          <h3
            className="text-xs font-bold text-slate-900 uppercase tracking-wide"
            style={{ fontFamily: "Inter, sans-serif" }}
          >
            Brand Vocabulary
          </h3>
          <p
            className="text-xs text-slate-400 mt-1"
            style={{ fontFamily: "Inter, sans-serif" }}
          >
            Define phrases the AI should use or avoid.
          </p>
        </div>

        {/* 2-Column Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column: Must Use Phrases */}
          <div className="flex flex-col">
            <div className="mb-4">
              <h4
                className="text-xs font-semibold text-slate-900 uppercase tracking-wide"
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                Must Use
              </h4>
              <p
                className="text-[11px] text-slate-400 mt-1"
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                Phrases to encourage
              </p>
            </div>

            {/* Input for Must Use */}
            <input
              type="text"
              value={phraseType === "use" ? newPhrase : ""}
              onChange={(e) => {
                setPhraseType("use");
                setNewPhrase(e.target.value);
              }}
              onKeyPress={(e) => {
                if (e.key === "Enter" && phraseType === "use") {
                  handleAddPhrase();
                }
              }}
              placeholder="Type phrase & press Enter..."
              className="w-full py-2 bg-transparent border-b border-slate-200 focus:border-indigo-500 outline-none text-sm text-slate-700 placeholder:text-slate-300 transition-colors"
              style={{ fontFamily: "Inter, sans-serif" }}
            />

            {/* Must Use Chips - Always render container */}
            <div className="flex flex-wrap gap-2 mt-4 min-h-[2rem]">
              <AnimatePresence mode="popLayout">
                {vocabulary
                  .filter((v) => v.type === "use")
                  .map((item) => (
                    <motion.div
                      key={item.text}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                      className="flex items-center gap-2 text-slate-600 px-3 py-1.5 rounded-full border border-slate-200 group hover:bg-slate-50 transition-colors"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "0.75rem",
                        fontWeight: 500,
                      }}
                    >
                      <Check
                        size={12}
                        className="text-emerald-500"
                        strokeWidth={3}
                      />
                      <span className="truncate">{item.text}</span>
                      <button
                        onClick={() => handleRemovePhrase(item.text)}
                        className="p-0.5 rounded-full hover:bg-slate-100 transition-colors flex items-center justify-center"
                        aria-label={`Remove ${item.text}`}
                      >
                        <X size={12} className="text-slate-500" />
                      </button>
                    </motion.div>
                  ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Right Column: Avoid Phrases */}
          <div className="flex flex-col">
            <div className="mb-4">
              <h4
                className="text-xs font-semibold text-slate-900 uppercase tracking-wide"
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                Avoid
              </h4>
              <p
                className="text-[11px] text-slate-400 mt-1"
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                Phrases to discourage
              </p>
            </div>

            {/* Input for Avoid */}
            <input
              type="text"
              value={phraseType === "avoid" ? newPhrase : ""}
              onChange={(e) => {
                setPhraseType("avoid");
                setNewPhrase(e.target.value);
              }}
              onKeyPress={(e) => {
                if (e.key === "Enter" && phraseType === "avoid") {
                  handleAddPhrase();
                }
              }}
              placeholder="Type phrase & press Enter..."
              className="w-full py-2 bg-transparent border-b border-slate-200 focus:border-indigo-500 outline-none text-sm text-slate-700 placeholder:text-slate-300 transition-colors"
              style={{ fontFamily: "Inter, sans-serif" }}
            />

            {/* Avoid Chips - Always render container */}
            <div className="flex flex-wrap gap-2 mt-4 min-h-[2rem]">
              <AnimatePresence mode="popLayout">
                {vocabulary
                  .filter((v) => v.type === "avoid")
                  .map((item) => (
                    <motion.div
                      key={item.text}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                      className="flex items-center gap-2 text-slate-600 px-3 py-1.5 rounded-full border border-slate-200 group hover:bg-slate-50 transition-colors"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "0.75rem",
                        fontWeight: 500,
                      }}
                    >
                      <Ban
                        size={12}
                        className="text-rose-500"
                        strokeWidth={2.5}
                      />
                      <span className="truncate">{item.text}</span>
                      <button
                        onClick={() => handleRemovePhrase(item.text)}
                        className="p-0.5 rounded-full hover:bg-slate-100 transition-colors flex items-center justify-center"
                        aria-label={`Remove ${item.text}`}
                      >
                        <X size={12} className="text-slate-500" />
                      </button>
                    </motion.div>
                  ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Section 5: Behavioral Toggles */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Use Emojis Row */}
        <div className="flex items-center justify-between p-6 border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
          <div className="flex-1">
            <div
              className="text-slate-800"
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.9375rem",
                fontWeight: 600,
              }}
            >
              Use Emojis
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Include emojis in responses to add warmth and personality
            </p>
          </div>
          <button
            onClick={() => setUseEmojis(!useEmojis)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
              useEmojis ? "bg-indigo-600" : "bg-slate-200"
            }`}
            aria-label="Toggle emoji usage"
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
                useEmojis ? "translate-x-5.5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>

        {/* Use Greetings Row */}
        <div className="flex items-center justify-between p-6 hover:bg-slate-50/50 transition-colors">
          <div className="flex-1">
            <div
              className="text-slate-800"
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.9375rem",
                fontWeight: 600,
              }}
            >
              Use Greetings
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Start responses with friendly greetings like "Hi" or "Hello"
            </p>
          </div>
          <button
            onClick={() => setUseGreetings(!useGreetings)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
              useGreetings ? "bg-indigo-600" : "bg-slate-200"
            }`}
            aria-label="Toggle greeting usage"
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
                useGreetings ? "translate-x-5.5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
