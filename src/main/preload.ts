import { contextBridge } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Add IPC methods here as needed
  // Example: saveHighScore: (score: number) => ipcRenderer.invoke('save-high-score', score)
});

// Type declaration for renderer process
declare global {
  interface Window {
    electronAPI: {
      // Add method types here
    };
  }
}
