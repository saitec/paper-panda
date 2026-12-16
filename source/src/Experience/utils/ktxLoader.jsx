import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import * as THREE from "three";
import { useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";

// Textures can also arrive as a GLB holding one KHR_texture_basisu (image/ktx2)
// image; unwrap that container and hand the raw KTX2 bytes to the loader.
const unwrapGLB = (buffer) => {
  const view = new DataView(buffer);
  if (buffer.byteLength < 20 || view.getUint32(0, true) !== 0x46546c67) return buffer;
  const jsonLen = view.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, jsonLen)));
  const binStart = 20 + jsonLen + 8;
  const bv = json.bufferViews[json.images[0].bufferView];
  const start = binStart + (bv.byteOffset || 0);
  return buffer.slice(start, start + bv.byteLength);
};

class KTX2OrGLBLoader extends KTX2Loader {
  parse(buffer, onLoad, onError) {
    return super.parse(unwrapGLB(buffer), onLoad, onError);
  }
}

export const useKTX2Texture = (
  textureUrl,
  transparent = true,
  alphaTestValue = 0.6,
  side = "front"
) => {
  const { gl } = useThree();

  const texture = useLoader(KTX2OrGLBLoader, textureUrl, (loader) => {
    loader.setTranscoderPath("./basis/");
    loader.detectSupport(gl);
  });

  useEffect(() => {
    if (texture) {
      gl.initTexture(texture);
    }
  }, [gl, texture]);

  const material = useMemo(() => {
    if (!texture) return null;

    return new THREE.MeshBasicMaterial({
      map: texture,
      transparent,
      alphaTest: alphaTestValue,
      side: side === "front" ? THREE.FrontSide : THREE.DoubleSide,
    });
  }, [texture, transparent, alphaTestValue]);

  return material;
};

useKTX2Texture.preload = (url) =>
  useLoader.preload(KTX2OrGLBLoader, url, (loader) => {
    loader.setTranscoderPath("./basis/");
  });
