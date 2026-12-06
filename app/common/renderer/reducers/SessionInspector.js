import {createSlice} from '@reduxjs/toolkit';

import {SCREENSHOT_INTERACTION_MODE} from '../constants/screenshot.js';
import {APP_MODE, CLIENT_FRAMEWORKS, INSPECTOR_TABS, NATIVE_APP} from '../constants/session-inspector.js';

const INITIAL_STATE = {
  savedGestures: [],
  driver: null,
  keepAliveInterval: null,
  showKeepAlivePrompt: false,
  userWaitTimeout: null,
  lastActiveMoment: null,
  expandedPaths: ['0'],
  isRecording: false,
  isSourceRefreshOn: true,
  showBoilerplate: false,
  recordedActions: [],
  clientFramework: CLIENT_FRAMEWORKS.JAVA_JUNIT4,
  serverDetails: {},
  sessionCaps: {},
  featureCaps: {},
  sessionSettings: {},
  isGestureEditorVisible: false,
  isLocatorSearchModalVisible: false,
  showCentroids: false,
  locatorSearchStrategy: 'id',
  locatorSearchValue: '',
  isSearchingForElements: false,
  assignedVarCache: {},
  screenshotInteractionMode: SCREENSHOT_INTERACTION_MODE.SELECT,
  searchedForElementBounds: null,
  selectedInspectorTab: INSPECTOR_TABS.SOURCE,
  appMode: APP_MODE.NATIVE,
  findElementsExecutionTimes: [],
  isFindingElementsTimes: false,
  isFindingLocatedElementInSource: false,
  isAwaitingMjpegStream: true,
  showSourceAttrs: false,
  isUploadingGestureFiles: false,
  autoSessionRestart: false,
};

