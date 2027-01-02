import Module from 'node:module';

// Metro turns an image into a number, but Node does not know images.
const { _extensions } = Module as unknown as {
  _extensions: Record<string, (module: { exports: unknown }) => void>;
};
_extensions['.png'] = (module) => {
  module.exports = 1;
};
