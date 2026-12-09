/**
 * @readonly
 * @enum {string}
 */
const OPERATION_TYPE = {
  // System
  AUTHENTICATE: 'AUTHENTICATE',
  HEADLESS_VIEWER_API_START: 'HEADLESS_VIEWER_API_START',
  HEADLESS_VIEWER_API_STOP: 'HEADLESS_VIEWER_API_STOP',

  // Document
  GET_DOCUMENT: 'GET_DOCUMENT',
  GET_SITEVIEW: 'GET_SITEVIEW',
  GET_ACTIVE_LEVEL: 'GET_ACTIVE_LEVEL',
  GET_ACTIVE_CAPTURE: 'GET_ACTIVE_CAPTURE',
  IS_DOCUMENT_LOADED: 'IS_DOCUMENT_LOADED',

  // Viewer Mode
  CHANGE_VIEWER_MODE: 'CHANGE_VIEWER_MODE',
  CHANGE_PANO_VIEW_MODE: 'CHANGE_PANO_VIEW_MODE',
  CHANGE_ACTIVE_VIEW: 'CHANGE_ACTIVE_VIEW',
  CHANGE_PANO_VISIBILITY_MODE: 'CHANGE_PANO_VISIBILITY_MODE',
  SET_PANO_RENDERING_MODE: 'SET_PANO_RENDERING_MODE',
  SET_MARKER_VISUAL_TYPE: 'SET_MARKER_VISUAL_TYPE',

  // Camera
  GET_CAMERA_PARAMETERS: 'GET_CAMERA_PARAMETERS',
  SET_CAMERA_ROTATE: 'SET_CAMERA_ROTATE',
  SET_CAMERA_LOOKAT: 'SET_CAMERA_LOOKAT',
  SET_CAMERA_PARAMETERS: 'SET_CAMERA_PARAMETERS',
  SET_CAMERA_FIRST_PERSON: 'SET_CAMERA_FIRST_PERSON',
  SET_CAMERA_MOVE: 'SET_CAMERA_MOVE',
  SET_CAMERA_FOV: 'SET_CAMERA_FOV',
  RESET_VIEW: 'RESET_VIEW',

  // Navigation
  CHANGE_LEVEL_CAPTURE: 'CHANGE_LEVEL_CAPTURE',
  CHANGE_PANO: 'CHANGE_PANO',
  CHANGE_BIM: 'CHANGE_BIM',

  // Annotation
  ADD_ANNOTATION_FORM: 'ADD_ANNOTATION_FORM',
  SET_ACTIVE_ANNOTATION: 'SET_ACTIVE_ANNOTATION',
  RESET_ACTIVE_ANNOTATION: 'RESET_ACTIVE_ANNOTATION',
  SET_FILTER: 'SET_FILTER',
  SET_ANNOTATION_GROUP_ALL_VISIBILITY: 'SET_ANNOTATION_GROUP_ALL_VISIBILITY',
  SET_ANNOTATION_GROUP_VISIBILITY: 'SET_ANNOTATION_GROUP_VISIBILITY',
  LOAD_ANNOTATION: 'LOAD_ANNOTATION',
  LOAD_ANNOTATIONS: 'LOAD_ANNOTATIONS',
  LOAD_ANNOTATION_GROUP: 'LOAD_ANNOTATION_GROUP',
  UNLOAD_ANNOTATIONS: 'UNLOAD_ANNOTATIONS',
  SET_ANNOTATION_USER_COLOR: 'SET_ANNOTATION_USER_COLOR',
  SET_ANNOTATION_STAND_VISIBLE: 'SET_ANNOTATION_STAND_VISIBLE',
  START_ANNOTATION_RELOCATION: 'START_ANNOTATION_RELOCATION',
  COMPLETE_ANNOTATION_RELOCATION: 'COMPLETE_ANNOTATION_RELOCATION',
  CANCEL_ANNOTATION_RELOCATION: 'CANCEL_ANNOTATION_RELOCATION',

  // Form Status / Asset Instance
  LOAD_FORM_STATUSES: 'LOAD_FORM_STATUSES',
  IMPORT_FORM_STATUSES: 'IMPORT_FORM_STATUSES',
  CLEAR_FORM_STATUSES: 'CLEAR_FORM_STATUSES',
  SET_ASSET_INSTANCES: 'SET_ASSET_INSTANCES',
  CLEAR_ASSET_INSTANCES: 'CLEAR_ASSET_INSTANCES',
  UPSERT_ASSET_INSTANCES: 'UPSERT_ASSET_INSTANCES',
  DELETE_ASSET_INSTANCES: 'DELETE_ASSET_INSTANCES',
  SET_ACTIVE_ASSET_INSTANCE: 'SET_ACTIVE_ASSET_INSTANCE',
  RESET_ACTIVE_ASSET_INSTANCE: 'RESET_ACTIVE_ASSET_INSTANCE',

  // Omninote
  LOAD_OMNINOTES: 'LOAD_OMNINOTES',
  LOOK_AT_OMNINOTE: 'LOOK_AT_OMNINOTE',
  SET_ACTIVE_OMNINOTE: 'SET_ACTIVE_OMNINOTE',
  RESET_ACTIVE_OMNINOTE: 'RESET_ACTIVE_OMNINOTE',
  SET_OMNINOTE_TAG_VISIBILITY: 'SET_OMNINOTE_TAG_VISIBILITY',
  SET_OMNINOTE_TAG_ALL_VISIBILITY: 'SET_OMNINOTE_TAG_ALL_VISIBILITY',
  UNLOAD_OMNINOTES: 'UNLOAD_OMNINOTES',

  // Refplan
  ENABLE_REFPLAN: 'ENABLE_REFPLAN',
  GET_REFPLANS_OF_LEVEL: 'GET_REFPLANS_OF_LEVEL',
  SET_ACTIVE_REFPLAN: 'SET_ACTIVE_REFPLAN',

  // Display
  SET_OPACITY: 'SET_OPACITY',
  SET_BIM_BACKGROUND_TRANSPARENT: 'SET_BIM_BACKGROUND_TRANSPARENT',
  SET_FLOAT_MAP_VISIBLE: 'SET_FLOAT_MAP_VISIBLE'
};

