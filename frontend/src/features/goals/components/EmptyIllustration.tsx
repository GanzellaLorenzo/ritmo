import logo from "../../../assets/design/logo.svg";
import orbit from "../../../assets/goals/orbit.png";
import ring from "../../../assets/goals/ring.svg";
import dot from "../../../assets/goals/dot.svg";
import activeDot from "../../../assets/goals/dot-active.svg";

export function EmptyIllustration() {
  return (
    <div className="relative h-[200px] w-[200px]" aria-hidden="true">
      <img
        src={orbit}
        alt=""
        className="absolute top-4 left-4"
        width="168"
        height="168"
      />
      <img src={ring} alt="" className="absolute top-[52px] left-[52px]" />
      <img src={activeDot} alt="" className="absolute top-2 left-[92px]" />
      {[
        [159.67, 41.63],
        [175.89, 112.69],
        [130.45, 169.68],
        [57.55, 169.68],
        [12.11, 112.69],
        [28.33, 41.63],
      ].map(([x, y]) => (
        <img
          key={`${x}-${y}`}
          src={dot}
          alt=""
          className="absolute"
          style={{ left: x, top: y }}
        />
      ))}
      <img
        src={logo}
        alt=""
        width="28"
        height="28"
        className="absolute top-[86px] left-[86px]"
      />
    </div>
  );
}
