"use client";

import React, { useState, useEffect } from 'react';
import { NotebookSidebar } from '@/components/NotebookSidebar';
import { RimmuChatEngine } from '@/components/RimmuChatEngine';
import { 
  Notebook, 
  ChatMessage, 
  NotebookConversation, 
  getNotebooks, 
  getNotebook, 
  createNotebook, 
  deleteNotebook,
  addCustomSource, 
  getNotebookConversations,
  saveConversation,
  deleteConversation 
} from '@/lib/notebook-engine';
import { Plus, X } from 'lucide-react';

export function NotebookLMView() {
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [activeNotebook, setActiveNotebook] = useState<Notebook | null>(null);
  const [activeSourceIds, setActiveSourceIds] = useState<string[]>([]);

  // Conversation history state
  const [conversations, setConversations] = useState<NotebookConversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // New Notebook Modal
  const [showNewModal, setShowNewModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  // Initial Load
  useEffect(() => {
    const nbs = getNotebooks();
    setNotebooks(nbs);
    if (nbs.length > 0) {
      const defaultNb = nbs[0];
      setActiveNotebook(defaultNb);
      setActiveSourceIds(defaultNb.activeSourceIds);
      loadNotebookConversations(defaultNb.id);
    }
  }, []);

  const loadNotebookConversations = (nbId: string) => {
    const convs = getNotebookConversations(nbId);
    setConversations(convs);
    if (convs.length > 0) {
      setActiveConvId(convs[0].id);
      setMessages(convs[0].messages);
    } else {
      startNewChat(nbId);
    }
  };

  const startNewChat = (nbId?: string) => {
    const targetNbId = nbId || activeNotebook?.id || 'notebook-pol-soc';
    const newConvId = `conv-${Date.now()}`;
    const newConv: NotebookConversation = {
      id: newConvId,
      notebookId: targetNbId,
      title: "New Chat",
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      messages: []
    };

    setConversations(prev => [newConv, ...prev]);
    setActiveConvId(newConvId);
    setMessages([]);
    saveConversation(newConv);
  };

  const handleSelectNotebook = (nb: Notebook) => {
    setActiveNotebook(nb);
    setActiveSourceIds(nb.activeSourceIds);
    loadNotebookConversations(nb.id);
  };

  const handleCreateNotebook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const nb = createNotebook(newTitle, newDesc);
    setNotebooks(getNotebooks());
    setActiveNotebook(nb);
    setActiveSourceIds([]);
    setShowNewModal(false);
    setNewTitle('');
    setNewDesc('');
    startNewChat(nb.id);
  };

  const handleSelectConversation = (convId: string) => {
    const conv = conversations.find(c => c.id === convId);
    if (conv) {
      setActiveConvId(convId);
      setMessages(conv.messages);
    }
  };

  const handleDeleteConv = (convId: string) => {
    deleteConversation(convId);
    const updated = conversations.filter(c => c.id !== convId);
    setConversations(updated);
    if (activeConvId === convId) {
      if (updated.length > 0) {
        setActiveConvId(updated[0].id);
        setMessages(updated[0].messages);
      } else {
        startNewChat();
      }
    }
  };

  // Sync messages change to local persistence
  useEffect(() => {
    if (!activeConvId || !activeNotebook) return;
    const firstMsg = messages.find(m => m.role === 'user');
    const title = firstMsg ? firstMsg.content.slice(0, 30) : "New Chat";

    const updatedConv: NotebookConversation = {
      id: activeConvId,
      notebookId: activeNotebook.id,
      title,
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      messages
    };

    saveConversation(updatedConv);
    setConversations(prev => prev.map(c => c.id === activeConvId ? updatedConv : c));
  }, [messages]);

  const handleToggleSource = (sourceId: string) => {
    setActiveSourceIds(prev => 
      prev.includes(sourceId) ? prev.filter(id => id !== sourceId) : [...prev, sourceId]
    );
  };

  const handleToggleAllSources = () => {
    if (!activeNotebook) return;
    const allIds = activeNotebook.sources.map(s => s.id);
    setActiveSourceIds(prev => prev.length === allIds.length ? [] : allIds);
  };

  const handleFileUpload = (file: File) => {
    if (!activeNotebook) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = (e.target?.result as string) || '';
      const isImage = file.type.startsWith('image/');
      addCustomSource(
        activeNotebook.id,
        file.name,
        content,
        isImage ? 'image' : 'txt',
        isImage ? content : undefined,
        file.size
      );
      const updatedNb = getNotebook(activeNotebook.id);
      if (updatedNb) {
        setActiveNotebook(updatedNb);
        setActiveSourceIds(updatedNb.activeSourceIds);
        setNotebooks(getNotebooks());
      }
    };
    if (file.type.startsWith('image/')) {
      reader.readAsDataURL(file);
    } else {
      reader.readAsText(file);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-[85vh] min-h-[600px] w-full bg-stone-950 border border-stone-800 rounded-3xl overflow-hidden shadow-2xl relative">
      {/* Notebook & Chat History Sidebar */}
      <NotebookSidebar
        notebooks={notebooks}
        activeNotebook={activeNotebook}
        onSelectNotebook={handleSelectNotebook}
        onCreateNotebook={() => setShowNewModal(true)}
        conversations={conversations}
        activeConvId={activeConvId}
        onSelectConversation={handleSelectConversation}
        onNewChat={startNewChat}
        onDeleteConversation={handleDeleteConv}
        activeSourceIds={activeSourceIds}
        onToggleSource={handleToggleSource}
        onToggleAllSources={handleToggleAllSources}
        onUploadFileClick={() => {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = '.pdf,.docx,.txt,.md,.csv,image/*';
          input.onchange = (e: any) => {
            if (e.target.files?.[0]) handleFileUpload(e.target.files[0]);
          };
          input.click();
        }}
      />

      {/* Main Rimmu AI Chat Engine */}
      <RimmuChatEngine
        activeNotebook={activeNotebook}
        activeSourceIds={activeSourceIds}
        messages={messages}
        setMessages={setMessages}
        onUploadFile={handleFileUpload}
      />

      {/* New Notebook Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-6 shadow-2xl relative">
            <button
              onClick={() => setShowNewModal(false)}
              className="absolute top-4 right-4 p-2 text-stone-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="font-mono text-xs text-amber-400 font-bold uppercase tracking-wider">
                + NEW WORKSPACE NOTEBOOK
              </span>
              <h2 className="text-xl font-bold font-serif text-white">Create Notebook</h2>
            </div>

            <form onSubmit={handleCreateNotebook} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-mono text-stone-400 uppercase">Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="e.g. Indian Constitution & State"
                  className="w-full px-4 py-2.5 bg-stone-950 border border-stone-800 rounded-xl text-sm text-stone-100 placeholder-stone-600 focus:outline-none focus:border-amber-500/60 font-sans"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono text-stone-400 uppercase">Description (Optional)</label>
                <textarea
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  placeholder="e.g. Fundamental Rights, Preamble, and Case Laws..."
                  className="w-full px-4 py-2.5 bg-stone-950 border border-stone-800 rounded-xl text-sm text-stone-100 placeholder-stone-600 focus:outline-none focus:border-amber-500/60 font-sans h-24"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-amber-500 to-teal-500 text-stone-950 font-bold rounded-xl text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Create Workspace</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
