import React, { useState, useRef, useEffect } from "react";
import { 
  Menu, Send, Brain, Compass, Code, GraduationCap, Copy, Check, 
  ArrowUp, Sparkles, AlertCircle, Bot, Zap, RefreshCw, PanelLeft
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ChatConversation, Message, PersonaType, ModelType, PersonaDetails } from "../types";
import { MarkdownRenderer } from "./MarkdownRenderer";

interface ChatAreaProps {
  activeConversation: ChatConversation | null;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  onSendMessage: (content: string) => void;
  onPersonaChange: (persona: PersonaType) => void;
  onModelChange: (model: ModelType) => void;
  onRegenerate: () => void;
  isGenerating: boolean;
}

const PERSONAS: PersonaDetails[] = [
  {
    id: "general",
    name: "General Helper",
    tagline: "Warm & Analytical",
    avatarColor: "from-amber-500 to-amber-600",
    iconName: "Compass",
    description: "Versatile conversational assistant with deep general awareness and balanced reasonings.",
  },
  {
    id: "creative",
    name: "Creative Creator",
    tagline: "Rich & Descriptive",
    avatarColor: "from-[#ec4899] to-[#db2777]",
    iconName: "Sparkles",
    description: "Immersive narrative composer optimized for vivid storytelling, analogies, and drafting.",
  },
  {
    id: "developer",
    name: "Software Developer",
    tagline: "Logic & Architecture",
    avatarColor: "from-[#3b82f6] to-[#2563eb]",
    iconName: "Code",
    description: "Rigorous technical companion designed to produce clean, modular code and architectural designs.",
  },
  {
    id: "academic",
    name: "Academic Scholar",
    tagline: "Rigorous & Scholarly",
    avatarColor: "from-[#8b5cf6] to-[#7c3aed]",
    iconName: "GraduationCap",
    description: "Authoritative logic structure built to analyze theories, write reviews, and parse scientific dilemmas.",
  },
];

const SUGGESTIONS = [
  {
    title: "Explain concepts",
    desc: "Explain Quantum Physics to an artist using metaphors.",
    prompt: "Can you explain the baseline principles of Quantum Physics in simple terms to a visual artist, using strong creative metaphors and analogies?",
  },
  {
    title: "Code or Debug",
    desc: "Create a debounce hook with TypeScript types.",
    prompt: "Could you write a robust, production-ready React custom Hook for 'useDebounce' in TypeScript, explaining how to utilize it in an input component?",
  },
  {
    title: "Vivid storytelling",
    desc: "Write a short sci-fi story on orbital mining.",
    prompt: "Draft an immersive, atmospheric 3-paragraph science fiction story centering on a quiet conversation about home during an asteroid mining shift.",
  },
  {
    title: "Draft summaries",
    desc: "Draft a collaborative email follow-up.",
    prompt: "Help me write a professional yet warm email follow-up summarizing a product review session. Include action points for the developmental sprint.",
  },
];

