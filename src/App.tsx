import { For, createSignal, createEffect, onCleanup } from "solid-js";

function App() {
  const originalLayoutSize = {
    width: 2657,
    height: 1473
  }
  const originalButton24Size = {
    width: 284,
    height: 283
  }
  const originalButton30Size = {
    width: 355,
    height: 354
  }
  const src_w = "/assets/leverless_button_w.png"
  const src_b = "/assets/leverless_button_b.png"
  const originalButtonPositions = [
    {
      id: 0,
      type: 'button',
      x: 1308, y: 726,
      ...originalButton24Size,
      src: src_w
    },
    {
      id: 1,
      type: 'button',
      x: 1639, y: 584,
      ...originalButton24Size,
      src: src_w
    },
    // x & y button would get different id on obs browser?
    {
      id: 3,
      type: 'button',
      x: 1656, y: 218,
      ...originalButton24Size,
      src: src_w
    },
    {
      id: 2,
      type: 'button',
      x: 1337, y: 354,
      ...originalButton24Size,
      src: src_w
    },
    {
      id: 4,
      type: 'button',
      x: 2371, y: 271,
      ...originalButton24Size,
      src: src_w
    },
    {
      id: 5,
      type: 'button',
      x: 2010, y: 224,
      ...originalButton24Size,
      src: src_w
    },
    {
      id: 8,
      type: 'button',
      x: 2, y: 493,
      ...originalButton24Size,
      src: src_w
    },
    {
      id: 10,
      type: 'button',
      x: 1377, y: 22,
      ...originalButton24Size,
      src: src_w
    },
    {
      id: 10,
      type: 'button',
      x: 788, y: 1065,
      ...originalButton24Size,
      src: src_w
    },
    {
      id: 11,
      type: 'button',
      x: 1588, y: 978,
      ...originalButton24Size,
      src: src_w
    },
    {
      id: 12,
      type: 'button',
      x: 783, y: 3,
      ...originalButton24Size,
      src: src_w
    },
    {
      id: 12,
      type: 'button',
      x: 1125, y: 1115,
      ...originalButton30Size,
      src: src_w
    },
    {
      id: 13,
      type: 'button',
      x: 694, y: 346,
      ...originalButton24Size,
      src: src_w
    },

    {
      id: 14,
      type: 'button',
      x: 345, y: 346,
      ...originalButton24Size,
      src: src_w
    },
    {
      id: 15,
      type: 'button',
      x: 1001, y: 507,
      ...originalButton24Size,
      src: src_w
    },
    // lt & rt as axis
    {
      id: 4,
      type: 'axis',
      x: 2359, y: 637,
      ...originalButton24Size,
      src: src_w
    },
    {
      id: 5,
      type: 'axis',
      x: 2010, y: 584,
      ...originalButton24Size,
      src: src_w
    },
    // lt & rt as button
    {
      id: 6,
      type: 'button',
      x: 2359, y: 637,
      ...originalButton24Size,
      src: src_w
    },
    {
      id: 7,
      type: 'button',
      x: 2010, y: 584,
      ...originalButton24Size,
      src: src_w
    },
  ];

  const [buttonPositions, setButtonPositions] = createSignal
    <{
      id: number,
      type: string,
      left: string,
      top: string,
      width: string,
      height: string,
      src: string,
    }[]>([]);

  let layoutImgRef!: HTMLImageElement;

  const [gamepad, setGamepad] = createSignal<Gamepad | null>(null);
  let animationFrameId: number;

  // ----- image resize -----

  const calcImgScale = () => {
    if (!layoutImgRef) return;

    const rect = layoutImgRef.getBoundingClientRect();
    const currentImageSize = {
      width: rect.width,
      height: rect.height,
      top: rect.top,
      left: rect.left
    }

    const originalRatio = originalLayoutSize.width / originalLayoutSize.height
    const currentRatio = currentImageSize.width / currentImageSize.height

    let scale
    let offsetX = 0
    let offsetY = 0

    if (currentRatio > originalRatio) {
      scale = currentImageSize.height / originalLayoutSize.height;
      offsetX = (currentImageSize.width - originalLayoutSize.width * scale) / 2
    } else {
      scale = currentImageSize.width / originalLayoutSize.width;
      offsetY = (currentImageSize.height - originalLayoutSize.height * scale) / 2
    }

    const newPositions = originalButtonPositions.map(({ id, x, y, width, height, type, src }) => ({
      id: id,
      type: type,
      left: `${x * scale + offsetX}px`,
      top: `${y * scale + offsetY}px`,
      width: `${width * scale}px`,
      height: `${height * scale}px`,
      src: src,
    }));

    setButtonPositions(newPositions);
  };

  createEffect(() => {
    window.addEventListener("resize", calcImgScale);
    onCleanup(() => {
      window.removeEventListener("resize", calcImgScale);
    });
  });

  // ----- gamepad -----

  const handleGamepadConnected = (event: GamepadEvent) => {
    console.log("Gamepad connected:", event.gamepad);
    setGamepad(event.gamepad);
    gameLoop();
  };

  const handleGamepadDisconnected = (event: GamepadEvent) => {
    console.log("Gamepad disconnected:", event.gamepad);
    setGamepad(null);
    cancelAnimationFrame(animationFrameId);
  };

  const gameLoop = () => {
    const currentGamepad = navigator.getGamepads()[gamepad()?.index || 0];
    if (!currentGamepad) {
      animationFrameId = requestAnimationFrame(gameLoop);
      return;
    }

    setButtonPositions(prevPositions => {
      return prevPositions.map(button => {
        let isPressed;
        if (button.type === 'button')
          isPressed = currentGamepad.buttons[button.id]?.pressed;
        if (button.type === 'axis')
          isPressed = currentGamepad.axes[button.id] > 0.1;
        const newSrc = isPressed ? src_b : src_w;
        return { ...button, src: newSrc };
      });
    });

    animationFrameId = requestAnimationFrame(gameLoop);
  };

  createEffect(() => {
    window.addEventListener("gamepadconnected", handleGamepadConnected);
    window.addEventListener("gamepaddisconnected", handleGamepadDisconnected);

    onCleanup(() => {
      window.removeEventListener("gamepadconnected", handleGamepadConnected);
      window.removeEventListener("gamepaddisconnected", handleGamepadDisconnected);
      cancelAnimationFrame(animationFrameId);
    });
  });

  return (
    <>
      <div class="relative m-auto w-fit">
        <img
          src="/assets/leverless_layout.png"
          class="h-[100vh] object-contain"
          ref={layoutImgRef}
          onLoad={() => calcImgScale()}
        />
        <For each={buttonPositions()}>
          {(pos) =>
            <>
              <img
                src={pos.src}
                class="absolute z-0"
                classList={{ 'z-10': pos.src === src_b }}
                style={{
                  'left': pos.left,
                  'top': pos.top,
                  'width': pos.width,
                  'height': pos.height
                }}

              />
              {/* <span>{pos.id}</span> */}
            </>
          }
        </For>
      </div>
    </>
  );
}

export default App;