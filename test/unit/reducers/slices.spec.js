import fs from 'node:fs';
import path from 'node:path';

import {describe, expect, it} from 'vitest';

import {SERVER_TYPES} from '../../../app/common/renderer/constants/session-builder.js';
import {APP_MODE, NATIVE_APP} from '../../../app/common/renderer/constants/session-inspector.js';
import builderReducer, {builderActions, builderSlice} from '../../../app/common/renderer/reducers/SessionBuilder.js';
import inspectorReducer, {
  inspectorActions,
  inspectorSlice,
} from '../../../app/common/renderer/reducers/SessionInspector.js';

describe('Redux slices', () => {
  it('exposes every slice action creator referenced by the action thunks', () => {
    const actionsDir = path.resolve(import.meta.dirname, '../../../app/common/renderer/actions');
    const checks = [
      ['SessionBuilder.js', 'builderActions', builderActions],
      ['SessionInspector.js', 'inspectorActions', inspectorActions],
    ];
    for (const [fileName, prefix, actionsObj] of checks) {
      const source = fs.readFileSync(path.join(actionsDir, fileName), 'utf8');
      const referenced = [
        ...new Set([...source.matchAll(new RegExp(`${prefix}\\.([a-zA-Z0-9_]+)`, 'g'))].map((m) => m[1])),
      ];
      expect(referenced.length).toBeGreaterThan(0);
      for (const name of referenced) {
        expect(typeof actionsObj[name], `${prefix}.${name}`).toBe('function');
      }
    }
  });
  describe('builderSlice', () => {
    it('uses createSlice with the builder namespace', () => {
      expect(builderSlice.name).toBe('builder');
      expect(builderActions.addCapability().type).toBe('builder/addCapability');
    });

    it('manages capabilities and session lifecycle flags cleanly', () => {
      let state = builderReducer(undefined, {type: '@@INIT'});
      const initialCapId = state.caps[0].id;

      state = builderReducer(state, builderActions.addCapability());
      expect(state.caps).toHaveLength(2);

      state = builderReducer(
        state,
        builderActions.setCapabilityParam({id: initialCapId, name: 'name', value: 'platformName'}),
      );
      expect(state.caps[0].name).toBe('platformName');
      expect(state.isCapsDirty).toBe(true);

      state = builderReducer(state, builderActions.removeCapability({id: initialCapId}));
      expect(state.caps).toHaveLength(1);

      state = builderReducer(state, builderActions.newSessionRequested());
      expect(state.newSessionRequested).toBe(true);

      state = builderReducer(state, builderActions.newSessionLoading());
      expect(state.newSessionLoading).toBe(true);
      expect(state).not.toHaveProperty('newSessionRequested');

      state = builderReducer(state, builderActions.newSessionDone());
      expect(state).not.toHaveProperty('newSessionLoading');
    });

    it('handles save/modal cleanup, server merging, and optional getSessionsDone payload', () => {
      let state = builderReducer(undefined, {type: '@@INIT'});
      state = builderReducer(state, builderActions.saveAsModalRequested());
      state = builderReducer(state, builderActions.setSaveAsText({saveAsText: 'My Session'}));
      state = builderReducer(state, builderActions.saveSessionRequested());
      expect(state.saveSessionRequested).toBe(true);
      expect(state).not.toHaveProperty('showSaveAsModal');

      state = builderReducer(state, builderActions.saveSessionDone());
      expect(state).not.toHaveProperty('saveSessionRequested');
      expect(state).not.toHaveProperty('saveAsText');

      state = builderReducer(
        state,
        builderActions.setServer({
          server: {remote: {hostname: '127.0.0.1', port: '4723'}},
          serverType: SERVER_TYPES.REMOTE,
        }),
      );
      expect(state.server.remote).toEqual({hostname: '127.0.0.1', port: '4723'});

      state = builderReducer(state, builderActions.getSessionsRequested());
      expect(state.gettingSessions).toBe(true);
      state = builderReducer(state, builderActions.getSessionsDone());
      expect(state.gettingSessions).toBe(false);
      expect(state.runningAppiumSessions).toEqual([]);
      expect(state.attachSessId).toBeNull();
    });
  });

  describe('inspectorSlice', () => {
    it('uses createSlice with the inspector namespace', () => {
      expect(inspectorSlice.name).toBe('inspector');
      expect(inspectorActions.showLocatorSearchModal().type).toBe('inspector/showLocatorSearchModal');
    });

    it('updates source/screenshot, handles class instances in setSessionDetails, and resets on quitSessionDone', () => {
      class FakeDriverInstance {
        sessionId = 'sess-1';
      }
      const driver = new FakeDriverInstance();

      let state = inspectorReducer(undefined, {type: '@@INIT'});
      state = inspectorReducer(
        state,
        inspectorActions.setSessionDetails({
          serverDetails: {serverUrl: 'http://localhost:4723'},
          driver,
          sessionCaps: {platformName: 'Android'},
          featureCaps: {automationName: 'uiautomator2'},
          appMode: APP_MODE.NATIVE,
          isUsingMjpegMode: false,
        }),
      );
      expect(state.driver).toBe(driver);

      state = inspectorReducer(
        state,
        inspectorActions.setSourceAndScreenshot({
          contexts: [NATIVE_APP],
          currentContext: null,
          sourceJSON: {tagName: 'App'},
          sourceXML: '<App/>',
          screenshot: 'abc',
          windowSize: {width: 100, height: 200},
        }),
      );
      expect(state.currentContext).toBe(NATIVE_APP);
      expect(state.screenshot).toBe('abc');

      state = inspectorReducer(state, inspectorActions.selectCentroid({path: '0.1'}));
      expect(state.selectedCentroid).toBe('0.1');
      state = inspectorReducer(state, inspectorActions.unselectCentroid());
      expect(state).not.toHaveProperty('selectedCentroid');

      state = inspectorReducer(state, inspectorActions.searchingForElements());
      expect(state.isSearchingForElements).toBe(true);
      state = inspectorReducer(state, inspectorActions.searchingForElementsCompleted());
      expect(state.isSearchingForElements).toBe(false);
      expect(state.locatedElements).toBeUndefined();

      state = inspectorReducer(state, inspectorActions.getFindElementsTimes());
      expect(state.isFindingElementsTimes).toBe(true);
      state = inspectorReducer(state, inspectorActions.getFindElementsTimesCompleted());
      expect(state.isFindingElementsTimes).toBe(false);

      state = inspectorReducer(state, inspectorActions.quitSessionDone());
      expect(state.driver).toBeNull();
      expect(state.screenshot).toBeUndefined();
      expect(state.isLocatorSearchModalVisible).toBe(false);
    });
  });
});