/**
 * @typedef {Object} ApiRequestMessage
 * @property {OPERATION_TYPE} operationType
 * @property {"CUPIXWORKS_HEADLESS_VIEWER_API"} header
 * @property {string} sourceUUID
 * @property {string} uuid
 * @property {number} timestamp
 */

/**
 * @typedef {Object} ErrorType
 * @property {string} error
 */

const resolvers = {};
let readyResolve;
let cupixOrigin;

/**
 * @typedef {Object} SiteViewSDK
 * @property {number} uuid
 * @property {boolean} quiet
 * @property {boolean} ready
 */
const SiteViewSDK = {
  uuid: 0,
  quiet: false,
  ready: false,
  cupixWindow: null,
  readyPromise: null,
  OPERATION_TYPE
};

SiteViewSDK.readyPromise = new Promise(function (res) {
  readyResolve = res;
});

window.SiteViewSDK = SiteViewSDK;

/**
 * @param {string} htmlDivId
 * @param {string} siteviewUrl - URL to the headless siteview (e.g., https://app.cupix.com/hsv/{siteviewKey})
 * @param {Object} [auth] - Authentication options
 * @param {string} [auth.accessCode] - Access code for the siteview
 * @param {string} [auth.apiToken] - API token for authentication
 */
SiteViewSDK.init = async function (htmlDivId, siteviewUrl, auth) {
  auth = auth || {};
  var elem = document.getElementById(htmlDivId);
  if (!elem) return;
  cupixOrigin = new URL(siteviewUrl, document.baseURI).origin;

  if (auth.apiToken) siteviewUrl += (siteviewUrl.indexOf('?') === -1 ? '?' : '&') + 'cupix_api_token=' + auth.apiToken;
  else if (auth.accessCode) siteviewUrl += (siteviewUrl.indexOf('?') === -1 ? '?' : '&') + 'access_code=' + auth.accessCode;

  // Reset state for re-init
  Object.keys(resolvers).forEach(function (id) {
    if (resolvers[id]) resolvers[id]({ error: 'reinitialized' });
    delete resolvers[id];
  });
  SiteViewSDK.ready = false;
  SiteViewSDK.uuid = 0;
  SiteViewSDK.cupixWindow = null;
  SiteViewSDK.readyPromise = new Promise(function (res) {
    readyResolve = res;
  });

  // Remove existing iframe if any
  var existing = elem.querySelector('iframe');
  if (existing) elem.removeChild(existing);

  var iframe = document.createElement('iframe');
  iframe.style.width = '100%';
  iframe.style.height = '100%';
  iframe.style.border = 'none';
  iframe.src = siteviewUrl;

  return new Promise(function (resolve) {
    iframe.onload = function () {
      SiteViewSDK.cupixWindow = iframe.contentWindow;
      resolve();
    };
    elem.appendChild(iframe);
  });
};

