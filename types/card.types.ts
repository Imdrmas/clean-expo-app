// types/card.types.ts
export interface CardData {
  id: string;
  active: boolean;
  cardHeight: number;
  description: string;
  imageUrl: string;
  order: number;
  route: string;
  title: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ReusableImageCardProps {
  imageUrl: string;
  route?: string;
  title?: string;
  description?: string;
  marginTop?: number;
  marginBottom?: number;
  cardHeight?: number;
  onPress?: () => void;
}