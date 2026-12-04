import { Box } from '@mui/material';
import { ForkKnife } from '@phosphor-icons/react';
import { useState } from 'react';

const WICKED_IMAGE_BASE =
  'https://food.getwicked.app/cgi/image/https%3A//directus.backend.getwicked.app/assets/';
const IMAGE_SIZE = 'width=128&quality=80&format=auto';

const FOOD_IMAGES: { pattern: RegExp; asset: string }[] = [
  {
    pattern: /\b(huevos?|eggs?)\b/,
    asset: '91d91d77-ad55-41a0-b338-99010821289b/brown-egg.png',
  },
  {
    pattern: /\b(aceite|oil)\b/,
    asset: '0098753b-e3e2-44d0-9929-2b3eb4672f38/olive-oil.png',
  },
  {
    pattern: /\b(palta|avocado)\b/,
    asset: '7f5d7d6f-48c5-4baa-a35e-bbfa5da65ee0/avocado.png',
  },
  {
    pattern: /\b(pan|marraqueta|hallulla|bread|baguette)\b/,
    asset: 'b3e47b50-13f8-42e0-acc3-75a7d47e8676/baguette.png',
  },
  {
    pattern: /\b(papa|papas|potato|potatoes)\b/,
    asset: 'a887b690-3955-484c-9db0-5e3b71785715/potato.png',
  },
  {
    pattern: /\b(zapallo italiano|zucchini|courgette)\b/,
    asset: '8121e88a-2de2-4453-825a-7e748317c638/zucchini.png',
  },
  {
    pattern: /\b(molida|ground beef)\b/,
    asset: '2e0d4f87-7c43-442c-a4ca-707e153b84bf/ground-beef-raw.png',
  },
  {
    pattern: /\b(cerdo|chancho|pork|chuleta)\b/,
    asset: 'e640b944-4b73-471b-b1ab-2cf60aaeb623/pork-loin-roast-raw.png',
  },
  {
    pattern: /\b(vacuno|posta|lomo|beef)\b/,
    asset: 'fcc20146-993a-4fef-a17e-5c0f9bb1eabd/beef-sirloin-steak-raw.png',
  },
  {
    pattern: /\b(pollo|pechuga|trutro|chicken)\b/,
    asset: '265acc8f-ec86-480c-b8af-5e627e469978/chicken-breast-raw.png',
  },
  {
    pattern: /\b(quesos?|cheese)\b/,
    asset: '061dbdac-da4a-4ad8-b67c-82c79fd84939/gouda-cheese.png',
  },
  {
    pattern: /\b(leche|milk)\b/,
    asset: '1e966350-cea9-47d6-b1bf-d78dd78a1443/milk-glass.png',
  },
  {
    pattern: /\b(tomates?|tomato(?:es)?)\b/,
    asset: '9482bd41-c569-4193-b669-85643c15151a/tomato.png',
  },
  {
    pattern: /\b(naranjas?|oranges?)\b/,
    asset: '9c6644f6-c082-41e1-8c6a-8377f1df2018/orange.png',
  },
  {
    pattern: /\b(cerezas?|cherries?)\b/,
    asset: 'a6d67d4c-7157-4fd6-a7cf-53fb5d2e836e/cherries.png',
  },
  {
    pattern: /\b(manzanas?|apples?)\b/,
    asset: '2a98c812-c861-4f6c-9363-f82ade309d24/green-apple.png',
  },
  {
    pattern: /\b(damascos?|apricots?)\b/,
    asset: '74c35923-7bdd-47b5-a841-89174d547bb8/apricot.png',
  },
  {
    pattern: /\b(pimientos?|bell peppers?)\b/,
    asset: 'fa796b34-4a1d-4a76-aebf-1344a62f8c00/red-bell-pepper.png',
  },
  {
    pattern: /\b(mandarinas?|tangerines?)\b/,
    asset: 'bb58df00-74a9-4c9e-a434-38b56bc5296d/mandarin.png',
  },
  {
    pattern: /\b(ajos?|garlic)\b/,
    asset: 'e38c4eef-e0c3-42a4-b48f-c989310afedb/garlic-bulb.png',
  },
  {
    pattern: /\b(limon(?:es)?|lemons?)\b/,
    asset: '62dfaec9-3e47-400f-9519-851fa3ce91ad/lemon.png',
  },
  {
    pattern: /\b(cebollas?|onions?)\b/,
    asset: 'b46cfee3-a3f0-4a80-9998-ac1a7d0e129b/white-onion.png',
  },
  {
    pattern: /\b(platanos?|bananas?)\b/,
    asset: 'b9f5d8ee-3711-416c-8d9b-68a30156a3fa/banana.png',
  },
  {
    pattern: /\b(arroz|rice)\b/,
    asset: '33bf5804-e545-44c4-91d2-8bceb18a849f/brown-rice-bowl.png',
  },
  {
    pattern: /\b(fideos?|spaghetti|tallarines?|espaguetis?|pasta)\b/,
    asset: 'fdfc3376-37ac-42be-96cb-a75ab3196402/spaghetti.png',
  },
  {
    pattern: /\b(porotos?|lentejas?|legumbres?|beans?|lentils?)\b/,
    asset: 'c8c3ab92-4573-4c16-82d3-5d722d75bcd6/black-beans-dry.png',
  },
];

