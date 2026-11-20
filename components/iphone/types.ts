export type IPhoneTitaniumFinish = 'natural' | 'desert' | 'white' | 'black';

export type IPhoneAppId =
  | 'home'
  | 'phone'
  | 'messages'
  | 'camera'
  | 'photos'
  | 'safari'
  | 'music'
  | 'notes'
  | 'reminders'
  | 'clock'
  | 'calculator'
  | 'weather'
  | 'maps'
  | 'stocks'
  | 'health'
  | 'voicememos'
  | 'wallet'
  | 'files'
  | 'podcasts'
  | 'translate'
  | 'compass'
  | 'measure'
  | 'appstore'
  | 'findmy'
  | 'shortcuts'
  | 'contacts'
  | 'tips'
  | 'settings'
  | 'siri';

export type IPhoneSystemSurface =
  | 'app'
  | 'lockscreen'
  | 'controlcenter'
  | 'appswitcher'
  | 'spotlight'
  | 'standby';

export type IPhoneViewportMode = 'frame' | 'fullscreen' | 'standby' | 'dev_telemetry';

export type DynamicIslandActivity =
  | 'none'
  | 'music'
  | 'timer'
  | 'call'
  | 'recording'
  | 'airdrop'
  | 'siri';

export interface IPhoneTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  cover: string;
  duration: string;
  lyrics: string[];
}

export interface IPhoneNote {
  id: string;
  title: string;
  content: string;
  date: string;
  folder: string;
  isMathNote?: boolean;
}

export interface IPhoneReminder {
  id: string;
  title: string;
  completed: boolean;
  list: 'Today' | 'Scheduled' | 'All' | 'Flagged';
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
}

export interface IPhoneStock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  history: number[];
  marketCap: string;
  peRatio: number;
  high52: number;
  low52: number;
}

export interface IPhoneContact {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  avatarColor: string;
  posterBg: string;
  favorite: boolean;
}

export interface IPhoneNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  app: IPhoneAppId;
  iconBg: string;
}

export interface IPhoneShortcut {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  actionCount: number;
}
