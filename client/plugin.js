import React from 'react';
import axe from 'axe-core';
import debug from 'debug';

import { A11yCheckerUI } from './ui';

const log = debug('plugin:a11y-checker');

const TIMEOUT = 2000;
const DEFAULT_TAGS = [ 'wcag2a', 'wcag21a' ];


export function A11yChecker({ config, subscribe }) {
  const [ violations, setViolations ] = React.useState([]);
  const enabled = useConfig(config, subscribe);

  const onNewViolations = React.useCallback(newViolations => {
    setViolations(violations => violations.concat(newViolations));
    log('New a11y violations', newViolations);
  }, [ setViolations ]);

  useA11yChecker(onNewViolations, enabled);

  return <A11yCheckerUI enabled={ enabled } violations={ violations } />;
}

function useConfig(config, subscribe) {
  const [ enabled, setEnabled ] = React.useState(config.enabled);

  React.useEffect(() => {
    config.get('a11y-checker.enabled')
      .then(enabled => setEnabled(!!enabled))
      .catch(() => setEnabled(false));
  }, [ setEnabled ]);

  React.useEffect(() => {
    return subscribe('a11y-checker.toggle', () => {
      setEnabled(enabled => !enabled);
    });
  }, [ setEnabled, subscribe ]);

  return enabled;
}

function useA11yChecker(callback, enabled) {
  const checker = React.useRef(new Checker()).current;

  React.useEffect(() => {
    if (enabled) {
      checker.start(callback);
    }

    return () => {
      checker.stop();
    };
  }, [ callback, enabled ]);
}

class Checker {
  constructor() {
    this._violations = [];
    this._cache = new Set();
    this._listener = () => {};
    this._scheduleChecks = this._scheduleChecks.bind(this);
  }

  start(listener) {
    this._listener = listener;
    this._scheduleChecks();
  }

  stop() {
    cancelIdleCallback(this._callbackId);
  }

  onNewViolations(violations) {
    this._listener(violations);
  }

  _scheduleChecks() {
    this._callbackId = requestIdleCallback(async () => {
      await this._checkA11y();
      this._scheduleChecks();
    }, { timeout: TIMEOUT });
  }

  async _checkA11y() {
    const result = await scan();
    const newViolations = this._getNewViolations(result.violations);

    if (!newViolations.length) {
      return;
    }

    this.onNewViolations(newViolations);
  }

  _getNewViolations(violations) {
    return violations.filter(report => {
      report.nodes = report.nodes.filter(node => {
        const key = `${node.target}${node.id}`;
        const isNew = !this._cache.has(key);
        this._cache.add(key);

        return isNew;
      });

      return report.nodes.length;
    });
  }
}

function scan() {
  return axe.run({
    runOnly: {
      type: 'tag',
      values: DEFAULT_TAGS
    }
  });
}
