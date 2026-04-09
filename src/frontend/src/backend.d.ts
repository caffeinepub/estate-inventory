import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Timestamp = bigint;
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface AddItemRequest {
    name: string;
    tags: Array<string>;
    description: string;
    notes?: string;
    category: string;
    photo: ExternalBlob;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface Item {
    id: ItemId;
    owner: Principal;
    name: string;
    tags: Array<string>;
    description: string;
    notes?: string;
    timestamp: Timestamp;
    category: string;
    photo: ExternalBlob;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface UpdateItemRequest {
    id: ItemId;
    name: string;
    tags: Array<string>;
    description: string;
    notes?: string;
    category: string;
    photo: ExternalBlob;
}
export type ItemId = bigint;
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addItem(req: AddItemRequest): Promise<Item>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteItem(id: ItemId): Promise<boolean>;
    generateDescription(imageUrl: string): Promise<string>;
    getCallerUserRole(): Promise<UserRole>;
    getItem(id: ItemId): Promise<Item | null>;
    getItems(): Promise<Array<Item>>;
    getItemsByCategory(category: string): Promise<Array<Item>>;
    getItemsSortedAlpha(): Promise<Array<Item>>;
    isCallerAdmin(): Promise<boolean>;
    listCategories(): Promise<Array<string>>;
    searchItems(searchText: string): Promise<Array<Item>>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateItem(req: UpdateItemRequest): Promise<Item | null>;
}
