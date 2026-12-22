import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Icon } from "./Icon";

describe("Icon", () => {
  afterEach(cleanup);

  it("renders Phosphor glyphs as icon-font classes", () => {
    const { container } = render(<Icon name="broadcast" />);
    expect(container.querySelector("i")?.className).toBe("ph ph-broadcast");
  });

  it("renders the pig and collar as inline SVGs that follow the text colour", () => {
    const { container } = render(
      <>
        <Icon name="pig" />
        <Icon name="collar" className="big" />
      </>,
    );
    const [pig, collar] = Array.from(container.querySelectorAll("i"));
    expect(pig.className).toBe("svgicon");
    expect(collar.className).toBe("svgicon big");
    expect(pig.getAttribute("aria-hidden")).toBe("true");
    expect(pig.querySelector("svg")?.getAttribute("fill")).toBe("currentColor");
    expect(collar.querySelectorAll("path")).toHaveLength(2);
  });
});
