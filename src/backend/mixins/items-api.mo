import List "mo:core/List";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import Types "../types/items";
import ItemsLib "../lib/items";

mixin (
  accessControlState : AccessControl.AccessControlState,
  items : List.List<Types.Item>,
) {
  var nextItemId : Nat = 0;

  public shared ({ caller }) func addItem(req : Types.AddItemRequest) : async Types.Item {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to add items");
    };
    let item = ItemsLib.addItem(items, nextItemId, caller, req);
    nextItemId += 1;
    item;
  };

  public query ({ caller }) func getItem(id : Types.ItemId) : async ?Types.Item {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to view items");
    };
    ItemsLib.getItem(items, caller, id);
  };

  public query ({ caller }) func getItems() : async [Types.Item] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to view items");
    };
    ItemsLib.getItems(items, caller);
  };

  public query ({ caller }) func getItemsSortedAlpha() : async [Types.Item] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to view items");
    };
    ItemsLib.getItemsSortedAlpha(items, caller);
  };

  public query ({ caller }) func getItemsByCategory(category : Text) : async [Types.Item] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to view items");
    };
    ItemsLib.getItemsByCategory(items, caller, category);
  };

  public query ({ caller }) func searchItems(searchText : Text) : async [Types.Item] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to search items");
    };
    ItemsLib.searchItems(items, caller, searchText);
  };

  public query ({ caller }) func listCategories() : async [Text] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to list categories");
    };
    ItemsLib.listCategories(items, caller);
  };

  public shared ({ caller }) func updateItem(req : Types.UpdateItemRequest) : async ?Types.Item {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to update items");
    };
    ItemsLib.updateItem(items, caller, req);
  };

  public shared ({ caller }) func deleteItem(id : Types.ItemId) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to delete items");
    };
    ItemsLib.deleteItem(items, caller, id);
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func generateDescription(imageUrl : Text) : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to generate descriptions");
    };
    let prompt = "You are an estate documentation assistant. Describe this item for estate documentation purposes. Provide: 1) A clear description of what the item is, 2) Any notable features, condition, or estimated value if apparent, 3) A suggested category (e.g., Furniture, Electronics, Jewelry, Art, Collectibles, Books, Clothing, Kitchen, Tools, Sports, Other). Format your response as: DESCRIPTION: [description] CATEGORY: [category]";
    let body = "{\"model\":\"gpt-4o\",\"messages\":[{\"role\":\"user\",\"content\":[{\"type\":\"text\",\"text\":\"" # prompt # "\"},{\"type\":\"image_url\",\"image_url\":{\"url\":\"" # imageUrl # "\"}}]}],\"max_tokens\":500}";
    let result = await OutCall.httpPostRequest(
      "https://api.openai.com/v1/chat/completions",
      [{ name = "Content-Type"; value = "application/json" }, { name = "Authorization"; value = "Bearer OPENAI_API_KEY" }],
      body,
      transform,
    );
    result;
  };
};