/**
 * @param {ApiRequestMessage} event
 * @param {number} [waitReady]
 * @return {Promise<ErrorType>}
 */
SiteViewSDK.sendToCupix = async function (event, waitReady) {
  if (!SiteViewSDK.cupixWindow) {
    console.warn('[SiteViewSDK] Not initialized. Call init() first.');
    return { error: 'not_initialized' };
  }
  const target = SiteViewSDK.cupixWindow;
  const targetOrigin = cupixOrigin;

  event.header = 'CUPIXWORKS_HEADLESS_VIEWER_API';
  event.sourceUUID = 'siteview-sdk';
  var id = SiteViewSDK.uuid++;
  event.uuid = id.toString();
  event.timestamp = Date.now();
  var timeout = waitReady || 10000;
  var error = { error: 'timeout: ' + event.operationType + ' ' + timeout + 'ms' };

  var promise = new Promise(function (resolve) {
    resolvers[id] = resolve;
    setTimeout(function () {
      if (resolvers[id] === resolve) {
        resolve(error);
        resolvers[id] = null;
      }
    }, timeout);
  });

  if (event.operationType === OPERATION_TYPE.AUTHENTICATE) {
    await waitForAuthenticationReady(timeout);
  } else {
    await SiteViewSDK.readyPromise;
  }
  if (!resolvers[id] || target !== SiteViewSDK.cupixWindow) return promise;
  target.postMessage(event, targetOrigin);
  if (!SiteViewSDK.quiet && event.operationType !== OPERATION_TYPE.AUTHENTICATE) {
    console.log('sendToCupix: [' + event.operationType + ']', JSON.stringify(event));
  }

  return promise;
};

// ── System ──

function waitForAuthenticationReady(timeout) {
  const target = SiteViewSDK.cupixWindow;
  const startedAt = Date.now();
  return new Promise(function (resolve) {
    const probe = function () {
      if (SiteViewSDK.ready || Date.now() - startedAt >= timeout || target !== SiteViewSDK.cupixWindow) {
        clearInterval(timer);
        resolve();
        return;
      }
      target.postMessage({
        header: 'CUPIXWORKS_HEADLESS_VIEWER_API', sourceUUID: 'siteview-sdk', uuid: 'auth-ready',
        operationType: OPERATION_TYPE.HEADLESS_VIEWER_API_START, timestamp: Date.now()
      }, cupixOrigin);
    };
    const timer = setInterval(probe, 100);
    probe();
  });
}

/** Authenticate a use_sdk_auth=1 viewer with presigned credentials, without placing them in its URL. */
SiteViewSDK.authenticate = function (credential) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.AUTHENTICATE, operationArgs: credential }, 15000);
};

/** @param {number} [timeout] */
SiteViewSDK.start = function (timeout) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.HEADLESS_VIEWER_API_START }, timeout);
};

/** Stops the headless viewer API. */
SiteViewSDK.stop = function () {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.HEADLESS_VIEWER_API_STOP });
};

// ── Document ──

/** Returns the current document information. */
SiteViewSDK.getDocument = function () {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.GET_DOCUMENT });
};

/** Returns the current siteview information. */
SiteViewSDK.getSiteview = function () {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.GET_SITEVIEW });
};

/** Checks whether the document has been fully loaded. */
SiteViewSDK.isDocumentLoaded = function () {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.IS_DOCUMENT_LOADED });
};

/** Returns the currently active level. */
SiteViewSDK.getActiveLevel = function () {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.GET_ACTIVE_LEVEL });
};

/** Returns the currently active capture. */
SiteViewSDK.getActiveCapture = function () {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.GET_ACTIVE_CAPTURE });
};

// ── Viewer Mode ──

