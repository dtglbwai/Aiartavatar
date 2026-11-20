export type DevPikCategory = 
  | 'all' 
  | 'ai' 
  | 'core' 
  | 'text' 
  | 'css' 
  | 'data' 
  | 'network' 
  | 'docs';

export interface DevPikToolMeta {
  id: string;
  name: string;
  category: DevPikCategory;
  description: string;
  iconName: string;
  badge?: string;
  tags: string[];
}
