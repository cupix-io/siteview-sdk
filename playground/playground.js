// ── Connection ──

let connectionVersion = 0;
let connectedAuthType;
let authenticationStarted = false;
let authenticationComplete = false;

(function () {
  const savedUrl = localStorage.getItem('playground_url');
  const savedAuthType = localStorage.getItem('playground_auth_type');
  if (savedUrl) document.getElementById('input-url').value = savedUrl;
  if (['apiToken', 'accessCode', 'sdkPresigned'].includes(savedAuthType)) {
    document.getElementById('input-auth-type').value = savedAuthType;
  }
  localStorage.removeItem('playground_token');
  document.getElementById('input-auth-type').addEventListener('change', updateAuthenticationFields);
  document.getElementById('presigned-fields').addEventListener('submit', authenticateViewer);
  const groups = Array.from(document.querySelectorAll('.command-section'));
  let savedOpen;
  document.getElementById('input-command-search').addEventListener('input', function (event) {
    const query = event.target.value.trim().toLowerCase();
    if (query && !savedOpen) savedOpen = groups.map((group) => group.open);
    let matches = 0;
    groups.forEach(function (group, index) {
      const searchable = group.textContent + Array.from(group.querySelectorAll('button')).map((button) => button.getAttribute('onclick')).join(' ');
      group.hidden = Boolean(query) && !searchable.toLowerCase().includes(query);
      if (!group.hidden) matches++;
      if (query) group.open = !group.hidden;
      else if (savedOpen) group.open = savedOpen[index];
    });
    if (!query) savedOpen = undefined;
    document.getElementById('command-empty').hidden = matches > 0;
  });
  updateAuthenticationFields();
})();