/** @param {'pano' | 'bim'} mode */
SiteViewSDK.changeViewerMode = function (mode) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.CHANGE_VIEWER_MODE, operationArgs: { viewerMode: mode } });
};

/** @param {'walk' | 'fly' | 'overhead'} panoViewMode */
SiteViewSDK.changePanoViewMode = function (panoViewMode) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.CHANGE_PANO_VIEW_MODE, operationArgs: { panoViewMode: panoViewMode } });
};

/** @param {'pano' | 'bim'} viewType */
SiteViewSDK.changeActiveView = function (viewType) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.CHANGE_ACTIVE_VIEW, operationArgs: { viewType: viewType } });
};

/** @param {'ALL' | 'PANO' | '3D'} visibilityMode */
SiteViewSDK.changePanoVisibilityMode = function (visibilityMode) {
  return SiteViewSDK.sendToCupix({
    operationType: OPERATION_TYPE.CHANGE_PANO_VISIBILITY_MODE,
    operationArgs: { visibilityMode: visibilityMode }
  });
};

/**
 * @param {'NORMAL' | 'CUBEMAP'} renderingMode
 * @param {number} [width] - Cubemap output width. Height is derived automatically.
 */
SiteViewSDK.setPanoRenderingMode = function (renderingMode, width) {
  var args = { renderingMode: renderingMode };
  if (width !== undefined) args.width = width;
  return SiteViewSDK.sendToCupix({
    operationType: OPERATION_TYPE.SET_PANO_RENDERING_MODE,
    operationArgs: args
  });
};

// ── Camera ──

/** Returns the current camera parameters (position, rotation, fov, etc.). */
SiteViewSDK.getCameraParameters = function () {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.GET_CAMERA_PARAMETERS });
};

/** @param {string} direction @param {number} angle */
SiteViewSDK.setCameraRotate = function (direction, angle) {
  return SiteViewSDK.sendToCupix({
    operationType: OPERATION_TYPE.SET_CAMERA_ROTATE,
    operationArgs: { direction: direction, angle: angle }
  });
};

/** @param {number} x @param {number} y @param {number} z */
SiteViewSDK.setCameraLookAt = function (x, y, z) {
  return SiteViewSDK.sendToCupix({
    operationType: OPERATION_TYPE.SET_CAMERA_LOOKAT,
    operationArgs: { lookAtX: x, lookAtY: y, lookAtZ: z }
  });
};

/** @param {Object} params */
SiteViewSDK.setCameraParameters = function (params) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.SET_CAMERA_PARAMETERS, operationArgs: params });
};

/** @param {boolean} enable */
SiteViewSDK.setCameraFirstPerson = function (enable) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.SET_CAMERA_FIRST_PERSON, operationArgs: { enable: enable } });
};

/** @param {'FORWARD' | 'BACK' | 'LEFT' | 'RIGHT'} direction @param {number} [distance] */
SiteViewSDK.setCameraMove = function (direction, distance) {
  var args = { direction: direction };
  if (distance !== undefined) args.distance = distance;
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.SET_CAMERA_MOVE, operationArgs: args });
};

/** @param {number} fov - Field of view in degrees (absolute value) */
SiteViewSDK.setCameraFov = function (fov) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.SET_CAMERA_FOV, operationArgs: { fov: fov } });
};

/** Resets the camera view to its default position. */
SiteViewSDK.resetView = function () {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.RESET_VIEW });
};

// ── Navigation ──

/** @param {number} levelId @param {number} captureId */
SiteViewSDK.changeLevelCapture = function (levelId, captureId) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.CHANGE_LEVEL_CAPTURE, operationArgs: { levelId: levelId, captureId: captureId } });
};

/** @param {number} panoId */
SiteViewSDK.changePano = function (panoId) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.CHANGE_PANO, operationArgs: { panoId: panoId } });
};

/**
 * @param {Array<{bim: number, model?: number}>} bims - BIM models to load
 */
SiteViewSDK.changeBim = function (bims) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.CHANGE_BIM, operationArgs: { bims: bims } });
};

// ── Annotation ──

/**
 * Adds a new annotation form.
 * @param {number} formTemplateId - Form template ID
 * @param {number} annotationGroupId - Annotation group ID
 * @param {string} name - Annotation name
 * @param {Object} values - Form field values
 */
