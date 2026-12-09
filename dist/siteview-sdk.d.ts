export interface ErrorType {
  error: string;
}

export interface AuthOptions {
  accessCode?: string;
  apiToken?: string;
}

export interface PresignedAuth {
  client_id: string;
  timestamp: string;
  signature: string;
}

export interface AuthenticationResult {
  authenticated?: true;
  error?: string;
  errorMessage?: string;
}

export interface LoadAnnotationsResult {
  /** Successful responses have no error; preserves direct error checks in existing SDK consumers. */
  error?: never;
  /** Annotation IDs added to or refreshed in the viewer document */
  loadedIds: number[];
  /** Requested annotation IDs that were not loaded (rejected by the server or incomplete data) */
  failedIds: number[];
}

export interface BimEntry {
  bim: number;
  model?: number;
}

export type FormStatusGroup = 'todo' | 'in_progress' | 'done';

export type MarkerVisualTarget = 'annotation' | 'asset_instance';

export type MarkerVisualType = 'template' | 'status';

export interface FormStatusFilter {
  status_groups?: FormStatusGroup[];
}

export interface AssetInstanceFilter {
  workarea_ids?: number[];
}

export interface V5FormStatus {
  id: number;
  name?: string;
  status_group?: FormStatusGroup;
  [key: string]: unknown;
}

export interface V5AssetInstance {
  id: number;
  name?: string;
  level?: { id?: number; [key: string]: unknown };
  form_status?: { id?: number; [key: string]: unknown };
  workarea?: { ids?: number[]; [key: string]: unknown };
  [key: string]: unknown;
}

export interface SiteViewFilter {
  mode?: 'replace' | 'merge';
  form_status?: FormStatusFilter;
  asset_instance?: AssetInstanceFilter;
  [key: string]: unknown;
}

export interface ClearAssetInstancesOptions {
  levelIds?: number[];
  all?: boolean;
}

