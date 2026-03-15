from pathlib import Path
import sys

import imageio.v2 as imageio
import numpy as np
from PIL import Image, ImageOps


def main() -> int:
    if len(sys.argv) < 3:
        return 1

    output = Path(sys.argv[1])
    frames = [Path(p) for p in sys.argv[2:]]
    writer = imageio.get_writer(output, fps=1)

    try:
        for frame_path in frames:
            image = Image.open(frame_path).convert("RGB")
            padded = ImageOps.pad(image, (1440, 900), color=(8, 8, 8))
            writer.append_data(np.asarray(padded))
    finally:
        writer.close()

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
