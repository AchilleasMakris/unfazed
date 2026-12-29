export function StepShader({ index }: { index: number }) {
  return <span className="step__shader" data-shader={index} aria-hidden="true" />;
}
