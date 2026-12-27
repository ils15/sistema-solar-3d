/**
 * STUB do scaffold — será substituído pelo worker de cena 3D (T02).
 * Contrato completo em CONTRACT.md (seção "API da cena 3D").
 */
export function createSolarSystem({ onError } = {}) {
  const noop = () => {};

  queueMicrotask(() => {
    onError?.(new Error('Cena 3D ainda não implementada (stub do scaffold).'));
  });

  return {
    focusBody: noop,
    setPaused: noop,
    setSpeed: noop,
    setOrbitsVisible: noop,
    setLabelsVisible: noop,
    resetView: noop,
    resize: noop,
    dispose: noop,
    getSelection: () => null,
  };
}