export declare const OPERATION_TYPE: {
  // System
  readonly AUTHENTICATE: 'AUTHENTICATE';
  readonly HEADLESS_VIEWER_API_START: 'HEADLESS_VIEWER_API_START';
  readonly HEADLESS_VIEWER_API_STOP: 'HEADLESS_VIEWER_API_STOP';

  // Document
  readonly GET_DOCUMENT: 'GET_DOCUMENT';
  readonly GET_SITEVIEW: 'GET_SITEVIEW';
  readonly GET_ACTIVE_LEVEL: 'GET_ACTIVE_LEVEL';
  readonly GET_ACTIVE_CAPTURE: 'GET_ACTIVE_CAPTURE';
  readonly IS_DOCUMENT_LOADED: 'IS_DOCUMENT_LOADED';

  // Viewer Mode
  readonly CHANGE_VIEWER_MODE: 'CHANGE_VIEWER_MODE';
  readonly CHANGE_PANO_VIEW_MODE: 'CHANGE_PANO_VIEW_MODE';
  readonly CHANGE_ACTIVE_VIEW: 'CHANGE_ACTIVE_VIEW';
  readonly CHANGE_PANO_VISIBILITY_MODE: 'CHANGE_PANO_VISIBILITY_MODE';
  readonly SET_PANO_RENDERING_MODE: 'SET_PANO_RENDERING_MODE';
  readonly SET_MARKER_VISUAL_TYPE: 'SET_MARKER_VISUAL_TYPE';

  // Camera
  readonly GET_CAMERA_PARAMETERS: 'GET_CAMERA_PARAMETERS';
  readonly SET_CAMERA_ROTATE: 'SET_CAMERA_ROTATE';
  readonly SET_CAMERA_LOOKAT: 'SET_CAMERA_LOOKAT';
  readonly SET_CAMERA_PARAMETERS: 'SET_CAMERA_PARAMETERS';
  readonly SET_CAMERA_FIRST_PERSON: 'SET_CAMERA_FIRST_PERSON';
  readonly SET_CAMERA_MOVE: 'SET_CAMERA_MOVE';
  readonly SET_CAMERA_FOV: 'SET_CAMERA_FOV';
  readonly RESET_VIEW: 'RESET_VIEW';

  // Navigation
  readonly CHANGE_LEVEL_CAPTURE: 'CHANGE_LEVEL_CAPTURE';
  readonly CHANGE_PANO: 'CHANGE_PANO';
  readonly CHANGE_BIM: 'CHANGE_BIM';

  // Annotation
  readonly ADD_ANNOTATION_FORM: 'ADD_ANNOTATION_FORM';
  readonly SET_ACTIVE_ANNOTATION: 'SET_ACTIVE_ANNOTATION';
  readonly RESET_ACTIVE_ANNOTATION: 'RESET_ACTIVE_ANNOTATION';
  readonly SET_FILTER: 'SET_FILTER';
  readonly SET_ANNOTATION_GROUP_ALL_VISIBILITY: 'SET_ANNOTATION_GROUP_ALL_VISIBILITY';
  readonly SET_ANNOTATION_GROUP_VISIBILITY: 'SET_ANNOTATION_GROUP_VISIBILITY';
  readonly LOAD_ANNOTATION: 'LOAD_ANNOTATION';
  readonly LOAD_ANNOTATIONS: 'LOAD_ANNOTATIONS';
  readonly LOAD_ANNOTATION_GROUP: 'LOAD_ANNOTATION_GROUP';
  readonly UNLOAD_ANNOTATIONS: 'UNLOAD_ANNOTATIONS';
  readonly SET_ANNOTATION_USER_COLOR: 'SET_ANNOTATION_USER_COLOR';
  readonly SET_ANNOTATION_STAND_VISIBLE: 'SET_ANNOTATION_STAND_VISIBLE';
  readonly START_ANNOTATION_RELOCATION: 'START_ANNOTATION_RELOCATION';
  readonly COMPLETE_ANNOTATION_RELOCATION: 'COMPLETE_ANNOTATION_RELOCATION';
  readonly CANCEL_ANNOTATION_RELOCATION: 'CANCEL_ANNOTATION_RELOCATION';

  // Form Status / Asset Instance
  readonly LOAD_FORM_STATUSES: 'LOAD_FORM_STATUSES';
  readonly IMPORT_FORM_STATUSES: 'IMPORT_FORM_STATUSES';
  readonly CLEAR_FORM_STATUSES: 'CLEAR_FORM_STATUSES';
  readonly SET_ASSET_INSTANCES: 'SET_ASSET_INSTANCES';
  readonly CLEAR_ASSET_INSTANCES: 'CLEAR_ASSET_INSTANCES';
  readonly UPSERT_ASSET_INSTANCES: 'UPSERT_ASSET_INSTANCES';
  readonly DELETE_ASSET_INSTANCES: 'DELETE_ASSET_INSTANCES';
  readonly SET_ACTIVE_ASSET_INSTANCE: 'SET_ACTIVE_ASSET_INSTANCE';
  readonly RESET_ACTIVE_ASSET_INSTANCE: 'RESET_ACTIVE_ASSET_INSTANCE';

  // Omninote
  readonly LOAD_OMNINOTES: 'LOAD_OMNINOTES';
  readonly LOOK_AT_OMNINOTE: 'LOOK_AT_OMNINOTE';
  readonly SET_ACTIVE_OMNINOTE: 'SET_ACTIVE_OMNINOTE';
  readonly RESET_ACTIVE_OMNINOTE: 'RESET_ACTIVE_OMNINOTE';
  readonly SET_OMNINOTE_TAG_VISIBILITY: 'SET_OMNINOTE_TAG_VISIBILITY';
  readonly SET_OMNINOTE_TAG_ALL_VISIBILITY: 'SET_OMNINOTE_TAG_ALL_VISIBILITY';
  readonly UNLOAD_OMNINOTES: 'UNLOAD_OMNINOTES';

  // Refplan
  readonly ENABLE_REFPLAN: 'ENABLE_REFPLAN';
  readonly GET_REFPLANS_OF_LEVEL: 'GET_REFPLANS_OF_LEVEL';
  readonly SET_ACTIVE_REFPLAN: 'SET_ACTIVE_REFPLAN';

  // Display
  readonly SET_OPACITY: 'SET_OPACITY';
  readonly SET_BIM_BACKGROUND_TRANSPARENT: 'SET_BIM_BACKGROUND_TRANSPARENT';
  readonly SET_FLOAT_MAP_VISIBLE: 'SET_FLOAT_MAP_VISIBLE';
};

interface SiteViewSDK {
  uuid: number;
  quiet: boolean;
  ready: boolean;
  readyPromise: Promise<boolean>;
  OPERATION_TYPE: typeof OPERATION_TYPE;

  // System
  init(htmlDivId: string, siteviewUrl: string, auth?: AuthOptions): Promise<void>;
  authenticate(credential: PresignedAuth): Promise<AuthenticationResult>;
  start(timeout?: number): Promise<ErrorType>;
  stop(): Promise<ErrorType>;

  // Document
  getDocument(): Promise<ErrorType>;
  getSiteview(): Promise<ErrorType>;
  isDocumentLoaded(): Promise<ErrorType>;
  getActiveLevel(): Promise<ErrorType>;
  getActiveCapture(): Promise<ErrorType>;

