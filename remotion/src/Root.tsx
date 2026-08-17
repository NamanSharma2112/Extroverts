import { Composition } from "remotion";
import { Template, TEMPLATE_FPS, TEMPLATE_HEIGHT, TEMPLATE_WIDTH, TEMPLATE_DURATION } from "./template";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Template"
      component={Template}
      durationInFrames={TEMPLATE_DURATION}
      fps={TEMPLATE_FPS}
      width={TEMPLATE_WIDTH}
      height={TEMPLATE_HEIGHT}
    />
  );
};
