
import React from 'react';
import { useShallow } from 'zustand/react/shallow';
import { Ribbon } from './components/Ribbon';
import { Sidebar } from './components/Sidebar';
import { Workspace } from './components/Workspace';
import { StatusBar } from './components/StatusBar';
import { AccessBackstageView } from './features/backstage/AccessBackstageView';
import { AppHeader } from './components/AppHeader';
import { ModalLayer } from './components/ModalLayer';
import { ToastContainer } from './components/Toast';
import { ChatPanel } from './components/ChatPanel';
import { ThemeInjector } from './components/ThemeInjector';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { useAppController } from './hooks/useAppController';
import { useAuthStore } from './stores/useAuthStore';
import { useUIStore } from './stores/useUIStore';
import { useDisclaimerStore } from './stores/useDisclaimerStore';

export default function App() {
  const app = useAppController();
  const { db } = app;
  const { isBackstageOpen, setIsBackstageOpen, setActiveTab } = useUIStore(
    useShallow((s) => ({
      isBackstageOpen: s.isBackstageOpen,
      setIsBackstageOpen: s.setIsBackstageOpen,
      setActiveTab: s.setActiveTab
    }))
  );
  const checkAdSession = useAuthStore((s) => s.checkAdSession);
  const initDisclaimer = useDisclaimerStore((s) => s.init);

  React.useEffect(() => {
    initDisclaimer();
    if (checkAdSession) {
      checkAdSession();
    }
  }, [checkAdSession, initDisclaimer]);

  // If no project is currently open, show MS Access Start / Backstage View directly
  if (!db.projectId) {
    return (
      <div className="flex flex-col h-screen overflow-hidden text-sm bg-[#2b2b2b] text-neutral-100 font-sans">
        <ThemeInjector />
        <ErrorBoundary scope="Startseite / Backstage" variant="view">
          <AccessBackstageView />
        </ErrorBoundary>
        <ErrorBoundary scope="Dialog" variant="modal">
          <ModalLayer 
            onCloseSavePrompt={app.closeSavePrompt}
            onContextMenuAction={app.handleContextMenuAction}
            onSaveWizardQuery={app.onSaveWizardQuery}
            onExecuteAppend={app.onExecuteAppend}
            onExecuteDelete={app.onExecuteDelete}
            onSaveElectronSettings={app.onSaveElectronSettings}
            onSetView={app.handleSetView}
          />
        </ErrorBoundary>
        <ToastContainer toasts={app.toasts} onDismiss={app.removeToast} />
      </div>
    );
  }

  return (
    <div className="app-container flex flex-col h-screen overflow-hidden text-sm bg-slate-100 dark:bg-slate-900 font-sans transition-colors duration-300 relative print:h-auto print:overflow-visible print:bg-white print:block">
      <ThemeInjector />
      <div className="no-print print:hidden">
        <AppHeader onAction={app.handleRibbonAction} chats={app.chats} />
        <Ribbon onAction={app.handleRibbonAction} />
      </div>
      
      <div className="flex flex-1 overflow-hidden relative print:overflow-visible print:h-auto print:block">
        <div className="no-print print:hidden">
          <Sidebar onSetView={app.handleSetView} />
        </div>
        
        <div className="app-workspace-content flex-1 flex flex-col overflow-hidden relative transition-all duration-300 print:overflow-visible print:h-auto print:block print:w-full print:p-0">
          <Workspace onSetView={app.handleSetView} onActiveObjectChange={app.handleActiveObjectChange} onAction={app.handleRibbonAction} />
        </div>

        <div className="app-chat-panel no-print print:hidden">
          <ErrorBoundary
            scope="Team-Chat & Tickets"
            variant="panel"
            resetKey={app.isChatOpen ? 'open' : 'closed'}
            onReset={() => app.setIsChatOpen(false)}
          >
            <ChatPanel 
                isOpen={app.isChatOpen} 
                onClose={() => app.setIsChatOpen(false)}
                chats={app.chats}
                activeChatId={app.activeChatId}
                onSelectChat={app.handleSelectChat}
                onSendMessage={app.handleSendMessage}
            />
          </ErrorBoundary>
        </div>
      </div>

      <div className="no-print print:hidden">
        <StatusBar 
          currentView={app.currentView} 
          activeObject={app.activeObject} 
          onSetView={app.handleSetView} 
        />
      </div>
      
      {/* MS Access Backstage View Overlay when 'Datei' (File) is clicked */}
      {isBackstageOpen && (
        <div className="no-print print:hidden">
          <ErrorBoundary
            scope="Datei / Backstage"
            variant="modal"
            onReset={() => setIsBackstageOpen(false)}
          >
            <AccessBackstageView 
              onCloseBackstage={() => {
                setIsBackstageOpen(false);
                if (app.activeTab === 'file') {
                  setActiveTab('home');
                }
              }} 
            />
          </ErrorBoundary>
        </div>
      )}

      {/* ModalLayer rendered AFTER BackstageView so all modals (Close, Save, Wizards) sit cleanly above Backstage */}
      <div className="app-modal-layer no-print print:hidden">
        <ErrorBoundary scope="Dialog / Assistent" variant="modal">
          <ModalLayer 
            onCloseSavePrompt={app.closeSavePrompt}
            onContextMenuAction={app.handleContextMenuAction}
            onSaveWizardQuery={app.onSaveWizardQuery}
            onExecuteAppend={app.onExecuteAppend}
            onExecuteDelete={app.onExecuteDelete}
            onSaveElectronSettings={app.onSaveElectronSettings}
            onSetView={app.handleSetView}
          />
        </ErrorBoundary>
      </div>

      <div className="toast-container no-print print:hidden">
        <ToastContainer toasts={app.toasts} onDismiss={app.removeToast} />
      </div>
    </div>
  );
}
