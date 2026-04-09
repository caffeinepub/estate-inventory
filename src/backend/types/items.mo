import Storage "mo:caffeineai-object-storage/Storage";

module {
  public type ItemId = Nat;
  public type Timestamp = Int;

  public type Item = {
    id : ItemId;
    name : Text;
    description : Text;
    category : Text;
    notes : ?Text;
    photo : Storage.ExternalBlob;
    timestamp : Timestamp;
    tags : [Text];
    owner : Principal;
  };

  public type AddItemRequest = {
    name : Text;
    description : Text;
    category : Text;
    notes : ?Text;
    photo : Storage.ExternalBlob;
    tags : [Text];
  };

  public type UpdateItemRequest = {
    id : ItemId;
    name : Text;
    description : Text;
    category : Text;
    notes : ?Text;
    photo : Storage.ExternalBlob;
    tags : [Text];
  };
};