SiteViewSDK.addAnnotationForm = function (formTemplateId, annotationGroupId, name, values) {
  return SiteViewSDK.sendToCupix({
    operationType: OPERATION_TYPE.ADD_ANNOTATION_FORM,
    operationArgs: { formTemplateId: formTemplateId, annotationGroupId: annotationGroupId, name: name, values: values }
  });
};

/** @param {number} annotationId */
SiteViewSDK.setActiveAnnotation = function (annotationId) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.SET_ACTIVE_ANNOTATION, operationArgs: { annotationId: annotationId } });
};

/** Clears the currently active annotation selection. */
SiteViewSDK.resetActiveAnnotation = function () {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.RESET_ACTIVE_ANNOTATION });
};

/** @param {Object} filterArgs */
SiteViewSDK.setFilter = function (filterArgs) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.SET_FILTER, operationArgs: filterArgs });
};

/** @param {boolean} visible */
SiteViewSDK.setAnnotationGroupAllVisibility = function (visible) {
  return SiteViewSDK.sendToCupix({
    operationType: OPERATION_TYPE.SET_ANNOTATION_GROUP_ALL_VISIBILITY,
    operationArgs: { visible: visible }
  });
};

/** @param {number[]} annotationGroupIds @param {boolean} visible @param {boolean} [showThisOnly] */
SiteViewSDK.setAnnotationGroupVisibility = function (annotationGroupIds, visible, showThisOnly) {
  var args = { annotationGroupIds: annotationGroupIds, visible: visible };
  if (showThisOnly !== undefined) args.showThisOnly = showThisOnly;
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.SET_ANNOTATION_GROUP_VISIBILITY, operationArgs: args });
};

/** @param {number} annotationId */
SiteViewSDK.loadAnnotation = function (annotationId) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.LOAD_ANNOTATION, operationArgs: { annotationId: annotationId } });
};

/**
 * @param {number[]} annotationIds
 * @returns {Promise<{ loadedIds: number[], failedIds: number[] }>} IDs rejected by the server are reported in failedIds; the rest are still loaded
 */
SiteViewSDK.loadAnnotations = function (annotationIds) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.LOAD_ANNOTATIONS, operationArgs: { annotationIds: annotationIds } });
};

/** @param {number[]} annotationGroupIds */
SiteViewSDK.loadAnnotationGroup = function (annotationGroupIds) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.LOAD_ANNOTATION_GROUP, operationArgs: { annotationGroupIds: annotationGroupIds } });
};

/** @param {number[]} annotationIds */
SiteViewSDK.unloadAnnotations = function (annotationIds) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.UNLOAD_ANNOTATIONS, operationArgs: { annotationIds: annotationIds } });
};

/**
 * @param {number} annotationId
 * @param {Object} colors
 * @param {string|null} [colors.foregroundColor] - hex color (e.g. '#ffffff'), null to reset, omit to keep
 * @param {string|null} [colors.backgroundColor] - hex color (e.g. '#ff5722'), null to reset, omit to keep
 */
SiteViewSDK.setAnnotationUserColor = function (annotationId, colors) {
  var args = { annotationId: annotationId };
  if (colors) {
    if ('foregroundColor' in colors) args.foregroundColor = colors.foregroundColor;
    if ('backgroundColor' in colors) args.backgroundColor = colors.backgroundColor;
  }
  return SiteViewSDK.sendToCupix({
    operationType: OPERATION_TYPE.SET_ANNOTATION_USER_COLOR,
    operationArgs: args
  });
};

/**
 * Shows or hides the stand (the line from an annotation icon down to its anchor point) of all annotations
 * in the pano view. Display only: annotation data and icon positions do not change.
 * The value is kept for the viewer session and is not saved, so call it each time the viewer is opened.
 * @param {boolean} visible - false hides the stands; the default is true
 */
SiteViewSDK.setAnnotationStandVisible = function (visible) {
  return SiteViewSDK.sendToCupix({
    operationType: OPERATION_TYPE.SET_ANNOTATION_STAND_VISIBLE,
    operationArgs: { visible: visible }
  });
};

