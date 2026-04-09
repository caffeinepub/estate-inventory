import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type ExternalBlob, createActor } from "../backend";
import type {
  AddItemRequest,
  Item,
  ItemId,
  UpdateItemRequest,
} from "../types/item";

// Internal type for actor method calls
interface ActorWithItems {
  getItems(): Promise<Item[]>;
  getItemsSortedAlpha(): Promise<Item[]>;
  getItemsByCategory(category: string): Promise<Item[]>;
  getItem(id: ItemId): Promise<Item | undefined>;
  addItem(req: AddItemRequest): Promise<Item>;
  updateItem(req: UpdateItemRequest): Promise<Item | undefined>;
  deleteItem(id: ItemId): Promise<boolean>;
  generateDescription(imageUrl: string): Promise<string>;
}

export function useItems() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Item[]>({
    queryKey: ["items"],
    queryFn: async () => {
      if (!actor) return [];
      return (actor as unknown as ActorWithItems).getItems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useItemsSortedAlpha() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Item[]>({
    queryKey: ["items", "alpha"],
    queryFn: async () => {
      if (!actor) return [];
      return (actor as unknown as ActorWithItems).getItemsSortedAlpha();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useItemsByCategory(category: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Item[]>({
    queryKey: ["items", "category", category],
    queryFn: async () => {
      if (!actor || !category) return [];
      return (actor as unknown as ActorWithItems).getItemsByCategory(category);
    },
    enabled: !!actor && !isFetching && !!category,
  });
}

export function useItem(id: ItemId | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Item | null>({
    queryKey: ["item", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) return null;
      const result = await (actor as unknown as ActorWithItems).getItem(id);
      return result ?? null;
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useAddItem() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation<Item, Error, AddItemRequest>({
    mutationFn: async (req) => {
      if (!actor) throw new Error("Actor not available");
      return (actor as unknown as ActorWithItems).addItem(req);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["items"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export function useUpdateItem() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation<Item | null, Error, UpdateItemRequest>({
    mutationFn: async (req) => {
      if (!actor) throw new Error("Actor not available");
      const result = await (actor as unknown as ActorWithItems).updateItem(req);
      return result ?? null;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["items"] });
      queryClient.invalidateQueries({
        queryKey: ["item", variables.id.toString()],
      });
    },
  });
}

export function useDeleteItem() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation<boolean, Error, ItemId>({
    mutationFn: async (id) => {
      if (!actor) throw new Error("Actor not available");
      return (actor as unknown as ActorWithItems).deleteItem(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["items"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export function useGenerateDescription() {
  const { actor } = useActor(createActor);
  return useMutation<string, Error, string>({
    mutationFn: async (imageUrl) => {
      if (!actor) throw new Error("Actor not available");
      return (actor as unknown as ActorWithItems).generateDescription(imageUrl);
    },
  });
}

// Re-export for convenience
export type { ExternalBlob };
