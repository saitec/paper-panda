import { useEffect, useState } from "react";
import "./App.scss";
import Experience from "./Experience/Experience";
import IntroScreen from "./components/IntroScreen/IntroScreen";
import NoGraphics from "./components/NoGraphics/NoGraphics";

// Check what the browser can draw with before starting the renderer:
// WebGPU when an adapter exists, WebGL 2 otherwise, a message if neither.
const probeGraphics = async () => {
  let adapter = null;
  try {
    adapter = navigator.gpu ? await navigator.gpu.requestAdapter() : null;
  } catch {
    adapter = null;
  }
  const webgl2 = !!document.createElement("canvas").getContext("webgl2");
  return { webgpu: !!adapter, ok: !!adapter || webgl2 };
};

function App() {
  const [gfx, setGfx] = useState(null);

  useEffect(() => {
    probeGraphics().then(setGfx);
  }, []);

  if (gfx && !gfx.ok) return <NoGraphics />;

  return (
    <>
      <IntroScreen />
      {gfx && <Experience webgpu={gfx.webgpu} />}
    </>
  );
}

export default App;
