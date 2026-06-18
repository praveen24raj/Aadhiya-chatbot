import React, { useState } from "react";
import { 
  Plus, MessageSquare, Trash2, Edit2, Search, Check, X, 
  Sparkles, Moon, Sun, PanelLeftClose, PanelLeft, Database, Trash
} from "lucide-react";
import { ChatConversation, PersonaType, ModelType } from "../types";

interface SidebarProps {
  conversations: ChatConversation[];
  activeId: string | null;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
  onRenameChat: (id: string, newTitle: string) => void;
  onClearAll: () => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
}

export function Sidebar({
  conversations,
  activeId,
  sidebarOpen,
  setSidebarOpen,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onRenameChat,
  onClearAll,
  darkMode,
  setDarkMode,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  // Filter conversations based on query
  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const startEditing = (id: string, title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(id);
    setEditTitle(title);
  };

  const saveRename = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    if (editTitle.trim()) {
      onRenameChat(id, editTitle.trim());
    }
    setEditingId(null);
  };

  const cancelRename = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(null);
  };

  return (
    <div
      className={`fixed inset-y-0 left-0 z-40 flex flex-col h-full bg-slate-50 border-r border-slate-250/80 transition-all duration-300 md:relative
        ${sidebarOpen ? "translate-x-0 w-80" : "-translate-x-0 w-0 md:w-0 overflow-hidden border-r-0 md:opacity-0 pointer-events-none"} 
        dark:bg-[#11131c] dark:border-slate-900`}
    >
      {/* Sidebar Header Container */}
      <div className="flex items-center justify-between p-4 border-b border-slate-200/80 dark:border-slate-900">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-500 text-white shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg leading-tight text-slate-900 dark:text-slate-50">
              Aadhiya
            </h1>
            <p className="text-[10.5px] font-sans text-slate-500 dark:text-slate-400 font-medium tracking-wide">
              ELEGANT AI ASSISTANT
            </p>
          </div>
        </div>
        
        {/* Mobile/Desktop side collapse control */}
        <button
          onClick={() => setSidebarOpen(false)}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:text-slate-50 dark:hover:bg-slate-900/60"
          title="Collapse Sidebar"
        >
          <PanelLeftClose className="w-5 h-5" />
        </button>
      </div>

      {/* Action triggers */}
      <div className="p-3 space-y-2.5">
        <button
          onClick={onNewChat}
          className="flex items-center justify-center gap-2 w-full py-2.5 px-4 font-sans font-medium text-14 border border-transparent rounded-xl bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-705 shadow-sm active:scale-[0.98] transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Conversation</span>
        </button>

        {/* Local filtering input */}
        <div className="relative">
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full py-2 pl-9 pr-4 text-sm bg-slate-200/40 border border-transparent rounded-xl focus:bg-white focus:border-amber-400/80 outline-none transition-all dark:bg-slate-900/40 dark:focus:bg-[#161924] dark:focus:border-amber-500/50 dark:text-slate-200 text-slate-800 placeholder-slate-450 dark:placeholder-slate-500"
          />
        </div>
      </div>

      {/* past history section list */}
      <div className="flex-1 overflow-y-auto px-2 py-1 space-y-1">
        <div className="flex items-center justify-between px-3 pb-1">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">
            History Threads
          </span>
          <span className="text-[10px] font-mono text-slate-400 dark:text-slate-550">
            {filteredConversations.length} records
          </span>
        </div>

        {filteredConversations.length === 0 ? (
          <div className="py-8 px-4 text-center">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 text-slate-300 dark:text-slate-800" />
            <p className="text-xs text-slate-450 dark:text-slate-500">
              {searchQuery ? "No matching conversations" : "No chat interactions yet"}
            </p>
          </div>
        ) : (
          filteredConversations.map((chat) => {
            const isActive = chat.id === activeId;
            return (
              <div
                key={chat.id}
                onClick={() => onSelectChat(chat.id)}
                className={`group relative flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all border border-transparent select-none
                  ${isActive 
                    ? "bg-amber-500/10 border-amber-500/20 text-slate-900 dark:text-amber-400 font-medium" 
                    : "hover:bg-slate-200/50 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900/40 dark:hover:text-slate-50"
                  }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <MessageSquare className={`w-4 h-4 shrink-0 ${isActive ? "text-amber-500 dark:text-amber-400" : "text-slate-400 group-hover:text-slate-550"}`} />
                  
                  {editingId === chat.id ? (
                    <form
                      onSubmit={(e) => saveRename(chat.id, e)}
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-1.5 flex-1 min-w-0"
                    >
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full text-sm bg-white dark:bg-slate-800 border border-amber-500 rounded px-1.5 py-0.5 outline-none text-slate-800 dark:text-slate-200 font-sans"
                        autoFocus
                      />
                      <button
                        type="submit"
                        className="p-0.5 rounded text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/20"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={cancelRename}
                        className="p-0.5 rounded text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  ) : (
                    <span className="text-sm truncate pr-4 font-sans leading-none">
                      {chat.title}
                    </span>
                  )}
                </div>

                {/* Hover options */}
                {editingId !== chat.id && (
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 flex items-center gap-1 bg-gradient-to-l from-slate-50 via-slate-50 to-transparent dark:from-[#11131c] dark:via-[#11131c] pl-3 py-1.5">
                    <button
                      onClick={(e) => startEditing(chat.id, chat.title, e)}
                      className="p-1 rounded text-slate-400 hover:text-slate-950 hover:bg-slate-200/50 dark:hover:text-slate-200 dark:hover:bg-slate-800/60"
                      title="Rename Thread"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteChat(chat.id);
                      }}
                      className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      title="Delete Thread"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Control panel & Theme adjustment footer */}
      <div className="p-4 border-t border-slate-200/80 dark:border-slate-900 space-y-3.5 bg-slate-50/80 dark:bg-[#11131c]/50">
        
        {/* Toggle Theme button */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Interface Theme
          </span>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-250 hover:bg-slate-200/60 dark:border-slate-800 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 transition-all text-xs cursor-pointer"
          >
            {darkMode ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-505" />
                <span>Light Theme</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-indigo-505" />
                <span>Dark Theme</span>
              </>
            )}
          </button>
        </div>

        {/* Clear persistence state buttons */}
        {conversations.length > 0 && (
          <div className="pt-2 border-t border-slate-200/50 dark:border-slate-900/60">
            {showConfirmClear ? (
              <div className="space-y-2 p-2 rounded-xl bg-orange-500/10 border border-orange-500/20">
                <p className="text-[11px] text-orange-600 dark:text-orange-400 font-sans leading-relaxed text-center">
                  Are you sure? This action clears all conversation logs from storage.
                </p>
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => {
                      onClearAll();
                      setShowConfirmClear(false);
                    }}
                    className="px-2 py-1 bg-rose-500 hover:bg-rose-650 text-white rounded text-[11.5px] font-sans font-medium"
                  >
                    Yes, Clear
                  </button>
                  <button
                    onClick={() => setShowConfirmClear(false)}
                    className="px-2 py-1 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded text-[11.5px] font-sans font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowConfirmClear(true)}
                className="flex items-center justify-center gap-1.5 w-full py-2 border border-slate-200 dark:border-slate-800/80 text-xs text-slate-550 hover:text-rose-550 hover:border-rose-500 hover:bg-rose-500/5 dark:hover:text-rose-400 rounded-xl transition-all cursor-pointer"
              >
                <Trash className="w-3.5 h-3.5" />
                <span>Clear All Logs</span>
              </button>
            )}
          </div>
        )}

        <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-550 pt-1 font-mono">
          <span>Version 1.4.0</span>
          <span>Companion Platform</span>
        </div>
      </div>
    </div>
  );
}