const CATEGORY_IMAGES: { pattern: RegExp; asset: string }[] = [
  {
    pattern: /\b(frutas?|fruit)\b/,
    asset: 'b9f5d8ee-3711-416c-8d9b-68a30156a3fa/banana.png',
  },
  {
    pattern: /\b(verduras?|hortalizas?|vegetables?)\b/,
    asset: '9482bd41-c569-4193-b669-85643c15151a/tomato.png',
  },
  {
    pattern: /\b(carnes?|proteinas?|meat)\b/,
    asset: 'fcc20146-993a-4fef-a17e-5c0f9bb1eabd/beef-sirloin-steak-raw.png',
  },
  {
    pattern: /\b(pescados?|mariscos?|seafood|fish)\b/,
    asset: '4f11e547-9e8d-4af1-8fec-30c4cc19069a/coho-salmon-fillet-raw.png',
  },
  {
    pattern: /\b(lacteos?|huevos?|dairy)\b/,
    asset: '1e966350-cea9-47d6-b1bf-d78dd78a1443/milk-glass.png',
  },
  {
    pattern: /\b(panaderia|cereales?|bakery|cereal)\b/,
    asset: 'b3e47b50-13f8-42e0-acc3-75a7d47e8676/baguette.png',
  },
  {
    pattern: /\b(abarrotes|granos?|legumbres?|grocery)\b/,
    asset: '33bf5804-e545-44c4-91d2-8bceb18a849f/brown-rice-bowl.png',
  },
];

const DEFAULT_FOOD_IMAGE = {
  asset: 'b3e47b50-13f8-42e0-acc3-75a7d47e8676/baguette.png',
};

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function getFoodImageUrl(product: string, category: string): string {
  const normalizedProduct = normalizeText(product);
  const normalizedCategory = normalizeText(category);
  const image =
    FOOD_IMAGES.find(({ pattern }) => pattern.test(normalizedProduct)) ??
    CATEGORY_IMAGES.find(({ pattern }) => pattern.test(normalizedCategory)) ??
    DEFAULT_FOOD_IMAGE;

  return `${WICKED_IMAGE_BASE}${image.asset}?${IMAGE_SIZE}`;
}

interface FoodItemIconProps {
  product: string;
  category: string;
  size?: number;
}

export function FoodItemIcon({
  product,
  category,
  size = 24,
}: FoodItemIconProps) {
  const imageUrl = getFoodImageUrl(product, category);
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);

  if (failedImageUrl === imageUrl) {
    return (
      <ForkKnife
        aria-hidden="true"
        size={size}
        weight="duotone"
        style={{
          display: 'inline-block',
          verticalAlign: 'middle',
          flexShrink: 0,
        }}
      />
    );
  }

  return (
    <Box
      component="img"
      src={imageUrl}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailedImageUrl(imageUrl)}
      sx={{
        display: 'inline-block',
        width: size,
        height: size,
        objectFit: 'contain',
        verticalAlign: 'middle',
        flexShrink: 0,
      }}
    />
  );
}
