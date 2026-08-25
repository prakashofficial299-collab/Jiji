"use client";

import React, { useState } from 'react';
import { 
  FolderPlus, 
  BookOpen, 
  Search, 
  Trash2, 
  FileText, 
  CheckSquare, 
  Square, 
  UploadCloud, 
  MessageSquare,
  Plus,
  Sparkles,
  ChevronRight,
  FileCode,
  Image as ImageIcon
} from 'lucide-react';
import { Notebook, SourceDocument, NotebookConversation } from '@/lib/notebook-engine';

interface NotebookSidebarProps {
  notebooks: Notebook[];
  activeNotebook: Notebook | null;
  onSelectNotebook: (nb: Notebook) => void;
  onCreateNotebook: () => void;
  conversations: NotebookConversation[];
  activeConvId: string | null;
  onSelectConversation: (convId: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (convId: string) => void;
  activeSourceIds: string[];
  onToggleSource: (sourceId: string) => void;
  onToggleAllSources: () => void;
  onUploadFileClick: () => void;
}

export function NotebookSidebar({
  notebooks,
  activeNotebook,
  onSelectNotebook,
  onCreateNotebook,
  conversations,
  activeConvId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  activeSourceIds,
  onToggleSource,
  onToggleAllSources,
  onUploadFileClick
}: NotebookSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredConvs = conversations.filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.messages.some(m => m.content.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <aside className="w-full lg:w-80 bg-stone-900/90 border-r border-stone-800 flex flex-col h-full font-sans select-none shrink-0">
      {/* 1. TOP NOTEBOOK SELECTOR & NEW NOTEBOOK */}
      <div className="p-4 border-b border-stone-800 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] text-teal-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            WORKSPACES
          </span>
          <button
            onClick={onCreateNotebook}
            className="px-2.5 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-lg text-xs font-mono flex items-center gap-1 transition-all border border-stone-700 hover:scale-105"
          >
            <Plus className="w-3.5 h-3.5 text-amber-400" />
            <span>New</span>
          </button>
        </div>

        {/* Notebook Dropdown/Selector */}
        <div className="space-y-1.5">
          {notebooks.map(nb => {
            const isActive = activeNotebook?.id === nb.id;
            return (
              <button
                key={nb.id}
                onClick={() => onSelectNotebook(nb)}
                className={`w-full text-left px-3 py-2.5 rounded-xl border transition-all flex items-center justify-between ${
                  isActive
                    ? 'bg-teal-500/10 border-teal-500/50 text-teal-300 font-semibold shadow-inner'
                    : 'bg-stone-950/60 border-stone-800 text-stone-300 hover:bg-stone-800/80 hover:text-stone-100'
                }`}
              >
                <div className="truncate space-y-0.5">
                  <span className="text-xs font-serif font-bold block truncate">{nb.title}</span>
                  <span className="font-mono text-[10px] text-stone-400 block">
                    {nb.sources.length} sources · {nb.sources.reduce((acc, s) => acc + s.pageCount, 0)} pages
                  </span>
                </div>
                {isActive && <ChevronRight className="w-4 h-4 text-teal-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. NEW CHAT & CONVERSATION SEARCH */}
      <div className="p-4 border-b border-stone-800 space-y-3">
        <button
          onClick={onNewChat}
          className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-teal-500 hover:from-amber-600 hover:to-teal-600 text-stone-950 font-extrabold rounded-xl text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>New Conversation</span>
        </button>

        {/* Search Chat Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search chats..."
            className="w-full pl-8 pr-3 py-1.5 bg-stone-950 border border-stone-800 rounded-xl text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-teal-500/60 font-mono"
          />
        </div>
      </div>

      {/* 3. CONVERSATION HISTORY LIST */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 border-b border-stone-800">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] text-stone-400 font-bold uppercase tracking-widest">
            HISTORY ({filteredConvs.length})
          </span>
        </div>

        {filteredConvs.length === 0 ? (
          <div className="text-center py-6 text-stone-500 text-xs font-mono">
            No chats yet. Ask Rimmu anything!
          </div>
        ) : (
          <div className="space-y-1.5">
            {filteredConvs.map(conv => {
              const isActive = activeConvId === conv.id;
              return (
                <div
                  key={conv.id}
                  className={`group relative flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-stone-800 border-amber-500/40 text-stone-100 font-medium'
                      : 'bg-stone-950/40 border-stone-800/80 text-stone-400 hover:bg-stone-800/50 hover:text-stone-200'
                  }`}
                  onClick={() => onSelectConversation(conv.id)}
                >
                  <div className="flex items-center gap-2 truncate pr-6">
                    <MessageSquare className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="text-xs truncate font-mono">{conv.title || "Conversation"}</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteConversation(conv.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:text-rose-400 text-stone-400 transition-opacity"
                    title="Delete conversation"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. SOURCE LIBRARY PANEL */}
      <div className="p-4 bg-stone-950/80 space-y-3 shrink-0">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] text-amber-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
            <FolderPlus className="w-3.5 h-3.5" />
            SOURCE LIBRARY ({activeNotebook?.sources.length || 0})
          </span>
          <button
            onClick={onToggleAllSources}
            className="font-mono text-[10px] text-stone-400 hover:text-stone-200 flex items-center gap-1"
          >
            {activeSourceIds.length === (activeNotebook?.sources.length || 0) ? (
              <CheckSquare className="w-3.5 h-3.5 text-teal-400" />
            ) : (
              <Square className="w-3.5 h-3.5 text-stone-500" />
            )}
            <span>Select All</span>
          </button>
        </div>

        {/* Upload Sources Button */}
        <button
          onClick={onUploadFileClick}
          className="w-full py-2 bg-stone-900 hover:bg-stone-800 border border-stone-800 hover:border-amber-500/40 rounded-xl text-xs font-mono text-stone-300 flex items-center justify-center gap-2 transition-all"
        >
          <UploadCloud className="w-4 h-4 text-teal-400" />
          <span>Upload PDF / Document</span>
        </button>

        {/* Source Items */}
        <div className="max-h-36 overflow-y-auto space-y-1.5 pt-1">
          {activeNotebook?.sources.map(src => {
            const isChecked = activeSourceIds.includes(src.id);
            return (
              <div
                key={src.id}
                onClick={() => onToggleSource(src.id)}
                className={`flex items-center justify-between p-2 rounded-lg border text-xs cursor-pointer transition-all ${
                  isChecked
                    ? 'bg-stone-900 border-stone-700 text-stone-200'
                    : 'bg-stone-950/40 border-stone-900 text-stone-400 opacity-60'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  {isChecked ? (
                    <CheckSquare className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  ) : (
                    <Square className="w-3.5 h-3.5 text-stone-600 shrink-0" />
                  )}
                  {src.fileType === 'image' ? (
                    <ImageIcon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  )}
                  <span className="truncate font-mono text-[11px]">{src.filename}</span>
                </div>
                <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 rounded text-[9px] font-mono border border-emerald-500/20 shrink-0">
                  {src.status}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