export function ChatArea({
  activeConversation,
  sidebarOpen,
  setSidebarOpen,
  onSendMessage,
  onPersonaChange,
  onModelChange,
  onRegenerate,
  isGenerating,
}: ChatAreaProps) {
  const [inputText, setInputText] = useState("");
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-size textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [inputText]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversation?.messages?.length, isGenerating]);

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (inputText.trim() && !isGenerating) {
      onSendMessage(inputText.trim());
      setInputText("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessageId(id);
      setTimeout(() => setCopiedMessageId(null), 1500);
    } catch (err) {
      console.error("Failed to copy text:", err);
    }
  };

  const currentPersona = activeConversation?.selectedPersona || "general";
  const currentModel = activeConversation?.model || "standard";

  const renderPersonaIcon = (pName: string, classes = "w-4 h-4") => {
    switch (pName) {
      case "Sparkles": return <Sparkles className={classes} />;
      case "Code": return <Code className={classes} />;
      case "GraduationCap": return <GraduationCap className={classes} />;
      default: return <Compass className={classes} />;
    }
  };

  const activePersonaDetail = PERSONAS.find((p) => p.id === currentPersona) || PERSONAS[0];

  return (
    <div className="flex-1 flex flex-col h-full bg-white dark:bg-[#0f1016] text-slate-800 dark:text-slate-100 overflow-hidden relative">
      
      {/* Dynamic Upper Header segment */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-slate-200/80 dark:border-slate-900 bg-white/70 dark:bg-[#0f1016]/70 backdrop-blur-md z-30 select-none">
        <div className="flex items-center gap-3">
          {!sidebarOpen && (
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 rounded-lg text-slate-550 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-50 dark:hover:bg-slate-900/60 transition-all cursor-pointer"
              title="Expand Sidebar"
            >
              <PanelLeft className="w-5.5 h-5.5" />
            </button>
          )}

          {activeConversation ? (
            <div className="flex items-center gap-2">
              <div className={`p-1.5 rounded-lg bg-gradient-to-tr ${activePersonaDetail.avatarColor} text-white`}>
                {renderPersonaIcon(activePersonaDetail.iconName, "w-4.5 h-4.5")}
              </div>
              <div>
                <div className="flex items-center gap-1.5 line-clamp-1">
                  <span className="font-display font-semibold text-sm leading-none text-slate-900 dark:text-slate-50">
                    Aadhiya
                  </span>
                  <span className="text-[10px] bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 font-medium px-1.5 py-0.5 rounded uppercase leading-none">
                    {activePersonaDetail.name.split(" ")[0]}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Active Thread
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-amber-500" />
              <span className="font-display font-semibold text-sm text-slate-700 dark:text-slate-300">
                Aadhiya Platform
              </span>
            </div>
          )}
        </div>

        {/* Configurations (Model selectors) */}
        {activeConversation && (
          <div className="flex items-center gap-2">
            
            {/* Standard vs Reasoner Pro Selector */}
            <div className="flex bg-slate-100 dark:bg-[#161a29]/80 p-0.5 rounded-lg border border-slate-200/50 dark:border-slate-800 text-xs">
              <button
                onClick={() => onModelChange("standard")}
                className={`px-3 py-1 rounded-md transition-all font-sans font-medium flex items-center gap-1 cursor-pointer
                  ${currentModel === "standard" 
                    ? "bg-white text-slate-900 dark:bg-slate-800 dark:text-slate-50 shadow-sm" 
                    : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  }`}
                title="Aadhiya Standard AI: Rapid and responsive conversations"
              >
                <Zap className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Standard</span>
              </button>
              <button
                onClick={() => onModelChange("pro")}
                className={`px-3 py-1 rounded-md transition-all font-sans font-medium flex items-center gap-1 cursor-pointer
                  ${currentModel === "pro" 
                    ? "bg-white text-slate-900 dark:bg-slate-800 dark:text-slate-50 shadow-sm" 
                    : "text-slate-400 hover:text-slate-700 dark:hover:text-amber-400"
                  }`}
                title="Aadhiya Pro AI: Advanced intellectual reasoning"
              >
                <Brain className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Pro</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Container viewport */}
      <div className="flex-1 overflow-y-auto px-4 py-6 md:px-8 space-y-6">
        <AnimatePresence mode="wait">
          {!activeConversation || activeConversation.messages.length === 0 ? (
            
            /* EMPTY INITIAL LAYOUT: Banner and query prompts bento grid */
            <motion.div
              key="empty-state"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="max-w-2xl mx-auto space-y-8 py-6"
            >
              {/* Central Title */}
              <div className="text-center space-y-3.5 mt-8">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 text-white shadow-md animate-pulse">
                  <Bot className="w-8 h-8" />
                </div>
                <h2 className="text-3xl font-display font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  I'm Aadhiya
                </h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md mx-auto leading-relaxed">
                  A carefully designed conversational assistant. Select an specialized behavior model, input a structured goal or ask me anything.
                </p>
              </div>

              {/* Persona Switch selectors grid */}
              <div className="space-y-3">
                <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest block text-center">
                  Select Aadhiya's Behavior Persona
                </span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {PERSONAS.map((pt) => {
                    const isSelected = activeConversation?.selectedPersona === pt.id;
                    return (
                      <button
                        key={pt.id}
                        onClick={() => onPersonaChange(pt.id)}
                        className={`flex flex-col items-start p-4 rounded-2xl border text-left transition-all active:scale-[0.99] cursor-pointer
                          ${isSelected 
                            ? "border-amber-500 bg-amber-500/5 dark:border-amber-500/40 dark:bg-amber-500/10 shadow-sm" 
                            : "border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#151720]/50 dark:hover:bg-[#161a29]"
                          }`}
                      >
                        <div className="flex items-center gap-2.5 mb-1.5">
                          <div className={`p-1.5 rounded-lg bg-gradient-to-tr ${pt.avatarColor} text-white`}>
                            {renderPersonaIcon(pt.iconName, "w-4 h-4")}
                          </div>
                          <div>
                            <span className="font-display font-semibold text-[13.5px] text-slate-900 dark:text-slate-55 flex items-center gap-1.5">
                              {pt.name}
                              {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />}
                            </span>
                            <span className="text-[9.5px] font-mono text-slate-400 block uppercase tracking-wide leading-none">{pt.tagline}</span>
                          </div>
                        </div>
                        <p className="text-[11.5px] text-slate-550 dark:text-slate-450 leading-relaxed">
                          {pt.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bento Chips triggers */}
              <div className="space-y-3 pt-2">
                <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest block text-center">
                  Inspire your next topic
                </span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SUGGESTIONS.map((sug, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setInputText(sug.prompt);
                        if (textareaRef.current) textareaRef.current.focus();
                      }}
                      className="group flex flex-col items-start p-3.5 bg-slate-50 hover:bg-slate-100 border border-slate-200/60 dark:bg-slate-900/40 dark:hover:bg-[#161924] dark:border-slate-800/80 rounded-2xl text-left transition-all cursor-pointer hover:shadow-sm"
                    >
                      <span className="text-[12px] font-semibold text-amber-600 dark:text-amber-400 mb-1 group-hover:underline">
                        {sug.title}
                      </span>
                      <span className="text-[11.5px] text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white leading-relaxed">
                        {sug.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

            </motion.div>
          ) : (
            
            /* ACTIVE DATA STREAM */
            <div className="max-w-3xl mx-auto space-y-6">
              {activeConversation.messages.map((message) => {
                const isUser = message.role === "user";
                const msgPersona = activeConversation.selectedPersona;
                const personaD = PERSONAS.find((p) => p.id === msgPersona) || PERSONAS[0];

                return (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`flex items-start gap-3.5 ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    {/* Bot avatar icon left */}
                    {!isUser && (
                      <div className={`p-2 rounded-xl bg-gradient-to-tr ${personaD.avatarColor} text-white shrink-0 shadow-sm mt-0.5 select-none`}>
                        {renderPersonaIcon(personaD.iconName, "w-4 h-4")}
                      </div>
                    )}

                    {/* Chat container bubble side */}
                    <div className={`flex flex-col max-w-[85%] ${isUser ? "items-end" : "items-start"}`}>
                      
                      {/* Sub-label tags */}
                      <div className="flex items-center gap-1.5 mb-1 text-xs text-slate-400 dark:text-slate-550 select-none">
                        {!isUser && (
                          <>
                            <span className="font-semibold text-slate-700 dark:text-slate-350 font-display">
                              Aadhiya
                            </span>
                            <span>•</span>
                            <span className="font-mono text-[10px] uppercase">
                              {personaD.name.split(" ")[0]} Mode
                            </span>
                          </>
                        )}
                        <span>{new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>

                      {/* Content bubble styling */}
                      <div
                        className={`rounded-2xl px-4 py-3 border select-text
                          ${isUser 
                            ? "bg-slate-900 text-white border-transparent dark:bg-slate-100 dark:text-slate-950 font-sans shadow-sm"
                            : "bg-slate-50 text-slate-800 border-slate-200/70 dark:bg-[#121420] dark:text-slate-300 dark:border-slate-900 shadow-sm"
                          }`}
                      >
                        {isUser ? (
                          <p className="text-[14.5px] leading-relaxed whitespace-pre-wrap break-words select-text font-sans">
                            {message.content}
                          </p>
                        ) : (
                          <MarkdownRenderer content={message.content} />
                        )}
                      </div>

                      {/* Assistant action responses footer */}
                      {!isUser && (
                        <div className="flex items-center gap-2 mt-1.5 text-[10px] text-slate-400 ml-1 select-none">
                          <button
                            onClick={() => handleCopyText(message.id, message.content)}
                            className="flex items-center gap-1 hover:text-slate-900 dark:hover:text-white transition-colors"
                          >
                            {copiedMessageId === message.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-500" />
                                <span className="text-emerald-500 font-medium">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy message</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}

                    </div>

                    {/* User profile avatar icon right */}
                    {isUser && (
                      <div className="w-8 h-8 rounded-xl bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 font-display font-medium text-xs flex items-center justify-center shrink-0 border border-slate-300/40 select-none">
                        U
                      </div>
                    )}
                  </motion.div>
                );
              })}

              {/* THINKING & REASONING placeholder animation */}
              {isGenerating && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="flex items-start gap-3.5 justify-start animate-fade-in"
                >
                  <div className={`p-2 rounded-xl bg-gradient-to-tr ${activePersonaDetail.avatarColor} text-white shrink-0 shadow-sm mt-0.5 select-none animate-pulse`}>
                    {renderPersonaIcon(activePersonaDetail.iconName, "w-4 h-4")}
                  </div>

                  <div className="flex flex-col max-w-[85%]">
                    {/* Sub-label tags */}
                    <div className="flex items-center gap-1.5 mb-1 text-xs text-slate-400 dark:text-slate-550 select-none">
                      <span className="font-semibold text-slate-700 dark:text-slate-350 font-display">
                        Aadhiya
                      </span>
                      <span>•</span>
                      <span className="font-mono text-[10px] uppercase">
                        Thinking
                      </span>
                    </div>

                    {/* Subtle, elegant thinking bubble */}
                    <div className="rounded-2xl px-4 py-3 bg-slate-50 border border-slate-200/50 dark:bg-[#121420] dark:border-slate-900 shadow-sm flex items-center gap-3">
                      <span className="text-[14.5px] leading-relaxed text-slate-500 dark:text-slate-400 font-sans italic">
                        Aadhiya is thinking
                      </span>
                      
                      {/* Three bouncing amber/gradient loading dots */}
                      <div className="flex items-center gap-1.5 pt-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500/80 dark:bg-amber-400/80 animate-bounce" style={{ animationDelay: "0ms" }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500/80 dark:bg-rose-450/80 animate-bounce" style={{ animationDelay: "150ms" }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500/80 dark:bg-indigo-400/80 animate-bounce" style={{ animationDelay: "300ms" }} />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Persistent Bottom Text input block */}
      <div className="p-4 md:px-8 border-t border-slate-200/80 dark:border-slate-900 bg-white/50 dark:bg-[#0f1016]/40 backdrop-blur-md z-20">
        <div className="max-w-3xl mx-auto">
          
          <form onSubmit={handleSend} className="relative">
            {/* Main Form Box */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white focus-within:bg-white focus-within:border-amber-400/80 focus-within:ring-2 focus-within:ring-amber-400/10 focus-within:shadow-md transition-all dark:border-slate-850 dark:bg-[#151722] dark:hover:bg-[#151825] dark:focus-within:bg-[#161a29] dark:focus-within:border-amber-500/40 dark:focus-within:ring-amber-500/5">
              
              {/* Textarea inputs */}
              <textarea
                ref={textareaRef}
                rows={1}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  activeConversation 
                    ? `Message Aadhiya (${activePersonaDetail.name.split(" ")[0]})...` 
                    : "Configure a behavior model or input text to start..."
                }
                className="w-full bg-transparent pl-4 pr-16 py-3.5 pr-20 text-slate-800 dark:text-slate-100 placeholder-slate-450 dark:placeholder-slate-500 text-sm focus:outline-none resize-none min-h-[44px] max-h-[200px] leading-relaxed font-sans"
              />

              {/* Bottom interactive count labels */}
              <div className="flex items-center justify-between px-4 pb-2 text-[10.5px] text-slate-400 dark:text-slate-550 select-none">
                <div className="flex items-center gap-1.5 font-medium">
                  {activeConversation && (
                    <>
                      <span>Model: <b>Aadhiya {currentModel === "pro" ? "Pro" : "Flash"}</b></span>
                      <span>•</span>
                      <span>Persona: <b>{activePersonaDetail.name}</b></span>
                    </>
                  )}
                </div>
                <span>
                  {inputText.length} chars
                </span>
              </div>

              {/* Absolute Action send button bubble */}
              <div className="absolute right-3 top-3.5 flex items-center gap-1.5">
                <button
                  type="submit"
                  disabled={!inputText.trim() || isGenerating}
                  className={`flex items-center justify-center w-8.5 h-8.5 rounded-xl transition-all cursor-pointer shadow-sm
                    ${inputText.trim() && !isGenerating
                      ? "bg-slate-900 hover:bg-slate-850 text-white dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-white active:scale-95" 
                      : "bg-slate-200 text-slate-450 dark:bg-slate-900 dark:text-slate-650 cursor-not-allowed"
                    }`}
                  title="Send message"
                >
                  <ArrowUp className="w-5 h-5" />
                </button>
              </div>

            </div>
          </form>

          {/* Prompt options and parameters warnings helper */}
          <div className="flex items-center justify-between mt-2.5 px-1 select-none text-[10.5px] text-slate-400 dark:text-slate-550">
            <span className="flex items-center gap-1">
              <AlertCircle className="w-3 h-3 text-slate-350 dark:text-slate-600" />
              <span>Answers are streamed and computed using private local offline caching.</span>
            </span>
            
            {activeConversation && activeConversation.messages.length > 1 && !isGenerating && (
              <button
                onClick={onRegenerate}
                className="flex items-center gap-1 hover:text-slate-950 dark:hover:text-amber-400 cursor-pointer text-[10.5px] transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Regenerate last answer</span>
              </button>
            )}
          </div>

        </div>
      </div>

    </div>
  );
}
