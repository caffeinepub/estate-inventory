import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { createActor } from "../backend";

interface ActorWithCategories {
  listCategories(): Promise<string[]>;
}

export function useCategories() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<string[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      if (!actor) return [];
      return (actor as unknown as ActorWithCategories).listCategories();
    },
    enabled: !!actor && !isFetching,
  });
}
