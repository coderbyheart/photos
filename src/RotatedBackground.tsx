import styled from "styled-components"
import { isQuarterTurn, rotationOf } from "./rotation"

/**
 * A background image that covers its parent, rotated as configured for the photo.
 *
 * The parent must be positioned and have `container-type: size`,
 * so the layer can swap width and height for quarter turns.
 */
const Layer = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  background-size: cover;
  background-position: 50% 50%;
`

export const RotatedBackground = ({ src, rotate }: { src?: string; rotate?: number }) => (
  <Layer
    style={{
      width: isQuarterTurn({ rotate }) ? "100cqh" : "100cqw",
      height: isQuarterTurn({ rotate }) ? "100cqw" : "100cqh",
      transform: `translate(-50%, -50%) rotate(${rotationOf({ rotate })}deg)`,
      backgroundImage: src !== undefined ? `url(${src})` : undefined,
    }}
  />
)
