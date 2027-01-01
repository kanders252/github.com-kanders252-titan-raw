import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { allergenLine } from "@/lib/allergens";
import { CATEGORY_LABELS, type RecipeCategory } from "@/types";

export interface RecipeCardData {
  id: string;
  title: string;
  category: RecipeCategory;
  badges: string[];
  isPremium: boolean;
  keyMicronutrients: string[];
  ingredients: unknown; // Prisma Json, read only for the allergen line
}

export function RecipeCard({ recipe }: { recipe: RecipeCardData }) {
  const contains = allergenLine(recipe.ingredients);
  return (
    <Link href={`/recipes/${recipe.id}`} className="group block focus-visible:outline-none" data-testid="recipe-card">
      <Card className="h-full transition-shadow group-hover:shadow-md group-focus-visible:ring-2 group-focus-visible:ring-ring">
        <CardHeader className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{CATEGORY_LABELS[recipe.category]}</Badge>
          </div>
          <CardTitle className="break-words">{recipe.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {contains && (
            <p className="flex items-start gap-1.5 text-sm font-semibold" data-testid="allergen-line">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {contains}
            </p>
          )}
          <p className="text-sm text-muted-foreground">Rich in {recipe.keyMicronutrients.slice(0, 3).join(" · ")}</p>
          <div className="flex flex-wrap gap-1">
            {recipe.badges.map((b) => (
              <Badge key={b} variant="outline" className="font-normal">
                {b}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
