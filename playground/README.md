- [Headless SiteView SDK API Reference](#headless-siteview-sdk-api-reference)
  - [Getting Started](#getting-started)
    - [Include the SDK library](#include-the-sdk-library)
    - [Add a container div](#add-a-container-div)
    - [Listen for messages from the Headless SiteView iframe](#listen-for-messages-from-the-headless-siteview-iframe)
  - [Initialize](#initialize)
  - [Authenticate](#authenticate)
  - [System](#system)
    - [Start](#start)
    - [Stop](#stop)
  - [Document](#document)
    - [Get Document](#get-document)
    - [Get Siteview](#get-siteview)
    - [Get Active Level](#get-active-level)
    - [Get Active Capture](#get-active-capture)
    - [Is Document Loaded](#is-document-loaded)
  - [Viewer Mode](#viewer-mode)
    - [Change Viewer Mode](#change-viewer-mode)
    - [Change Pano View Mode](#change-pano-view-mode)
    - [Change Active View](#change-active-view)
    - [Change Pano Visibility Mode](#change-pano-visibility-mode)
    - [Set Pano Rendering Mode](#set-pano-rendering-mode)
  - [Camera](#camera)
    - [Get Camera Parameters](#get-camera-parameters)
    - [Set Camera Parameters](#set-camera-parameters)
    - [Set Camera Rotate](#set-camera-rotate)
    - [Set Camera LookAt](#set-camera-lookat)
    - [Set Camera First Person](#set-camera-first-person)
    - [Set Camera Move](#set-camera-move)
    - [Set Camera FOV](#set-camera-fov)
    - [Reset View](#reset-view)
  - [Navigation](#navigation)
    - [Change Level Capture](#change-level-capture)
    - [Change Pano](#change-pano)
    - [Change BIM](#change-bim)
  - [Annotation](#annotation)
    - [Add Annotation Form](#add-annotation-form)
    - [Set Active Annotation](#set-active-annotation)
    - [Reset Active Annotation](#reset-active-annotation)
    - [Load Annotation](#load-annotation)
    - [Load Annotations](#load-annotations)
    - [Load Annotation Group](#load-annotation-group)
    - [Unload Annotations](#unload-annotations)
    - [Set Filter](#set-filter)
    - [Set Annotation Group Visibility](#set-annotation-group-visibility)
    - [Set Annotation Group All Visibility](#set-annotation-group-all-visibility)
    - [Start Annotation Relocation](#start-annotation-relocation)
    - [Complete Annotation Relocation](#complete-annotation-relocation)
    - [Cancel Annotation Relocation](#cancel-annotation-relocation)
  - [Form Status and Asset Instance](#form-status-and-asset-instance)
    - [Load or Import Form Statuses](#load-or-import-form-statuses)
    - [Set, Update, or Delete Asset Instances](#set-update-or-delete-asset-instances)
    - [Focus an Asset Instance](#focus-an-asset-instance)
    - [Filter by Status and WorkArea](#filter-by-status-and-workarea)
  - [Omninote](#omninote)
    - [Load Omninotes](#load-omninotes)
    - [Look At Omninote](#look-at-omninote)
    - [Unload Omninotes](#unload-omninotes)
  - [Refplan](#refplan)
    - [Enable Refplan](#enable-refplan)
    - [Get Refplans of Level](#get-refplans-of-level)
    - [Set Active Refplan](#set-active-refplan)
  - [Display](#display)
    - [Set Opacity](#set-opacity)
    - [Set BIM Background Transparent](#set-bim-background-transparent)
    - [Set Float Map Visible](#set-float-map-visible)
    - [Set Annotation Stand Visible](#set-annotation-stand-visible)
  - [Broadcast Events](#broadcast-events)
    - [Document Loaded](#document-loaded)
    - [Viewer Ready](#viewer-ready)
    - [Viewer Mode Changed](#viewer-mode-changed)
    - [Camera Changed](#camera-changed)
    - [Pano View Mode Changed](#pano-view-mode-changed)
    - [Active Annotation Changed](#active-annotation-changed)
    - [Active Annotation Reset](#active-annotation-reset)
    - [Active Asset Instance Changed](#active-asset-instance-changed)
    - [Active Asset Instance Reset](#active-asset-instance-reset)
    - [Annotation Relocation Started](#annotation-relocation-started)
    - [Annotation Relocation Position Picked](#annotation-relocation-position-picked)
    - [Annotation Relocation Ended](#annotation-relocation-ended)
    - [Level Changed](#level-changed)
    - [Capture Changed](#capture-changed)
    - [Opacity Changed](#opacity-changed)
    - [BIM Background Transparent Changed](#bim-background-transparent-changed)
    - [Float Map Visible Changed](#float-map-visible-changed)
  - [Engine Events](#engine-events)

# Headless SiteView SDK API Reference

## Getting Started

### Include the SDK library

Add the `siteview-sdk.js` JavaScript SDK library to your web application, allowing you to use the `SiteViewSDK` namespace as described in this document. You can skip this step and directly use `window.postMessage` or `window.addEventListener` methods if you prefer basic level controls.

```html
<script src="[your hosting URL]/siteview-sdk.js"></script>
```

### Add a container div

Add a wrapper div in your HTML page.

```html
<div id="cupix-container" style="width:100%; height:100%;"></div>
```

Then, calling `init()` SDK method with the div id and the Headless SiteView URL will insert the iframe block programmatically.

```js
SiteViewSDK.init('cupix-container', '[your Headless SiteView URL]', { apiToken: '[your API token]' });
```

Your auth info is in the form of `{ accessCode?: string, apiToken?: string }`, with `apiToken` taking priority over `accessCode`.
In the playground header, select `API token` to pass `cupix_api_token`, or `Access code` to pass `access_code`. If a private SiteView URL loads with a 401 before SDK APIs are called, the iframe is missing a valid auth value or the saved browser session is expired.

### Listen for messages from the Headless SiteView iframe

The result of your API call will be dispatched from the Headless SiteView, and your app can listen for the dispatched messages:

```js
window.addEventListener('message', (event) => {
  const response = event.data;
  if (response.header !== 'CUPIXWORKS_HEADLESS_VIEWER_API') return;

  const responseType = response.responseType; // string
  const data = response.response;             // response object
  const errorMessage = response.errorMessage; // string (if error)
});
```

## Initialize

```js
SiteViewSDK.init(htmlDivId, siteviewUrl, auth);
```

| Property   | Type     | Description                                                             | Required |
| ---------- | -------- | ----------------------------------------------------------------------- | -------- |
| htmlDivId  | `string` | ID of the container div element                                         | true     |
| siteviewUrl | `string` | URL to the headless siteview (e.g., `https://app.cupix.com/hsv/{key}`) | true     |
| auth       | `Object` | Authentication options                                                  | false    |
| auth.apiToken | `string` | API token for authentication                                         | false    |
| auth.accessCode | `string` | Access code for the siteview                                       | false    |

## Authenticate

Use `use_sdk_auth=1` to wait for host-provided presigned credentials before loading the document:

```javascript
await SiteViewSDK.init('viewer', 'https://TEAM.cupix.works/hsv/KEY?use_sdk_auth=1');
const result = await SiteViewSDK.authenticate({ client_id, timestamp, signature });
if (result.authenticated !== true) {
  // Show an error or retry with a fresh credential.
}
```

| Argument | Type | Meaning |
| --- | --- | --- |
| `client_id` | string | Issued API Client ID |
| `timestamp` | string | Expiration Unix timestamp in seconds |
| `signature` | string | HMAC-SHA256 hex signature for the current review key and timestamp |

See [credential generation](../README.md#generate-presigned-credentials) for the signing algorithm and Node.js example.
The promise resolves with `{ authenticated: true }` on success, or an error result (`errorMessage` or SDK `error`).
Authentication success starts loading; wait for `DOCUMENT_LOADED` separately before using document APIs.
Failed authentication can be retried. After success, call `init()` again to use a different credential.
Do not combine `use_sdk_auth=1` with `presigned_mode=1` or presigned query parameters.

In the Playground, select **Connection → SDK presigned**, click **Connect**, fill the three credential fields, and click **Authenticate**.
The viewer shows its loading screen while waiting, validating, or after a failed attempt. Name/address appear after successful validation.
Credentials are not persisted, and the authentication request output is redacted.

## System

### Start

Initialize the API calls. The `running` state should be `true` to be able to call APIs.

```js
SiteViewSDK.start(timeout);
```

| Property | Type     | Description             |
| -------- | -------- | ----------------------- |
| timeout  | `number` | Timeout in milliseconds |

Response

```js
{ running: boolean }
```

### Stop

Stop the API. APIs cannot be used when `running` is `false`.

```js
SiteViewSDK.stop();
```

Response

```js
{ running: boolean }
```

## Document

### Get Document

Get document data including levels, captures, panos, BIMs, annotations, etc.

```js
SiteViewSDK.getDocument();
```

Response

```js
{
  siteviewKey: string,
  spacetime?: object[],     // included by default
  levels?: object[],        // included by default
  records?: object[],       // included by default (captures)
  panos?: PanoInfo[],       // opt-in via include
  bims?: BimInfo[],         // included by default
  annotations?: object[],   // opt-in via include
  annotationLayers?: AnnotationLayerInfo[]  // opt-in via include
}
```

### Get Siteview

Get information on the current SiteView.

```js
SiteViewSDK.getSiteview();
```

Response

```js
{ key: string, name: string }
```

### Get Active Level

Get the currently active level.

```js
SiteViewSDK.getActiveLevel();
```

Response

```js
{ level: { id, name, elevation, height, isGroundLevel, ... } }
```

### Get Active Capture

Get the currently active capture.

```js
SiteViewSDK.getActiveCapture();
```

Response

```js
{ capture: { id, name, startDate, endDate, ... } }
```

### Is Document Loaded

Check whether the document is loaded.

```js
SiteViewSDK.isDocumentLoaded();
```

Response

```js
{ documentLoaded: boolean, siteviewKey: string }
```

## Viewer Mode

### Change Viewer Mode

Switch between Pano and BIM viewer modes.

```js
SiteViewSDK.changeViewerMode(mode);
```

| Property | Type                 | Description | Required |
| -------- | -------------------- | ----------- | -------- |
| mode     | `'pano'` \| `'bim'` | Viewer mode | true     |

Response

```js
{ viewerMode: string }
```

### Change Pano View Mode

Change the pano view mode.

```js
SiteViewSDK.changePanoViewMode(panoViewMode);
```

| Property     | Type                                    | Description   | Required |
| ------------ | --------------------------------------- | ------------- | -------- |
| panoViewMode | `'walk'` \| `'fly'` \| `'overhead'`    | Pano view mode | true    |

Response

```js
{ panoViewMode: string }
```

### Change Active View

Change which view type is active in the split view.

```js
SiteViewSDK.changeActiveView(viewType);
```

| Property | Type                 | Description | Required |
| -------- | -------------------- | ----------- | -------- |
| viewType | `'pano'` \| `'bim'` | View type   | true     |

Response

```js
{ viewType: string }
```

### Change Pano Visibility Mode

Change pano visibility mode.

```js
SiteViewSDK.changePanoVisibilityMode(visibilityMode);
```

| Property       | Type                             | Description     | Required |
| -------------- | -------------------------------- | --------------- | -------- |
| visibilityMode | `'ALL'` \| `'PANO'` \| `'3D'`   | Visibility mode | true     |

Response

```js
{}
```

### Set Pano Rendering Mode

Change pano rendering mode. In `CUBEMAP` mode, pass only the output width. Height is derived by the viewer as `floor(width / 6)`.

```js
SiteViewSDK.setPanoRenderingMode(renderingMode, width);
```

| Property      | Type                      | Description                      | Required |
| ------------- | ------------------------- | -------------------------------- | -------- |
| renderingMode | `'NORMAL'` \| `'CUBEMAP'` | Pano rendering mode              | true     |
| width         | `number`                  | Cubemap output width             | false    |

Response

```js
{ renderingMode: string, width?: number }
```

## Camera

### Get Camera Parameters

Get current camera parameters.

```js
SiteViewSDK.getCameraParameters();
```

Response

```js
{
  cameraParameters: {
    tm: number[],       // 4x4 transform matrix
    fov: number,        // Field of view in degrees
    zoom: number,       // Zoom level
    orthoMode: boolean, // Orthographic mode
    walkMode: boolean,  // Walk mode
    viewMode: string,   // View mode
    pivot: number[],    // Pivot point [x, y, z]
    panoId: number      // Current pano ID
  }
}
```

### Set Camera Parameters

Set camera parameters directly.

```js
SiteViewSDK.setCameraParameters(params);
```

| Property | Type     | Description                              | Required |
| -------- | -------- | ---------------------------------------- | -------- |
| params   | `Object` | Camera parameters object (same as above) | true     |

Response

```js
{ cameraParameters: object }
```

### Set Camera Rotate

Rotate the camera.

```js
SiteViewSDK.setCameraRotate(direction, angle);
```

| Property  | Type                                       | Description               | Required |
| --------- | ------------------------------------------ | ------------------------- | -------- |
| direction | `'UP'` \| `'DOWN'` \| `'LEFT'` \| `'RIGHT'` | Camera rotation direction | true     |
| angle     | `number`                                   | Angle in degrees          | true     |

Response

```js
{ cameraParameters: object }
```

### Set Camera LookAt

Make the camera look at a specific point.

```js
SiteViewSDK.setCameraLookAt(x, y, z);
```

| Property | Type     | Description  | Required |
| -------- | -------- | ------------ | -------- |
| x        | `number` | X coordinate | true     |
| y        | `number` | Y coordinate | true     |
| z        | `number` | Z coordinate | true     |

Response

```js
{ cameraParameters: object }
```

### Set Camera First Person

Enable or disable first person mode in BIM view.

```js
SiteViewSDK.setCameraFirstPerson(enable);
```

| Property | Type      | Description             | Required |
| -------- | --------- | ----------------------- | -------- |
| enable   | `boolean` | Enable first person mode | true    |

Response

```js
{ enable: boolean }
```

### Set Camera Move

Move the camera. The nearest pano will be searched in the given direction and the pano will be changed.

```js
SiteViewSDK.setCameraMove(direction, distance);
```

| Property  | Type                                              | Description           | Required |
| --------- | ------------------------------------------------- | --------------------- | -------- |
| direction | `'FORWARD'` \| `'BACK'` \| `'LEFT'` \| `'RIGHT'` | Camera move direction | true     |
| distance  | `number`                                          | Move distance         | false    |

Response

```js
{ cameraParameters: object }
```

### Set Camera FOV

Set the camera field of view (absolute value in degrees).

```js
SiteViewSDK.setCameraFov(fov);
```

| Property | Type     | Description                 | Required |
| -------- | -------- | --------------------------- | -------- |
| fov      | `number` | Field of view in degrees    | true     |

Response

```js
{ cameraParameters: object }
```

### Reset View

Reset camera parameters to the default values.

```js
SiteViewSDK.resetView();
```

Response

```js
{ cameraParameters: object }
```

## Navigation

### Change Level Capture

Change to a specific level and capture.

```js
SiteViewSDK.changeLevelCapture(levelId, captureId);
```

| Property  | Type     | Description | Required |
| --------- | -------- | ----------- | -------- |
| levelId   | `number` | Level ID    | true     |
| captureId | `number` | Capture ID  | true     |

Response

```js
{ levelId: number, captureId: number }
```

### Change Pano

Navigate to a specific pano.

```js
SiteViewSDK.changePano(panoId);
```

| Property | Type     | Description | Required |
| -------- | -------- | ----------- | -------- |
| panoId   | `number` | Pano ID     | true     |

Response

```js
{ panoId: number }
```

### Change BIM

Load specific BIM models.

```js
SiteViewSDK.changeBim(bims);
```

| Property | Type                                    | Description       | Required |
| -------- | --------------------------------------- | ----------------- | -------- |
| bims     | `Array<{ bim: number, model?: number }>` | BIM models to load | true    |

Response

```js
{ bims: Array<{ bim: number, model?: number }> }
```

## Annotation

### Add Annotation Form

Add an annotation to an annotation group.

```js
SiteViewSDK.addAnnotationForm(formTemplateId, annotationGroupId, name, values);
```

| Property          | Type     | Description                                | Required |
| ----------------- | -------- | ------------------------------------------ | -------- |
| formTemplateId    | `number` | Annotation form template ID                | true     |
| annotationGroupId | `number` | Annotation group ID                        | true     |
| name              | `string` | Name of the annotation                     | false    |
| values            | `string` | JSON stringified array of field values     | false    |

Response

```js
{ annotationId: number, annotationKey: string, name: string, layerId: number, formDesignId: number }
```

### Set Active Annotation

Set the active (selected) annotation.

```js
SiteViewSDK.setActiveAnnotation(annotationId);
```

| Property     | Type     | Description   | Required |
| ------------ | -------- | ------------- | -------- |
| annotationId | `number` | Annotation ID | true     |

Response

```js
{ annotation: { id: number, key: string, name: string, layerId: number, levelId: number, recordId: number } }
```

### Reset Active Annotation

Clear the active annotation selection.

```js
SiteViewSDK.resetActiveAnnotation();
```

Response

```js
{}
```

### Load Annotation

Load a single annotation by ID.

```js
SiteViewSDK.loadAnnotation(annotationId);
```

| Property     | Type     | Description   | Required |
| ------------ | -------- | ------------- | -------- |
| annotationId | `number` | Annotation ID | true     |

Response

```js
{ annotationId: number }
```

### Load Annotations

Load multiple annotations by IDs.

```js
SiteViewSDK.loadAnnotations(annotationIds);
```

| Property      | Type       | Description     | Required |
| ------------- | ---------- | --------------- | -------- |
| annotationIds | `number[]` | Annotation IDs  | true     |

Response

```js
{ loadedIds: number[], failedIds: number[] }
```

Each ID is fetched individually. IDs that could not be loaded (e.g. rejected by the server with 403) are listed in `failedIds` while the others are still loaded; every requested ID appears in exactly one of the two arrays, and a fully failed batch resolves with `loadedIds: []` instead of an error.

### Load Annotation Group

Load all annotations belonging to the specified annotation groups (layers).

```js
SiteViewSDK.loadAnnotationGroup(annotationGroupIds);
```

| Property           | Type       | Description          | Required |
| ------------------ | ---------- | -------------------- | -------- |
| annotationGroupIds | `number[]` | Annotation group IDs | true     |

Response

```js
{}
```

### Unload Annotations

Unload (remove) annotations by IDs.

```js
SiteViewSDK.unloadAnnotations(annotationIds);
```

| Property      | Type       | Description    | Required |
| ------------- | ---------- | -------------- | -------- |
| annotationIds | `number[]` | Annotation IDs | true     |

Response

```js
{ removedIds: number[] }
```

### Set Filter

Set document filter parameters. `mode: 'merge'` updates only supplied branches, while `mode: 'replace'` replaces the complete filter.

```js
SiteViewSDK.setFilter(filterArgs);
```

| Property   | Type     | Description                         | Required |
| ---------- | -------- | ----------------------------------- | -------- |
| filterArgs | `Object` | Filter parameters, including Form Status and Asset WorkArea | true |

Response

```js
{}
```

### Set Annotation Group Visibility

Set visibility for specific annotation groups.

```js
SiteViewSDK.setAnnotationGroupVisibility(annotationGroupIds, visible, showThisOnly);
```

| Property           | Type       | Description                                 | Required |
| ------------------ | ---------- | ------------------------------------------- | -------- |
| annotationGroupIds | `number[]` | Annotation group IDs                        | true     |
| visible            | `boolean`  | Show or hide                                | true     |
| showThisOnly       | `boolean`  | Show only these groups, hide all others     | false    |

Response

```js
{}
```

### Set Annotation Group All Visibility

Show or hide all annotation groups at once.

```js
SiteViewSDK.setAnnotationGroupAllVisibility(visible);
```

| Property | Type      | Description  | Required |
| -------- | --------- | ------------ | -------- |
| visible  | `boolean` | Show or hide | true     |

Response

```js
{}
```

### Start Annotation Relocation

Start annotation relocation mode (pano mode only). A pick cursor is activated in the viewer;
when the user clicks and the position is confirmed, an
[Annotation Relocation Position Picked](#annotation-relocation-position-picked) event is broadcast
and the pick cursor ends (single-pick, same as the CupixWorks Relocate annotation behavior).
Call Start again to re-pick — the session and the original position are preserved.
Picked positions are applied locally only — nothing is saved to the server until
[Complete Annotation Relocation](#complete-annotation-relocation) is called.

Starting relocation for another annotation cancels the previous session first.
The session is also canceled automatically when the user presses ESC in the viewer,
the level/capture changes, or the viewer switches to BIM mode.

```js
SiteViewSDK.startAnnotationRelocation(annotationId);
```

| Property     | Type     | Description                                              | Required |
| ------------ | -------- | -------------------------------------------------------- | -------- |
| annotationId | `number` | Annotation ID. Omit to relocate the active annotation.   | false    |

Response

```js
{ annotationId: number, annotationKey: string }
```

### Complete Annotation Relocation

Commit the last picked position to the server and end relocation mode.
By default the current camera is also saved as the annotation viewpoint, so that
selecting the annotation later moves the camera to look at the new position.
If the server update fails, the session stays alive so Complete can be retried or canceled.

```js
SiteViewSDK.completeAnnotationRelocation(updateViewpoint);
```

| Property        | Type      | Description                                                       | Required |
| --------------- | --------- | ----------------------------------------------------------------- | -------- |
| updateViewpoint | `boolean` | Also save the current camera as the viewpoint. Default: `true`.   | false    |

Response

```js
{ annotationId: number, position: number[] }
```

### Cancel Annotation Relocation

Cancel relocation mode and revert the annotation to its original position.

```js
SiteViewSDK.cancelAnnotationRelocation();
```

Response

```js
{ annotationId: number }
```

## Form Status and Asset Instance

The playground sidebar provides runnable UI controls for every operation below. The JSON dialogs contain editable V5 sample payloads.

### Load or Import Form Statuses

Use backend loading when Headless SiteView owns authentication, or import a V5 DTO array supplied by the host application. Both replace the current status catalog.

```js
await SiteViewSDK.loadFormStatuses();
await SiteViewSDK.importFormStatuses([
  { id: 1, name: 'Open', status_group: 'todo' },
  { id: 2, name: 'Done', status_group: 'done' }
]);
await SiteViewSDK.clearFormStatuses();
```

### Set, Update, or Delete Asset Instances

`setAssetInstances()` replaces one level's snapshot. `upsertAssetInstances()` adds or updates by ID without replacing the rest.

```js
const assets = [
  {
    id: 1001,
    name: 'Pump',
    level: { id: 10 },
    form_status: { id: 1 },
    workarea: { ids: [101, 102] }
  }
];

await SiteViewSDK.setAssetInstances(10, assets);
await SiteViewSDK.upsertAssetInstances(assets);
await SiteViewSDK.deleteAssetInstances([1001]);
await SiteViewSDK.clearAssetInstances({ levelIds: [10] });
await SiteViewSDK.clearAssetInstances({ all: true });
```

Unknown WorkArea IDs are accepted as filter values and simply match no Asset or Annotation until data with those IDs is present.

### Focus an Asset Instance

```js
await SiteViewSDK.setActiveAssetInstance(1001);
await SiteViewSDK.resetActiveAssetInstance();
```

Focus changes are broadcast as `ACTIVE_ASSET_INSTANCE_CHANGED_RESPONSE`. Switching directly to another Asset emits only the changed event; `ACTIVE_ASSET_INSTANCE_RESET_RESPONSE` is emitted when the active Asset is actually cleared.

### Filter by Status and WorkArea

The filter is shared with Annotation filtering. Use merge mode to preserve branches that are not present in the request. Send an empty array to clear a specific filter branch.

```js
await SiteViewSDK.setFilter({
  mode: 'merge',
  form_status: { status_groups: ['todo', 'in_progress'] },
  asset_instance: { workarea_ids: [101, 102] }
});

await SiteViewSDK.setFilter({
  mode: 'merge',
  form_status: { status_groups: [] },
  asset_instance: { workarea_ids: [] }
});
```

## Omninote

### Load Omninotes

Load omninotes by their keys.

```js
SiteViewSDK.loadOmninotes(omninoteKeys);
```

| Property     | Type       | Description   | Required |
| ------------ | ---------- | ------------- | -------- |
| omninoteKeys | `string[]` | Omninote keys | true     |

Response

```js
{}
```

### Look At Omninote

Move the pano camera to the omninote's parent pano and look at the omninote.

```js
SiteViewSDK.lookAtOmninote(omninoteKey);
```

| Property    | Type     | Description  | Required |
| ----------- | -------- | ------------ | -------- |
| omninoteKey | `string` | Omninote key | true     |

Response

```js
{ omninoteKey: string, panoId?: number, cameraParameters?: object }
```

### Unload Omninotes

Unload (remove) omninotes by their keys.

```js
SiteViewSDK.unloadOmninotes(omninoteKeys);
```

| Property     | Type       | Description   | Required |
| ------------ | ---------- | ------------- | -------- |
| omninoteKeys | `string[]` | Omninote keys | true     |

Response

```js
{ removedKeys: string[] }
```

## Refplan

### Enable Refplan

Enable the refplan (drawing) feature. Must be called before using other refplan APIs.

```js
SiteViewSDK.enableRefplan();
```

Response

```js
{}
```

### Get Refplans of Level

Get all refplans for a given level.

```js
SiteViewSDK.getRefplansOfLevel(levelId);
```

| Property | Type     | Description | Required |
| -------- | -------- | ----------- | -------- |
| levelId  | `number` | Level ID    | true     |

Response

```js
{ levelId: number, refplans: [{ id: number, key: string, name: string, levelId: number }] }
```

### Set Active Refplan

Set the active refplan. Use `-1` to deselect.

```js
SiteViewSDK.setActiveRefplan(id);
```

| Property | Type     | Description                  | Required |
| -------- | -------- | ---------------------------- | -------- |
| id       | `number` | Refplan ID (`-1` to deselect) | true    |

Response

```js
{ id: number }
```

## Display

### Set Opacity

Set the pano overlay opacity.

```js
SiteViewSDK.setOpacity(opacity);
```

| Property | Type     | Description     | Required |
| -------- | -------- | --------------- | -------- |
| opacity  | `number` | 0.0 to 1.0     | true     |

Response

```js
{ opacity: number }
```

### Set BIM Background Transparent

Set whether the BIM background is transparent.

```js
SiteViewSDK.setBimBackgroundTransparent(transparent);
```

| Property    | Type      | Description | Required |
| ----------- | --------- | ----------- | -------- |
| transparent | `boolean` | Transparent | true     |

Response

```js
{ transparent: boolean }
```

### Set Float Map Visible

Show or hide the floating map.

```js
SiteViewSDK.setFloatMapVisible(visible);
```

| Property | Type      | Description  | Required |
| -------- | --------- | ------------ | -------- |
| visible  | `boolean` | Show or hide | true     |

Response

```js
{ visible: boolean }
```

### Set Annotation Stand Visible

Show or hide the stand (the line from an annotation icon down to its anchor point) of all annotations in the pano view.

- Display only. Annotation data, icon positions and anchor points do not change.
- The default is visible. Hosts that never call this see no change.
- The value stays applied for the viewer session: after annotation relocation, after more annotations load, and after level, capture, pano or viewer mode changes.
- The value is not saved. Call it each time the viewer is opened.
- Applies to annotations in the pano view (walk, overhead and fly modes). BIM view annotations and the stands of asset instances and OmniNotes are not affected.

```js
SiteViewSDK.setAnnotationStandVisible(visible);
```

| Property | Type      | Description  | Required |
| -------- | --------- | ------------ | -------- |
| visible  | `boolean` | Show or hide | true     |

Response

```js
{ visible: boolean }
```

Errors: `ERROR_NO_ARGUMENT`, `ERROR_INVALID_ARGUMENT` (visible is not a boolean)

## Broadcast Events

These events are dispatched from the Headless SiteView when state changes occur. Listen for them using `window.addEventListener('message', ...)`.

All event messages share the format:

```js
{
  header: 'CUPIXWORKS_HEADLESS_VIEWER_API',
  responseType: string,   // event type name
  response: object        // event data
}
```

### Document Loaded

Emitted when the document finishes loading.

| Property    | Type     | Description  |
| ----------- | -------- | ------------ |
| siteviewKey | `string` | SiteView key |

### Viewer Ready

Emitted when the viewer is ready.

| Property   | Type     | Description |
| ---------- | -------- | ----------- |
| viewId     | `string` | View ID     |
| viewerMode | `string` | Viewer mode |

### Viewer Mode Changed

Emitted when the viewer mode changes.

| Property   | Type     | Description        |
| ---------- | -------- | ------------------ |
| viewerMode | `string` | `'pano'` or `'bim'` |

### Camera Changed

Emitted when the camera changes.

| Property         | Type     | Description      |
| ---------------- | -------- | ---------------- |
| viewId           | `string` | View ID          |
| viewType         | `string` | View type        |
| cameraParameters | `object` | Camera parameters |

### Pano View Mode Changed

Emitted when the pano view mode changes.

| Property     | Type     | Description                              |
| ------------ | -------- | ---------------------------------------- |
| panoViewMode | `string` | `'walk'`, `'fly'`, or `'overhead'` |

### Active Annotation Changed

Emitted when the active annotation changes.

| Property       | Type     | Description          |
| -------------- | -------- | -------------------- |
| annotationId   | `number` | Annotation ID        |
| annotationKey  | `string` | Annotation key       |
| annotationName | `string` | Annotation name      |
| layerId        | `number` | Annotation layer ID  |
| levelId        | `number` | Level ID             |
| recordId       | `number` | Record (capture) ID  |

### Active Annotation Reset

Emitted when the active annotation is cleared.

| Property             | Type     | Description             |
| -------------------- | -------- | ----------------------- |
| previousAnnotationId | `number` | Previously active annotation ID |

### Active Asset Instance Changed

Emitted after SDK focus or direct Asset marker selection.

| Property        | Type     | Description       |
| --------------- | -------- | ----------------- |
| assetInstanceId | `number` | Asset Instance ID |
| levelId         | `number` | Asset level ID    |

### Active Asset Instance Reset

Emitted after SDK reset, or when the active Asset is removed or excluded by a filter.

| Property                | Type     | Description                        |
| ----------------------- | -------- | ---------------------------------- |
| previousAssetInstanceId | `number` | Previously active Asset Instance ID |

### Annotation Relocation Started

Emitted when annotation relocation mode starts.

| Property     | Type     | Description   |
| ------------ | -------- | ------------- |
| annotationId | `number` | Annotation ID |

### Annotation Relocation Position Picked

Emitted when the user picks (confirms) a new annotation position in the viewer during relocation mode.
The pick cursor ends after a confirmed pick; call Start again to re-pick.
The position is applied locally only until [Complete Annotation Relocation](#complete-annotation-relocation) commits it.

| Property     | Type       | Description                    |
| ------------ | ---------- | ------------------------------ |
| annotationId | `number`   | Annotation ID                  |
| position     | `number[]` | Picked position `[x, y, z]`    |

### Annotation Relocation Ended

Emitted when annotation relocation mode ends. `status: 'completed'` means the position was
saved to the server; `status: 'canceled'` means the annotation was reverted to its original position.

| Property     | Type       | Description                       |
| ------------ | ---------- | --------------------------------- |
| annotationId | `number`   | Annotation ID                     |
| position     | `number[]` | Final position `[x, y, z]`        |
| status       | `string`   | `'completed'` or `'canceled'`     |

### Level Changed

Emitted when the active level changes.

| Property | Type     | Description |
| -------- | -------- | ----------- |
| levelId  | `number` | Level ID    |

### Capture Changed

Emitted when the active capture changes.

| Property  | Type     | Description |
| --------- | -------- | ----------- |
| captureId | `number` | Capture ID  |

### Opacity Changed

Emitted when pano opacity changes.

| Property | Type     | Description |
| -------- | -------- | ----------- |
| opacity  | `number` | 0.0 to 1.0 |

### BIM Background Transparent Changed

Emitted when BIM background transparency changes.

| Property    | Type      | Description |
| ----------- | --------- | ----------- |
| transparent | `boolean` | Transparent |

### Float Map Visible Changed

Emitted when float map visibility changes.

| Property | Type      | Description |
| -------- | --------- | ----------- |
| visible  | `boolean` | Visible     |

## Engine Events

These are lower-level engine events forwarded from the 3D viewer. They follow the same message format as broadcast events.

| Event Type                        | Data                                                                           |
| --------------------------------- | ------------------------------------------------------------------------------ |
| **ACTIVE_PANO_CHANGE**            | `{ viewId, panoId, photoName, previousPanoId, caller? }`                       |
| **ACTIVE_PANO_CHANGED**           | `{ viewId, panoId, photoName, previousPanoId, caller? }`                       |
| **VIEW_CAMERA_CHANGED**           | `{ viewId, cameraParameters?, sourceViewId?, caller? }`                        |
| **VIEW_CAMERA_PANNED**            | `{ viewId, cameraParameters?, sourceViewId?, caller? }`                        |
| **VIEW_CAMERA_ROTATED**           | `{ viewId, cameraParameters?, sourceViewId?, caller? }`                        |
| **VIEW_CAMERA_ZOOMED**            | `{ viewId, cameraParameters?, sourceViewId?, caller? }`                        |
| **VIEW_CHANGED**                  | `{ viewId, lookAt?, up?, sourceViewId?, caller? }`                             |
| **ALL_ANNOTATIONS_LOADED**        | `{ caller? }`                                                                  |
| **FILTER_CHANGED**                | `{ ...filterArgs, caller? }`                                                   |
| **SELECTION_CHANGED**             | `{ viewId, selection: [{ id, key, typename? }], caller?, source }`             |
| **GEOMETRY_LOADING**              | `{ viewId, caller?, percent?, state? }`                                        |
| **GEOMETRY_LOADED**               | `{ viewId, caller? }`                                                          |