function updateAuthenticationFields() {
  const authType = document.getElementById('input-auth-type').value;
  document.getElementById('token-fields').hidden = authType === 'sdkPresigned';
  document.getElementById('presigned-fields').hidden = authType !== 'sdkPresigned';
  setContent('token-label', authType === 'accessCode' ? 'Access code' : 'API token');
  document.getElementById('btn-authenticate').disabled =
    connectedAuthType !== 'sdkPresigned' || authType !== connectedAuthType || authenticationStarted || authenticationComplete;
  if (connectedAuthType && authType !== connectedAuthType) {
    setContent('connection-status', 'Authentication mode changed. Click Connect to apply.');
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- called from HTML onclick
async function connectViewer() {
  const authType = document.getElementById('input-auth-type').value;
  const token = document.getElementById('input-token').value.trim();
  let url;
  try {
    url = new URL(document.getElementById('input-url').value);
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid URL');
  } catch {
    setContent('connection-status', 'Enter a valid HTTP or HTTPS viewer URL.');
    return;
  }
  if (authType === 'sdkPresigned') {
    for (const key of ['presigned_mode', 'client_id', 'timestamp', 'signature', 'token', 'cupix_api_token', 'access_code']) url.searchParams.delete(key);
    url.searchParams.set('use_sdk_auth', '1');
  } else {
    url.searchParams.delete('use_sdk_auth');
  }
  document.getElementById('input-url').value = url.href;
  const savedUrl = new URL(url);
  for (const key of ['client_id', 'timestamp', 'signature', 'token', 'cupix_api_token', 'access_code']) savedUrl.searchParams.delete(key);
  localStorage.setItem('playground_url', savedUrl.href);
  localStorage.setItem('playground_auth_type', authType);

  const version = ++connectionVersion;
  connectedAuthType = undefined;
  authenticationStarted = false;
  authenticationComplete = false;
  updateAuthenticationFields();
  setContent('connection-status', 'Connecting…');
  const auth = {};
  if (authType === 'accessCode' && token) auth.accessCode = token;
  if (authType === 'apiToken' && token) auth.apiToken = token;
  try {
    await SiteViewSDK.init('cupix-container', url.href, auth);
    if (version !== connectionVersion) return;
    connectedAuthType = authType;
    const placeholder = document.getElementById('placeholder-text');
    if (placeholder) placeholder.hidden = true;
    setContent('connection-status', authType === 'sdkPresigned' ? 'Waiting for authenticate()' : 'Viewer connected');
  } catch {
    if (version !== connectionVersion) return;
    setContent('connection-status', 'Connection failed. Check the URL and try again.');
  }
  updateAuthenticationFields();
}

async function authenticateViewer(event) {
  event.preventDefault();
  if (document.getElementById('btn-authenticate').disabled) return;
  const credential = {
    client_id: document.getElementById('input-client-id').value.trim(),
    timestamp: document.getElementById('input-timestamp').value.trim(),
    signature: document.getElementById('input-signature').value.trim()
  };
  if (Object.values(credential).some((value) => !value)) {
    setContent('connection-status', 'Enter Client ID, Timestamp, and Signature.');
    return;
  }
  const version = connectionVersion;
  authenticationStarted = true;
  updateAuthenticationFields();
  setContent('connection-status', 'Authenticating…');
  setRequestContent('AUTHENTICATE', { client_id: '[redacted]', timestamp: '[redacted]', signature: '[redacted]' });
  try {
    const result = await SiteViewSDK.authenticate(credential);
    if (version !== connectionVersion) return;
    authenticationComplete = result?.authenticated === true;
    const error = authenticationComplete ? undefined : 'Authentication failed or timed out. Check credentials and retry.';
    setResponseContent('AUTHENTICATE', authenticationComplete ? { authenticated: true } : undefined, error);
    setContent('connection-status', authenticationComplete ? 'Authenticated. Viewer loading started.' : error);
    if (authenticationComplete) document.getElementById('presigned-fields').reset();
  } catch {
    if (version !== connectionVersion) return;
    setContent('connection-status', 'Authentication failed. Check credentials and retry.');
    setResponseContent('AUTHENTICATE', undefined, 'Authentication failed.');
  } finally {
    if (version === connectionVersion) {
      authenticationStarted = false;
      updateAuthenticationFields();
    }
  }
}

// ── Output helpers ──

function setContent(id, content) {
  const elem = document.getElementById(id);
  if (elem) elem.innerText = content;
}

function getJSONContent(json) {
  if (json == undefined) return '';
  let parsed;
  try {
    parsed = JSON.parse(json);
  } catch {
    parsed = json;
  }
  return JSON.stringify(parsed, null, 2);
}

function timeStr() {
  return new Date().toLocaleTimeString();
}

// ── Panel updaters ──

function setRequestContent(operationType, operationArgs) {
  setContent('req-timestamp', timeStr());
  setContent('req-type', operationType || '--');
  setContent('req-content', getJSONContent(operationArgs));
}

function setResponseContent(responseType, response, errorMessage, errorArgs) {
  setContent('resp-timestamp', timeStr());
  setContent('resp-type', responseType || '--');
  setContent('resp-content', getJSONContent(response));
  setContent('resp-error-msg', errorMessage || '');
  setContent('resp-error-args', errorMessage ? getJSONContent(errorArgs) : '');
}

function setEventContent(eventType, eventData) {
  setContent('event-timestamp', timeStr());
  setContent('event-type', eventType || '--');
  setContent('event-content', getJSONContent(eventData));
}

function setCameraContent(eventType, eventData) {
  setContent('camera-timestamp', timeStr());
  setContent('camera-type', eventType || '--');
  setContent('camera-content', getJSONContent(eventData));
}

function setOutputErrorMessage(operationType, errorMessage, errorArgs) {
  setResponseContent(operationType, undefined, errorMessage, errorArgs);
}

// ── Camera event detection ──

function isCameraEvent(responseType) {
  if (!responseType) return false;
  return responseType.indexOf('CAMERA') !== -1;
}

// ── Message listener ──

window.addEventListener(
  'message',
  function (e) {
    const response = e && e.data;
    if (response == undefined) return;
    if (response.header != 'CUPIXWORKS_HEADLESS_VIEWER_API') return;

    const type = response.responseType;
    if (type === 'AUTHENTICATE_RESPONSE') return;

    if (isCameraEvent(type)) {
      setCameraContent(type, response.response);
    } else if (response.request) {
      setResponseContent(type, response.response, response.errorMessage, response.errorArgs);
    } else {
      setEventContent(type, response.response);
    }
  },
  false
);

// ── Dialog prompt ──

const Playground = {};

const inputStyle = `
  width:100%;background:#0f172a;border:1px solid #475569;border-radius:4px;
  color:#e2e8f0;padding:6px 8px;font-size:12px;font-family:'SF Mono',monospace;
  box-sizing:border-box;
`.trim();

const btnRowStyle = 'display:flex;gap:6px;margin-top:8px;justify-content:flex-end;';
const cancelBtnStyle =
  'padding:4px 12px;border:1px solid #475569;border-radius:4px;background:#1e293b;color:#94a3b8;font-size:11px;cursor:pointer;';
const okBtnStyle =
  'padding:4px 12px;border:none;border-radius:4px;background:#38bdf8;color:#0f172a;font-size:11px;font-weight:600;cursor:pointer;';
const dialogStyle = 'background:#1e293b;border:1px solid #334155;border-radius:8px;color:#e2e8f0;padding:16px;margin:auto;';
const labelStyle = 'font-size:11px;color:#94a3b8;margin-bottom:2px;';

// Inject backdrop style once
(function () {
  const style = document.createElement('style');
  style.textContent = 'dialog::backdrop { background: rgba(0,0,0,0.5); }';
  document.head.appendChild(style);
})();

function createDialog(contentHTML) {
  const dialog = document.createElement('dialog');
  dialog.style.cssText = dialogStyle;
  dialog.innerHTML = `
    <form method="dialog" style="min-width:260px;">
      ${contentHTML}
      <div style="${btnRowStyle}">
        <button type="button" class="prompt-cancel" style="${cancelBtnStyle}">Cancel</button>
        <button type="submit" style="${okBtnStyle}">OK</button>
      </div>
    </form>
  `;
  document.body.appendChild(dialog);
  return dialog;
}

function openDialog(dialog, collectFn) {
  return new Promise(function (resolve) {
    const cancelBtn = dialog.querySelector('.prompt-cancel');

    function cleanup() {
      cancelBtn.removeEventListener('click', onCancel);
      dialog.removeEventListener('close', onClose);
      dialog.close();
      dialog.remove();
    }

    function onCancel() {
      cleanup();
      resolve(null);
    }

    function onClose() {
      const values = collectFn(dialog);
      cleanup();
      resolve(values);
    }

    cancelBtn.addEventListener('click', onCancel);
    dialog.addEventListener('close', onClose);

    dialog.showModal();
    const first = dialog.querySelector('input, textarea');
    if (first) {
      first.focus();
      first.select();
    }
  });
}

// Single-field prompt: returns string value or null on cancel
function showPrompt(label, defaultValue) {
  const html = `
    <div style="${labelStyle}">${label}</div>
    <input class="prompt-value" type="text" value="${(defaultValue || '').replace(/"/g, '&quot;')}" style="${inputStyle}" />
  `;
  const dialog = createDialog(html);
  return openDialog(dialog, function (d) {
    return d.querySelector('.prompt-value').value;
  });
}

// Multi-field prompt: fields = [{ name, label, defaultValue?, type? }]
// Returns object { name: value, ... } or null on cancel
function showPromptMultiple(fields) {
  const html = fields
    .map(function (f) {
      const val = (f.defaultValue || '').replace(/"/g, '&quot;');
      return `
      <div style="${labelStyle}">${f.label}</div>
      <input data-field="${f.name}" type="${f.type || 'text'}" value="${val}" style="${inputStyle};margin-bottom:6px;" />
    `;
    })
    .join('');
  const dialog = createDialog(html);
  return openDialog(dialog, function (d) {
    const result = {};
    fields.forEach(function (f) {
      const el = d.querySelector('[data-field="' + f.name + '"]');
      result[f.name] = el ? el.value : '';
    });
    return result;
  });
}

function showJsonPrompt(label, defaultValue) {
  const html = `
    <div style="${labelStyle}">${label}</div>
    <textarea class="prompt-value" rows="14" style="${inputStyle};min-width:520px;resize:vertical;"></textarea>
  `;
  const dialog = createDialog(html);
  dialog.querySelector('.prompt-value').value = defaultValue || '';
  return openDialog(dialog, function (d) {
    return d.querySelector('.prompt-value').value;
  });
}

async function promptJsonArray(operationType, storageKey, label, defaultValue) {
  const stored = sessionStorage.getItem(storageKey);
  const value = await showJsonPrompt(label, stored || defaultValue);
  if (value == null) throw new Error('cancelled');
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) throw new Error('JSON value must be an array');
    sessionStorage.setItem(storageKey, value);
    return parsed;
  } catch (error) {
    setOutputErrorMessage(operationType, error.message, { input: value });
    throw error;
  }
}

function parseNumberList(value) {
  if (!value.trim()) return [];
  const ids = value.split(',').map(function (item) {
    return Number(item.trim());
  });
  if (ids.some(isNaN)) throw new Error('IDs must be comma-separated numbers');
  return ids;
}

Playground.promptString = async function (operationType, valueName, defaultValue) {
  const stored = sessionStorage.getItem(valueName);
  const str = await showPrompt('Enter ' + valueName, stored || defaultValue || '');
  if (str == null) throw new Error('cancelled');
  if (str) sessionStorage.setItem(valueName, str);
  if (str == undefined || str.length < 1) {
    const errorMessage = 'empty ' + valueName;
    setOutputErrorMessage(operationType, errorMessage, { input: str });
    throw new Error(errorMessage);
  }
  return str;
};

Playground.promptNumber = async function (operationType, valueName, defaultValue) {
  const str = (await Playground.promptString(operationType, valueName, defaultValue)).replace(/\s/g, '');
  const x = Number(str);
  if (isNaN(x)) {
    const errorMessage = 'invalid ' + valueName;
    setOutputErrorMessage(operationType, errorMessage, { input: str });
    throw new Error(errorMessage);
  }
  return x;
};

// ── Helper: call SDK and show request ──

function callSDK(operationType, operationArgs, sdkFn) {
  setRequestContent(operationType, operationArgs);
  sdkFn();
}

// ── Document ──

Playground.getDocument = function () {
  callSDK('GET_DOCUMENT', {}, function () {
    SiteViewSDK.getDocument();
  });
};

Playground.getSiteview = function () {
  callSDK('GET_SITEVIEW', {}, function () {
    SiteViewSDK.getSiteview();
  });
};

Playground.isDocumentLoaded = function () {
  callSDK('IS_DOCUMENT_LOADED', {}, function () {
    SiteViewSDK.isDocumentLoaded();
  });
};

Playground.getActiveLevel = function () {
  callSDK('GET_ACTIVE_LEVEL', {}, function () {
    SiteViewSDK.getActiveLevel();
  });
};

Playground.getActiveCapture = function () {
  callSDK('GET_ACTIVE_CAPTURE', {}, function () {
    SiteViewSDK.getActiveCapture();
  });
};

// ── Viewer Mode (button-based) ──

Playground.changeViewerMode = function (mode) {
  callSDK('CHANGE_VIEWER_MODE', { mode: mode }, function () {
    SiteViewSDK.changeViewerMode(mode);
  });
};

Playground.changePanoViewMode = function (mode) {
  callSDK('CHANGE_PANO_VIEW_MODE', { mode: mode }, function () {
    SiteViewSDK.changePanoViewMode(mode);
  });
};

Playground.changeActiveView = function (viewType) {
  callSDK('CHANGE_ACTIVE_VIEW', { viewType: viewType }, function () {
    SiteViewSDK.changeActiveView(viewType);
  });
};

Playground.changePanoVisibilityMode = function (visibilityMode) {
  callSDK('CHANGE_PANO_VISIBILITY_MODE', { visibilityMode: visibilityMode }, function () {
    SiteViewSDK.changePanoVisibilityMode(visibilityMode);
  });
};

Playground.setPanoRenderingMode = function (renderingMode, width) {
  const args = { renderingMode: renderingMode };
  if (width !== undefined) args.width = width;
  callSDK('SET_PANO_RENDERING_MODE', args, function () {
    SiteViewSDK.setPanoRenderingMode(renderingMode, width);
  });
};

Playground.setPanoRenderingModeCubemapPrompt = async function () {
  const width = await Playground.promptNumber('SET_PANO_RENDERING_MODE', 'cubemap width');
  Playground.setPanoRenderingMode('CUBEMAP', width);
};

// ── Camera ──

Playground.getCameraParameters = function () {
  callSDK('GET_CAMERA_PARAMETERS', {}, function () {
    SiteViewSDK.getCameraParameters();
  });
};

Playground.setCameraRotate = function (direction, angle) {
  callSDK('SET_CAMERA_ROTATE', { direction: direction, angle: angle }, function () {
    SiteViewSDK.setCameraRotate(direction, angle);
  });
};

Playground.setCameraLookAtPrompt = async function () {
  const result = await showPromptMultiple([
    { name: 'x', label: 'x', defaultValue: sessionStorage.getItem('lookAt_x') || '0' },
    { name: 'y', label: 'y', defaultValue: sessionStorage.getItem('lookAt_y') || '0' },
    { name: 'z', label: 'z', defaultValue: sessionStorage.getItem('lookAt_z') || '0' }
  ]);
  if (!result) return;
  const x = Number(result.x);
  const y = Number(result.y);
  const z = Number(result.z);
  if (isNaN(x) || isNaN(y) || isNaN(z)) {
    setOutputErrorMessage('SET_CAMERA_LOOKAT', 'invalid coordinates', result);
    return;
  }
  sessionStorage.setItem('lookAt_x', result.x);
  sessionStorage.setItem('lookAt_y', result.y);
  sessionStorage.setItem('lookAt_z', result.z);
  callSDK('SET_CAMERA_LOOKAT', { lookAtX: x, lookAtY: y, lookAtZ: z }, function () {
    SiteViewSDK.setCameraLookAt(x, y, z);
  });
};

Playground.setCameraParametersPrompt = async function () {
  try {
    const json = await Playground.promptString('SET_CAMERA_PARAMETERS', 'camera parameters (JSON)');
    const params = JSON.parse(json);
    callSDK('SET_CAMERA_PARAMETERS', params, function () {
      SiteViewSDK.setCameraParameters(params);
    });
  } catch (e) {
    if (e.message !== 'cancelled') console.warn(e);
  }
};

Playground.setCameraFirstPerson = function (enable) {
  callSDK('SET_CAMERA_FIRST_PERSON', { enable: enable }, function () {
    SiteViewSDK.setCameraFirstPerson(enable);
  });
};

Playground.setCameraMove = function (direction) {
  callSDK('SET_CAMERA_MOVE', { direction: direction }, function () {
    SiteViewSDK.setCameraMove(direction);
  });
};

Playground.setCameraFov = function (fov) {
  callSDK('SET_CAMERA_FOV', { fov: fov }, function () {
    SiteViewSDK.setCameraFov(fov);
  });
};

Playground.resetView = function () {
  callSDK('RESET_VIEW', {}, function () {
    SiteViewSDK.resetView();
  });
};

// ── Navigation (prompt-based) ──

Playground.changeLevelCapturePrompt = async function () {
  const result = await showPromptMultiple([
    { name: 'levelId', label: 'Level ID', defaultValue: sessionStorage.getItem('levelId') || '' },
    { name: 'captureId', label: 'Capture ID', defaultValue: sessionStorage.getItem('captureId') || '' }
  ]);
  if (!result) return;
  const levelId = Number(result.levelId);
  const captureId = Number(result.captureId);
  if (isNaN(levelId) || isNaN(captureId)) {
    setOutputErrorMessage('CHANGE_LEVEL_CAPTURE', 'invalid input', result);
    return;
  }
  sessionStorage.setItem('levelId', result.levelId);
  sessionStorage.setItem('captureId', result.captureId);
  callSDK('CHANGE_LEVEL_CAPTURE', { levelId, captureId }, function () {
    SiteViewSDK.changeLevelCapture(levelId, captureId);
  });
};

Playground.changePanoPrompt = async function () {
  try {
    const id = await Playground.promptNumber('CHANGE_PANO', 'pano id');
    callSDK('CHANGE_PANO', { panoId: id }, function () {
      SiteViewSDK.changePano(id);
    });
  } catch (e) {
    if (e.message !== 'cancelled') console.warn(e);
  }
};

Playground.changeBimPrompt = async function () {
  const result = await showPromptMultiple([
    { name: 'bim', label: 'BIM ID', defaultValue: sessionStorage.getItem('bimId') || '' },
    { name: 'model', label: 'Model ID (optional)', defaultValue: sessionStorage.getItem('bimModelId') || '' }
  ]);
  if (!result) return;
  const bim = Number(result.bim);
  if (isNaN(bim)) {
    setOutputErrorMessage('CHANGE_BIM', 'invalid bim id', result);
    return;
  }
  sessionStorage.setItem('bimId', result.bim);
  const bimEntry = { bim: bim };
  if (result.model.trim()) {
    const model = Number(result.model);
    if (isNaN(model)) {
      setOutputErrorMessage('CHANGE_BIM', 'invalid model id', result);
      return;
    }
    bimEntry.model = model;
    sessionStorage.setItem('bimModelId', result.model);
  }
  const bims = [bimEntry];
  callSDK('CHANGE_BIM', { bims: bims }, function () {
    SiteViewSDK.changeBim(bims);
  });
};

// ── Annotation ──

Playground.setActiveAnnotationPrompt = async function () {
  try {
    const id = await Playground.promptNumber('SET_ACTIVE_ANNOTATION', 'annotation id');
    callSDK('SET_ACTIVE_ANNOTATION', { annotationId: id }, function () {
      SiteViewSDK.setActiveAnnotation(id);
    });
  } catch (e) {
    if (e.message !== 'cancelled') console.warn(e);
  }
};

Playground.resetActiveAnnotation = function () {
  callSDK('RESET_ACTIVE_ANNOTATION', {}, function () {
    SiteViewSDK.resetActiveAnnotation();
  });
};

Playground.loadAnnotationPrompt = async function () {
  try {
    const id = await Playground.promptNumber('LOAD_ANNOTATION', 'annotation id');
    callSDK('LOAD_ANNOTATION', { annotationId: id }, function () {
      SiteViewSDK.loadAnnotation(id);
    });
  } catch (e) {
    if (e.message !== 'cancelled') console.warn(e);
  }
};

Playground.addAnnotationFormPrompt = async function () {
  const result = await showPromptMultiple([
    { name: 'formTemplateId', label: 'Form Template ID', defaultValue: sessionStorage.getItem('formTemplateId') || '' },
    { name: 'annotationGroupId', label: 'Annotation Group ID', defaultValue: sessionStorage.getItem('annotationGroupId') || '' },
    { name: 'name', label: 'Name', defaultValue: sessionStorage.getItem('annotationName') || 'New Annotation' }
  ]);
  if (!result) return;
  const formTemplateId = Number(result.formTemplateId);
  const annotationGroupId = Number(result.annotationGroupId);
  const name = result.name;
  if (isNaN(formTemplateId) || isNaN(annotationGroupId) || !name) {
    setOutputErrorMessage('ADD_ANNOTATION_FORM', 'invalid input', result);
    return;
  }
  sessionStorage.setItem('formTemplateId', result.formTemplateId);
  sessionStorage.setItem('annotationGroupId', result.annotationGroupId);
  sessionStorage.setItem('annotationName', name);
  const args = { formTemplateId, annotationGroupId, name };
  callSDK('ADD_ANNOTATION_FORM', args, function () {
    SiteViewSDK.addAnnotationForm(formTemplateId, annotationGroupId, name);
  });
};

Playground.setFilterPrompt = async function () {
  try {
    const json = await Playground.promptString('SET_FILTER', 'filter (JSON)');
    const filterArgs = JSON.parse(json);
    callSDK('SET_FILTER', filterArgs, function () {
      SiteViewSDK.setFilter(filterArgs);
    });
  } catch (e) {
    if (e.message !== 'cancelled') console.warn(e);
  }
};

Playground.setAnnotationGroupAllVisibility = function (visible) {
  callSDK('SET_ANNOTATION_GROUP_ALL_VISIBILITY', { visible: visible }, function () {
    SiteViewSDK.setAnnotationGroupAllVisibility(visible);
  });
};

Playground.setAnnotationGroupVisibilityPrompt = async function () {
  const result = await showPromptMultiple([
    { name: 'ids', label: 'Annotation Group IDs (comma-separated)', defaultValue: sessionStorage.getItem('groupVisIds') || '' },
    { name: 'visible', label: "Visible ('true' or 'false')", defaultValue: sessionStorage.getItem('groupVisVisible') || 'true' }
  ]);
  if (!result) return;
  const ids = result.ids.split(',').map(function (s) {
    return Number(s.trim());
  });
  const visible = result.visible === 'true';
  if (ids.some(isNaN) || !result.ids.trim()) {
    setOutputErrorMessage('SET_ANNOTATION_GROUP_VISIBILITY', 'invalid group ids', result);
    return;
  }
  sessionStorage.setItem('groupVisIds', result.ids);
  sessionStorage.setItem('groupVisVisible', result.visible);
  const args = { annotationGroupIds: ids, visible: visible };
  callSDK('SET_ANNOTATION_GROUP_VISIBILITY', args, function () {
    SiteViewSDK.setAnnotationGroupVisibility(ids, visible);
  });
};

Playground.loadAnnotationGroupPrompt = async function () {
  try {
    const str = await Playground.promptString('LOAD_ANNOTATION_GROUP', 'annotation group ids (comma-separated)');
    const ids = str.split(',').map(function (s) {
      return Number(s.trim());
    });
    if (ids.some(isNaN) || !str.trim()) {
      setOutputErrorMessage('LOAD_ANNOTATION_GROUP', 'invalid group ids', { input: str });
      return;
    }
    callSDK('LOAD_ANNOTATION_GROUP', { annotationGroupIds: ids }, function () {
      SiteViewSDK.loadAnnotationGroup(ids);
    });
  } catch (e) {
    if (e.message !== 'cancelled') console.warn(e);
  }
};

Playground.setAnnotationUserColorPrompt = async function () {
  const result = await showPromptMultiple([
    { name: 'annotationId', label: 'Annotation ID', defaultValue: sessionStorage.getItem('userColorAnnotationId') || '' },
    { name: 'foregroundColor', label: 'Foreground (hex e.g. #ffffff, empty = reset)', defaultValue: sessionStorage.getItem('userFgColor') || '' },
    { name: 'backgroundColor', label: 'Background (hex e.g. #ff5722, empty = reset)', defaultValue: sessionStorage.getItem('userBgColor') || '' }
  ]);
  if (!result) return;
  const annotationId = Number(result.annotationId);
  if (isNaN(annotationId)) {
    setOutputErrorMessage('SET_ANNOTATION_USER_COLOR', 'invalid annotation id', result);
    return;
  }
  sessionStorage.setItem('userColorAnnotationId', result.annotationId);
  sessionStorage.setItem('userFgColor', result.foregroundColor);
  sessionStorage.setItem('userBgColor', result.backgroundColor);
  const colors = {};
  const fg = result.foregroundColor.trim();
  const bg = result.backgroundColor.trim();
  if (fg !== '') colors.foregroundColor = fg;
  else colors.foregroundColor = null;
  if (bg !== '') colors.backgroundColor = bg;
  else colors.backgroundColor = null;
  const args = { annotationId: annotationId, foregroundColor: colors.foregroundColor, backgroundColor: colors.backgroundColor };
  callSDK('SET_ANNOTATION_USER_COLOR', args, function () {
    SiteViewSDK.setAnnotationUserColor(annotationId, colors);
  });
};

Playground.setAnnotationStandVisible = function (visible) {
  callSDK('SET_ANNOTATION_STAND_VISIBLE', { visible: visible }, function () {
    SiteViewSDK.setAnnotationStandVisible(visible);
  });
};

Playground.startAnnotationRelocationPrompt = async function () {
  const str = await showPrompt('Annotation ID (empty = active annotation)', sessionStorage.getItem('relocationAnnotationId') || '');
  if (str == null) return;
  const args = {};
  if (str.trim() !== '') {
    const id = Number(str.trim());
    if (isNaN(id)) {
      setOutputErrorMessage('START_ANNOTATION_RELOCATION', 'invalid annotation id', { input: str });
      return;
    }
    sessionStorage.setItem('relocationAnnotationId', str.trim());
    args.annotationId = id;
  }
  callSDK('START_ANNOTATION_RELOCATION', args, function () {
    SiteViewSDK.startAnnotationRelocation(args.annotationId);
  });
};

Playground.completeAnnotationRelocation = function () {
  callSDK('COMPLETE_ANNOTATION_RELOCATION', {}, function () {
    SiteViewSDK.completeAnnotationRelocation();
  });
};

Playground.cancelAnnotationRelocation = function () {
  callSDK('CANCEL_ANNOTATION_RELOCATION', {}, function () {
    SiteViewSDK.cancelAnnotationRelocation();
  });
};

// ── Form Status / Asset Instance ──

const sampleFormStatuses = JSON.stringify(
  [
    { id: 1, name: 'Open', status_group: 'todo' },
    { id: 2, name: 'In Progress', status_group: 'in_progress' },
    { id: 3, name: 'Done', status_group: 'done' }
  ],
  null,
  2
);

const sampleAssetInstances = JSON.stringify(
  [
    {
      id: 1001,
      name: 'Sample Pump',
      level: { id: 10 },
      form_status: { id: 1 },
      workarea: { ids: [101, 102] }
    }
  ],
  null,
  2
);

Playground.loadFormStatuses = function () {
  callSDK('LOAD_FORM_STATUSES', {}, function () {
    SiteViewSDK.loadFormStatuses();
  });
};

Playground.importFormStatusesPrompt = async function () {
  try {
    const statuses = await promptJsonArray('IMPORT_FORM_STATUSES', 'sampleFormStatuses', 'V5 Form Status array', sampleFormStatuses);
    callSDK('IMPORT_FORM_STATUSES', { form_statuses: statuses }, function () {
      SiteViewSDK.importFormStatuses(statuses);
    });
  } catch (error) {
    if (error.message !== 'cancelled') console.warn(error);
  }
};

Playground.clearFormStatuses = function () {
  callSDK('CLEAR_FORM_STATUSES', {}, function () {
    SiteViewSDK.clearFormStatuses();
  });
};

Playground.setAssetInstancesPrompt = async function () {
  try {
    const levelId = await Playground.promptNumber('SET_ASSET_INSTANCES', 'asset level id', '10');
    const assets = await promptJsonArray('SET_ASSET_INSTANCES', 'sampleAssetInstances', 'V5 Asset Instance array', sampleAssetInstances);
    callSDK('SET_ASSET_INSTANCES', { level_id: levelId, asset_instances: assets }, function () {
      SiteViewSDK.setAssetInstances(levelId, assets);
    });
  } catch (error) {
    if (error.message !== 'cancelled') console.warn(error);
  }
};

Playground.upsertAssetInstancesPrompt = async function () {
  try {
    const assets = await promptJsonArray('UPSERT_ASSET_INSTANCES', 'sampleAssetInstances', 'V5 Asset Instance array', sampleAssetInstances);
    callSDK('UPSERT_ASSET_INSTANCES', { asset_instances: assets }, function () {
      SiteViewSDK.upsertAssetInstances(assets);
    });
  } catch (error) {
    if (error.message !== 'cancelled') console.warn(error);
  }
};

Playground.deleteAssetInstancesPrompt = async function () {
  try {
    const value = await Playground.promptString('DELETE_ASSET_INSTANCES', 'asset instance ids (comma-separated)', '1001');
    const ids = parseNumberList(value);
    callSDK('DELETE_ASSET_INSTANCES', { asset_instance_ids: ids }, function () {
      SiteViewSDK.deleteAssetInstances(ids);
    });
  } catch (error) {
    if (error.message !== 'cancelled') console.warn(error);
  }
};

Playground.clearAssetInstancesPrompt = async function () {
  try {
    const value = await Playground.promptString('CLEAR_ASSET_INSTANCES', 'level ids (comma-separated) or all', 'all');
    const options = value.trim().toLowerCase() === 'all' ? { all: true } : { levelIds: parseNumberList(value) };
    const args = options.all ? { all: true } : { level_ids: options.levelIds };
    callSDK('CLEAR_ASSET_INSTANCES', args, function () {
      SiteViewSDK.clearAssetInstances(options);
    });
  } catch (error) {
    if (error.message !== 'cancelled') console.warn(error);
  }
};

Playground.setActiveAssetInstancePrompt = async function () {
  try {
    const id = await Playground.promptNumber('SET_ACTIVE_ASSET_INSTANCE', 'asset instance id', '1001');
    callSDK('SET_ACTIVE_ASSET_INSTANCE', { assetInstanceId: id }, function () {
      SiteViewSDK.setActiveAssetInstance(id);
    });
  } catch (error) {
    if (error.message !== 'cancelled') console.warn(error);
  }
};

Playground.resetActiveAssetInstance = function () {
  callSDK('RESET_ACTIVE_ASSET_INSTANCE', {}, function () {
    SiteViewSDK.resetActiveAssetInstance();
  });
};

Playground.setMarkerVisualType = function (target, type) {
  callSDK('SET_MARKER_VISUAL_TYPE', { target: target, type: type }, function () {
    SiteViewSDK.setMarkerVisualType(target, type);
  });
};

Playground.setAssetFilterPrompt = async function () {
  const result = await showPromptMultiple([
    { name: 'mode', label: 'Mode (merge or replace)', defaultValue: 'merge' },
    { name: 'statuses', label: 'Status groups (todo,in_progress,done)', defaultValue: 'todo,in_progress,done' },
    { name: 'workareas', label: 'WorkArea IDs (comma-separated)', defaultValue: '101,102' }
  ]);
  if (!result) return;
  try {
    const statusGroups = result.statuses.split(',').map(function (item) {
      return item.trim();
    }).filter(Boolean);
    const validStatuses = ['todo', 'in_progress', 'done'];
    if (result.mode !== 'merge' && result.mode !== 'replace') throw new Error('Mode must be merge or replace');
    if (statusGroups.some(function (status) { return !validStatuses.includes(status); })) throw new Error('Invalid status group');
    const filter = {
      mode: result.mode,
      form_status: { status_groups: statusGroups },
      asset_instance: { workarea_ids: parseNumberList(result.workareas) }
    };
    callSDK('SET_FILTER', filter, function () {
      SiteViewSDK.setFilter(filter);
    });
  } catch (error) {
    setOutputErrorMessage('SET_FILTER', error.message, result);
  }
};

Playground.clearAssetFilter = function () {
  const filter = {
    mode: 'merge',
    form_status: { status_groups: [] },
    asset_instance: { workarea_ids: [] }
  };
  callSDK('SET_FILTER', filter, function () {
    SiteViewSDK.setFilter(filter);
  });
};

// ── Omninote ──

Playground.loadOmninotesPrompt = async function () {
  try {
    const str = await Playground.promptString('LOAD_OMNINOTES', 'omninote keys (comma-separated)');
    const keys = str.split(',').map(function (s) {
      return s.trim();
    }).filter(function (s) {
      return s.length > 0;
    });
    if (keys.length === 0) {
      setOutputErrorMessage('LOAD_OMNINOTES', 'empty keys', { input: str });
      return;
    }
    callSDK('LOAD_OMNINOTES', { omninoteKeys: keys }, function () {
      SiteViewSDK.loadOmninotes(keys);
    });
  } catch (e) {
    if (e.message !== 'cancelled') console.warn(e);
  }
};

Playground.lookAtOmninotePrompt = async function () {
  try {
    const key = await Playground.promptString('LOOK_AT_OMNINOTE', 'omninote key');
    if (!key || key.trim().length === 0) {
      setOutputErrorMessage('LOOK_AT_OMNINOTE', 'empty key', { input: key });
      return;
    }
    const omninoteKey = key.trim();
    callSDK('LOOK_AT_OMNINOTE', { omninoteKey: omninoteKey }, function () {
      SiteViewSDK.lookAtOmninote(omninoteKey);
    });
  } catch (e) {
    if (e.message !== 'cancelled') console.warn(e);
  }
};

Playground.setActiveOmninotePrompt = async function () {
  try {
    const key = await Playground.promptString('SET_ACTIVE_OMNINOTE', 'omninote key');
    if (!key || key.trim().length === 0) {
      setOutputErrorMessage('SET_ACTIVE_OMNINOTE', 'empty key', { input: key });
      return;
    }
    const omninoteKey = key.trim();
    callSDK('SET_ACTIVE_OMNINOTE', { omninoteKey: omninoteKey }, function () {
      SiteViewSDK.setActiveOmninote(omninoteKey);
    });
  } catch (e) {
    if (e.message !== 'cancelled') console.warn(e);
  }
};

Playground.resetActiveOmninote = function () {
  callSDK('RESET_ACTIVE_OMNINOTE', {}, function () {
    SiteViewSDK.resetActiveOmninote();
  });
};

Playground.setOmninoteTagVisibilityPrompt = async function () {
  try {
    const str = await Playground.promptString('SET_OMNINOTE_TAG_VISIBILITY', 'omninote tag ids (comma-separated)');
    const ids = str.split(',').map(function (s) {
      return Number(s.trim());
    }).filter(function (id) {
      return !isNaN(id);
    });
    if (ids.length === 0) {
      setOutputErrorMessage('SET_OMNINOTE_TAG_VISIBILITY', 'empty tag ids', { input: str });
      return;
    }
    callSDK('SET_OMNINOTE_TAG_VISIBILITY', { omninoteTagIds: ids, visible: true }, function () {
      SiteViewSDK.setOmninoteTagVisibility(ids, true);
    });
  } catch (e) {
    if (e.message !== 'cancelled') console.warn(e);
  }
};

Playground.setOmninoteTagAllVisibility = function (visible) {
  callSDK('SET_OMNINOTE_TAG_ALL_VISIBILITY', { visible: visible }, function () {
    SiteViewSDK.setOmninoteTagAllVisibility(visible);
  });
};

Playground.unloadOmninotesPrompt = async function () {
  try {
    const str = await Playground.promptString('UNLOAD_OMNINOTES', 'omninote keys (comma-separated)');
    const keys = str.split(',').map(function (s) {
      return s.trim();
    }).filter(function (s) {
      return s.length > 0;
    });
    if (keys.length === 0) {
      setOutputErrorMessage('UNLOAD_OMNINOTES', 'empty keys', { input: str });
      return;
    }
    callSDK('UNLOAD_OMNINOTES', { omninoteKeys: keys }, function () {
      SiteViewSDK.unloadOmninotes(keys);
    });
  } catch (e) {
    if (e.message !== 'cancelled') console.warn(e);
  }
};

// ── Refplan ──

Playground.enableRefplan = function () {
  callSDK('ENABLE_REFPLAN', {}, function () {
    SiteViewSDK.enableRefplan();
  });
};

Playground.getRefplansOfLevelPrompt = async function () {
  try {
    const id = await Playground.promptNumber('GET_REFPLANS_OF_LEVEL', 'level id');
    callSDK('GET_REFPLANS_OF_LEVEL', { levelId: id }, function () {
      SiteViewSDK.getRefplansOfLevel(id);
    });
  } catch (e) {
    if (e.message !== 'cancelled') console.warn(e);
  }
};

Playground.setActiveRefplanPrompt = async function () {
  try {
    const id = await Playground.promptNumber('SET_ACTIVE_REFPLAN', 'refplan id (-1 to deselect)');
    callSDK('SET_ACTIVE_REFPLAN', { id: id }, function () {
      SiteViewSDK.setActiveRefplan(id);
    });
  } catch (e) {
    if (e.message !== 'cancelled') console.warn(e);
  }
};

// ── Display (button-based) ──

Playground.setOpacity = function (opacity) {
  callSDK('SET_OPACITY', { opacity: opacity }, function () {
    SiteViewSDK.setOpacity(opacity);
  });
};

Playground.setBimBackgroundTransparent = function (transparent) {
  callSDK('SET_BIM_BACKGROUND_TRANSPARENT', { transparent: transparent }, function () {
    SiteViewSDK.setBimBackgroundTransparent(transparent);
  });
};

Playground.setFloatMapVisible = function (visible) {
  callSDK('SET_FLOAT_MAP_VISIBLE', { visible: visible }, function () {
    SiteViewSDK.setFloatMapVisible(visible);
  });
};