/**
 * Starts annotation relocation mode (pano mode only).
 * The user picks a new position in the viewer; a completed pick broadcasts
 * an ANNOTATION_RELOCATION_POSITION_PICKED event and ends the pick cursor.
 * Call this again to re-pick (the session and the original position are preserved).
 * Positions are applied locally only until completeAnnotationRelocation() commits to the server.
 * @param {number} [annotationId] - Target annotation ID. Omit to relocate the active annotation.
 */
SiteViewSDK.startAnnotationRelocation = function (annotationId) {
  const args = {};
  if (annotationId !== undefined) args.annotationId = annotationId;
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.START_ANNOTATION_RELOCATION, operationArgs: args });
};

/**
 * Commits the last picked position to the server and ends relocation mode.
 * @param {boolean} [updateViewpoint] - Also save the current camera as the annotation viewpoint (default: true).
 */
SiteViewSDK.completeAnnotationRelocation = function (updateViewpoint) {
  const args = {};
  if (updateViewpoint !== undefined) args.updateViewpoint = updateViewpoint;
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.COMPLETE_ANNOTATION_RELOCATION, operationArgs: args });
};

/** Cancels relocation mode and reverts the annotation to its original position. */
SiteViewSDK.cancelAnnotationRelocation = function () {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.CANCEL_ANNOTATION_RELOCATION });
};

// ── Form Status / Asset Instance ──

/** Loads form statuses from the Headless SiteView backend. */
SiteViewSDK.loadFormStatuses = function () {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.LOAD_FORM_STATUSES });
};

/** @param {Object[]} formStatuses - V5 form status objects supplied by the host application */
SiteViewSDK.importFormStatuses = function (formStatuses) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.IMPORT_FORM_STATUSES, operationArgs: { form_statuses: formStatuses } });
};

/** Clears all imported or backend-loaded form statuses. */
SiteViewSDK.clearFormStatuses = function () {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.CLEAR_FORM_STATUSES });
};

/** @param {number} levelId @param {Object[]} assetInstances - Replaces the asset instances for one level */
SiteViewSDK.setAssetInstances = function (levelId, assetInstances) {
  return SiteViewSDK.sendToCupix({
    operationType: OPERATION_TYPE.SET_ASSET_INSTANCES,
    operationArgs: { level_id: levelId, asset_instances: assetInstances }
  });
};

/** @param {{levelIds?: number[], all?: boolean}} options - Specify levelIds or all: true */
SiteViewSDK.clearAssetInstances = function (options) {
  var args = {};
  if (options && options.levelIds !== undefined) args.level_ids = options.levelIds;
  if (options && options.all !== undefined) args.all = options.all;
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.CLEAR_ASSET_INSTANCES, operationArgs: args });
};

/** @param {Object[]} assetInstances - Adds new instances and updates existing instances by ID */
SiteViewSDK.upsertAssetInstances = function (assetInstances) {
  return SiteViewSDK.sendToCupix({
    operationType: OPERATION_TYPE.UPSERT_ASSET_INSTANCES,
    operationArgs: { asset_instances: assetInstances }
  });
};

/** @param {number[]} assetInstanceIds */
SiteViewSDK.deleteAssetInstances = function (assetInstanceIds) {
  return SiteViewSDK.sendToCupix({
    operationType: OPERATION_TYPE.DELETE_ASSET_INSTANCES,
    operationArgs: { asset_instance_ids: assetInstanceIds }
  });
};

/** @param {number} assetInstanceId */
SiteViewSDK.setActiveAssetInstance = function (assetInstanceId) {
  return SiteViewSDK.sendToCupix({
    operationType: OPERATION_TYPE.SET_ACTIVE_ASSET_INSTANCE,
    operationArgs: { assetInstanceId: assetInstanceId }
  });
};

/** Clears the currently active asset instance selection. */
SiteViewSDK.resetActiveAssetInstance = function () {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.RESET_ACTIVE_ASSET_INSTANCE });
};

/**
 * Selects the marker pin source for annotations or asset instances.
 * This updates marker state only; renderer support depends on the SiteView version.
 * @param {'annotation'|'asset_instance'} target
 * @param {'template'|'status'} type
 */
SiteViewSDK.setMarkerVisualType = function (target, type) {
  return SiteViewSDK.sendToCupix({
    operationType: OPERATION_TYPE.SET_MARKER_VISUAL_TYPE,
    operationArgs: { target: target, type: type }
  });
};

// ── Omninote ──

