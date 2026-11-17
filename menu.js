'use strict';

module.exports = electronApp => {
  return [
    {
      label: 'Toggle checks',
      action: () => {
        electronApp.emit('menu:action', 'emit-event', { type: 'a11y-checker.toggle' });
      }
    }
  ];
};
