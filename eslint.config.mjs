import bpmnIoPlugin from 'eslint-plugin-bpmn-io';

const files = {
  ignored: [
    'client/client-bundle.js'
  ],
  build: [
    '*.js',
    '*.mjs'
  ],
  commonjs: [
    '*.js'
  ],
  client: [
    'client/**/*.js'
  ]
};


export default [
  {
    ignores: files.ignored
  },

  // build
  ...bpmnIoPlugin.configs.node.map(config => {
    return {
      ...config,
      files: files.build
    };
  }),
  {
    files: files.commonjs,
    languageOptions: {
      sourceType: 'commonjs'
    }
  },

  // client
  ...bpmnIoPlugin.configs.browser.map(config => {
    return {
      ...config,
      files: files.client
    };
  }),
  ...bpmnIoPlugin.configs.jsx.map(config => {
    return {
      ...config,
      files: files.client
    };
  }),
  {
    files: files.client,
    settings: {
      react: {
        version: 'detect'
      }
    }
  }
];