/** @param {string[]} omninoteKeys */
SiteViewSDK.loadOmninotes = function (omninoteKeys) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.LOAD_OMNINOTES, operationArgs: { omninoteKeys: omninoteKeys } });
};

/** @param {string} omninoteKey */
SiteViewSDK.lookAtOmninote = function (omninoteKey) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.LOOK_AT_OMNINOTE, operationArgs: { omninoteKey: omninoteKey } });
};

/** @param {string} omninoteKey */
SiteViewSDK.setActiveOmninote = function (omninoteKey) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.SET_ACTIVE_OMNINOTE, operationArgs: { omninoteKey: omninoteKey } });
};

/** Clears the currently active omninote selection. */
SiteViewSDK.resetActiveOmninote = function () {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.RESET_ACTIVE_OMNINOTE });
};

/** @param {number[]} omninoteTagIds @param {boolean} visible @param {boolean} [showThisOnly] */
SiteViewSDK.setOmninoteTagVisibility = function (omninoteTagIds, visible, showThisOnly) {
  var args = { omninoteTagIds: omninoteTagIds, visible: visible };
  if (showThisOnly !== undefined) args.showThisOnly = showThisOnly;
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.SET_OMNINOTE_TAG_VISIBILITY, operationArgs: args });
};

/** @param {boolean} visible */
SiteViewSDK.setOmninoteTagAllVisibility = function (visible) {
  return SiteViewSDK.sendToCupix({
    operationType: OPERATION_TYPE.SET_OMNINOTE_TAG_ALL_VISIBILITY,
    operationArgs: { visible: visible }
  });
};

/** @param {string[]} omninoteKeys */
SiteViewSDK.unloadOmninotes = function (omninoteKeys) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.UNLOAD_OMNINOTES, operationArgs: { omninoteKeys: omninoteKeys } });
};

// ── Refplan ──

/** Enables the reference plan (floor plan overlay) feature. */
SiteViewSDK.enableRefplan = function () {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.ENABLE_REFPLAN });
};

/** @param {number} levelId */
SiteViewSDK.getRefplansOfLevel = function (levelId) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.GET_REFPLANS_OF_LEVEL, operationArgs: { levelId: levelId } });
};

/** @param {number} id - refplan id (-1 to deselect) */
SiteViewSDK.setActiveRefplan = function (id) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.SET_ACTIVE_REFPLAN, operationArgs: { id: id } });
};

// ── Display ──

/** @param {number} opacity - 0.0 to 1.0 */
SiteViewSDK.setOpacity = function (opacity) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.SET_OPACITY, operationArgs: { opacity: opacity } });
};

/** @param {boolean} transparent */
SiteViewSDK.setBimBackgroundTransparent = function (transparent) {
  return SiteViewSDK.sendToCupix({
    operationType: OPERATION_TYPE.SET_BIM_BACKGROUND_TRANSPARENT,
    operationArgs: { transparent: transparent }
  });
};

/** @param {boolean} visible */
SiteViewSDK.setFloatMapVisible = function (visible) {
  return SiteViewSDK.sendToCupix({ operationType: OPERATION_TYPE.SET_FLOAT_MAP_VISIBLE, operationArgs: { visible: visible } });
};

// ── Event listener ──

function log(msg) {
  console.log('%c' + msg, 'color: #55bada;');
}

function setReady() {
  if (!SiteViewSDK.ready) {
    SiteViewSDK.ready = true;
    if (readyResolve) readyResolve(true);
  }
}

window.addEventListener(
  'message',
  function (e) {
    if (e.source !== SiteViewSDK.cupixWindow) return;
    var response = e && e.data;
    if (response == undefined) return;
    if (response.header != 'CUPIXWORKS_HEADLESS_VIEWER_API') return;
    if (cupixOrigin && e.origin !== cupixOrigin) return;
    if (!SiteViewSDK.quiet && response.responseType !== 'AUTHENTICATE_RESPONSE') {
      log('[CUPIXWORKS_HEADLESS_VIEWER_API] ' + JSON.stringify(response || {}));
    }
    setReady();
    if (response.request && response.request.uuid && typeof resolvers[response.request.uuid] === 'function') {
      resolvers[response.request.uuid](response.response || response);
      resolvers[response.request.uuid] = null;
    }
  },
  false
);

export default SiteViewSDK;
