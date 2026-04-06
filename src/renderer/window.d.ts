import { AppApi } from '../shared/ipc';

type WindowControlsAPI = {
  minimize: () => void;
  toggleMaximize: () => void;
  close: () => void;
};

declare global {
  interface Window {
    windowControls?: WindowControlsAPI;
    appApi?: AppApi;
  }
}

export {};
