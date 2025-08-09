export interface PostWithUser {
  id: string;
  userId: string;
  title: string;
  description?: string;
  imageUrl: string;
  artType: string;
  layers: number;
  hasAudio: boolean;
  hasVideo: boolean;
  tags?: string[];
  likes: number;
  comments: number;
  shares: number;
  createdAt: Date;
  user?: {
    id: string;
    username: string;
    displayName: string;
    avatar?: string;
  } | null;
}

export interface CustomizationSettings {
  theme: string;
  fontFamily: string;
  backgroundColor: string;
  displayMode: 'embedded' | 'framed';
  smoothTransitions: boolean;
  hoverEffects: boolean;
  autoPlayMedia: boolean;
  customColors?: any;
}
