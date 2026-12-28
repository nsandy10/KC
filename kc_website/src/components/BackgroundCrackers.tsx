// Crackers scattered in the side margins of every page, behind the content.
// Low opacity and sizes that vary, so they add colour without competing with the text or plans.
// Cards and bands sit above this layer, so the crackers show only in the gaps.
const PIECES = [
  { src: "wala-bundle", pos: "top-[3%] -left-[30px]", size: "w-[120px] md:w-[230px]", rot: "-rotate-[8deg]" },
  { src: "spiral-disc", pos: "top-[14%] -right-[50px]", size: "w-[140px] md:w-[260px]", rot: "rotate-[6deg]" },
  { src: "sparkler", pos: "top-[31%] left-[1%]", size: "w-[90px] md:w-[150px]", rot: "rotate-[14deg]" },
  { src: "red-cylinder", pos: "top-[44%] right-[2%]", size: "w-[90px] md:w-[150px]", rot: "rotate-[10deg]" },
  { src: "rocket", pos: "top-[60%] -left-[20px]", size: "w-[110px] md:w-[200px]", rot: "-rotate-[12deg]" },
  { src: "fountain", pos: "top-[76%] -right-[20px]", size: "w-[120px] md:w-[190px]", rot: "-rotate-[4deg]" },
  { src: "green-bomb", pos: "top-[90%] left-[5%]", size: "w-[80px] md:w-[120px]", rot: "rotate-[6deg]" },
];

export default function BackgroundCrackers() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      {PIECES.map((p) => (
        <img
          key={p.src}
          src={`/images/crackers/${p.src}.png`}
          alt=""
          className={`absolute ${p.pos} ${p.size} ${p.rot} opacity-[0.38]`}
        />
      ))}
    </div>
  );
}
