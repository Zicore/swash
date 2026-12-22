// Use with tools/shot.mjs to reproduce WebGPU's minimum sampled texture budget:
// npm run shot -- --init tools/sample-limit.js --url '/?scene=beach&quality=low' --eval 'swash.play(1)' --out /tmp/beach.png
// Repeat with scene=lagoon&quality=high. Validation errors fail the shot.
(() => {
  const limit = 16;
  const requestDevice = GPUAdapter.prototype.requestDevice;
  GPUAdapter.prototype.requestDevice = async function (descriptor) {
    const device = await requestDevice.call(this, {
      ...descriptor,
      requiredLimits: { ...descriptor?.requiredLimits, maxSampledTexturesPerShaderStage: limit },
    });
    const actual = device.limits.maxSampledTexturesPerShaderStage;
    if (actual !== limit) throw new Error(`Expected ${limit} sampled textures per stage, got ${actual}`);
    console.log(`[log] WebGPU sampled textures per stage: ${actual}`);
    device.addEventListener('uncapturederror', ({ error }) => console.error(error.message));
    device.lost.then(({ reason, message }) => { if (reason !== 'destroyed') console.error(message); });
    return device;
  };
})();
