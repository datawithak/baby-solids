import { useState, useEffect } from 'react';
import { Food, FeedingApproach, AgeRange, getAgeInMonths, getAgeRange } from '../types';
import { useBabyStore } from '../store/baby-store';
import { getFoodImage } from '../services/image-service';

interface FoodImageState {
  uri: string | null;
  loading: boolean;
}

export function useFoodImage(food: Food | undefined): FoodImageState {
  const [state, setState] = useState<FoodImageState>({ uri: null, loading: true });
  const baby = useBabyStore((s) => s.baby);

  useEffect(() => {
    if (!food || !baby) {
      setState({ uri: null, loading: false });
      return;
    }

    let cancelled = false;
    setState({ uri: null, loading: true });

    const ageRange = getAgeRange(getAgeInMonths(baby.birthDate));

    getFoodImage(food, baby.feedingApproach, ageRange)
      .then((result) => {
        if (!cancelled) {
          setState({ uri: result.uri, loading: false });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setState({ uri: null, loading: false });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [food?.id, baby?.feedingApproach, baby?.birthDate]);

  return state;
}
