export type Scene = 'bow' | 'banner' | 'tree';

export interface FlowerPetal {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  size: number;
  color: string;
  rotation: number;
  delay: number;
  scale: number;
  opacity: number;
  bloomSpeed: number;
  swayOffset: number;
}

export interface FloatingHeart {
  id: number;
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  opacity: number;
  rotation: number;
  color: string;
}

export interface BranchNode {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  thickness: number;
  delay: number;
  duration: number;
  children?: BranchNode[];
}
