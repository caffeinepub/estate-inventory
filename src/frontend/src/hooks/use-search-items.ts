import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { createActor } from "../backend";
import type { Item } from "../types/item";

interface ActorWithSearch {
  searchItems(searchText: string): Promise<Item[]>;
}

export function useSearchItems(searchText: string) {
  const { actor, isFetching } = useActor(createActor);

  const [debouncedText, setDebouncedText] = useState(searchText);
  useEffect(() => {
    const id = setTimeout(() => setDebouncedText(searchText), 300);
    return () => clearTimeout(id);
  }, [searchText]);

  return useQuery<Item[]>({
    queryKey: ["items", "search", debouncedText],
    queryFn: async () => {
      if (!actor || !debouncedText.trim()) return [];
      return (actor as unknown as ActorWithSearch).searchItems(debouncedText);
    },
    enabled: !!actor && !isFetching && debouncedText.trim().length > 0,
  });
}
