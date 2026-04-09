import List "mo:core/List";
import Principal "mo:core/Principal";
import Set "mo:core/Set";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Types "../types/items";

module {
  public func addItem(
    items : List.List<Types.Item>,
    nextId : Nat,
    owner : Principal,
    req : Types.AddItemRequest,
  ) : Types.Item {
    let item : Types.Item = {
      id = nextId;
      name = req.name;
      description = req.description;
      category = req.category;
      notes = req.notes;
      photo = req.photo;
      timestamp = Time.now();
      tags = req.tags;
      owner = owner;
    };
    items.add(item);
    item;
  };

  public func getItem(
    items : List.List<Types.Item>,
    owner : Principal,
    id : Types.ItemId,
  ) : ?Types.Item {
    items.find(func(item) { item.id == id and Principal.equal(item.owner, owner) });
  };

  public func getItems(
    items : List.List<Types.Item>,
    owner : Principal,
  ) : [Types.Item] {
    items.filter(func(item) { Principal.equal(item.owner, owner) }).toArray();
  };

  public func getItemsSortedAlpha(
    items : List.List<Types.Item>,
    owner : Principal,
  ) : [Types.Item] {
    let ownerItems = items.filter(func(item) { Principal.equal(item.owner, owner) });
    ownerItems.sort(func(a, b) { Text.compare(a.name, b.name) }).toArray();
  };

  public func getItemsByCategory(
    items : List.List<Types.Item>,
    owner : Principal,
    category : Text,
  ) : [Types.Item] {
    let lowerCategory = category.toLower();
    items.filter(func(item) {
      Principal.equal(item.owner, owner) and item.category.toLower() == lowerCategory
    }).toArray();
  };

  public func searchItems(
    items : List.List<Types.Item>,
    owner : Principal,
    searchText : Text,
  ) : [Types.Item] {
    let lowerSearch = searchText.toLower();
    items.filter(func(item) {
      Principal.equal(item.owner, owner) and (
        item.name.toLower().contains(#text lowerSearch) or
        item.description.toLower().contains(#text lowerSearch) or
        item.category.toLower().contains(#text lowerSearch)
      )
    }).toArray();
  };

  public func listCategories(
    items : List.List<Types.Item>,
    owner : Principal,
  ) : [Text] {
    let categorySet = Set.empty<Text>();
    items.forEach(func(item) {
      if (Principal.equal(item.owner, owner)) {
        categorySet.add(item.category);
      };
    });
    categorySet.toArray();
  };

  public func updateItem(
    items : List.List<Types.Item>,
    owner : Principal,
    req : Types.UpdateItemRequest,
  ) : ?Types.Item {
    var updated : ?Types.Item = null;
    items.mapInPlace(func(item) {
      if (item.id == req.id and Principal.equal(item.owner, owner)) {
        let newItem : Types.Item = {
          item with
          name = req.name;
          description = req.description;
          category = req.category;
          notes = req.notes;
          photo = req.photo;
          tags = req.tags;
        };
        updated := ?newItem;
        newItem;
      } else {
        item;
      };
    });
    updated;
  };

  public func deleteItem(
    items : List.List<Types.Item>,
    owner : Principal,
    id : Types.ItemId,
  ) : Bool {
    let sizeBefore = items.size();
    let kept = items.filter(func(item) {
      not (item.id == id and Principal.equal(item.owner, owner))
    });
    let sizeAfter = kept.size();
    if (sizeAfter < sizeBefore) {
      items.clear();
      items.append(kept);
      true;
    } else {
      false;
    };
  };
};
