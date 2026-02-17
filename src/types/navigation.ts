export type RootTabParamList = {
  DocumentUpload: undefined;
  Verification: undefined;
  Results: undefined;
  Settings: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootTabParamList {}
  }
}
