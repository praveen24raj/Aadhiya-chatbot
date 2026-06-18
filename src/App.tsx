import React, { useState, useEffect } from "react";
import { Sidebar } from "./components/Sidebar";
import { ChatArea } from "./components/ChatArea";
import { ChatConversation, Message, PersonaType, ModelType } from "./types";

export default function App() {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  // Load initial settings on component mount
  useEffect(() => {
    // Media preferences or stored states
    const savedDarkMode = localStorage.getItem("aadhiya_dark") !== "false";
    setDarkMode(savedDarkMode);

    const savedChats = localStorage.getItem("aadhiya_conversations");
    const savedActiveId = localStorage.getItem("aadhiya_active_id");

    if (savedChats) {
      try {
        const parsed: ChatConversation[] = JSON.parse(savedChats);
        setConversations(parsed);
        if (savedActiveId && parsed.some((c) => c.id === savedActiveId)) {
          setActiveId(savedActiveId);
        } else if (parsed.length > 0) {
          setActiveId(parsed[0].id);
        }
      } catch (err) {
        console.error("Failed to parse localized logs:", err);
      }
    }
  }, []);

  // Update root dark class whenever darkMode state updates
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("aadhiya_dark", String(darkMode));
  }, [darkMode]);

  // Sync logs updates to Local Storage
  const syncConversations = (updated: ChatConversation[]) => {
    setConversations(updated);
    localStorage.setItem("aadhiya_conversations", JSON.stringify(updated));
  };

  const syncActiveId = (id: string | null) => {
    setActiveId(id);
    if (id) {
      localStorage.setItem("aadhiya_active_id", id);
    } else {
      localStorage.removeItem("aadhiya_active_id");
    }
  };

  // Create a brand new session conversation thread
  const handleNewChat = () => {
    const newChat: ChatConversation = {
      id: "thread_" + Math.random().toString(36).substring(2, 11) + "_" + Date.now(),
      title: "New Conversation",
      messages: [],
      selectedPersona: "general",
      model: "standard",
      lastUpdated: Date.now(),
    };

    const updated = [newChat, ...conversations];
    syncConversations(updated);
    syncActiveId(newChat.id);
  };

  // Select a specific thread
  const handleSelectChat = (id: string) => {
    syncActiveId(id);
    // On small screens, close the sidebar upon selection
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  // Delete a specific conversation log
  const handleDeleteChat = (id: string) => {
    const updated = conversations.filter((c) => c.id !== id);
    syncConversations(updated);

    if (activeId === id) {
      if (updated.length > 0) {
        syncActiveId(updated[0].id);
      } else {
        syncActiveId(null);
      }
    }
  };

  // Rename a conversation title
  const handleRenameChat = (id: string, newTitle: string) => {
    const updated = conversations.map((c) => {
      if (c.id === id) {
        return { ...c, title: newTitle, lastUpdated: Date.now() };
      }
      return c;
    });
    syncConversations(updated);
  };

  // Clear all conversations
  const handleClearAll = () => {
    syncConversations([]);
    syncActiveId(null);
  };

  // Change active thread model
  const handleModelChange = (model: ModelType) => {
    if (!activeId) return;
    const updated = conversations.map((c) => {
      if (c.id === activeId) {
        return { ...c, model, lastUpdated: Date.now() };
      }
      return c;
    });
    syncConversations(updated);
  };

  // Change active thread persona
  const handlePersonaChange = (selectedPersona: PersonaType) => {
    if (!activeId) return;
    const updated = conversations.map((c) => {
      if (c.id === activeId) {
        return { ...c, selectedPersona, lastUpdated: Date.now() };
      }
      return c;
    });
    syncConversations(updated);
  };

  // Orchestrate response generation
  const handleSendMessage = async (content: string) => {
    let currentActiveId = activeId;
    let currentConv = conversations.find((c) => c.id === currentActiveId);

    // If there is no active thread, automatically initialize a new one
    if (!currentActiveId || !currentConv) {
      const newChatId = "thread_" + Math.random().toString(36).substring(2, 11) + "_" + Date.now();
      const newChat: ChatConversation = {
        id: newChatId,
        title: "New Conversation",
        messages: [],
        selectedPersona: "general",
        model: "standard",
        lastUpdated: Date.now(),
      };
      
      currentActiveId = newChatId;
      currentConv = newChat;
      
      // We update variables synchronously
      const updatedList = [newChat, ...conversations];
      setConversations(updatedList);
      setActiveId(newChatId);
      localStorage.setItem("aadhiya_active_id", newChatId);
    }

    // Build the user message parameters
    const userMsg: Message = {
      id: "msg_" + Math.random().toString(36).substring(2, 11) + "_" + Date.now(),
      role: "user",
      content,
      timestamp: Date.now(),
    };

    // Append user message immediately to the conversation UI
    const updatedMessages = [...currentConv.messages, userMsg];
    
    // Auto summarize the thread title using the first user text
    let nextTitle = currentConv.title;
    if (currentConv.title === "New Conversation") {
      nextTitle = content.length > 30 ? content.substring(0, 30).trim() + "..." : content;
    }

    const updatedConv: ChatConversation = {
      ...currentConv,
      title: nextTitle,
      messages: updatedMessages,
      lastUpdated: Date.now(),
    };

    const targetList = [updatedConv, ...conversations.filter((c) => c.id !== currentActiveId)];
    syncConversations(targetList);
    syncActiveId(currentActiveId);
    setIsGenerating(true);

    try {
      // Send payload history to backend API endpoint
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({ role: m.role, content: m.content })),
          selectedPersona: updatedConv.selectedPersona,
          model: updatedConv.model,
        }),
      });

      if (!response.ok) {
        let serverErrorMsg = "Local intelligence engine returned an error response.";
        try {
          const errData = await response.json();
          if (errData && errData.error) {
            serverErrorMsg = errData.error;
          }
        } catch (_) {}
        throw new Error(serverErrorMsg);
      }

      const data = await response.json();
      const answerContent = data.content || "I apologize, but I couldn't synthesize a response at this moment.";

      const assistantMsg: Message = {
        id: "msg_" + Math.random().toString(36).substring(2, 11) + "_" + Date.now(),
        role: "assistant",
        content: answerContent,
        timestamp: Date.now(),
      };

      const finalMessages = [...updatedMessages, assistantMsg];
      
      // Update with assistant response
      const finalConv = {
        ...updatedConv,
        messages: finalMessages,
        lastUpdated: Date.now(),
      };

      // Resync history
      const finalTargetList = [finalConv, ...targetList.filter((c) => c.id !== currentActiveId)];
      syncConversations(finalTargetList);

    } catch (err: any) {
      console.error("Communication channel error:", err);
      
      // Append local system error notification bubble
      const errMessage: Message = {
        id: "err_" + Math.random().toString(36).substring(2, 11) + "_" + Date.now(),
        role: "assistant",
        content: `⚠️ **Aadhiya Assistant Notice:** ${err.message || "I encountered an issue reaching the local reasoning backend. Please check your network connection or configure your companion model again."}`,
        timestamp: Date.now(),
      };

      const finalMessages = [...updatedMessages, errMessage];
      const finalConv = {
        ...updatedConv,
        messages: finalMessages,
        lastUpdated: Date.now(),
      };
      
      const finalTargetList = [finalConv, ...targetList.filter((c) => c.id !== currentActiveId)];
      syncConversations(finalTargetList);
    } finally {
      setIsGenerating(false);
    }
  };

  // Recompute the last assistant answer
  const handleRegenerate = async () => {
    if (!activeId || isGenerating) return;
    const currentConv = conversations.find((c) => c.id === activeId);
    if (!currentConv || currentConv.messages.length < 2) return;

    // Filter out the last assistant message
    const poppedHistory = [...currentConv.messages];
    const lastMsg = poppedHistory[poppedHistory.length - 1];

    if (lastMsg.role === "assistant") {
      poppedHistory.pop(); // remove assistant message
    }

    // Determine user prompt to feed back into standard flow
    const lastUserMsg = poppedHistory[poppedHistory.length - 1];
    if (lastUserMsg && lastUserMsg.role === "user") {
      // Rewind conversation history
      const updatedConv = {
        ...currentConv,
        messages: poppedHistory,
        lastUpdated: Date.now(),
      };

      const targetList = [updatedConv, ...conversations.filter((c) => c.id !== activeId)];
      syncConversations(targetList);
      
      // Re-trigger sending sequence using the extracted prompt
      await handleSendMessage(lastUserMsg.content);
    }
  };

  // Get current active conversation
  const activeConversation = conversations.find((c) => c.id === activeId) || null;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-100 font-sans text-slate-800 dark:bg-[#0b0c10] dark:text-slate-100 select-none">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
        onRenameChat={handleRenameChat}
        onClearAll={handleClearAll}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />
      
      <ChatArea
        activeConversation={activeConversation}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onSendMessage={handleSendMessage}
        onPersonaChange={handlePersonaChange}
        onModelChange={handleModelChange}
        onRegenerate={handleRegenerate}
        isGenerating={isGenerating}
      />
    </div>
  );
}