export const inspectorSlice = createSlice({
  name: 'inspector',
  initialState: INITIAL_STATE,
  reducers: {
    setSourceAndScreenshot(state, action) {
      const {
        contexts,
        contextsError,
        currentContext,
        currentContextError,
        sourceJSON,
        sourceXML,
        sourceError,
        screenshot,
        screenshotError,
        windowSize,
        windowSizeError,
      } = action.payload;
      state.contexts = contexts;
      state.contextsError = contextsError;
      state.currentContext = currentContext || NATIVE_APP;
      state.currentContextError = currentContextError;
      state.sourceJSON = sourceJSON;
      state.sourceXML = sourceXML;
      state.sourceError = sourceError;
      state.screenshot = screenshot;
      state.screenshotError = screenshotError;
      state.windowSize = windowSize;
      state.windowSizeError = windowSizeError;
      state.findElementsExecutionTimes = [];
    },
    quitSessionRequested(state) {
      state.methodCallInProgress = true;
      state.isQuittingSession = true;
    },
    quitSessionDone() {
      return {...INITIAL_STATE};
    },
    sessionDone(state) {
      state.isSessionDone = true;
      state.methodCallInProgress = false;
    },
    selectElement(state, action) {
      state.selectedElement = action.payload.selectedElement;
      state.selectedElementPath = action.payload.selectedElement.path;
      state.selectedElementId = null;
      state.selectedElementSearchInProgress = true;
      state.elementInteractionsNotAvailable = false;
      state.findElementsExecutionTimes = [];
    },
    setOptimalLocators(state, action) {
      state.selectedElement = {
        ...state.selectedElement,
        strategyMap: action.payload.strategyMap,
      };
    },
    unselectElement(state) {
      state.selectedElement = undefined;
      state.selectedElementPath = null;
      state.selectedElementId = null;
      state.selectedElementSearchInProgress = false;
    },
    selectCentroid(state, action) {
      state.selectedCentroid = action.payload.path;
    },
    unselectCentroid(state) {
      delete state.selectedCentroid;
    },
    setSelectedElementId(state, action) {
      state.selectedElementId = action.payload.elementId;
      state.selectedElementSearchInProgress = false;
      state.findElementsExecutionTimes = [];
    },
    setInteractionsNotAvailable(state) {
      state.elementInteractionsNotAvailable = true;
      state.selectedElementSearchInProgress = false;
    },
    methodCallRequested(state) {
      state.methodCallInProgress = true;
    },
    methodCallDone(state) {
      state.methodCallInProgress = false;
    },
    setExpandedPaths(state, action) {
      state.expandedPaths = action.payload.paths;
      state.findElementsExecutionTimes = [];
    },
    startRecording(state) {
      state.isRecording = true;
    },
    pauseRecording(state) {
      state.isRecording = false;
    },
    clearRecording(state) {
      state.recordedActions = [];
    },
    setClientFramework(state, action) {
      state.clientFramework = action.payload.framework;
    },
    recordAction(state, action) {
      state.recordedActions.push({action: action.payload.action, params: action.payload.params});
    },
    addAssignedVarCache(state, action) {
      state.assignedVarCache[action.payload.varName] = true;
    },
    clearAssignedVarCache(state) {
      state.assignedVarCache = {};
    },
    setShowBoilerplate(state, action) {
      state.showBoilerplate = action.payload.show;
    },
    setSessionDetails(state, action) {
      const {serverDetails, driver, sessionCaps, featureCaps, appMode, isUsingMjpegMode} = action.payload;
      state.serverDetails = serverDetails;
      state.driver = driver;
      state.sessionCaps = sessionCaps;
      state.featureCaps = featureCaps;
      state.appMode = appMode;
      state.isUsingMjpegMode = isUsingMjpegMode;
    },
    storeSessionSettings(state, action) {
      state.sessionSettings = {...state.sessionSettings, ...action.payload.sessionSettings};
    },
    showLocatorSearchModal(state) {
      state.isLocatorSearchModalVisible = true;
    },
    hideLocatorSearchModal(state) {
      state.isLocatorSearchModalVisible = false;
    },
    setLocatorSearchStrategy(state, action) {
      state.locatorSearchStrategy = action.payload.locatorSearchStrategy;
    },
    setLocatorSearchValue(state, action) {
      state.locatorSearchValue = action.payload.locatorSearchValue;
    },
    searchingForElements(state) {
      state.locatedElements = null;
      state.locatedElementsExecutionTime = null;
      state.locatedElement = null;
      state.isSearchingForElements = true;
    },
    searchingForElementsCompleted(state, action) {
      const {elements, executionTime} = action.payload ?? {};
      state.locatedElements = elements;
      state.locatedElementsExecutionTime = executionTime;
      state.isSearchingForElements = false;
    },
    getFindElementsTimes(state) {
      state.isFindingElementsTimes = true;
    },
    getFindElementsTimesCompleted(state, action) {
      state.findElementsExecutionTimes = action.payload?.findElementsExecutionTimes;
      state.isFindingElementsTimes = false;
    },
    selectLocatedElement(state, action) {
      state.locatedElement = action.payload.elementId;
    },
    findingElementInSource(state) {
      state.isFindingLocatedElementInSource = true;
    },
    findingElementInSourceCompleted(state) {
      state.isFindingLocatedElementInSource = false;
    },
    clearSearchResults(state) {
      state.locatedElements = null;
      state.isFindingLocatedElementInSource = false;
    },
    setMjpegState(state, action) {
      state.isUsingMjpegMode = action.payload.targetMjpegState;
    },
    setScreenshotInteractionMode(state, action) {
      state.screenshotInteractionMode = action.payload.screenshotInteractionMode;
    },
    setCoordStart(state, action) {
      state.coordStart = {
        x: action.payload.coordStartX,
        y: action.payload.coordStartY,
      };
    },
    setCoordEnd(state, action) {
      state.coordEnd = {
        x: action.payload.coordEndX,
        y: action.payload.coordEndY,
      };
    },
    clearCoordAction(state) {
      state.coordStart = null;
      state.coordEnd = null;
    },
    setSearchedForElementBounds(state, action) {
      state.searchedForElementBounds = {
        location: action.payload.location,
        size: action.payload.size,
      };
    },
    clearSearchedForElementBounds(state) {
      state.searchedForElementBounds = null;
    },
    promptKeepAlive(state) {
      state.showKeepAlivePrompt = true;
    },
    hidePromptKeepAlive(state) {
      state.showKeepAlivePrompt = false;
    },
    selectInspectorTab(state, action) {
      state.selectedInspectorTab = action.payload.interaction;
    },
    setAppMode(state, action) {
      state.appMode = action.payload.mode;
    },
    setShowCentroids(state, action) {
      state.showCentroids = action.payload.show;
    },
    setContext(state, action) {
      state.currentContext = action.payload.context;
    },
    setKeepAliveInterval(state, action) {
      state.keepAliveInterval = action.payload.keepAliveInterval;
    },
    setUserWaitTimeout(state, action) {
      state.userWaitTimeout = action.payload.userWaitTimeout;
    },
    setLastActiveMoment(state, action) {
      state.lastActiveMoment = action.payload.lastActiveMoment;
    },
    setSessionTime(state, action) {
      state.sessionStartTime = action.payload.sessionStartTime;
    },
    setAppId(state, action) {
      state.appId = action.payload.appId;
    },
    setServerStatus(state, action) {
      state.status = action.payload.status;
    },
    setFlatSessionCaps(state, action) {
      state.flatSessionCaps = action.payload.flatSessionCaps;
    },
    setAwaitingMjpegStream(state, action) {
      state.isAwaitingMjpegStream = action.payload.isAwaiting;
    },
    gestureUploadRequested(state) {
      state.isUploadingGestureFiles = true;
    },
    gestureUploadDone(state) {
      state.isUploadingGestureFiles = false;
    },
    showGestureEditor(state) {
      state.isGestureEditorVisible = true;
    },
    hideGestureEditor(state) {
      state.isGestureEditorVisible = false;
    },
    getSavedGesturesRequested(state) {
      state.getSavedGesturesRequested = true;
    },
    getSavedGesturesDone(state, action) {
      state.savedGestures = action.payload?.savedGestures || [];
      delete state.getSavedGesturesRequested;
    },
    deleteSavedGesturesRequested(state, action) {
      state.deleteGesture = action.payload.deleteGesture;
    },
    deleteSavedGesturesDone(state) {
      delete state.deleteGesture;
    },
    setLoadedGesture(state, action) {
      state.loadedGesture = action.payload.loadedGesture;
    },
    removeLoadedGesture(state) {
      delete state.loadedGesture;
    },
    showGestureAction(state, action) {
      state.showGesture = action.payload.showGesture;
    },
    hideGestureAction(state) {
      delete state.showGesture;
    },
    selectTickElement(state, action) {
      state.selectedTick = action.payload.selectedTick;
    },
    unselectTickElement(state) {
      delete state.selectedTick;
    },
    setGestureTapCoordsMode(state, action) {
      state.tickCoordinates = {
        x: action.payload.x,
        y: action.payload.y,
      };
    },
    clearTapCoordinates(state) {
      delete state.tickCoordinates;
    },
    toggleShowAttributes(state) {
      state.showSourceAttrs = !state.showSourceAttrs;
    },
    setRefreshingState(state, action) {
      state.isSourceRefreshOn = action.payload.refreshStates.source;
    },
    setAutoSessionRestart(state, action) {
      state.autoSessionRestart = action.payload.autoSessionRestart;
    },
  },
});

export const inspectorActions = inspectorSlice.actions;
export default inspectorSlice.reducer;
