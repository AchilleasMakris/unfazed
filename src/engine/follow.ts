import { gsap } from 'gsap';

type Spring = { stiffness: number; damping: number; mass?: number };

/** A spring that follows a target. Small fixed steps keep it stable when a frame is late. */
function follower(value: number, { stiffness, damping, mass = 1 }: Spring) {
  let velocity = 0;
  return {
    target: value,
    get value() { return value; },
    step(seconds: number) {
      for (let left = Math.min(seconds, 0.1); left > 0; left -= 1 / 240) {
        const h = Math.min(left, 1 / 240);
        velocity += ((stiffness * (this.target - value) - damping * velocity) / mass) * h;
        value += velocity * h;
      }
      const still = Math.abs(this.target - value) < 0.001 && Math.abs(velocity) < 0.001;
      if (still) { value = this.target; velocity = 0; }
      return still;
    },
  };
}

/** Springs that share one drawing. It runs from `aim` until all of them stand still, and costs nothing after that. */
export function follow<K extends string>(from: Record<K, number>, spring: Spring, draw: (now: Record<K, number>) => void) {
  const names = Object.keys(from) as K[];
  const all = names.map((name) => follower(from[name], spring));
  let moving = false;
  const stop = () => { gsap.ticker.remove(tick); moving = false; };
  function tick(_: number, ms: number) {
    const still = all.map((f) => f.step(ms / 1000)).every(Boolean);
    draw(Object.fromEntries(names.map((name, i) => [name, all[i].value])) as Record<K, number>);
    if (still) stop();
  }
  const aim = (to: Partial<Record<K, number>>) => {
    names.forEach((name, i) => { all[i].target = to[name] ?? all[i].target; });
    if (!moving) { moving = true; gsap.ticker.add(tick); }
  };
  return { aim, stop };
}
