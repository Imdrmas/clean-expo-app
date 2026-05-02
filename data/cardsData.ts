// constants/cardsData.ts
import { spacing } from "@/src/utils/responsive";

export interface CardData {
  id: number;
  imageUrl: string;
  route?: string;
  title?: string;
  marginTop?: number;
  marginBottom?: number;
  cardHeight?: number;
  onPress?: () => void;
}

export const cardsData: CardData[] = [
  {
    id: 1,
    imageUrl: "https://i.postimg.cc/KvYt2k0q/elhoot-awd.png",
    route: "/elhootawd",
    title: "Elhoot Awed",
    marginTop: -spacing.lg - spacing.lg,
    marginBottom: spacing.lg,
    cardHeight: 300,
  },
  {
    id: 2,
    imageUrl: "https://i.postimg.cc/your-image-2.png",
    route: "/another-route",
    title: "Another Card",
    marginTop: spacing.md,
    marginBottom: spacing.md,
    cardHeight: 250,
  },
];