  // Viewer Mode
  changeViewerMode(mode: 'pano' | 'bim'): Promise<ErrorType>;
  changePanoViewMode(panoViewMode: 'walk' | 'fly' | 'overhead'): Promise<ErrorType>;
  changeActiveView(viewType: 'pano' | 'bim'): Promise<ErrorType>;
  changePanoVisibilityMode(visibilityMode: 'ALL' | 'PANO' | '3D'): Promise<ErrorType>;
  setPanoRenderingMode(renderingMode: 'NORMAL' | 'CUBEMAP', width?: number): Promise<ErrorType>;

  // Camera
  getCameraParameters(): Promise<ErrorType>;
  setCameraRotate(direction: string, angle: number): Promise<ErrorType>;
  setCameraLookAt(x: number, y: number, z: number): Promise<ErrorType>;
  setCameraParameters(params: Record<string, unknown>): Promise<ErrorType>;
  setCameraFirstPerson(enable: boolean): Promise<ErrorType>;
  setCameraMove(direction: 'FORWARD' | 'BACK' | 'LEFT' | 'RIGHT', distance?: number): Promise<ErrorType>;
  setCameraFov(fov: number): Promise<ErrorType>;
  resetView(): Promise<ErrorType>;

  // Navigation
  changeLevelCapture(levelId: number, captureId: number): Promise<ErrorType>;
  changePano(panoId: number): Promise<ErrorType>;
  changeBim(bims: BimEntry[]): Promise<ErrorType>;

  // Annotation
  addAnnotationForm(formTemplateId: number, annotationGroupId: number, name: string, values: Record<string, unknown>): Promise<ErrorType>;
  setActiveAnnotation(annotationId: number): Promise<ErrorType>;
  resetActiveAnnotation(): Promise<ErrorType>;
  setFilter(filterArgs: SiteViewFilter): Promise<ErrorType>;
  setAnnotationGroupAllVisibility(visible: boolean): Promise<ErrorType>;
  setAnnotationGroupVisibility(annotationGroupIds: number[], visible: boolean, showThisOnly?: boolean): Promise<ErrorType>;
  loadAnnotation(annotationId: number): Promise<ErrorType>;
  loadAnnotations(annotationIds: number[]): Promise<LoadAnnotationsResult | ErrorType>;
  loadAnnotationGroup(annotationGroupIds: number[]): Promise<ErrorType>;
  unloadAnnotations(annotationIds: number[]): Promise<ErrorType>;
  setAnnotationUserColor(annotationId: number, colors: { foregroundColor?: string | null; backgroundColor?: string | null }): Promise<ErrorType>;
  setAnnotationStandVisible(visible: boolean): Promise<ErrorType>;
  startAnnotationRelocation(annotationId?: number): Promise<ErrorType>;
  completeAnnotationRelocation(updateViewpoint?: boolean): Promise<ErrorType>;
  cancelAnnotationRelocation(): Promise<ErrorType>;

  // Form Status / Asset Instance
  loadFormStatuses(): Promise<ErrorType>;
  importFormStatuses(formStatuses: V5FormStatus[]): Promise<ErrorType>;
  clearFormStatuses(): Promise<ErrorType>;
  setAssetInstances(levelId: number, assetInstances: V5AssetInstance[]): Promise<ErrorType>;
  clearAssetInstances(options: ClearAssetInstancesOptions): Promise<ErrorType>;
  upsertAssetInstances(assetInstances: V5AssetInstance[]): Promise<ErrorType>;
  deleteAssetInstances(assetInstanceIds: number[]): Promise<ErrorType>;
  setActiveAssetInstance(assetInstanceId: number): Promise<ErrorType>;
  resetActiveAssetInstance(): Promise<ErrorType>;
  setMarkerVisualType(target: MarkerVisualTarget, type: MarkerVisualType): Promise<ErrorType>;

  // Omninote
  loadOmninotes(omninoteKeys: string[]): Promise<ErrorType>;
  lookAtOmninote(omninoteKey: string): Promise<ErrorType>;
  setActiveOmninote(omninoteKey: string): Promise<ErrorType>;
  resetActiveOmninote(): Promise<ErrorType>;
  setOmninoteTagVisibility(omninoteTagIds: number[], visible: boolean, showThisOnly?: boolean): Promise<ErrorType>;
  setOmninoteTagAllVisibility(visible: boolean): Promise<ErrorType>;
  unloadOmninotes(omninoteKeys: string[]): Promise<ErrorType>;

  // Refplan
  enableRefplan(): Promise<ErrorType>;
  getRefplansOfLevel(levelId: number): Promise<ErrorType>;
  setActiveRefplan(id: number): Promise<ErrorType>;

  // Display
  setOpacity(opacity: number): Promise<ErrorType>;
  setBimBackgroundTransparent(transparent: boolean): Promise<ErrorType>;
  setFloatMapVisible(visible: boolean): Promise<ErrorType>;
}

declare const SiteViewSDK: SiteViewSDK;
export default SiteViewSDK;
